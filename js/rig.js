// Corps articulé : charge le maillage et place le squelette par cinématique inverse.
// Repère : mètres, y vers le haut, le corps regarde +z, sa gauche est du côté +x.
import * as T from '../vendor/three.js';

const V = (a) => new T.Vector3(...a);
const RAD = Math.PI / 180;
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
const mix = (a, b, u) => a + (b - a) * u;
const mix3 = (a, b, u) => [0, 1, 2].map((i) => mix(a[i], b[i], u));

export const REST = {
  pos: [0, 0, 0], rot: [0, 0, 0], roll: 0,   // bassin : décalage (m) et rotation (degrés)
  lumbar: [0, 0, 0], thorax: [0, 0, 0],      // [flexion avant, rotation à gauche, inclinaison à gauche]
  neck: [0, 0, 0], head: [0, 0, 0],
  jaw: 0, belly: 0,
  shrugL: [0, 0], shrugR: [0, 0],            // [vers le haut, vers l'avant]
  armL: { hang: [0.07, 0.03] }, armR: { hang: [-0.07, 0.03] },
  legL: { at: [0.11, 0, 0.02], dir: [0.12, 0, 1] }, legR: { at: [-0.11, 0, 0.02], dir: [-0.12, 0, 1] },
};

// Rotation (matrice orthonormée) à partir d'un axe principal et d'un axe secondaire.
function frame(main, second) {
  const a = main.clone().normalize();
  const b = second.clone().addScaledVector(a, -second.dot(a));
  if (b.lengthSq() < 1e-8) b.set(a.y, a.z, a.x).addScaledVector(a, -(a.y * a.x + a.z * a.y + a.x * a.z));
  b.normalize();
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(a, b, a.clone().cross(b)));
}
// Rotation qui amène le repère (m0, s0) sur le repère (m1, s1).
const align = (m0, s0, m1, s1) => frame(m1, s1).multiply(frame(m0, s0).invert());
const bend = ([f, t, s], k = 1) => new T.Quaternion().setFromEuler(new T.Euler(f * k * RAD, t * k * RAD, -s * k * RAD, 'YXZ'));

export async function loadBody() {
  const [meta, buf] = await Promise.all([
    fetch('assets/body.json?v=3').then((r) => r.json()),
    fetch('assets/body.bin?v=3').then((r) => r.arrayBuffer()),
  ]);
  return new Body(meta, buf);
}

