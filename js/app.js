import * as T from '../vendor/three.js';
import { loadBody, mirror, REST } from './rig.js';
import { EXERCISES } from './exercises.js';
import { GROUPES } from './zones.js';
import { ZONES, ALIAS, voisines } from './precis.js';
import { DETAILS, SOURCES } from './details.js';
import { makeProp } from './props.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('view'), stage = $('stage'), panel = $('panel');
const state = { zone: null, side: 1, move: null, time: 0, playing: true, step: -1, spot: null };
const EXPLORE = { ...REST, armL: { hang: [0.2, 0.05] }, armR: { hang: [-0.2, 0.05] }, legL: { at: [0.13, 0, 0.02], dir: [0.15, 0, 1] }, legR: { at: [-0.13, 0, 0.02], dir: [-0.15, 0, 1] } };

let renderer, scene, camera, orbit, body, pick, clip = null, props = [], fly = null, dirty = true;

// ---------------------------------------------------------------- liste et panneau
for (const g of GROUPES) {
  const og = el('optgroup', { label: g });
  for (const [k, z] of Object.entries(ZONES)) if (z.groupe === g) og.append(el('option', { value: k, textContent: z.nom }));
  $('list').append(og);
}
$('list').onchange = (e) => { if (e.target.value) location.hash = zoneHash(e.target.value, state.side); };

const zoneHash = (z = state.zone, s = state.side) => (ZONES[z].cotes ? `${z}-${s > 0 ? 'g' : 'd'}` : z);
const label = (z, s) => ZONES[z].nom + (ZONES[z].cotes ? `, côté ${s > 0 ? 'gauche' : 'droit'}` : '');

function renderPanel() {
  const z = ZONES[state.zone], ex = EXERCISES[state.move];
  const title = el('h2', { textContent: z.nom, tabIndex: -1 });
  const kids = [title];
  const near = el('div', { className: 'near' }, el('p', { textContent: `Pas tout à fait là ? ${z.regionNom} :` }));
  for (const k of voisines(state.zone)) near.append(el('button', { type: 'button', textContent: ZONES[k].nom, onclick: () => { location.hash = zoneHash(k); } }));
  if (near.children.length > 1) kids.push(near);
  if (z.cotes || ex.lateral) {
    const wrap = el('div', { className: 'sides', role: 'group', ariaLabel: 'Côté' });
    for (const [s, n] of [[1, 'Gauche'], [-1, 'Droite']]) {
      const b = el('button', { type: 'button', textContent: n, onclick: () => setSide(s) });
      b.setAttribute('aria-pressed', state.side === s); wrap.append(b);
    }
    kids.push(wrap);
  }
  kids.push(el('details', { className: 'alert', open: !!z.urgent }, el('summary', { textContent: 'Quand consulter ou appeler le 15' }), el('p', { textContent: z.alerte })));
  kids.push(el('p', { className: 'note', textContent: z.note }));
  const list = el('ul', { className: 'moves' });
  for (const id of z.gestes) {
    const m = EXERCISES[id], open = id === state.move;
    const b = el('button', { type: 'button', className: 'move', onclick: () => { location.hash = `${zoneHash()}/${id}`; } }, el('b', { textContent: m.nom }), el('span', { textContent: m.dose }));
    b.setAttribute('aria-expanded', open);
    const li = el('li', {}, b);
    if (open) {
      const steps = el('ol', { className: 'steps' });
      m.frames.forEach((f, i) => { if (f.say) steps.append(el('li', {}, Object.assign(el('button', { type: 'button', textContent: f.say, onclick: () => seekStep(i) }), { step: i }))); });
      const dl = el('dl', { className: 'tips' });
      ['Ce que vous devez sentir', 'À éviter', 'Version plus facile'].forEach((t, i) => dl.append(el('dt', { textContent: t }), el('dd', { textContent: DETAILS[id][i] })));
      li.append(el('div', { className: 'detail' }, el('p', { textContent: m.but }), steps, dl));
    }
    list.append(li);
  }
  kids.push(list);
  const src = el('ul');
  for (const [t, href] of SOURCES[z.groupe]) src.append(el('li', {}, el('a', { href, textContent: t, target: '_blank', rel: 'noopener' })));
  kids.push(el('details', { className: 'sources' }, el('summary', { textContent: 'Pour aller plus loin' }),
    el('p', { textContent: 'Sources comparées pour les durées et les répétitions, qui varient de l’une à l’autre. Elles ne décrivent pas tous les gestes présentés ici.' }), src));
  kids.push(el('p', { className: 'note legal', textContent: document.querySelector('#legal p').textContent }));
  const same = panel.dataset.zone === state.zone, top = panel.scrollTop;
  panel.replaceChildren(...kids); panel.hidden = false; panel.dataset.zone = state.zone;
  panel.scrollTop = same ? top : 0;
  if (same) panel.querySelector('.move[aria-expanded="true"]')?.focus({ preventScroll: true });
  else title.focus({ preventScroll: true });
}

