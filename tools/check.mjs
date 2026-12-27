// Contrôle visuel : une planche d'images par geste.
// Usage : node tools/check.mjs URL DOSSIER [geste…]   (nécessite le paquet playwright)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + '/' : import.meta.url)('playwright');
const [url, out, ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 860, height: 520 }, reducedMotion: 'reduce' });
let errors = 0;
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) { errors++; console.log(m.type(), m.text()); } });
p.on('pageerror', (e) => { errors++; console.log('ERREUR', e.message); });
await p.goto(url); await p.waitForFunction(() => window.__app?.body);
const jobs = await p.evaluate(() => Object.keys(__app.EXERCISES).map((id) => [id, Object.keys(__app.ZONES).find((z) => __app.ZONES[z].gestes.includes(id))]));
for (const [id, zone] of jobs) {
  if (only.length && !only.includes(id)) continue;
  await p.evaluate((h) => { location.hash = h; }, `${zone}/${id}`);
  await p.waitForFunction((x) => __app.state.move === x, id);
  const ts = await p.evaluate(() => __app.clip.keys.map((k) => k.start + k.t + k.hold * 0.5 - 0.001));
  for (let i = 0; i < Math.min(ts.length, 5); i++) {
    await p.evaluate((t) => __app.seek(t), ts[i]); await p.waitForTimeout(160);
    await p.screenshot({ path: `${out}/${id}-${i}.png`, clip: { x: 0, y: 0, width: 460, height: 480 } });
  }
}
await b.close(); console.log(errors ? `${errors} problème(s) dans la console` : 'Console propre');
