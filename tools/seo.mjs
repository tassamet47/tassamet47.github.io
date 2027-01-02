// Bütün sitelere başlık, açıklama, canonical ve yapılandırılmış veri basar. Tekrar çalıştırmak zararsızdır.
//   node tools/seo.mjs           -> klonlar, değişiklikleri hazırlar, göndermez
//   node tools/seo.mjs --push    -> commit + push
//   node tools/seo.mjs --dosya <index.html> <repo>  -> yerel bir dosyaya uygular
// Metinler seo.json'da; orada olmayan yeni proje için projects.js'teki ad/tanıtım kullanılır.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
import { projects, ROOT, HUB, OWNER } from './lib.mjs';
import { oku } from './rehber.mjs';
const REH = oku(), reh = r => REH.find(s => s.repo === r && !s.konu);
const run = promisify(execFile), git = (dir, ...a) => run('git', ['-C', dir, ...a]);
const SEO = JSON.parse(fs.readFileSync(new URL('../seo.json', import.meta.url), 'utf8'));
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const list = await projects();
const ORG = { '@type': 'Organization', name: 'Her Gün 1 Proje', url: `${ROOT}${HUB}/`, logo: `${ROOT}${HUB}/icon-512.png`, sameAs: ['https://www.instagram.com/1hergunproje'] };
const CAT = { saglik: 'HealthApplication', gelisim: 'LifestyleApplication', egitim: 'EducationalApplication', dijital: 'LifestyleApplication', oyun: 'GameApplication' };
const others = list.filter(p => p.repo !== HUB);

