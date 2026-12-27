// Mesure ce qui traverse le sol, et l'écart entre chaque main ou pied et sa cible.
// Usage : node tools/contacts.mjs URL   (nécessite le paquet playwright)
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + '/' : import.meta.url)('playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 200, height: 200 }, reducedMotion: 'reduce' });
await p.goto(process.argv[2]); await p.waitForFunction(() => window.__app?.body, null, { timeout: 15000 });
const rows = await p.evaluate(async () => {
  const { REST, mirror } = await import(new URL('js/rig.js', location.href).href); const { body, EXERCISES } = __app; const out = [];
  const part = (n) => (/finger|wrist/.test(n) ? 'main' : /arm/.test(n) ? 'bras' : /foot|toe/.test(n) ? 'pied' : /lowerleg/.test(n) ? 'jambe' : /upperleg/.test(n) ? 'cuisse' : /head|jaw|neck/.test(n) ? 'tete' : 'tronc');
  const names = body.meta.bones.map((x) => part(x.name)), v = body.H[0].clone();
  for (const [id, ex] of Object.entries(EXERCISES)) ex.frames.forEach((f, i) => {
    for (const side of [1, -1]) {
      const q = { ...REST, ...ex.base, ...f }, pose = side > 0 ? q : mirror(q);
      body.apply(pose); const low = {}, bad = [];
      for (let k = 0; k < body.n; k++) { body.skin(k, v); const n = names[body.si[k * 4]]; if (!(low[n] <= v.y)) low[n] = v.y; }
      for (const n in low) if (low[n] < -0.012 || Number.isNaN(low[n])) bad.push(`${n} sous le sol ${(low[n] * 100).toFixed(1)}`);
      for (const s of 'LR') {
        const g = body.armGoal(s, pose['arm' + s], 0), d = g.pos.distanceTo(body.W[body.id['wrist_' + s]]);
        if (d > 0.02) bad.push(`main ${s} à ${(d * 100).toFixed(1)}`);
        const l = body.legGoal(s, pose['leg' + s]), e = l.pos.distanceTo(body.W[body.id['foot_' + s]]);
        if (e > 0.02) bad.push(`pied ${s} à ${(e * 100).toFixed(1)}`);
      }
      const lying = Math.abs(pose.rot[0]) > 70 ? ` [plus bas : ${Object.entries(low).map(([k, y]) => k + ' ' + (y * 100).toFixed(0)).join(', ')}]` : '';
      if (bad.length || (lying && side > 0)) out.push(`${id}#${i}${side > 0 ? '' : ' (droite)'} : ${bad.join(' ; ') || 'ok'}${lying}`);
    }
  });
  return out;
});
console.log(rows.join('\n') || 'Aucun écart'); await b.close();
