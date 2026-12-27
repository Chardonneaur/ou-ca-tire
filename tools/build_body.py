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

def normals(P, T):
    N = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for k in range(3): np.add.at(N, T[:, k], f)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
# Les normales du maillage d'origine sont interpolées : la peau reste lisse après découpe.
NS = normals(P, T)
# Maillage affiné : on coupe les arêtes longues (tronc, membres) pour des zones nettes.
for _ in range(4):
    mid, tris, extraP, extraw, extraN = {}, [], [], [], []
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if np.linalg.norm(P[a] - P[b]) < 0.0135: return None
        if k not in mid:
            mid[k] = len(P) + len(extraP); extraP.append((P[a] + P[b]) / 2); extraw.append((w[a] + w[b]) / 2); extraN.append((NS[a] + NS[b]) / 2)
        return mid[k]
    for t in T:
        a, b, c = (int(v) for v in t)
        m = [cut(a, b), cut(b, c), cut(c, a)]; k = sum(v is not None for v in m)
        if k == 0: tris.append((a, b, c)); continue
        if k == 3: ab, bc, ca = m; tris += [(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)]; continue
        while m[0] is None or (k == 2 and m[1] is None): a, b, c = b, c, a; m = m[1:] + m[:1]
        if k == 1: tris += [(a, m[0], c), (m[0], b, c)]
        else: tris += [(m[0], b, m[1]), (a, m[0], m[1]), (a, m[1], c)]
    if not extraP: break
    P = np.vstack([P, extraP]); w = np.vstack([w, extraw]); NS = np.vstack([NS, extraN]); T = np.array(tris)
n = len(P); assert n < 65536
adj = defaultdict(set)
for a, b, c in T:
    adj[a] |= {b, c}; adj[b] |= {a, c}; adj[c] |= {a, b}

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
        if base == "jaw" or (y < chin + 0.06 and z > H["head"][2] + 0.03): r = "machoire"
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