export function apply(h, p) {
  const s = SEO[p.repo] || {}, url = `${ROOT}${p.repo}/`, hub = p.repo === HUB;
  const title = s.title || `${p.name}: ${p.tags.slice(0, 2).join(', ')}`;
  const desc = s.desc || (p.desc.length <= 160 ? p.desc : p.desc.slice(0, 157).replace(/\s+\S*$/, '') + '…');
  const ld = hub
    ? { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', name: 'Her Gün 1 Proje', url, inLanguage: 'tr', description: desc, publisher: ORG },
        { '@type': 'ItemList', name: 'Tüm projeler', itemListElement: others.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.name, url: o.url })) } ] }
    : { '@context': 'https://schema.org', '@type': p.type === 'oyun' ? ['VideoGame', 'WebApplication'] : 'WebApplication', name: p.name, ...(s.alt ? { keywords: s.alt.join(', ') } : {}), url, description: desc,
        ...(reh(p.repo) ? { subjectOf: { '@type': 'Article', headline: reh(p.repo).h1, url: `${ROOT}rehber/${p.repo}/` } } : {}),
        ...(p.type === 'oyun' ? { gamePlatform: 'Web browser', playMode: s.online ? ['SinglePlayer', 'MultiPlayer'] : 'SinglePlayer' } : {}), image: `${url}og-image.png`, inLanguage: 'tr', applicationCategory: p.type === 'arac' ? 'DesignApplication' : CAT[p.cat] || 'WebApplication',
        operatingSystem: 'Web', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, publisher: ORG };
  const block = `<!-- SEO:start (tools/seo.mjs üretir, elle değiştirme) -->
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<!-- SEO:end -->`;
  const nl = h.includes('\r\n') ? '\r\n' : '\n';
  h = h.replace(/\r\n/g, '\n').replace(/<!-- SEO:start[\s\S]*?<!-- SEO:end -->\n?/, '').replace(/<link rel="canonical"[^>]*>/g, '');
  const need = (re, to) => { if (!re.test(h)) throw new Error(`${p.repo}: ${re} bulunamadı`); h = h.replace(re, () => to); };
  need(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  need(/<meta name="description"\s+content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  need(/<\/head>/, block + '\n</head>');
  if (hub) {
    const li = others.map(o => `    <li><a href="${o.url}">${esc(o.name)}</a> <span>${esc(o.hook)}</span>${reh(o.repo) ? ` <a class="reh" href="${ROOT}rehber/${o.repo}/">${esc(reh(o.repo).h1)}</a>` : ''}</li>`).join('\n') + '\n' + REH.filter(x => x.konu).map(x => `    <li><a href="${ROOT}rehber/${x.slug}/">${esc(x.h1)}</a></li>`).join('\n');
    need(/<!-- DIZIN:start -->[\s\S]*?<!-- DIZIN:end -->/, `<!-- DIZIN:start -->\n${li}\n    <!-- DIZIN:end -->`);
  }
  if (!hub) { // sayfanın kendi metni + iç bağlantılar; menüdeki "Hakkında ve benzer projeler" düğmesi açar (ortak/hg1x.html)
    const ayni = others.filter(o => o.repo !== p.repo && o.cat === p.cat), i = others.findIndex(o => o.repo === p.repo), ben = [...ayni.filter(o => others.indexOf(o) > i), ...ayni, ...others.filter(o => o.repo !== p.repo)].filter((o, k, A) => A.indexOf(o) === k).slice(0, 6);
    const ad = o => (SEO[o.repo]?.alt || [])[0], hak = `<!-- HAK:start (tools/seo.mjs üretir) -->
<section id="hg1-hak" data-ad="${esc(p.name)}" hidden style="display:none"><h2>${esc(p.name)} hakkında</h2><div>${(s.hak || [desc]).map(x => `<p>${esc(x)}</p>`).join('')}<h3>${p.cat === 'oyun' ? 'Benzer ücretsiz oyunlar' : 'Diğer ücretsiz projeler'}</h3><ul>${ben.map(o => `<li><a href="${o.url}">${esc(o.name)}${ad(o) ? ': ' + esc(ad(o)) : ''}</a></li>`).join('')}</ul></div></section>
<!-- HAK:end -->
`;
    h = h.replace(/<!-- HAK:start[\s\S]*?<!-- HAK:end -->\n?/, ''); const yer = h.indexOf('<!-- HG1X:start'), bod = h.indexOf('<body'); if (yer < 0 || yer < bod) throw new Error(p.repo + ': HG1X bloğu gövdede değil');
    h = h.slice(0, yer) + hak + h.slice(yer);
  }
  return h.replace(/\n/g, nl);
}

const a = process.argv.slice(2), f = a.indexOf('--dosya');
if (f >= 0) {
  const p = list.find(x => x.repo === a[f + 2]); if (!p) throw new Error('proje listede yok: ' + a[f + 2]);
  fs.writeFileSync(a[f + 1], apply(fs.readFileSync(a[f + 1], 'utf8'), p)); console.log('tamam', a[f + 1]);
} else {
  const tmp = process.env.SEO_TMP || fs.mkdtempSync(path.join(os.tmpdir(), 'seo-'));
  const res = await Promise.allSettled(list.map(async p => {
    const d = path.join(tmp, p.repo), file = path.join(d, 'index.html');
    if (!fs.existsSync(d)) await run('git', ['clone', '-q', '--depth', '1', `https://github.com/${OWNER}/${p.repo}.git`, d]);
    const before = fs.readFileSync(file, 'utf8'), after = apply(before, p);
    if (before !== after) fs.writeFileSync(file, after);
    if (!(await git(d, 'status', '--porcelain')).stdout.trim()) return p.repo + ': değişiklik yok';
    if (!a.includes('--push')) return p.repo + ': hazır (gönderilmedi)';
    await git(d, 'commit', '-qam', 'SEO: arama başlığı, açıklama ve yapılandırılmış veri', '-m', 'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>');
    await git(d, 'push', '-q', 'origin', 'HEAD:main');
    return p.repo + ': gönderildi';
  }));
  res.forEach((r, i) => console.log(r.status === 'fulfilled' ? r.value : `HATA ${list[i].repo}: ${r.reason.message}`));
  console.log('klasör:', tmp); if (res.some(r => r.status === 'rejected')) process.exitCode = 1;
}
