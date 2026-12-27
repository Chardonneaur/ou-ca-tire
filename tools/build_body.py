#!/usr/bin/env python3
"""Convertit le corps MakeHuman (assets CC0) en assets/body.bin + assets/body.json.

Usage : python3 tools/build_body.py CHEMIN/VERS/makehuman/makehuman/data
Le dépôt source est https://github.com/makehumancommunity/makehuman
"""
import json, sys
from collections import defaultdict
from pathlib import Path
import numpy as np

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "assets"

# --- 1. Géométrie ---------------------------------------------------------
verts, faces, group = [], [], None
KEEP = {"body", "helper-l-eye", "helper-r-eye"}
for line in open(SRC / "3dobjs/base.obj"):
    p = line.split()
    if not p: continue
    if p[0] == "v": verts.append([float(x) for x in p[1:4]])
    elif p[0] == "g": group = p[1]
    elif p[0] == "f" and group in KEEP:
        faces.append([int(x.split("/")[0]) - 1 for x in p[1:]])
V = np.array(verts)

def add_target(name, w):
    for line in open(SRC / "targets/macrodetails" / f"{name}.target"):
        if line[0] == "#" or not line.strip(): continue
        i, *d = line.split()
        V[int(i)] += w * np.array([float(x) for x in d])

# Corps androgyne : moitié homme, moitié femme, origines mélangées, un peu tonique.
for g in ("male", "female"):
    add_target(f"universal-{g}-young-averagemuscle-averageweight", 0.5 * 0.65)
    add_target(f"universal-{g}-young-maxmuscle-averageweight", 0.5 * 0.35)
    for o in ("african", "asian", "caucasian"):
        add_target(f"{o}-{g}-young", 0.5 / 3)

# --- 2. Squelette réduit --------------------------------------------------
rig = json.load(open(SRC / "rigs/default.mhskel"))
W = json.load(open(SRC / "rigs/default_weights.mhw"))["weights"]
keep = ["root", "spine05", "spine04", "spine03", "spine02", "spine01",
        "neck01", "neck02", "neck03", "head", "jaw"]
for s in "LR":
    keep += [f"{b}.{s}" for b in ("clavicle", "shoulder01", "upperarm01", "upperarm02",
             "lowerarm01", "lowerarm02", "wrist", "upperleg01", "upperleg02",
             "lowerleg01", "lowerleg02", "foot", "toe2-1")]
    keep += [f"finger{f}-{k}.{s}" for f in range(1, 6) for k in (1, 2, 3)]

def nearest(b):
    if b.startswith("toe"): return "toe2-1" + b[-2:]
    while b not in keep: b = rig["bones"][b]["parent"]
    return b

order = []
def visit(b):
    if b in order: return
    p = rig["bones"][b]["parent"]
    if p: visit(nearest(p))
    order.append(b)
for b in keep: visit(b)
bi = {b: i for i, b in enumerate(order)}
J = {k: V[v].mean(0) for k, v in rig["joints"].items()}
head = {b: J[rig["bones"][b]["head"]] for b in order}
tail = {b: J[rig["bones"][b]["tail"]] for b in order}

w = np.zeros((len(V), len(order)))
for b, lst in W.items():
    k = bi[nearest(b)]
    for i, x in lst: w[int(i), k] += x

# --- 3. Triangles, compactage --------------------------------------------
tri = []
for f in faces:
    tri.append([f[0], f[1], f[2]])
    if len(f) == 4: tri.append([f[0], f[2], f[3]])
tri = np.array(tri)
used = np.unique(tri)
remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
T = remap[tri]; P = V[used].copy(); w = w[used]
w[w.sum(1) == 0, bi["head"]] = 1
n = len(P)

adj = defaultdict(set)
for a, b, c in T:
    adj[a] |= {b, c}; adj[b] |= {a, c}; adj[c] |= {a, b}

# Mannequin neutre : on lisse le buste.
bust = set()
for b in ("breast.L", "breast.R"):
    for i, x in W[b]:
        if x > 0.12 and remap[int(i)] >= 0: bust.add(remap[int(i)])