# Zones fines : dans chaque région, on rattache chaque point au repère le plus proche.
v = lambda *a: np.array(a, float)
SH, EL, WR, HIP, KN, AN = (H[b + ".L"] for b in ("upperarm01", "lowerarm01", "wrist", "upperleg01", "lowerleg01", "foot"))
DORS = -PALM["L"]; RAD = H["finger2-1.L"] - H["finger5-1.L"]; RAD = RAD / np.linalg.norm(RAD)
OUTARM = v(0.74, 0.67, 0)
th = lambda t, x, z: HIP + (KN - HIP) * t + v(x, 0, z)
sn = lambda t, x, z: KN + (AN - KN) * t + v(x, 0, z)
ua = lambda t, o, z: SH + (EL - SH) * t + OUTARM * o + v(0, 0, z)
fa = lambda t, d, r: EL + (WR - EL) * t + DORS * d + RAD * r
fg = lambda k: (H[f"finger{k}-2.L"] + H[f"finger{k}-3.L"]) / 2
REPERES = {
 "tete": {"front": v(0, 1.605, .15), "tempe": v(.072, 1.585, .07), "sommet": v(0, 1.67, .03), "articulationmachoire": v(.068, 1.528, .055), "oreille": v(.085, 1.55, .025)},
 "crane": {"occiput": v(.035, 1.535, -.055), "arrieretete": v(0, 1.62, -.07)},
 "machoire": {"oeil": v(.033, 1.562, .125), "pommette": v(.03, 1.525, .13), "masseter": v(.055, 1.495, .075), "menton": v(0, 1.468, .115)},
 "nuque": {"cervicales": v(0, 1.47, -.05), "cotecou": v(.06, 1.46, .0), "avantcou": v(.03, 1.45, .07)},
 "trapeze": {"basnuque": v(0, 1.395, -.07), "trapezecou": v(.055, 1.405, -.03), "trapezeepaule": v(.115, 1.37, -.03), "clavicule": v(.08, 1.36, .05)},
 "epaule": {"epauleavant": v(.155, 1.29, .075), "pointeepaule": v(.175, 1.365, .02), "deltoide": v(.225, 1.29, .035)},
 "epaulearriere": {"epauledos": v(.18, 1.33, -.04), "aisselle": v(.165, 1.235, -.05)},
 "omoplate": {"anglescapula": v(.07, 1.335, -.09), "bordscapula": v(.055, 1.26, -.1), "corpsscapula": v(.115, 1.275, -.09), "pointescapula": v(.095, 1.185, -.095), "grandorsal": v(.145, 1.14, -.05)},
 "dorsales": {"dorsalhaut": v(0, 1.29, -.09), "dorsalmilieu": v(0, 1.18, -.1), "dorsalbas": v(0, 1.075, -.09), "cotesarriere": v(.09, 1.07, -.07)},
 "pectoraux": {"sternum": v(0, 1.25, .1), "pectoralhaut": v(.085, 1.315, .07), "pectoralaisselle": v(.145, 1.255, .06), "pectoralbas": v(.08, 1.19, .11), "cotes": v(.155, 1.13, .04)},
 "abdomen": {"diaphragme": v(0, 1.08, .1), "nombril": v(0, .99, .1), "obliques": v(.125, 1.02, .05)},
 "lombaires": {"lombairescolonne": v(0, 1.0, -.07), "lombairesmuscles": v(.05, 1.0, -.075), "carrelombes": v(.115, 1.0, -.03)},
 "sacrum": {"sacrumcentre": v(0, .905, -.1), "sacroiliaque": v(.05, .92, -.09)},
 "hanche": {"basventre": v(0, .9, .09), "psoas": v(.09, .935, .08), "aine": v(.07, .85, .08), "tfl": v(.145, .875, .06)},
 "cotehanche": {"creteiliaque": v(.15, .94, 0), "trochanter": v(.18, .85, 0), "bandelettehaut": v(.185, .75, .02)},
 "fessier": {"fessierhaut": v(.09, .925, -.1), "piriforme": v(.085, .86, -.13), "plifesse": v(.085, .765, -.11)},
 "quadriceps": {"cuissehaut": th(.27, 0, .09), "cuissemilieu": th(.55, 0, .09), "vasteexterne": th(.6, .08, .04), "vasteinterne": th(.8, -.05, .06)},
 "ischios": {"ischioshaut": th(.25, 0, -.09), "ischiosexterne": th(.6, .045, -.07), "ischiosinterne": th(.6, -.045, -.07)},
 "adducteurs": {"adducteurhaut": th(.22, -.07, .02), "adducteurbas": th(.6, -.07, .02)},
 "genou": {"rotule": KN + v(0, .012, .065), "tendonrotulien": KN + v(0, -.045, .06), "genouinterne": KN + v(-.055, 0, .01), "genouexterne": KN + v(.055, 0, .01)},
 "creuxgenou": {"creuxgenoucentre": KN + v(-.025, 0, -.05), "creuxgenouexterne": KN + v(.035, 0, -.05)},
 "tibia": {"tibial": sn(.35, .035, .05), "tibiainterne": sn(.5, -.04, .03), "tibiabas": sn(.8, 0, .045)},
 "mollet": {"jumeauinterne": sn(.32, -.04, -.05), "jumeauexterne": sn(.32, .045, -.05), "soleaire": sn(.72, 0, -.05)},
 "cheville": {"chevilleavant": AN + v(0, .02, .05), "chevilleexterne": AN + v(.04, 0, -.0), "chevilleinterne": AN + v(-.04, .005, .0), "achille": AN + v(0, .02, -.05)},
 "talon": {"talondessous": v(AN[0], 0, AN[2] - .02), "talonarriere": v(AN[0], .045, AN[2] - .06)},
 "voute": {"vouteinterne": v(AN[0] - .015, .01, .085), "bordpied": v(AN[0] + .035, 0, .075), "avantpied": v(AN[0], 0, .16)},
 "pied": {"coupied": v(AN[0], .075, .075), "dessusavantpied": v(AN[0], .045, .14)},
 "orteils": {"grosorteil": TL["toe2-1.L"] * 0 + v(AN[0] - .03, .02, .2), "petitsorteils": v(AN[0] + .025, .02, .185)},
 "bras": {"bicepshaut": ua(.42, 0, .05), "bicepsbas": ua(.75, 0, .05)},
 "triceps": {"tricepshaut": ua(.42, 0, -.05), "tricepsbas": ua(.75, 0, -.05)},
 "coude": {"epicondyle": EL + OUTARM * .042, "epitrochlee": EL - OUTARM * .042, "olecrane": EL + v(.01, -.01, -.045), "plicoude": EL + v(-.0, .0, .045)},
 "avantbras": {"extenseurshaut": fa(.3, .04, 0), "extenseursbas": fa(.68, .03, 0)},
 "avantbrasinterne": {"flechisseurshaut": fa(.3, -.04, 0), "flechisseursbas": fa(.68, -.03, 0)},
 "poignet": {"poignetdessus": WR + DORS * .025, "canalcarpien": WR - DORS * .025, "poignetpouce": WR + RAD * .03, "poignetauriculaire": WR - RAD * .03},
 "main": {"paume": WR * .4 + H["finger3-1.L"] * .6 - DORS * .02, "dosmain": WR * .4 + H["finger3-1.L"] * .6 + DORS * .02},
 "pouce": {"basepouce": H["finger1-1.L"], "boutpouce": H["finger1-3.L"]},
}
FINES = [f for r in Z for f in REPERES[r]] + ["index", "majeur", "annulaire", "auriculaire"]
fi = {f: i for i, f in enumerate(FINES)}
fine = np.zeros(n, int)
FINGER = {"2": "index", "3": "majeur", "4": "annulaire", "5": "auriculaire"}
for i in range(n):
    p = P[i] * [1 if P[i][0] >= 0 else -1, 1, 1]
    b = order[w[i].argmax()]
    c = REPERES[Z[region[i]]]
    r = min(c, key=lambda k: np.linalg.norm(p - c[k]))
    if Z[region[i]] == "main" and b.startswith("finger") and b[6] in FINGER: r = FINGER[b[6]]
    fine[i] = fi[r]
