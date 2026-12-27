# Où ça tire ?

Un corps humain en 3D : on clique sur l'endroit douloureux, et le corps montre en animation les gestes qui aident à relâcher la tension.

- 113 zones anatomiques fines, avec distinction gauche / droite et marquage du point exact cliqué
- 66 gestes animés, étape par étape, avec durée, sensation attendue, erreur à éviter et version plus facile
- pour chaque zone, les signes qui doivent faire consulter ou appeler le 15
- fonctionne sur ordinateur et mobile, au clavier via la liste des zones
- aucun suivi, aucune donnée envoyée, aucun service externe

> Ces informations sont générales et ne remplacent pas un avis médical. Les contenus n'ont pas encore été relus par un professionnel de santé.

## Lancer en local

Aucune compilation, il faut juste un serveur de fichiers :

    python3 -m http.server 8000

puis ouvrir <http://localhost:8000>.

## Mettre en ligne avec GitHub Pages

Dans le dépôt : **Settings → Pages → Deploy from a branch → `main` / `(root)`**. Avec un compte GitHub gratuit, le dépôt doit être public.

## Modifier le contenu

| Fichier | Contenu |
| --- | --- |
| `js/precis.js` | zones fines : noms, gestes proposés, repères |
| `js/zones.js` | régions et signes d'alerte |
| `js/exercises.js` | gestes : consignes, durées, poses clés |
| `js/details.js` | précisions par geste et sources consultées |
| `js/rig.js` | squelette et cinématique inverse |
| `js/props.js` | chaise, tapis, mur, balle |
| `js/app.js` | interface, caméra, clic sur le corps |
| `tools/build_body.py` | régénère le corps à partir de MakeHuman |

Les gestes sont écrits pour le côté gauche ; l'application les inverse pour le côté droit. Chaque zone et chaque geste ont leur adresse, par exemple `#rotule-g/demi-squat`.

Contrôles (paquet `playwright` nécessaire) :

    node tools/contacts.mjs http://localhost:8000/          # mains, pieds et sol
    node tools/check.mjs http://localhost:8000/ captures    # images de chaque geste

## Licences

Code : MIT. Corps 3D : dérivé des assets [MakeHuman](https://github.com/makehumancommunity/makehuman), CC0. [three.js](https://threejs.org) : MIT. Police Bricolage Grotesque : SIL OFL 1.1.