for _ in range(45):
    Q = P.copy()
    for i in bust: Q[i] = 0.4 * P[i] + 0.6 * P[list(adj[i])].mean(0)
    P = Q

for sg in (1, -1):
    c = [i for i in bust if P[i][0] * sg > 0]
    tip = P[max(c, key=lambda i: P[i][2])].copy()
    disc = [i for i in c if np.linalg.norm(P[i] - tip) < 0.42]  # décimètres
    for _ in range(500):
        for i in disc: P[i] = P[list(adj[i])].mean(0)

# Échelle en mètres, pieds au sol.
SC = 0.1
y0 = P[:, 1].min()
conv = lambda a: (np.asarray(a) - [0, y0, 0]) * SC
P = conv(P)
H = {b: conv(head[b]) for b in order}
TL = {b: conv(tail[b]) for b in order}

# --- 4. Zones cliquables --------------------------------------------------
Z = ["tete", "machoire", "nuque", "trapeze", "epaule", "omoplate", "pectoraux", "bras",
     "coude", "poignet", "main", "abdomen", "lombaires", "hanche", "fessier", "quadriceps",
     "ischios", "adducteurs", "genou", "tibia", "mollet", "cheville", "pied",
     "crane", "epaulearriere", "triceps", "avantbras", "avantbrasinterne", "pouce", "dorsales",
     "sacrum", "cotehanche", "creuxgenou", "talon", "voute", "orteils"]
# Normale de la paume : sépare le dessus et le dessous de l'avant-bras.
PALM = {}
for s in "LR":
    f = H[f"finger3-1.{s}"] - H[f"wrist.{s}"]
    m = np.cross(f, H[f"finger2-1.{s}"] - H[f"finger5-1.{s}"])
    if np.dot(m, TL[f"finger3-3.{s}"] - H[f"finger3-1.{s}"]) < 0: m = -m
    PALM[s] = m / np.linalg.norm(m)
zi = {z: i for i, z in enumerate(Z)}
N = np.zeros_like(P)
fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
for k in range(3): np.add.at(N, T[:, k], fn)
N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
dom = w.argmax(1)

def param(p, a, b):
    d = b - a
    return float(np.dot(p - a, d) / np.dot(d, d))

