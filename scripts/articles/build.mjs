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
