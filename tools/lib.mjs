// Ortak: proje listesini ana sitenin projects.js dosyasından okur (tek kaynak orası).
import vm from 'node:vm';
export const HOST = 'tassamet47.github.io', ROOT = `https://${HOST}/`, HUB = 'hergun1proje', OWNER = 'tassamet47';
export async function projects() {
  const r = await fetch(`https://raw.githubusercontent.com/${OWNER}/${HUB}/main/projects.js?t=${Date.now()}`);
  if (!r.ok) throw new Error('projects.js okunamadı: ' + r.status);
  const box = { window: {} };
  vm.runInNewContext(await r.text(), box, { timeout: 2000 });
  const list = JSON.parse(JSON.stringify(box.window.PROJECTS)).filter(p => p.url.startsWith(ROOT));
  if (!list.length) throw new Error('proje listesi boş');
  return list.map(p => ({ ...p, repo: p.url.slice(ROOT.length).split('/')[0] })).sort((a, b) => b.day - a.day);
}
