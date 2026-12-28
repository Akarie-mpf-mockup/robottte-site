from __future__ import annotations

import html
import json
import re
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / "dist" / "articles"
BASE_URL = "https://www.robottte.com"
LOGO_URL = f"{BASE_URL}/images/corporate/photo-7d0c19485d.webp"
SERVICE_NAMES = {
    "hr-partner": "HRパートナー",
    "hr-chat": "HRチャット",
    "hr-monster": "HRモンスター",
    "talent-keeper": "タレントキーパー",
}


def product_url(label: str, url: str) -> str:
    # Older scheduled manuscripts use the Partner homepage for both services.
    if label.startswith("HRチャット") and url.rstrip("/") == "https://hrpartner.robottte.com":
        return "https://hrchat.robottte.com/"
    return url


def inline(value: str) -> str:
    escaped = html.escape(value, quote=False)

    def link(match: re.Match[str]) -> str:
        label = html.escape(match.group(1), quote=False)
        url = html.escape(product_url(label, match.group(2)), quote=True)
        external = url.startswith(("https://", "http://"))
        attrs = ' target="_blank" rel="noopener"' if external else ""
        return f'<a href="{url}"{attrs}>{label}</a>'

    return re.sub(r"\[([^]]+)\]\((https?://[^)]+)\)", link, escaped)


def table(lines: list[str]) -> str:
    rows = []
    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if cells and not all(set(cell) <= {"-", ":", " "} for cell in cells):
            rows.append(cells)
    if not rows:
        return ""
    head, *body = rows
    result = ["<div class=\"articleTable\"><table><thead><tr>"]
    result.extend(f"<th>{inline(cell)}</th>" for cell in head)
    result.append("</tr></thead><tbody>")
    for row in body:
        result.append("<tr>")
        result.extend(f"<td>{inline(cell)}</td>" for cell in row)
        result.append("</tr>")
    result.append("</tbody></table></div>")
    return "".join(result)


def markdown(value: str) -> tuple[str, list[str]]:
    lines = value.replace("\r\n", "\n").splitlines()
    title = ""
    blocks = []
    paragraph = []
    index = 0

    def flush_paragraph() -> None:
        if paragraph:
            blocks.append(f"<p>{inline(' '.join(paragraph))}</p>")
            paragraph.clear()

    while index < len(lines):
        line = lines[index].strip()
        if not line:
            flush_paragraph()
            index += 1
            continue
        if line.startswith("# "):
            flush_paragraph()
            if not title:
                title = line[2:].strip()
            index += 1
            continue
        if line.startswith("## "):
            flush_paragraph()
            blocks.append(f"<h2>{inline(line[3:].strip())}</h2>")
            index += 1
            continue
        if line.startswith("| ") or line.startswith("|"):
            flush_paragraph()
            table_lines = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                table_lines.append(lines[index].strip())
                index += 1
            blocks.append(table(table_lines))
            continue
        if line.startswith("> "):
            flush_paragraph()
            quote = []
            while index < len(lines) and lines[index].strip().startswith("> "):
                quote.append(lines[index].strip()[2:])
                index += 1
            blocks.append(f"<blockquote><p>{inline(' '.join(quote))}</p></blockquote>")
            continue
        paragraph.append(line)
        index += 1

    flush_paragraph()
    return title, blocks


def metadata(value: str) -> dict[str, str]:
    result = {}
    for line in value.splitlines():
        if not line.startswith("- "):
            continue
        item = line[2:]
        if "　" in item:
            key, val = item.split("　", 1)
        elif "  " in item:
            key, val = item.split("  ", 1)
        else:
            continue
        result[key.strip()] = val.strip()
    return result


def cta(value: str) -> tuple[str, str]:
    match = re.search(r"\[([^]]+)\]\((https?://[^)]+)\)", value)
    return (match.group(1), product_url(match.group(1), match.group(2))) if match else (value, "/#products")


def cta_panel(title: str, label: str, url: str) -> str:
    external = ' target="_blank" rel="noopener"' if url.startswith(("https://", "http://")) else ""
    return (
        f'<aside class="articleCta"><strong>{html.escape(title)}</strong>'
        f'<a href="{html.escape(url, quote=True)}"{external}>{html.escape(label)}</a></aside>'
    )