function setSide(s) {
  if (ZONES[state.zone].cotes) location.hash = `${zoneHash(state.zone, s)}/${state.move}`;
  else { state.side = s; openMove(state.zone, s, state.move); }
}

// ---------------------------------------------------------------- lecture d'un geste
function buildClip(id, side) {
  const ex = EXERCISES[id];
  let t = 0;
  const keys = ex.frames.map((f) => {
    const p = { ...REST, ...ex.base, ...f };
    const k = { pose: side < 0 ? mirror(p) : p, start: t, t: f.t || 1, hold: f.hold || 0, say: f.say };
    t += k.t + k.hold; return k;
  });
  // Mouvements circulaires : vitesse continue, sans arrêt sur chaque point.
  keys.forEach((k, i) => { k.flow = !k.hold && !keys[(i + keys.length - 1) % keys.length].hold; });
  return { keys, length: t };
}

function openMove(zone, side, id) {
  Object.assign(state, { zone, side, move: id, step: -1, playing: !calmMotion });
  document.body.dataset.mode = 'move';
  document.title = `${EXERCISES[id].nom} · Où ça tire ?`;
  $('list').value = zone;
  $('back').hidden = $('play').hidden = $('caption').hidden = false;
  $('turn').hidden = true; $('tag').hidden = true;
  $('play').textContent = state.playing ? 'Pause' : 'Lire';
  renderPanel();
  if (!body) return;
  const ex = EXERCISES[id];
  clip = buildClip(id, side);
  // La première image est la position de départ : on commence une fois celle-ci atteinte.
  state.time = clip.keys[0].t;
  props.forEach((p) => scene.remove(p));
  props = (ex.props || []).map((p) => makeProp(p, side < 0)); props.forEach((p) => scene.add(p));
  body.paint(body.heat, body.meta.zones.indexOf(zone), ZONES[zone].cotes ? side : 0);
  // Le point cliqué reste affiché tant qu'on ne quitte pas la zone.
  if (state.spot?.zone === zone) { const p = state.spot.at; body.uniforms.uSpot.value.set(Math.abs(p.x) * (ZONES[zone].cotes ? side : Math.sign(p.x)), p.y, p.z, state.spot.r); }
  else { state.spot = null; body.uniforms.uSpot.value.w = 0; }
  body.uniforms.uHeat.value = 0.92; body.uniforms.uHover.value = 0;
  resize(); aim(ex.cam, side); dirty = true;
}

function explore() {
  Object.assign(state, { zone: null, move: null }); clip = null;
  document.body.dataset.mode = 'explore'; document.title = 'Où ça tire ? Des gestes animés pour soulager les tensions';
  panel.hidden = true; delete panel.dataset.zone; $('list').value = '';
  $('back').hidden = $('play').hidden = $('caption').hidden = true; $('turn').hidden = false;
  if (!body) return;
  props.forEach((p) => scene.remove(p)); props = [];
  state.spot = null; body.uniforms.uSpot.value.w = 0; body.uniforms.uHeat.value = 0; body.apply(EXPLORE);
  resize(); aim([0, 4, 3.5, [0, 0.84, 0]], 1); dirty = true;
}

function seekStep(i) { state.time = clip.keys[i].start + clip.keys[i].t * 0.999; dirty = true; }
$('play').onclick = () => { state.playing = !state.playing; $('play').textContent = state.playing ? 'Pause' : 'Lire'; };
$('back').onclick = () => { location.hash = ''; };

