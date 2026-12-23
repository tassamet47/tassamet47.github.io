// sitemap.xml üretir; lastmod = reponun gerçek son commit tarihi. Değişen adresleri IndexNow'a (Bing, Yandex) bildirir.
import fs from 'node:fs';
import { projects, ROOT, HOST, HUB, OWNER } from './lib.mjs';
const H = { 'User-Agent': 'sitemap-builder', ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}) };
const list = await projects();
const repos = [HUB, ...list.map(p => p.repo).filter(r => r !== HUB)];
const rows = await Promise.all(repos.map(async repo => {
  const r = await fetch(`https://api.github.com/repos/${OWNER}/${repo}/commits?per_page=1`, { headers: H });
  if (!r.ok) throw new Error(`${repo}: GitHub ${r.status}`);
  return { url: `${ROOT}${repo}/`, img: `${ROOT}${repo}/og-image.png`, mod: (await r.json())[0].commit.committer.date };
}));
const old = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.map(r => `  <url><loc>${r.url}</loc><lastmod>${r.mod}</lastmod><image:image><image:loc>${r.img}</image:loc></image:image></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync('sitemap.xml', xml);
const changed = rows.filter(r => !old.includes(`<loc>${r.url}</loc><lastmod>${r.mod}</lastmod>`)).map(r => r.url);
console.log(`${rows.length} adres, ${changed.length} değişen`);
if (process.argv.includes('--bildir') && changed.length) {
  const key = fs.readFileSync('indexnow.txt', 'utf8').trim();
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation: `${ROOT}indexnow.txt`, urlList: changed }) });
    console.log('IndexNow', r.status);
  } catch (e) { console.log('IndexNow ulaşılamadı:', e.message); }
}