for _ in range(2):
    new = fine.copy()
    for i in range(n):
        c = np.bincount([fine[j] for j in adj[i]] + [fine[i]], minlength=len(FINES))
        if c.max() > c[fine[i]]: new[i] = c.argmax()
    fine = new

# --- 5. Export -------------------------------------------------------------
top = np.argsort(-w, axis=1)[:, :4]
tw = np.take_along_axis(w, top, 1); tw /= tw.sum(1, keepdims=True)
q = np.round(tw * 255).astype(int); q[:, 0] += 255 - q.sum(1)
bin_ = (P.astype("<f4").tobytes() + T.astype("<u2").tobytes() + top.astype("u1").tobytes()
        + q.astype("u1").tobytes() + fine.astype("u1").tobytes()
        + np.round(NS / (np.linalg.norm(NS, axis=1, keepdims=True) + 1e-12) * 127).astype("i1").tobytes())
OUT.mkdir(exist_ok=True)
(OUT / "body.bin").write_bytes(bin_)
rnd = lambda a: [round(float(v), 5) for v in a]
json.dump({"vertices": n, "triangles": len(T), "zones": FINES,
           "bones": [{"name": b.replace(".", "_"),
                      "parent": -1 if not rig["bones"][b]["parent"] else bi[nearest(rig["bones"][b]["parent"])],
                      "head": rnd(H[b]), "tail": rnd(TL[b])} for b in order]},
          open(OUT / "body.json", "w"), separators=(",", ":"))
print(n, "sommets", len(T), "triangles", len(order), "os", "taille", P[:, 1].max(), len(bin_) // 1024, "Ko")
for z in FINES: print(z, int((fine == fi[z]).sum()), end="  ")
print()
for b in order:
    if not b.startswith("finger") and not b.endswith(".R"): print(b, rnd(H[b]))
