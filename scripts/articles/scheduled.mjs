import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const files = ['article.md', 'metadata.md'];
const slugPattern = /^seo-\d{3}$/;
export function jstDate(now) {
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
}
function nextDay(day) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
}
export function readSchedule(file) {
  const schedule = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (schedule.version !== 1 || schedule.timezone !== 'Asia/Tokyo' || !Array.isArray(schedule.articles)) throw Error('Invalid schedule');
  const seen = new Set(), counts = new Map();
  for (const { slug, publishAt } of schedule.articles) {
    if (!slugPattern.test(slug) || seen.has(slug) || !/^\d{4}-\d{2}-\d{2}T09:00:00\+09:00$/.test(publishAt) || !Number.isFinite(Date.parse(publishAt)) || jstDate(new Date(publishAt)) !== publishAt.slice(0, 10)) throw Error('Invalid publication entry');
    seen.add(slug);
    counts.set(publishAt, (counts.get(publishAt) || 0) + 1);
    if (counts.get(publishAt) > 2) throw Error('More than two articles per day');
  }
  return schedule;
}
function complete(dir) {
  return files.every(file => fs.existsSync(path.join(dir, file)) && fs.lstatSync(path.join(dir, file)).isFile());
}
function metadata(raw) {
  return raw.split(/\r?\n/).map(line => {
    const m = line.match(/^-\s+([^：:\s　]+?)(?:[：:]|[\s　]+)(.*)$/);
    return m ? `- ${m[1] === 'SEOタイトル・H1' ? 'SEOタイトル' : m[1]}　${m[2].trim()}` : line;
  }).join('\n');
}
export function assign({ source, content, manifest, now = new Date(), dailyRun = false }) {
  const schedule = readSchedule(manifest);
  const known = new Set(schedule.articles.map(a => a.slug));
  const counts = new Map();
  for (const a of schedule.articles) counts.set(a.publishAt.slice(0, 10), (counts.get(a.publishAt.slice(0, 10)) || 0) + 1);
  // A delayed daily runner still uses today's 09:00 slot. Normal deploys never assign.
  let day = jstDate(now);
  if (!dailyRun && now.getTime() >= Date.parse(`${day}T09:00:00+09:00`)) day = nextDay(day);
  for (const e of fs.readdirSync(source, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!e.isDirectory() || !slugPattern.test(e.name) || known.has(e.name) || complete(path.join(content, e.name)) || !complete(path.join(source, e.name))) continue;
    while ((counts.get(day) || 0) >= 2) day = nextDay(day);
    schedule.articles.push({ slug: e.name, publishAt: `${day}T09:00:00+09:00` });
    counts.set(day, (counts.get(day) || 0) + 1);
  }
  fs.writeFileSync(manifest, `${JSON.stringify(schedule, null, 2)}\n`);
  return schedule;
}
export function promote({ source, content, manifest, now = new Date() }) {
  const schedule = readSchedule(manifest);
  const pending = [];
  for (const a of schedule.articles) {
    const target = path.join(content, a.slug);
    if (Date.parse(a.publishAt) > now.getTime()) {
      if (fs.existsSync(target)) throw Error(`Future article present in public source: ${a.slug}`);
      continue;
    }
    const dir = path.join(source, a.slug);
    if (!complete(dir)) throw Error(`Missing scheduled manuscript: ${a.slug}`);
    for (const file of files) {
      const raw = fs.readFileSync(path.join(dir, file));
      const body = file === 'metadata.md' ? Buffer.from(metadata(raw.toString('utf8'))) : raw;
      const dest = path.join(target, file);
      if (fs.existsSync(dest) && !body.equals(fs.readFileSync(dest))) throw Error(`Published article conflict: ${a.slug}`);
      pending.push({ dest, body });
    }
  }
  // Validate every manuscript before writing any public source.
  for (const { dest, body } of pending) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);
  }
}
export function verifyOutput({ dist = 'dist', manifest = 'data/scheduled-articles.json', now = new Date() } = {}) {
  const schedule = readSchedule(manifest);
  const records = JSON.parse(fs.readFileSync(path.join(dist, 'articles/articles.json'), 'utf8'));
  const listing = fs.readFileSync(path.join(dist, 'articles/index.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  for (const { slug, publishAt } of schedule.articles) {
    const due = Date.parse(publishAt) <= now.getTime();
    const checks = [records.some(r => r.id === slug), listing.includes(`/articles/${slug}/`), sitemap.includes(`/articles/${slug}/`), fs.existsSync(path.join(dist, 'articles', slug, 'index.html'))];
    if (checks.some(found => found !== due)) throw Error(`Publication output mismatch: ${slug}`);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const command = process.argv[2];
  const options = { source: '.private-drafts', content: 'src/articles', manifest: 'data/scheduled-articles.json' };
  if (command === 'assign') assign({ ...options, dailyRun: process.argv.includes('--daily-run') });
  else if (command === 'promote') promote(options);
  else if (command === 'verify') verifyOutput();
  else throw Error('Expected assign, promote or verify');
}
