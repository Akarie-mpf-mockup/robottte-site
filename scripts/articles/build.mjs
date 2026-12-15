import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import { readSchedule } from './scheduled.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
for (const { slug, publishAt } of readSchedule(path.join(root, 'data/scheduled-articles.json')).articles) {
  if (Date.parse(publishAt) > Date.now() && fs.existsSync(path.join(root, 'src/articles', slug))) throw Error(`Future article in public source: ${slug}`)
}
execFileSync(process.env.PYTHON || 'python3', [path.join(root, 'scripts/articles/build.py')], { cwd: root, stdio: 'inherit' })
// Derive article URLs from generated records, never from private drafts or the schedule.
const records = JSON.parse(fs.readFileSync(path.join(root, 'dist/articles/articles.json'), 'utf8'))
const sitemapFile = path.join(root, 'dist/sitemap.xml')
let sitemap = fs.readFileSync(sitemapFile, 'utf8').replace(/\s*<url>\s*<loc>https:\/\/www\.robottte\.com\/articles\/seo-\d+\/[\s\S]*?<\/url>/g, '')
sitemap = sitemap.replace('</urlset>', records.map(r => `  <url><loc>${r.canonical}</loc></url>`).join('\n') + '\n</urlset>')
fs.writeFileSync(sitemapFile, sitemap)

// Validate the generated pages, including restored scheduled manuscripts.
for (const {id} of records) {
  const page = fs.readFileSync(path.join(root, 'dist/articles', id, 'index.html'), 'utf8')
  if (/<a href="https:\/\/hrpartner\.robottte\.com\/?"[^>]*>HRチャット/.test(page)) {
    throw Error(`HR Chat points to Partner in ${id}`)
  }
}

const homepage = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8')
for (const [name, host] of [['HRチャット', 'hrchat'], ['HRパートナー', 'hrpartner']]) {
  const url = `https://${host}.robottte.com/`
  for (const section of ['news', 'footer']) {
    const area = section === 'news' ? homepage.split('id="news"')[1]?.split('</section>')[0] : homepage.split('<footer')[1]?.split('</footer>')[0]
    const links = area?.match(/<a\s[^>]*>[^<]*<\/a>/g) ?? []
    if (!links.some(a => a.includes(`href="${url}"`) && a.includes(`>${name}`))) {
      throw Error(`Missing ${name} link in ${section}`)
    }
  }
}
