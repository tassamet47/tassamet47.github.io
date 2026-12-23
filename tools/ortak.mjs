// Tüm sitelerdeki ortak HG1X bloğunu ortak/hg1x.html ile değiştirir ve sw.js önbellek sürümünü artırır.
//   node tools/ortak.mjs <klasör>                 -> klonlar, hazırlar, göndermez
//   node tools/ortak.mjs <klasör> --push "mesaj"  -> commit + push
//   node tools/ortak.mjs --dosya <index.html>     -> yerel dosyaya uygular
import fs from 'node:fs'; import path from 'node:path'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { projects, OWNER } from './lib.mjs';
const run = promisify(execFile), git = (d, ...a) => run('git', ['-C', d, ...a]), B = fs.readFileSync(new URL('../ortak/hg1x.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n').trim(), re = /<!-- HG1X:start[\s\S]*?HG1X:end -->/;
function apply(f) { const h = fs.readFileSync(f, 'utf8'); if (!re.test(h)) throw new Error('HG1X bloğu yok: ' + f); const y = h.replace(re, () => h.includes('\r\n') ? B.replace(/\n/g, '\r\n') : B); if (y === h) return false; fs.writeFileSync(f, y); return true; }
const a = process.argv.slice(2);
if (a[0] === '--dosya') console.log(apply(a[1]) ? 'güncellendi' : 'aynı', a[1]);
else {
  const T = a[0], push = a.indexOf('--push'); fs.mkdirSync(T, { recursive: true });
  const res = await Promise.allSettled((await projects()).map(async p => {
    const d = path.join(T, p.repo); if (!fs.existsSync(d)) await run('git', ['clone', '-q', '--depth', '1', `https://github.com/${OWNER}/${p.repo}.git`, d]);
    let not = ''; if (apply(path.join(d, 'index.html'))) { const s = path.join(d, 'sw.js'); if (fs.existsSync(s)) { const t = fs.readFileSync(s, 'utf8'), y = t.replace(/((?:CACHE|VERSION|CACHE_NAME|C|V)\s*=\s*['"`][^'"`]*?)(\d+)(['"`])/, (_, x, n, z) => x + (+n + 1) + z); if (y === t) not = ' (sw sürümü bulunamadı)'; else fs.writeFileSync(s, y); } }
    if (!(await git(d, 'status', '--porcelain')).stdout.trim()) return p.repo + ': değişiklik yok';
    if (push < 0) return p.repo + ': hazır' + not;
    await git(d, 'commit', '-qam', a[push + 1] || 'Ortak blok güncellendi', '-m', 'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>'); await git(d, 'push', '-q', 'origin', 'HEAD:main'); return p.repo + ': gönderildi' + not;
  })); res.forEach(r => console.log(r.status === 'fulfilled' ? r.value : 'HATA ' + r.reason.message));
}