def article_with_ctas(blocks: list[str], label: str, url: str) -> str:
    intro = 1 if blocks and blocks[0].startswith("<p>") else 0
    headings = [index for index, block in enumerate(blocks) if index >= intro and block.startswith("<h2>")]
    halfway = len(blocks) / 2
    middle = min(headings, key=lambda index: abs(index - halfway)) if headings else max(intro, len(blocks) // 2)
    return "".join([
        *blocks[:intro],
        cta_panel("関連サービス", label or "関連する製品・サービスを見る", url),
        *blocks[intro:middle],
        cta_panel("ロボテの製品・サービス", "製品・サービス一覧を見る", "/#products"),
        *blocks[middle:],
        cta_panel("導入相談・資料請求", "ロボテへのお問い合わせ窓口を見る", "/#contact"),
    ])


# Articles have their own HTML, so they need the same GA4 tag as index.html.
ANALYTICS = """<script>if(location.hostname==='www.robottte.com'){const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id=G-5PFKLSY62Y';document.head.append(tag);window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5PFKLSY62Y');const services={'hrpartner.robottte.com':'hr-partner','hrchat.robottte.com':'hr-chat','hr-monster.io':'hr-monster','www.talentkeeper.jp':'talent-keeper','talentkeeper.jp':'talent-keeper'};document.addEventListener('click',event=>{const link=event.target.closest?.('.articleBody a[href]');if(!link)return;const service=services[link.hostname];if(service)gtag('event','product_site_click',{service,link_location:'article'});else if(link.closest('.articleCta'))gtag('event','cta_click',{cta_location:'article',link_target:link.hash.slice(1)})})}</script>"""


def layout(title: str, description: str, canonical: str, body: str, breadcrumb: str, schema: dict, include_header: bool = True) -> str:
    schema_json = json.dumps(schema, ensure_ascii=False)
    header = f'<header><p class="articleLabel">robottte お役立ち記事</p><h1>{html.escape(title)}</h1><p class="articleLead">{html.escape(description)}</p></header>' if include_header else ''
    return f'''<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(description, quote=True)}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="article"><meta property="og:title" content="{html.escape(title, quote=True)}">
<meta property="og:description" content="{html.escape(description, quote=True)}"><meta property="og:url" content="{canonical}">
<meta property="og:site_name" content="株式会社robottte"><meta property="og:image" content="{LOGO_URL}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/articles/article.css">
<script type="application/ld+json">{schema_json}</script>{ANALYTICS}</head>
<body><header class="articleHeader"><a href="/" aria-label="robottte トップ"><img src="{LOGO_URL}" alt="robottte"></a><a href="/articles/">お役立ち記事</a></header>
<main class="articleShell"><nav class="breadcrumbs" aria-label="パンくず"><a href="/">トップ</a><span>›</span><a href="/articles/">お役立ち記事</a><span>›</span><span>{html.escape(breadcrumb)}</span></nav>
<article class="article">{header}<div class="articleBody">{body}</div></article></main>
<footer class="articleFooter"><a href="/">株式会社robottte</a><a href="/#products">製品・サービス</a><a href="/#contact">お問い合わせ</a></footer></body></html>'''


def main() -> None:
    source = ROOT / "src" / "articles"
    if not source.is_dir():
        raise SystemExit("Missing article source directory")
    DIST.mkdir(parents=True, exist_ok=True)
    for child in DIST.iterdir():
        if child.is_dir():
            shutil.rmtree(child)
        else:
            child.unlink()
    shutil.copy(ROOT / "scripts" / "articles" / "article.css", DIST / "article.css")
    records = []
    for article_path in sorted(source.glob("*/article.md")):
            folder = article_path.parent
            article_id = folder.name
            metadata_path = folder / "metadata.md"
            if not metadata_path.is_file():
                raise SystemExit(f"Missing metadata.md for {article_id}")
            title, content = markdown(article_path.read_text(encoding="utf-8"))
            meta = metadata(metadata_path.read_text(encoding="utf-8"))
            service_match = re.search(r"[（(]([-a-z]+)[）)]", meta.get("対象サービス", ""))
            service_id = service_match.group(1) if service_match else ""
            service = SERVICE_NAMES.get(service_id, meta.get("対象サービス", ""))
            cta_label, cta_url = cta(meta.get("CTA", ""))
            description = meta.get("メタディスクリプション", "")
            canonical = f"{BASE_URL}/articles/{article_id}/"
            schema = {
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": meta.get("SEOタイトル", title),
                "description": description,
                "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
                "author": {"@type": "Organization", "name": "株式会社robottte"},
                "publisher": {"@type": "Organization", "name": "株式会社robottte", "logo": {"@type": "ImageObject", "url": LOGO_URL}},
            }
            body = article_with_ctas(content, cta_label, cta_url)
            page = layout(meta.get("SEOタイトル", title), description, canonical, body, title, schema)
            destination = DIST / article_id
            destination.mkdir()
            (destination / "index.html").write_text(page, encoding="utf-8")
            records.append({"id": article_id, "title": title, "seo_title": meta.get("SEOタイトル", title), "description": description, "service": service, "service_id": service_id, "cta_label": cta_label, "cta_url": cta_url, "canonical": canonical})
    records.sort(key=lambda record: record["id"])
    cards = "".join(f'<article class="articleCard"><p class="articleMeta">{html.escape(record["service"])}</p><h2><a href="/articles/{record["id"]}/">{html.escape(record["title"])}</a></h2><p>{html.escape(record["description"])}</p><a class="articleRead" href="/articles/{record["id"]}/">記事を読む →</a></article>' for record in records)
    listing_schema = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "robottte お役立ち記事", "url": f"{BASE_URL}/articles/"}
    listing_body = f'<header><p class="articleLabel">robottte お役立ち記事</p><h1>採用と定着を支える記事</h1><p class="articleLead">現場で働く人の採用と定着を支える、実務に役立つ考え方や運用例を紹介します。</p></header><div class="articleCards">{cards}</div>'
    (DIST / "index.html").write_text(layout("お役立ち記事｜株式会社robottte", "採用と定着に役立つ考え方や運用例を紹介します。", f"{BASE_URL}/articles/", listing_body, "お役立ち記事", listing_schema, include_header=False), encoding="utf-8")
    (DIST / "articles.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {len(records)} article pages from article.md and metadata.md only.")


if __name__ == "__main__":
    main()