class Body {
  constructor(meta, buf) {
    const n = meta.vertices, t = meta.triangles;
    let o = 0;
    const take = (C, len) => { const a = new C(buf, o, len); o += len * C.BYTES_PER_ELEMENT; return a; };
    this.meta = meta; this.n = n;
    this.P = take(Float32Array, n * 3);
    this.index = take(Uint16Array, t * 3);
    this.si = take(Uint8Array, n * 4);
    this.sw = take(Uint8Array, n * 4);
    this.region = take(Uint8Array, n);
    const nrm = Float32Array.from(take(Int8Array, n * 3), (x) => x / 127);

    // --- squelette ---
    this.id = {}; meta.bones.forEach((b, i) => { this.id[b.name] = i; });
    this.parent = meta.bones.map((b) => b.parent);
    this.H = meta.bones.map((b) => V(b.head));
    this.Tl = meta.bones.map((b) => V(b.tail));
    this.lq = meta.bones.map(() => new T.Quaternion());
    this.Q = meta.bones.map(() => new T.Quaternion());
    this.W = meta.bones.map((b) => V(b.head));
    this.rootPos = this.H[0].clone();
    this.bones = meta.bones.map((b, i) => {
      const x = new T.Bone(); x.name = b.name;
      x.position.copy(this.H[i]); if (b.parent >= 0) x.position.sub(this.H[b.parent]);
      return x;
    });
    this.bones.forEach((b, i) => { if (this.parent[i] >= 0) this.bones[this.parent[i]].add(b); });

    // --- maillage ---
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.P, 3));
    g.setIndex(new T.BufferAttribute(this.index, 1));
    g.setAttribute('skinIndex', new T.BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(this.sw, 4, true));
    this.heat = new T.BufferAttribute(new Float32Array(n), 1);
    this.hover = new T.BufferAttribute(new Float32Array(n), 1);
    g.setAttribute('aHeat', this.heat); g.setAttribute('aHover', this.hover);
    g.setAttribute('normal', new T.BufferAttribute(nrm, 3));
    this.N = g.attributes.normal.array;

    // Respiration : gonflement du ventre.
    const m = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = this.P.subarray(i * 3, i * 3 + 3);
      if (z > 0 && Math.abs(x) < 0.16) {
        m[i * 3 + 2] = 0.045 * Math.exp(-((y - 1.0) ** 2) / 0.009 - (x * x) / 0.011) * Math.min(1, z / 0.05);
      }
    }
    g.morphAttributes.position = [new T.BufferAttribute(m, 3)];
    g.morphTargetsRelative = true;

    this.uniforms = { uHeat: { value: 0 }, uCalm: { value: 0 }, uHover: { value: 0 }, uSpot: { value: new T.Vector4(0, 0, 0, 0) } };
    const mat = new T.MeshStandardMaterial({ color: 0xe6d9c9, roughness: 0.78 });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uniforms);
      s.vertexShader = 'attribute float aHeat, aHover; varying vec2 vMark; varying vec3 vRest;\n' + s.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMark = vec2(aHeat, aHover); vRest = position;');
      s.fragmentShader = 'uniform float uHeat, uCalm, uHover; uniform vec4 uSpot; varying vec2 vMark; varying vec3 vRest;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          // Tenue : short et débardeur tracés d'après la position au repos.
          float ax = abs(vRest.x), y = vRest.y, e = 0.0012;
          float shorts = step(ax, 0.3) * smoothstep(0.655 - e, 0.655 + e, y) * (1.0 - smoothstep(0.945 - e, 0.945 + e, y));
          float side = mix(0.115, 0.2, smoothstep(1.32, 1.17, y));
          float neckline = mix(1.325, 1.255, smoothstep(-0.05, 0.06, vRest.z)) + 14.0 * ax * ax;
          float top = smoothstep(0.945 - e, 0.945 + e, y) * (1.0 - smoothstep(side - e, side + e, ax)) * (1.0 - smoothstep(neckline - e, neckline + e, y));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075, 0.17, 0.19), shorts);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.33, 0.47, 0.46), top);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.42, 0.25), 0.55 * uHover * smoothstep(0.3, 0.7, vMark.y));
          vec3 hot = mix(vec3(0.86, 0.09, 0.03), vec3(0.10, 0.50, 0.42), uCalm);
          diffuseColor.rgb = mix(diffuseColor.rgb, hot, uHeat * (1.0 - 0.45 * sin(3.1416 * uCalm)) * smoothstep(0.08, 0.85, vMark.x) * (uSpot.w > 0.0 ? 0.42 : 1.0));
          // Point exact cliqué : cœur vif et anneau.
          if (uSpot.w > 0.0) {
            float d = distance(vRest, uSpot.xyz) / uSpot.w;
            diffuseColor.rgb = mix(diffuseColor.rgb, hot, uHeat * (1.0 - smoothstep(0.35, 1.0, d)));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.75 * uHeat * (1.0 - smoothstep(0.05, 0.11, abs(d - 1.0))));
          }`);
    };
    this.mesh = new T.SkinnedMesh(g, mat);
    this.mesh.add(this.bones[0]);
    this.mesh.bind(new T.Skeleton(this.bones));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;

    // Voisins, pour adoucir le bord des zones.
    this.adj = Array.from({ length: n }, () => new Set());
    for (let i = 0; i < this.index.length; i += 3) {
      const [a, b, c] = this.index.subarray(i, i + 3);
      this.adj[a].add(b).add(c); this.adj[b].add(a).add(c); this.adj[c].add(a).add(b);
    }

    // --- mesures des mains ---
    this.hand = {};
    for (const s of 'LR') {
      const h = (b) => this.H[this.id[`${b}_${s}`]];
      const wr = h('wrist'), f = h('finger3-1').clone().sub(wr).normalize();
      const tip = this.Tl[this.id[`finger3-3_${s}`]];
      const n0 = f.clone().cross(h('finger2-1').clone().sub(h('finger5-1'))).normalize();
      if (n0.dot(tip.clone().sub(h('finger3-1'))) < 0) n0.negate();
      const palm = wr.clone().lerp(h('finger3-1'), 0.7).addScaledVector(n0, 0.018).sub(wr);
      this.hand[s] = { f, n: n0, palm, tip: tip.clone().sub(wr).addScaledVector(n0, 0.006), curl: f.clone().cross(n0).normalize(),
        thumb: this.Tl[this.id[`finger1-3_${s}`]].clone().sub(h('finger1-1')).cross(h('finger5-1').clone().sub(h('finger1-1')).normalize().addScaledVector(n0, 0.7)).normalize() };
    }
    this.snapCache = new Map();
  }

  // --- zones ---
  paint(attr, zone, side) {
    const a = attr.array; let f = new Float32Array(this.n);
    if (zone != null) for (let i = 0; i < this.n; i++) {
      if (this.region[i] === zone && (!side || this.P[i * 3] * side > -0.004)) f[i] = 1;
    }
    for (let k = 0; k < 2; k++) {
      const g = new Float32Array(this.n);
      this.adj.forEach((set, i) => { let s = f[i]; for (const j of set) s += f[j]; g[i] = s / (set.size + 1); });
      f = g;
    }
    a.set(f); attr.needsUpdate = true;
  }

  // Copie figée de la pose courante, pour un clic rapide et précis.
  pickMesh() {
    const out = new Float32Array(this.n * 3), v = new T.Vector3();
    for (let i = 0; i < this.n; i++) { this.skin(i, v); out.set([v.x, v.y, v.z], i * 3); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(out, 3));
    g.setIndex(new T.BufferAttribute(this.index, 1));
    return new T.Mesh(g, new T.MeshBasicMaterial());
  }

  // --- cinématique directe ---
  fk() {
    for (let i = 0; i < this.lq.length; i++) {
      const p = this.parent[i];
      if (p < 0) { this.Q[i].copy(this.lq[i]); this.W[i].copy(this.rootPos); continue; }
      this.Q[i].multiplyQuaternions(this.Q[p], this.lq[i]);
      this.W[i].copy(this.H[i]).sub(this.H[p]).applyQuaternion(this.Q[p]).add(this.W[p]);
    }
  }
  setWorld(i, q) { this.lq[i].copy(this.Q[this.parent[i]]).invert().multiply(q); this.fk(); }

  skin(i, out) {
    const p = new T.Vector3(); out.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = this.sw[i * 4 + k] / 255; if (!w) continue;
      const b = this.si[i * 4 + k];
      p.fromArray(this.P, i * 3).sub(this.H[b]).applyQuaternion(this.Q[b]).add(this.W[b]);
      out.addScaledVector(p, w);
    }
    return out;
  }

  // Sommet de peau le plus proche d'un point donné dans la pose de repos.
  snap(spec, side) {
    const key = JSON.stringify([spec.touch, spec.near, side]);
    if (this.snapCache.has(key)) return this.snapCache.get(key);
    const at = V(spec.touch); if (spec.near) at.add(this.H[this.id[spec.near]]);
    let best = 0, bd = 1e9;
    for (let i = 0; i < this.n; i++) {
      const nm = this.meta.bones[this.si[i * 4]].name;
      if (nm.endsWith('_' + side) && /arm|wrist|finger/.test(nm)) continue;
      const d = (this.P[i * 3] - at.x) ** 2 + (this.P[i * 3 + 1] - at.y) ** 2 + (this.P[i * 3 + 2] - at.z) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    this.snapCache.set(key, best); return best;
  }

  // Traduit une consigne de main en position du poignet + orientation.
  armGoal(s, spec, time) {
    const h = this.hand[s], sg = s === 'L' ? 1 : -1;
    const S = this.W[this.id[`upperarm01_${s}`]];
    if (spec.hang) {
      const d = new T.Vector3(spec.hang[0], -0.46, spec.hang[1]).setLength(0.474);
      return { pos: S.clone().add(d), rot: align(h.f, h.n, d.clone().normalize(), V(spec.palm || [-sg, 0, -0.25])), pole: V(spec.pole || [sg * 0.4, 0, -1]) };
    }
    let c, fingers = V(spec.fingers || [0, -1, 0]), palm = spec.palm && V(spec.palm);
    if (spec.touch) {
      const i = this.snap(spec, s), b = this.si[i * 4];
      const nr = new T.Vector3().fromArray(this.N, i * 3).applyQuaternion(this.Q[b]);
      c = this.skin(i, new T.Vector3());
      if (spec.world) palm = palm || nr.clone().negate();
      else { fingers.applyQuaternion(this.Q[b]); palm = palm ? palm.applyQuaternion(this.Q[b]) : nr.clone().negate(); }
      c.addScaledVector(nr, spec.lift ?? 0.004);
    } else {
      c = V(spec.at);
      if (spec.in) {
        const b = this.id[spec.in];
        c.sub(this.H[b]).applyQuaternion(this.Q[b]).add(this.W[b]);
        fingers.applyQuaternion(this.Q[b]); palm?.applyQuaternion(this.Q[b]);
      }
      palm = palm || new T.Vector3(0, -1, 0);
    }
    // La paume prime quand elle épouse une surface, sinon la direction des doigts.
    const rot = spec.touch ? align(h.n, h.f, palm, fingers) : align(h.f, h.n, fingers, palm);
    if (spec.rub) {
      const [r, hz, line] = spec.rub, a = time * hz * 2 * Math.PI;
      c.add(h.f.clone().applyQuaternion(rot).multiplyScalar(r * Math.sin(a)));
      if (!line) c.add(h.curl.clone().applyQuaternion(rot).multiplyScalar(r * Math.cos(a)));
    }
    const grip = (spec.tip ? h.tip : h.palm).clone().applyQuaternion(rot);
    return { pos: c.sub(grip), rot, pole: V(spec.pole || [sg, -0.6, -0.4]) };
  }

  legGoal(s, spec) {
    const sg = s === 'L' ? 1 : -1, an = this.H[this.id[`foot_${s}`]];
    const dir = V(spec.dir || [0, 0, 1]), c = V(spec.at), up = V(spec.up || [0, 1, 0]);
    if (spec.in) {
      const b = this.id[spec.in];
      c.sub(this.H[b]).applyQuaternion(this.Q[b]).add(this.W[b]);
      dir.applyQuaternion(this.Q[b]); up.applyQuaternion(this.Q[b]);
    }
    const rot = align(new T.Vector3(sg * 0.08, 0, 1), Y, dir, up);
    // `at` désigne le dessous du talon ; `ball` fait pivoter autour de l'avant-pied.
    const pivot = spec.ball ? new T.Vector3(0, an.y, -0.125) : new T.Vector3(0, an.y, 0);
    if (spec.ball) c.add(new T.Vector3(sg * 0.08, 0, 1).normalize().multiplyScalar(0.125).applyQuaternion(align(Z, Y, V(spec.ball), Y)));
    if (!spec.ankle) c.add(pivot.applyQuaternion(rot));
    return { pos: c, rot, pole: V(spec.pole || [sg * 0.12, 0, 1]) };
  }

  // Résolution analytique à deux segments (épaule-coude-poignet ou hanche-genou-cheville).
  limb(names, goal, pole0) {
    const [a1, a2, b1, b2, e] = names.map((x) => this.id[x]);
    const A0 = this.H[a1], B0 = this.H[b1], C0 = this.H[e];
    const l1 = A0.distanceTo(B0), l2 = B0.distanceTo(C0);
    const A = this.W[a1].clone(), dir = goal.pos.clone().sub(A);
    const d = Math.min(Math.max(dir.length(), Math.abs(l1 - l2) + 0.05), (l1 + l2) * 0.9985); dir.normalize();
    const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    const pole = goal.pole.clone().addScaledVector(dir, -goal.pole.dot(dir)).normalize();
    const B = A.clone().addScaledVector(dir, l1 * ca).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - ca * ca)));
    const C = A.clone().addScaledVector(dir, d);
    const n0 = C0.clone().sub(A0).cross(pole0).normalize(), n1 = dir.clone().cross(pole).normalize();
    const d10 = B0.clone().sub(A0), d1 = B.clone().sub(A), d20 = C0.clone().sub(B0), d2 = C.clone().sub(B);
    const q1 = align(d10, n0, d1, n1), q2 = align(d20, n0, d2, n1);

    // Torsion répartie le long du segment pour éviter l'effet « papillote ».
    const pq = this.Q[this.parent[a1]];
    const swing = new T.Quaternion().setFromUnitVectors(d10.clone().normalize().applyQuaternion(pq), d1.clone().normalize()).multiply(pq);
    this.setWorld(a1, swing.slerp(q1, 0.5));
    this.setWorld(a2, q1); this.setWorld(b1, q2);
    if (goal.rot) {
      const fd = d2.clone().normalize();
      const sw = new T.Quaternion().setFromUnitVectors(d20.clone().normalize().applyQuaternion(goal.rot), fd).multiply(goal.rot);
      this.setWorld(b2, names[0].startsWith('upperarm') ? q2.clone().slerp(sw, 0.6) : q2);
      this.setWorld(e, goal.rot);
    } else { this.setWorld(b2, q2); this.setWorld(e, q2); }
    return d1.normalize();
  }

  // Applique l'interpolation u (0..1) entre deux poses complètes.
  apply(a, b = a, u = 0, time = 0) {
    const L = (k) => mix3(a[k], b[k], u), id = this.id;
    this.lq.forEach((q) => q.identity());
    this.rootPos.copy(this.H[0]).add(V(L('pos')));
    this.lq[0].copy(bend([...a.rot].map((x, i) => mix(x, b.rot[i], u))).multiply(new T.Quaternion().setFromAxisAngle(Y, mix(a.roll, b.roll, u) * RAD)));
    const lum = L('lumbar'), tho = L('thorax'), nk = L('neck'), hd = L('head');
    for (const x of ['spine05', 'spine04', 'spine03']) this.lq[id[x]].copy(bend(lum, 1 / 3));
    for (const x of ['spine02', 'spine01']) this.lq[id[x]].copy(bend(tho, 1 / 2));
    for (const x of ['neck01', 'neck02']) this.lq[id[x]].copy(bend(nk, 1 / 2));
    for (const x of ['neck03', 'head']) this.lq[id[x]].copy(bend(hd, 1 / 2));
    this.lq[id.jaw].copy(bend([mix(a.jaw, b.jaw, u), 0, 0]));
    this.mesh.morphTargetInfluences[0] = mix(a.belly, b.belly, u);
    this.fk();

    const blend = (f, sa, sb) => {
      const g = f(sa); if (sa === sb || u === 0) return g;
      const h = f(sb);
      g.pos.lerp(h.pos, u); g.rot.slerp(h.rot, u); g.pole.normalize().lerp(h.pole.normalize(), u);
      return g;
    };
    for (const s of 'LR') {
      const k = 'leg' + s;
      this.limb([`upperleg01_${s}`, `upperleg02_${s}`, `lowerleg01_${s}`, `lowerleg02_${s}`, `foot_${s}`], blend((x) => this.legGoal(s, x), a[k], b[k]), Z);
      this.lq[id[`toe2-1_${s}`]].copy(bend([-mix(a[k].toes || 0, b[k].toes || 0, u), 0, 0])); this.fk();
    }
    // La main qui s'appuie sur l'autre bras se résout en dernier.
    const onArm = (x) => /arm|wrist|finger/.test(x.near || x.in || '');
    const order = onArm(a.armL) || onArm(b.armL) ? 'RL' : 'LR';
    for (const s of order) {
      const k = 'arm' + s, sg = s === 'L' ? 1 : -1, sh = L('shrug' + s);
      const names = [`upperarm01_${s}`, `upperarm02_${s}`, `lowerarm01_${s}`, `lowerarm02_${s}`, `wrist_${s}`];
      const E0 = this.H[id[names[2]]], S0 = this.H[id[names[0]]], W0 = this.H[id[names[4]]];
      const ax = W0.clone().sub(S0).normalize(), pole0 = E0.clone().sub(S0); pole0.addScaledVector(ax, -pole0.dot(ax));
      const girdle = (up, fw) => {
        this.lq[id[`clavicle_${s}`]].setFromEuler(new T.Euler(0, -sg * fw * 0.6 * RAD, sg * up * 0.7 * RAD));
        this.lq[id[`shoulder01_${s}`]].setFromEuler(new T.Euler(0, -sg * fw * 0.4 * RAD, sg * up * 0.3 * RAD));
        this.fk();
      };
      girdle(sh[0], sh[1]);
      const goal = () => blend((x) => this.armGoal(s, x, time), a[k], b[k]);
      for (let pass = 0; pass < 2; pass++) {
        const d = this.limb(names, goal(), pole0).applyQuaternion(this.Q[id.spine01].clone().invert());
        // L'omoplate accompagne le bras levé ou croisé devant.
        if (pass === 0) girdle(sh[0] + T.MathUtils.clamp((d.y + 0.15) * 32, 0, 32), sh[1] + T.MathUtils.clamp(d.z * 10 - sg * d.x * 12, -12, 20));
      }
      const c = mix(a[k].curl ?? 0.14, b[k].curl ?? 0.14, u), hx = this.hand[s].curl;
      for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) {
        const th = mix(a[k].thumb ?? a[k].curl ?? 0.14, b[k].thumb ?? b[k].curl ?? 0.14, u);
        const deg = (f === 1 ? th : c) * (f === 1 ? [0, 30, 24, 34][j] : [0, 78, 95, 60][j]);
        this.lq[id[`finger${f}-${j}_${s}`]].setFromAxisAngle(f === 1 ? this.hand[s].thumb : hx, deg * RAD);
      }
      this.fk();
    }
    this.bones[0].position.copy(this.rootPos);
    this.bones.forEach((x, i) => x.quaternion.copy(this.lq[i]));
  }
}

// --- symétrie : les gestes sont écrits pour le côté gauche ---
const flip = (v) => [-v[0], v[1], v[2]];
function mirrorLimb(s) {
  const o = { ...s };
  for (const k of ['at', 'touch', 'fingers', 'palm', 'pole', 'dir', 'up', 'ball']) if (o[k]) o[k] = flip(o[k]);
  if (o.hang) o.hang = [-o.hang[0], o.hang[1]];
  for (const k of ['in', 'near']) if (o[k]) o[k] = o[k].replace(/_([LR])$/, (_, c) => (c === 'L' ? '_R' : '_L'));
  return o;
}
export function mirror(p) {
  const o = { ...p };
  o.pos = flip(p.pos); o.roll = -p.roll;
  for (const k of ['rot', 'lumbar', 'thorax', 'neck', 'head']) o[k] = [p[k][0], -p[k][1], -p[k][2]];
  o.armL = mirrorLimb(p.armR); o.armR = mirrorLimb(p.armL);
  o.legL = mirrorLimb(p.legR); o.legR = mirrorLimb(p.legL);
  o.shrugL = p.shrugR; o.shrugR = p.shrugL;
  return o;
}
