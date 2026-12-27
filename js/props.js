// Accessoires de la scène : chaise, tapis, mur, montant de porte, balle.
import * as T from '../vendor/three.js';

const mat = (c, r = 0.85) => new T.MeshStandardMaterial({ color: c, roughness: r });
const WOOD = mat(0xa9825c), PAD = mat(0x3f6a6b), WALL = mat(0xbfcfca, 1), MAT = mat(0x4d7d7a, 1), BALL = mat(0xd8dc4a, 0.9);

function box(g, w, h, d, x, y, z, m) {
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
const MAKE = {
  chair(g) {
    box(g, 0.44, 0.05, 0.42, 0, 0.415, 0, PAD);
    for (const x of [-0.19, 0.19]) for (const z of [-0.18, 0.18]) box(g, 0.035, 0.39, 0.035, x, 0.195, z, WOOD);
    for (const x of [-0.19, 0.19]) box(g, 0.035, 0.44, 0.03, x, 0.65, -0.215, WOOD);
    box(g, 0.44, 0.09, 0.03, 0, 0.815, -0.215, WOOD); box(g, 0.38, 0.05, 0.02, 0, 0.64, -0.215, WOOD);
  },
  mat(g) { box(g, 0.85, 0.012, 2.1, 0, -0.002, 0, MAT); },
  wall(g) { box(g, 1.5, 2.1, 0.06, 0, 1.05, -0.03, WALL).castShadow = false; },
  post(g) { box(g, 0.09, 2.1, 0.14, 0, 1.05, 0.13, WOOD); },
  towel(g) { box(g, 0.2, 0.008, 0.3, 0, 0.0, 0, PAD); },
  roll(g) {
    const o = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.24, 24), PAD);
    o.rotation.z = Math.PI / 2; o.position.y = 0.035; o.castShadow = o.receiveShadow = true; g.add(o);
  },
  ball(g) {
    const o = new T.Mesh(new T.SphereGeometry(0.033, 24, 16), BALL);
    o.castShadow = true; g.add(o);
  },
};
export function makeProp(p, flip) {
  const g = new T.Group(); MAKE[p.type](g);
  const at = p.at || (p.type === 'chair' ? [0, 0, -0.03] : [0, 0, 0]), s = flip ? -1 : 1;
  g.position.set(at[0] * s, at[1], at[2]);
  g.rotation.y = (p.turn || 0) * s * Math.PI / 180;
  g.userData = p; return g;
}
