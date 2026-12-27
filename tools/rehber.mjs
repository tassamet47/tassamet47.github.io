// icerik/*.md dosyalarından rehber/<slug>/index.html sayfalarını üretir.  node tools/rehber.mjs
// Sayfa biçimi: "@ slug", üst bilgiler (repo, h1, title, desc, link), sonra "## başlık", "- madde", "? soru" + cevap, [[repo]] bağlantı, {{edpi}} hesaplayıcı.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { projects, ROOT, HUB } from './lib.mjs';
const KOK = fileURLToPath(new URL('..', import.meta.url));
export const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function oku() {
  const d = path.join(KOK, 'icerik'), out = [];
  for (const f of fs.readdirSync(d).filter(x => x.endsWith('.md')).sort()) for (const b of fs.readFileSync(path.join(d, f), 'utf8').replace(/\r\n/g, '\n').split(/^@ /m).slice(1)) {
    const L = b.split('\n'), p = { slug: L.shift().trim() }; let m;
    while ((m = /^(repo|h1|title|desc|link): (.*)$/.exec(L[0]))) { p[m[1]] = m[2].trim(); L.shift(); }
    p.konu = !!p.repo; p.repo ||= p.slug; p.govde = L.filter(x => x.trim()); out.push(p);
  }
  return out;
}
const EDPI = `<form class="hesap" onsubmit="return false"><label>Fare DPI <input id="d" type="number" inputmode="decimal" min="1" value="800"></label><label>Oyun <select id="o"><option value="0.07">Valorant</option><option value="0.022">CS2</option></select></label><label>Oyun içi hassasiyet <input id="s" type="text" inputmode="decimal" value="0,35"></label><output id="c" aria-live="polite"></output></form>
<script>(function(){var g=function(i){return document.getElementById(i)},f=function(n,k){return n.toLocaleString('tr-TR',{maximumFractionDigits:k})};function h(){var d=+g('d').value,s=parseFloat(g('s').value.replace(',','.')),y=+g('o').value,v=y===.07;if(!(d>0&&s>0)){g('c').textContent='DPI ve hassasiyet yaz.';return}g('c').innerHTML='<b>'+f(d*s,1)+'</b><span>eDPI</span><b>'+f(360/(y*s*d)*2.54,1)+' cm</b><span>360 derece dönüş</span><b>'+f(v?s*.07/.022:s*.022/.07,3)+'</b><span>aynı DPI ile '+(v?'CS2':'Valorant')+' karşılığı</span>'}['d','s','o'].forEach(function(i){g(i).addEventListener('input',h)});h()})()</script>`;
const CSS = `:root{color-scheme:light dark;--z:#fbf8f1;--k:#fff;--y:#241f3d;--s:#5d5776;--c:#ddd6c8;--b:#4b36b8;--d:#ffc53d}@media(prefers-color-scheme:dark){:root{--z:#141127;--k:#1e1a38;--y:#f4efe1;--s:#b9b2d0;--c:#37315a;--b:#c4b6ff}}
*{box-sizing:border-box}body{margin:0;background:var(--z);color:var(--y);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main,header,footer{max-width:680px;margin:0 auto;padding:0 20px}header{padding-top:18px;font-size:14.5px;color:var(--s)}a{color:var(--b);text-underline-offset:3px}h1{font-size:clamp(28px,6vw,40px);line-height:1.15;letter-spacing:-.02em;margin:22px 0 14px;text-wrap:balance}h2{font-size:22px;line-height:1.3;margin:36px 0 8px}h3{font-size:17.5px;line-height:1.4;margin:22px 0 4px}p{margin:0 0 14px}ul{padding-left:20px;margin:8px 0 14px}li{margin:6px 0}
.ac{display:flex;gap:16px;align-items:center;margin:22px 0;padding:14px;background:var(--k);border:1px solid var(--c);border-radius:16px}.ac img{width:64px;height:64px;border-radius:14px;flex:none}.ac div{flex:1;min-width:0;font-size:15px;line-height:1.4;color:var(--s)}.ac b{display:block;color:var(--y);font-size:17px}.dg{flex:none;background:var(--d);color:#2b1700;font-weight:700;text-decoration:none;padding:12px 18px;border-radius:12px;text-align:center}@media(max-width:520px){.ac{flex-wrap:wrap}.dg{width:100%}}
.hesap{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:16px;margin:18px 0;background:var(--k);border:1px solid var(--c);border-radius:16px}.hesap label{font-size:14px;color:var(--s)}.hesap input,.hesap select{display:block;width:100%;margin-top:4px;padding:11px;font:inherit;font-size:17px;color:var(--y);background:var(--z);border:1px solid var(--c);border-radius:10px}.hesap output{grid-column:1/-1;display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-items:baseline}.hesap b{font-size:24px}.hesap span{color:var(--s);font-size:15px}
:focus-visible{outline:3px solid var(--d);outline-offset:2px}footer{margin-top:44px;padding-top:16px;padding-bottom:40px;font-size:14.5px;color:var(--s);border-top:1px solid var(--c)}`;
const bas = (t, d, u, img, ld) => `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">
<link rel="canonical" href="${u}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="tr_TR"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ROOT}${HUB}/icon-192.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS}</style></head><body>
`;
export async function uret() {
  const L = await projects(), P = Object.fromEntries(L.map(p => [p.repo, p])), S = oku(), son = `<footer><a href="${ROOT}${HUB}/">Her Gün 1 Proje</a>: her gün yeni bir ücretsiz Türkçe oyun ya da araç. <a href="${ROOT}rehber/">Bütün rehberler</a></footer></body></html>\n`;
  const yaz = (yer, h) => { const f = path.join(KOK, yer, 'index.html'), T = /"dateModified":"[^"]*"/; fs.mkdirSync(path.dirname(f), { recursive: true }); const e = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; if (e.replace(T, '') === h.replace(T, '')) return 0; fs.writeFileSync(f, h); return 1; };
  let n = 0; const gun = new Date().toISOString().slice(0, 10);
  for (const s of S) {
    const p = P[s.repo]; if (!p) throw new Error('proje yok: ' + s.repo);
    const u = `${ROOT}rehber/${s.slug}/`, img = `${ROOT}${s.repo}/og-image.png`;
    const ic = x => esc(x).replace(/\[\[([\w-]+)\]\]/g, (_, r) => { if (!P[r]) throw new Error('bağlantı: ' + r); return `<a href="${P[r].url}">${esc(P[r].name)}</a>`; });
    let h = '', ul = false; const kap = () => { if (ul) { h += '</ul>\n'; ul = false; } };
    s.govde.forEach((x, i) => {
      if (x.startsWith('- ')) { if (!ul) { h += '<ul>'; ul = true; } h += `<li>${ic(x.slice(2))}</li>`; return; } kap();
      if (x.startsWith('## ')) h += `<h2>${ic(x.slice(3))}</h2>\n`; else if (x === '{{edpi}}') h += EDPI + '\n';
      else if (x.startsWith('? ')) { if (!s.govde.slice(0, i).some(y => y.startsWith('? '))) h += '<h2>Sık sorulanlar</h2>\n'; h += `<h3>${ic(x.slice(2))}</h3>\n`; } else h += `<p>${ic(x)}</p>\n`;
      if (i === 0) h += `<div class="ac"><img src="${ROOT}${s.repo}/icon-192.png" alt="" width="64" height="64"><div><b>${esc(p.name)}</b>Ücretsiz, reklamsız, üyeliksiz</div><a class="dg" href="${p.url}">${esc(s.link || (p.type === 'oyun' ? 'Hemen oyna' : 'Hemen aç'))}</a></div>\n`;
    }); kap();
    const kom = [...S.filter(o => o !== s && o.repo === s.repo), ...S.filter(o => o !== s && o.repo !== s.repo && P[o.repo].cat === p.cat)].slice(0, 5);
    if (kom.length) h += `<h2>Benzer rehberler</h2>\n<ul>${kom.map(o => `<li><a href="${ROOT}rehber/${o.slug}/">${esc(o.h1)}</a></li>`).join('')}</ul>\n`;
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', headline: s.h1, description: s.desc, inLanguage: 'tr', image: img, mainEntityOfPage: u, dateModified: gun, author: { '@type': 'Organization', name: 'Her Gün 1 Proje', url: `${ROOT}${HUB}/` }, about: { '@type': 'WebApplication', name: p.name, url: p.url } },
      { '@type': 'BreadcrumbList', itemListElement: [['Her Gün 1 Proje', `${ROOT}${HUB}/`], ['Rehberler', `${ROOT}rehber/`], [s.h1, u]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] };
    n += yaz(`rehber/${s.slug}`, bas(s.title, s.desc, u, img, ld) + `<header><a href="${ROOT}${HUB}/">Her Gün 1 Proje</a> / <a href="${ROOT}rehber/">Rehberler</a></header>\n<main>\n<h1>${esc(s.h1)}</h1>\n${h}</main>\n` + son);
  }
  const g = [['Oyunlar', s => P[s.repo].type === 'oyun' || s.repo === HUB], ['Araçlar ve günlük hayat', s => !(P[s.repo].type === 'oyun' || s.repo === HUB)]];
  const t = 'Rehberler: Oyunlar, Araçlar ve Günlük Hayat', d = 'Ücretsiz Türkçe oyun ve araçların nasıl kullanıldığını anlatan kısa rehberler: video kesme, bütçe, ezber, uyku, aim, köy kurma ve daha fazlası.';
  n += yaz('rehber', bas(t, d, `${ROOT}rehber/`, `${ROOT}${HUB}/og-image.png`, { '@context': 'https://schema.org', '@type': 'CollectionPage', name: t, url: `${ROOT}rehber/`, inLanguage: 'tr', dateModified: gun }) + `<header><a href="${ROOT}${HUB}/">Her Gün 1 Proje</a></header>\n<main>\n<h1>Rehberler</h1>\n<p>${esc(d)}</p>\n${g.map(([b, f]) => `<h2>${b}</h2>\n<ul>${S.filter(f).map(s => `<li><a href="${ROOT}rehber/${s.slug}/">${esc(s.h1)}</a></li>`).join('')}</ul>`).join('\n')}\n</main>\n` + son);
  return { n, S };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const { n, S } = await uret(); for (const s of S) { if (s.title.length > 65) console.log('uzun başlık', s.title.length, s.slug); if (s.desc.length > 165) console.log('uzun açıklama', s.desc.length, s.slug); } console.log(S.length, 'rehber,', n, 'sayfa değişti'); }