const ease = (u) => u * u * (3 - 2 * u);
function animate() {
  const { keys, length } = clip, t = ((state.time % length) + length) % length;
  let i = keys.findIndex((k) => t < k.start + k.t + k.hold); if (i < 0) i = keys.length - 1;
  const k = keys[i], prev = keys[(i + keys.length - 1) % keys.length];
  const raw = Math.min(1, (t - k.start) / k.t), u = k.flow ? raw : ease(raw);
  body.apply(prev.pose, k.pose, u, state.time);
  // La zone passe du rouge au vert à mesure que le geste avance.
  body.uniforms.uCalm.value = T.MathUtils.clamp(ease(Math.min(1, t / (length * 0.85))) * Math.min(1, (length - t) / 0.6), 0, 1);
  for (const p of props) if (p.userData.follow) {
    const s = state.side > 0 ? 'L' : 'R', f = body.W[body.id['foot_' + s]];
    p.position.set(f.x, 0.033, 0.40 + (f.z - 0.36) * 0.5);
  }
  let s = i; while (s > 0 && !keys[s].say) s--;
  if (s !== state.step) {
    state.step = s; $('caption').textContent = keys[s].say;
    panel.querySelectorAll('.steps button').forEach((b) => (b.step === s ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }
}

// ---------------------------------------------------------------- caméra
function aim([az, elv, dist, at], side) {
  const a = az * side * Math.PI / 180, e = elv * Math.PI / 180, narrow = Math.max(!state.move && stage.clientWidth < 800 ? 1.4 : 1, 0.82 / camera.aspect);
  const target = new T.Vector3(at[0] * side, at[1], at[2]);
  const d = dist * (state.move ? 1.2 : 1) * narrow;
  const pos = target.clone().add(new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
  if (calmMotion || !fly) { camera.position.copy(pos); orbit.target.copy(target); fly = { k: 1 }; }
  else fly = { k: 0, p0: camera.position.clone(), t0: orbit.target.clone(), p1: pos, t1: target };
}
function isBack() { return camera.position.z < orbit.target.z; }
$('turn').onclick = () => aim([isBack() ? 0 : 180, 4, 3.5, [0, 0.84, 0]], 1);

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  // Sur grand écran, le titre occupe la gauche ; sur mobile, le haut.
  camera.clearViewOffset();
  if (!state.move && w < 800) camera.setViewOffset(w, h, 0, -h * 0.07, w, h);
  if (state.move && w < 800) camera.setViewOffset(w, h, 0, -h * 0.08, w, h);
  else if (state.move) camera.setViewOffset(w, h, 0, -h * 0.05, w, h);
  camera.updateProjectionMatrix(); dirty = true;
}

// ---------------------------------------------------------------- pointage
const ray = new T.Raycaster(), mouse = new T.Vector2();
function zoneAt(e) {
  const r = canvas.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObject(pick)[0]; if (!hit) return null;
  const P = pick.geometry.attributes.position, v = new T.Vector3();
  let best = hit.face.a, bd = 1e9;
  for (const i of [hit.face.a, hit.face.b, hit.face.c]) { const d = v.fromBufferAttribute(P, i).distanceToSquared(hit.point); if (d < bd) { bd = d; best = i; } }
  // Position du clic ramenée à la pose de repos, pour suivre la peau pendant le geste.
  const { a, b, c } = hit.face, V = (i) => new T.Vector3().fromBufferAttribute(P, i), R = (i) => new T.Vector3().fromArray(body.P, i * 3), w = new T.Vector3();
  T.Triangle.getBarycoord(hit.point, V(a), V(b), V(c), w);
  const at = R(a).multiplyScalar(w.x).addScaledVector(R(b), w.y).addScaledVector(R(c), w.z);
  const zone = body.meta.zones[body.region[best]];
  return { zone, side: hit.point.x >= 0 ? 1 : -1, at };
}
let down = null, hovered = '';
function hover(e) {
  const z = e && !state.move && e.pointerType !== 'touch' && !e.buttons ? zoneAt(e) : null;
  const key = z ? zoneHash(z.zone, z.side) : '';
  canvas.classList.toggle('over', !!z); $('tag').hidden = !z;
  if (z) {
    $('tag').textContent = label(z.zone, z.side);
    const r = stage.getBoundingClientRect(), w = $('tag').offsetWidth;
    $('tag').style.transform = `translate(${Math.min(e.clientX - r.left + 16, r.width - w - 8)}px, ${Math.max(4, e.clientY - r.top - 34)}px)`;
  }
  if (key === hovered) return;
  hovered = key; dirty = true;
  body.uniforms.uHover.value = z ? 1 : 0;
  if (z) body.paint(body.hover, body.meta.zones.indexOf(z.zone), ZONES[z.zone].cotes ? z.side : 0);
}
function bindPointer() {
  canvas.addEventListener('pointermove', hover);
  canvas.addEventListener('pointerleave', () => hover(null));
  canvas.addEventListener('pointerdown', (e) => { down = e.isPrimary ? [e.clientX, e.clientY] : null; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || state.move || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) return;
    const z = zoneAt(e); if (z) state.spot = { zone: z.zone, at: z.at, r: /main|poignet|pouce|orteils|voute|talon|pied|machoire|tete/.test(ZONES[z.zone].region) ? 0.012 : 0.022 };
    if (z) location.hash = zoneHash(z.zone, z.side);
  });
}

// ---------------------------------------------------------------- adresse : #zone-g/geste
function route() {
  const [z, m] = decodeURIComponent(location.hash.slice(1)).split('/');
  let [, name, s] = z.match(/^([a-z]+?)(?:-([gd]))?$/) || [];
  const old = !Object.hasOwn(ZONES, name || '') && Object.hasOwn(ALIAS, name || '');
  if (old) name = Object.keys(ZONES).find((k) => ZONES[k].region === name && ZONES[k].gestes.includes(m)) || ALIAS[name];
  if (!Object.hasOwn(ZONES, name || '')) return explore();
  const side = s ? (s === 'g' ? 1 : -1) : ZONES[name].cotes ? 1 : state.side;
  openMove(name, side, ZONES[name].gestes.includes(m) ? m : ZONES[name].gestes[0]);
}
addEventListener('hashchange', route);

// ---------------------------------------------------------------- démarrage
function initScene() {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(30, 1, 0.1, 30);
  scene.add(new T.HemisphereLight(0xffffff, 0x8fa8a2, 1.9));
  const sun = new T.DirectionalLight(0xfff2e2, 2.3); sun.position.set(1.8, 3.6, 2.6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = 0.015;
  Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 2, bottom: -1.6, near: 0.5, far: 9 });
  const rim = new T.DirectionalLight(0xd5ecff, 1.1); rim.position.set(-2.5, 2, -2.5);
  scene.add(sun, rim);
  const floor = new T.Mesh(new T.CircleGeometry(6, 48), new T.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.009; floor.receiveShadow = true; scene.add(floor);
  orbit = new T.OrbitControls(camera, canvas);
  Object.assign(orbit, { enablePan: false, enableDamping: true, dampingFactor: 0.12, zoomToCursor: true, minDistance: 0.45, maxDistance: 6.5, maxPolarAngle: 1.62 });
  orbit.addEventListener('start', () => { if (fly) fly.k = 1; });
  orbit.addEventListener('change', () => { dirty = true; });
}

function loop() {
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (fly && fly.k < 1) {
      fly.k = Math.min(1, fly.k + dt / 0.9); const u = ease(fly.k);
      orbit.target.lerpVectors(fly.t0, fly.t1, u);
      // On tourne autour du corps au lieu de le traverser.
      const a = fly.p0.clone().sub(fly.t0), b = fly.p1.clone().sub(fly.t1), r = T.MathUtils.lerp(a.length(), b.length(), u);
      const ya = Math.atan2(a.x, a.z); let dy = Math.atan2(b.x, b.z) - ya; if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI;
      const y = ya + dy * u, pitch = T.MathUtils.lerp(Math.asin(a.y / a.length()), Math.asin(b.y / b.length()), u);
      camera.position.set(Math.sin(y) * Math.cos(pitch), Math.sin(pitch), Math.cos(y) * Math.cos(pitch)).multiplyScalar(r).add(orbit.target);
      dirty = true;
    }
    orbit.update();
    if (clip) { if (state.playing) { state.time += dt; dirty = true; } if (dirty) animate(); }
    if (dirty) { document.body.classList.toggle('zoomed', !clip && camera.position.distanceTo(orbit.target) < 2.6); renderer.render(scene, camera); dirty = false; if (!clip) $('turn').textContent = isBack() ? 'Voir de face' : 'Voir de dos'; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

(async () => {
  try {
    initScene();
    body = await loadBody(); scene.add(body.mesh);
    body.apply(EXPLORE); pick = body.pickMesh(); pick.updateMatrixWorld();
    bindPointer(); new ResizeObserver(resize).observe(stage);
    resize(); route(); loop();
    $('load').hidden = true; if (matchMedia('(pointer: coarse)').matches) $('hint').textContent = 'Touchez l’endroit exact de la douleur. Glissez pour tourner, écartez deux doigts pour zoomer.';
    else $('hint').textContent = 'Cliquez sur l’endroit exact de la douleur. Glissez pour tourner, molette pour zoomer.';
  } catch (err) {
    console.error(err); body = null; route();
    $('load').replaceChildren(el('p', { className: 'fail', textContent: 'Le corps en 3D ne peut pas s’afficher sur cet appareil. Choisissez une zone dans la liste : les consignes restent disponibles.' }));
  }
})();

// Accès pour les tests visuels (tools/check.mjs).
window.__app = { state, EXERCISES, ZONES, seek(t) { state.playing = false; state.time = t; dirty = true; }, get clip() { return clip; }, get body() { return body; } };
