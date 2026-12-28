# Encrypted demo maintenance

Read `scripts/viewer/README.md` before editing customer demos. Reuse the canonical viewer runtime and keep host-specific installation in `install-public.mjs`. Preserve case-owned plaintext/passwords outside Git. Do not replace protected demos with public plaintext. Keep the selected existing route, password, CNAME and Pages workflow. Build includes viewer generation and the existing encrypted-publication check. Verify the actual encrypted entry point on desktop/mobile, then the published URL. Do not alter unrelated website content for a demo repair.


<!-- web-standards:start -->
## Web制作の共通基準

着手前に `.web-standards/RULES.md` と `site-profile.md` を全文読み、対象と基準の版を作業記録へ残す。

ホームページ・LP・UI・記事・文言の制作と改稿に適用する。既存の開発・秘密情報保護・公開承認も維持する。終了前に配置検査と基準の実画面・文章レビューを行う。

`python3 .web-standards/check.py --root .`
<!-- web-standards:end -->