region = np.zeros(n, int)
for i in range(n):
    x, y, z = P[i]; s = "L" if x >= 0 else "R"; ax = abs(x)
    b = order[dom[i]]; base = b.split(".")[0]
    sh, el, wr = H[f"upperarm01.{s}"], H[f"lowerarm01.{s}"], H[f"wrist.{s}"]
    hip, kn, an = H[f"upperleg01.{s}"], H[f"lowerleg01.{s}"], H[f"foot.{s}"]
    back = N[i][2] < 0
    if base in ("head", "jaw"):
        chin = H["head"][1]
        if base == "jaw" or (y < chin + 0.045 and z > H["head"][2] + 0.03): r = "machoire"
        elif y < chin + 0.02 and z < H["head"][2] - 0.035: r = "nuque"
        else: r = "crane" if z < H["head"][2] - 0.015 else "tete"
    elif base.startswith("neck"): r = "nuque"
    elif base.startswith("finger") or base == "wrist":
        r = "pouce" if base.startswith("finger1") else "poignet" if np.linalg.norm(P[i] - wr) < 0.035 else "main"
    elif base.startswith("lowerarm"):
        t = param(P[i], el, wr); r = "coude" if t < 0.16 else "avant" if t < 0.82 else "poignet"
        if r == "avant": r = "avantbrasinterne" if np.dot(N[i], PALM[s]) > 0 else "avantbras"
    elif base.startswith("upperarm"):
        t = param(P[i], sh, el); r = "epaule" if t < 0.33 else "bras" if t < 0.85 else "coude"
        if back: r = {"epaule": "epaulearriere", "bras": "triceps"}.get(r, r)
    elif base in ("foot", "toe2-1"):
        toe = H[f"toe2-1.{s}"]
        r = "cheville" if y > an[1] - 0.012 else "talon" if z < an[2] + 0.005 else \
            "orteils" if z > toe[2] + 0.012 else "voute" if N[i][1] < -0.35 else "pied"
    elif base.startswith("lowerleg"):
        t = param(P[i], kn, an)
        r = ("creuxgenou" if back else "genou") if t < 0.13 else "cheville" if t > 0.88 else ("mollet" if N[i][2] < 0.15 else "tibia")
    elif base.startswith("upperleg") and param(P[i], hip, kn) > 0.2:
        t = param(P[i], hip, kn)
        inner = N[i][0] * (1 if s == "L" else -1) < -0.72
        outer = N[i][0] * (1 if s == "L" else -1) > 0.8
        r = ("creuxgenou" if back else "genou") if t > 0.88 else "cotehanche" if outer and t < 0.45 else "adducteurs" if inner else "ischios" if back else "quadriceps"
    else:  # tronc et bassin
        waist, crotch = H["spine04"][1], hip[1] - 0.09
        clav = H[f"clavicle.{s}"]
        if y < waist + 0.005:
            r = "fessier" if back and y < waist - 0.035 else "lombaires" if back else \
                "hanche" if (ax > 0.075 or y < hip[1] + 0.02) else "abdomen"
        elif back:
            r = "lombaires" if y < H["spine02"][1] - 0.02 else "omoplate"
            if y > sh[1] + 0.012: r = "trapeze"
        else:
            r = "abdomen" if y < H["spine02"][1] + 0.0 else "pectoraux"
            if y > clav[1] + 0.012: r = "trapeze"
        if back and r == "omoplate" and ax < 0.04: r = "dorsales"
        if back and r == "lombaires" and y > H["spine03"][1] + 0.03: r = "dorsales"
        if back and y < waist - 0.01 and y > hip[1] - 0.01 and ax < 0.062: r = "sacrum"
        if r in ("fessier", "hanche", "lombaires") and N[i][0] * (1 if s == "L" else -1) > 0.8 and y < waist: r = "cotehanche"
        if ax > abs(sh[0]) - 0.012 and y > H["spine02"][1] + .05: r = "epaulearriere" if back else "epaule"
    region[i] = zi[r]

# Lissage majoritaire des frontières.
for _ in range(4):
    new = region.copy()
    for i in range(n):
        c = np.bincount([region[j] for j in adj[i]] + [region[i]], minlength=len(Z))
        if c.max() > c[region[i]]: new[i] = c.argmax()
    region = new

# --- 5. Export -------------------------------------------------------------
top = np.argsort(-w, axis=1)[:, :4]
tw = np.take_along_axis(w, top, 1); tw /= tw.sum(1, keepdims=True)
q = np.round(tw * 255).astype(int); q[:, 0] += 255 - q.sum(1)
bin_ = (P.astype("<f4").tobytes() + T.astype("<u2").tobytes() + top.astype("u1").tobytes()
        + q.astype("u1").tobytes() + region.astype("u1").tobytes())
OUT.mkdir(exist_ok=True)
(OUT / "body.bin").write_bytes(bin_)
rnd = lambda a: [round(float(v), 5) for v in a]
json.dump({"vertices": n, "triangles": len(T), "zones": Z,
           "bones": [{"name": b.replace(".", "_"),
                      "parent": -1 if not rig["bones"][b]["parent"] else bi[nearest(rig["bones"][b]["parent"])],
                      "head": rnd(H[b]), "tail": rnd(TL[b])} for b in order]},
          open(OUT / "body.json", "w"), separators=(",", ":"))
print(n, "sommets", len(T), "triangles", len(order), "os", "taille", P[:, 1].max(), len(bin_) // 1024, "Ko")
for z in Z: print(z, int((region == zi[z]).sum()), end="  ")
print()
for b in order:
    if not b.startswith("finger") and not b.endswith(".R"): print(b, rnd(H[b]))
