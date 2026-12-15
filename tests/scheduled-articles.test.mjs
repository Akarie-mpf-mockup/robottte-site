import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { assign, promote, readSchedule, verifyOutput } from '../scripts/articles/scheduled.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'robottte-schedule-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.join(root, 'private'), content = path.join(root, 'src/articles'), manifest = path.join(root, 'data/scheduled-articles.json');
  for (const dir of [source, content, path.dirname(manifest)]) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(manifest, JSON.stringify({ version: 1, timezone: 'Asia/Tokyo', articles: [] }));
  return { root, source, content, manifest };
}
function article(root, slug) {
  fs.mkdirSync(path.join(root, slug), { recursive: true });
  fs.writeFileSync(path.join(root, slug, 'article.md'), `# Title ${slug}\n\nBody ${slug}\n`);
  fs.writeFileSync(path.join(root, slug, 'metadata.md'), `- SEOタイトル：Title ${slug}\n- メタディスクリプション：Description ${slug}\n`);
  fs.writeFileSync(path.join(root, slug, 'review.md'), 'PRIVATE REVIEW');
}
test('daily slots survive new runners, year rollover, partial uploads and repeated assignment', t => {
  const f = fixture(t);
  for (const slug of ['seo-022', 'seo-023']) {
    article(f.source, slug); article(f.content, slug);
  }
  for (const slug of ['seo-024', 'seo-025', 'seo-026', 'seo-027']) article(f.source, slug);
  fs.mkdirSync(path.join(f.source, 'seo-028'));
  fs.writeFileSync(path.join(f.source, 'seo-028/article.md'), '# incomplete');
  const now = new Date('2026-12-31T09:05:00+09:00');
  const schedule = assign({ ...f, now, dailyRun: true });
  assert.deepEqual(schedule.articles.map(a => [a.slug, a.publishAt]), [
    ['seo-024', '2026-12-31T09:00:00+09:00'], ['seo-025', '2026-12-31T09:00:00+09:00'],
    ['seo-026', '2027-01-01T09:00:00+09:00'], ['seo-027', '2027-01-01T09:00:00+09:00']
  ]);
  assert.deepEqual(assign({ ...f, now, dailyRun: true }), schedule);
  promote({ ...f, now: new Date('2026-12-31T08:59:59+09:00') });
  assert.equal(fs.existsSync(path.join(f.content, 'seo-024')), false);
  promote({ ...f, now });
  assert.equal(fs.existsSync(path.join(f.content, 'seo-025/article.md')), true);
  assert.equal(fs.existsSync(path.join(f.content, 'seo-026')), false);
  assert.equal(fs.existsSync(path.join(f.content, 'seo-024/review.md')), false);
  // Fresh runner has only Git-owned articles and the persisted schedule.
  const next = fixture(t);
  fs.cpSync(f.source, next.source, { recursive: true });
  fs.copyFileSync(f.manifest, next.manifest);
  for (const slug of ['seo-022', 'seo-023']) article(next.content, slug);
  promote({ ...next, now: new Date('2027-01-01T09:00:00+09:00') });
  for (let n = 22; n <= 27; n++) assert.equal(fs.existsSync(path.join(next.content, `seo-0${n}/article.md`)), true);
  assert.deepEqual(readSchedule(next.manifest), schedule);
  assert.throws(() => { fs.unlinkSync(path.join(next.source, 'seo-024/article.md')); promote({ ...next, now: new Date('2027-01-02') }); }, /Missing/);
});
test('actual article build excludes future drafts from listing, JSON, detail URLs and sitemap; normal rebuild preserves published articles', t => {
  const f = fixture(t);
  for (const slug of ['seo-022', 'seo-023']) fs.cpSync(`src/articles/${slug}`, path.join(f.content, slug), { recursive: true });
  for (const slug of ['seo-024', 'seo-025', 'seo-026', 'seo-027']) article(f.source, slug);
  fs.writeFileSync(f.manifest, JSON.stringify({ version: 1, timezone: 'Asia/Tokyo', articles: [
    { slug: 'seo-024', publishAt: '2000-01-01T09:00:00+09:00' }, { slug: 'seo-025', publishAt: '2000-01-01T09:00:00+09:00' },
    { slug: 'seo-026', publishAt: '2099-01-01T09:00:00+09:00' }, { slug: 'seo-027', publishAt: '2099-01-01T09:00:00+09:00' }
  ] }));
  fs.mkdirSync(path.join(f.root, 'scripts/articles'), { recursive: true });
  for (const name of ['build.mjs', 'build.py', 'article.css', 'scheduled.mjs']) fs.copyFileSync(`scripts/articles/${name}`, path.join(f.root, 'scripts/articles', name));
  const dist = path.join(f.root, 'dist');
  fs.mkdirSync(dist);
  fs.copyFileSync('index.html', path.join(dist, 'index.html'));
  const build = () => {
    fs.copyFileSync('public/sitemap.xml', path.join(dist, 'sitemap.xml'));
    execFileSync(process.execPath, [path.join(f.root, 'scripts/articles/build.mjs')], { env: process.env });
    verifyOutput({ dist, manifest: f.manifest });
    const list = fs.readFileSync(path.join(dist, 'articles/index.html'), 'utf8');
    const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
    for (const slug of ['seo-022', 'seo-023', 'seo-024', 'seo-025']) {
      assert.ok(list.includes(`/articles/${slug}/`)); assert.ok(sitemap.includes(`/articles/${slug}/`));
      assert.ok(fs.existsSync(path.join(dist, 'articles', slug, 'index.html')));
    }
    for (const slug of ['seo-026', 'seo-027']) {
      assert.ok(!list.includes(slug)); assert.ok(!sitemap.includes(slug));
      assert.ok(!fs.existsSync(path.join(dist, 'articles', slug)));
    }
    assert.ok(!list.includes('PRIVATE REVIEW'));
  };
  promote(f); build();
  fs.rmSync(path.join(f.content, 'seo-024'), { recursive: true });
  fs.rmSync(path.join(f.content, 'seo-025'), { recursive: true });
  promote(f); build(); // ordinary deployment on a fresh runner restores due GCS articles
  article(f.content, 'seo-026');
  assert.throws(() => promote(f), /Future/);
});
test('rejects invalid, duplicate or over-capacity schedules and conflicting published content', t => {
  const f = fixture(t);
  for (const articles of [
    [{ slug: '../escape', publishAt: '2027-01-01T09:00:00+09:00' }],
    ['seo-024', 'seo-024'].map(slug => ({ slug, publishAt: '2027-01-01T09:00:00+09:00' })),
    ['seo-024', 'seo-025', 'seo-026'].map(slug => ({ slug, publishAt: '2027-01-01T09:00:00+09:00' }))
  ]) {
    fs.writeFileSync(f.manifest, JSON.stringify({ version: 1, timezone: 'Asia/Tokyo', articles }));
    assert.throws(() => readSchedule(f.manifest));
  }
  fs.writeFileSync(f.manifest, JSON.stringify({ version: 1, timezone: 'Asia/Tokyo', articles: [{ slug: 'seo-024', publishAt: '2000-01-01T09:00:00+09:00' }] }));
  article(f.source, 'seo-024'); article(f.content, 'seo-024');
  fs.writeFileSync(path.join(f.content, 'seo-024/article.md'), 'published edit');
  assert.throws(() => promote(f), /conflict/);
});
test('manual discovery after nine schedules the next day, workflows isolate PRs from GCS', t => {
  const f = fixture(t);
  article(f.source, 'seo-024');
  assert.equal(assign({ ...f, now: new Date('2027-01-01T09:01:00+09:00') }).articles[0].publishAt, '2027-01-02T09:00:00+09:00');
  const workflow = fs.readFileSync('.github/workflows/deploy.yml', 'utf8');
  assert.match(workflow, /cron: '0 0 \* \* \*'/);
  assert.match(workflow, /if: github.event_name != 'pull_request' && github.ref == 'refs\/heads\/main'/);
  assert.match(workflow, /git add data\/scheduled-articles.json/);
  assert.match(workflow, /git push origin HEAD:main/);
  assert.match(workflow, /secrets.ROBOTTTE_DRAFTS_GCS_URI/);
  assert.match(workflow, /node scripts\/articles\/scheduled.mjs verify/);
});
