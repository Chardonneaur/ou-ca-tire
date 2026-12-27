// Bibliothèque de gestes. Tout est écrit pour soulager le côté GAUCHE ; l'application inverse au besoin.
// Une image clé = { t: durée de transition (s), hold: durée de maintien (s), say: consigne, ...pose }.
// Les durées de l'animation sont raccourcies : la durée réelle à respecter est dans `dose`.
import { REST } from './rig.js';

const pose = (...o) => Object.assign({}, ...o);

// --- postures de départ ---
const DEBOUT = pose(REST);
const thigh = (sg) => ({ touch: [sg * 0.115, 0.62, 0.14], fingers: [-sg * 0.25, -1, 0], pole: [sg * 0.8, -0.3, -1], curl: 0.1 });
const ASSIS = pose(REST, {
  pos: [0, -0.33, 0], armL: thigh(1), armR: thigh(-1),
  legL: { at: [0.13, 0, 0.4] }, legR: { at: [-0.13, 0, 0.4] },
});
const floorHand = (sg, z = 0.42) => ({ at: [sg * 0.17, 0.036, z], palm: [0, -1, 0], fingers: [0, 0, 1], pole: [sg * 0.5, 0, -1], curl: 0 });
const kneel = (sg, z = -0.47) => ({ at: [sg * 0.1, 0.055, z], ankle: 1, dir: [0, -0.12, -1], up: [0, -1, 0.1], pole: [0, -1, 0.6] });
const QUATRE = pose(REST, {
  pos: [0, -0.36, 0], rot: [79, 0, 0], neck: [-2, 0, 0], head: [-6, 0, 0],
  armL: floorHand(1), armR: floorHand(-1), legL: kneel(1), legR: kneel(-1),
});
const floorSide = (sg) => ({ at: [sg * 0.36, 0.045, -0.12], palm: [0, -1, 0], fingers: [sg * 0.25, 0, 1], pole: [sg, 0, -0.3], curl: 0.08 });
const DOS = pose(REST, {
  pos: [0, -0.84, 0], rot: [-90, 0, 0], neck: [6, 0, 0], armL: floorSide(1), armR: floorSide(-1),
  legL: { at: [0.11, 0, 0.36], pole: [0, 1, 0.3] }, legR: { at: [-0.11, 0, 0.36], pole: [0, 1, 0.3] },
});
const SOL = pose(REST, { pos: [0, -0.77, 0], armL: thigh(1), armR: thigh(-1) });

const CHAISE = { type: 'chair' };
const TAPIS = { type: 'mat' };

export const EXERCISES = {
  // ------------------------------------------------------------------ cou, tête
  'rentrer-menton': {
    nom: 'Le double menton', dose: '10 répétitions, 5 s chacune', but: 'Redresse la nuque et détend les muscles à la base du crâne.',
    cam: [78, 4, 1.7, [0, 1.0, 0.05]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.2, hold: 0.6, say: 'Assis bien droit, regard à l’horizontale.', neck: [14, 0, 0], head: [-14, 0, 0] },
      { t: 1.6, hold: 2.4, say: 'Reculez la tête sans la baisser, comme pour faire un double menton. Tenez 5 s.', neck: [-13, 0, 0], head: [17, 0, 0], thorax: [-4, 0, 0] },
      { t: 1.4, hold: 0.5, say: 'Relâchez doucement.', neck: [2, 0, 0], head: [-2, 0, 0] },
    ],
  },
  'oreille-epaule': {
    nom: 'L’oreille vers l’épaule', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire le trapèze supérieur et le côté du cou.',
    cam: [8, 6, 1.8, [0, 1.0, 0]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.7, say: 'Assis droit, laissez pendre le bras du côté douloureux.', armL: { hang: [0.1, 0.02] } },
      { t: 1.8, hold: 0.8, say: 'Inclinez la tête du côté opposé, sans tourner le visage.', armL: { hang: [0.1, 0.02] }, neck: [0, 0, -18], head: [0, 0, -10], shrugL: [-5, 0] },
      { t: 1.6, hold: 3.5, say: 'Posez la main sur la tête : son poids suffit, ne tirez pas. Respirez.', armL: { hang: [0.12, 0.02] }, neck: [0, 0, -26], head: [0, 0, -14], shrugL: [-8, 0],
        armR: { touch: [0.05, 1.64, 0.03], fingers: [1, -0.35, 0], pole: [-1, 0.25, 0.1], curl: 0.12 } },
    ],
  },
  'regard-aisselle': {
    nom: 'Le nez vers l’aisselle', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire l’élévateur de la scapula, souvent en cause dans le torticolis.',
    cam: [-28, 8, 1.8, [0, 1.0, 0.03]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.6, say: 'Assis droit, épaules basses.', armL: { hang: [0.1, 0.02] } },
      { t: 1.6, hold: 0.7, say: 'Tournez la tête à 45° du côté opposé à la douleur.', armL: { hang: [0.1, 0.02] }, neck: [0, -22, 0], head: [0, -22, 0] },
      { t: 1.8, hold: 3.5, say: 'Baissez le nez vers l’aisselle, la main posée derrière la tête. Tenez sans forcer.', armL: { hang: [0.12, 0] }, neck: [22, -20, -8], head: [18, -18, -4],
        armR: { touch: [0.0, 1.62, -0.05], fingers: [0.55, 0, -1], pole: [-1, 0.5, 0.5], curl: 0.12 } },
    ],
  },
  'massage-occiput': {
    nom: 'Massage de la base du crâne', dose: '1 à 2 min', but: 'Relâche les muscles sous-occipitaux, impliqués dans les maux de tête de tension.',
    cam: [155, 10, 1.45, [0, 1.12, 0]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.3, say: 'Placez le bout des doigts dans le creux sous le crâne, de chaque côté de la nuque.', neck: [6, 0, 0], head: [2, 0, 0], ...tips([0.035, 1.505, -0.06], [-1, 0.45, 0], 0) },
      { t: 0.5, hold: 4, say: 'Faites de petits cercles lents en appuyant modérément.', neck: [9, 0, 0], head: [3, 0, 0], ...tips([0.035, 1.505, -0.06], [-1, 0.45, 0], 0.008) },
      { t: 1, hold: 4, say: 'Écartez peu à peu les doigts vers l’arrière des oreilles.', neck: [9, 0, 0], head: [5, 0, 0], ...tips([0.062, 1.525, -0.035], [-1, 0.45, 0], 0.008) },
    ],
  },
  'massage-tempes': {
    nom: 'Massage des tempes', dose: '1 min, puis une pause', but: 'Détend les muscles temporaux, sollicités quand on serre les dents.',
    cam: [18, 4, 1.4, [0, 1.15, 0.05]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.4, say: 'Posez deux doigts sur chaque tempe, mâchoire relâchée.', jaw: 3, ...tips([0.068, 1.575, 0.075], [-0.3, 1, -0.4], 0) },
      { t: 0.5, hold: 5, say: 'Massez en petits cercles, vers l’arrière.', jaw: 3, ...tips([0.068, 1.575, 0.075], [-0.3, 1, -0.4], 0.008) },
      { t: 1, hold: 3.5, say: 'Remontez vers le cuir chevelu en soufflant lentement.', jaw: 3, ...tips([0.066, 1.605, 0.055], [-0.3, 1, -0.4], 0.008) },
    ],
  },
  'massage-machoire': {
    nom: 'Massage de la joue', dose: '1 min, 2 à 3 fois par jour', but: 'Relâche le masséter, le muscle qui serre les dents.',
    cam: [22, 0, 1.35, [0, 1.12, 0.05]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.5, say: 'Bout des doigts sur l’angle de la mâchoire, dents desserrées.', jaw: 3, ...tips([0.058, 1.515, 0.075], [-0.2, 1, 0.1], 0) },
      { t: 0.5, hold: 4.5, say: 'Massez en cercles sur le muscle, entre la pommette et la mâchoire.', jaw: 5, ...tips([0.058, 1.52, 0.08], [-0.2, 1, 0.1], 0.007) },
      { t: 1.6, hold: 1.4, say: 'Glissez vers le bas en laissant la bouche s’entrouvrir.', jaw: 13, ...tips([0.052, 1.502, 0.085], [-0.2, 1, 0.1], 0) },
    ],
  },
  'ouverture-machoire': {
    nom: 'Ouverture contrôlée', dose: '10 répétitions lentes', but: 'Redonne de la mobilité à l’articulation de la mâchoire.',
    cam: [35, 0, 1.3, [0, 1.13, 0.05]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1, hold: 1, say: 'Langue collée au palais, juste derrière les dents du haut.', jaw: 0 },
      { t: 2.2, hold: 1.2, say: 'Ouvrez lentement sans décoller la langue, bien dans l’axe.', jaw: 15 },
      { t: 2, hold: 0.6, say: 'Refermez sans serrer les dents.', jaw: 1 },
    ],
  },

  // ------------------------------------------------------------------ épaules, haut du dos
  'cercles-epaules': {
    nom: 'Les cercles d’épaules', dose: '10 tours en arrière', but: 'Détend les trapèzes et remet les omoplates en mouvement.',
    cam: [32, 6, 2.6, [0, 1.0, 0]], base: DEBOUT,
    frames: [
      { t: 0.8, hold: 0.1, say: 'Avancez légèrement les épaules.', ...both('shrug', [2, 14]) },
      { t: 0.8, hold: 0.3, say: 'Montez-les vers les oreilles en inspirant.', ...both('shrug', [24, 5]) },
      { t: 0.8, hold: 0.1, say: 'Tirez-les vers l’arrière, omoplates serrées.', ...both('shrug', [10, -20]), thorax: [-5, 0, 0] },
      { t: 1, hold: 0.5, say: 'Laissez-les redescendre en soufflant.', ...both('shrug', [-7, -8]) },
    ],
  },
  'bras-croise': {
    nom: 'Le bras croisé', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire l’arrière de l’épaule.',
    cam: [10, 8, 2.1, [0, 1.15, 0]], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.5, say: 'Tendez le bras devant vous, à hauteur de poitrine.', armL: { at: [0.16, 1.27, 0.58], fingers: [0, 0, 1], palm: [-1, 0, 0], pole: [0.5, -1, 0] } },
      { t: 1.6, hold: 0.5, say: 'Amenez-le en travers de la poitrine, épaule basse.', armL: { at: [-0.33, 1.27, 0.33], fingers: [-1, 0, 0.35], palm: [0, 0, -1], pole: [0.3, -1, 0.5] } },
      { t: 1.4, hold: 3.5, say: 'Avec l’autre main, rapprochez le coude de vous. Tenez.', armL: { at: [-0.37, 1.28, 0.24], fingers: [-1, 0, 0.1], palm: [0, 0, -1], pole: [0.3, -1, 0.5] },
        armR: { near: 'lowerarm01_L', at: [0, 0, 0], ...elbowGrab(), pole: [-0.6, -1, 0.3] } },
    ],
  },
  'pendule': {
    nom: 'Le pendule', dose: '1 min dans chaque sens', lateral: true, but: 'Mobilise l’épaule sans effort, utile quand lever le bras fait mal.',
    cam: [62, 8, 2.7, [0, 0.8, 0.2]], props: [{ type: 'chair', at: [-0.2, 0, 0.62], turn: 0 }], base: pose(DEBOUT, {
      pos: [0, -0.03, -0.12], rot: [38, 0, 0], lumbar: [14, 0, 0], thorax: [8, 0, 0], neck: [-6, 0, 0],
      legL: { at: [0.12, 0, -0.18] }, legR: { at: [-0.12, 0, 0.12] },
      armR: { at: [-0.2, 0.875, 0.36], palm: [0, -1, 0], fingers: [0, -0.2, 1], pole: [-1, 0.2, -0.3], curl: 0.35 },
    }),
    frames: [
      { t: 1, hold: 0.3, say: 'Penché en avant, en appui sur un dossier, laissez pendre le bras.', armL: { hang: [0.02, 0.02] } },
      { t: 0.7, say: 'Dessinez de petits cercles avec le bras, sans contracter l’épaule.', armL: { hang: [0.03, 0.14] } },
      { t: 0.7, armL: { hang: [0.13, 0.02] } },
      { t: 0.7, armL: { hang: [0.03, -0.1] } },
      { t: 0.7, armL: { hang: [-0.07, 0.02] } },
      { t: 0.7, armL: { hang: [0.03, 0.14] } },
      { t: 0.7, armL: { hang: [0.13, 0.02] } },
      { t: 0.7, armL: { hang: [0.03, -0.1] } },
    ],
  },
  'etirement-porte': {
    nom: 'Le cadre de porte', dose: '3 fois 30 s', lateral: true, but: 'Ouvre la poitrine et l’avant de l’épaule.',
    cam: [-24, 6, 2.9, [0.1, 1.0, 0]], props: [{ type: 'post', at: [0.47, 0, 0.09] }], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.8, say: 'Avant-bras contre le cadre de porte, coude à hauteur d’épaule.', armL: forearmWall() },
      { t: 1.8, hold: 0.8, say: 'Avancez d’un pas, le bras reste en place.', pos: [0, -0.02, 0.1], armL: forearmWall(), legR: { at: [-0.11, 0, 0.27] }, legL: { at: [0.11, 0, -0.04] } },
      { t: 1.6, hold: 3.5, say: 'Tournez doucement le buste à l’opposé. Tenez en respirant.', pos: [0, -0.02, 0.11], rot: [0, -14, 0], lumbar: [0, -8, 0], thorax: [0, -14, 0], armL: forearmWall(), legR: { at: [-0.11, 0, 0.27] }, legL: { at: [0.11, 0, -0.04] } },
    ],
  },
  'mains-dos': {
    nom: 'Les mains derrière le dos', dose: '3 fois 20 s', but: 'Ouvre la poitrine et rapproche les omoplates.',
    cam: [118, 8, 2.4, [0, 1.05, 0]], base: DEBOUT,
    frames: [
      { t: 1.6, hold: 0.7, say: 'Joignez les mains derrière le bas du dos.', ...behind(0.86, -0.22) },
      { t: 1.6, hold: 0.8, say: 'Serrez les omoplates, épaules basses.', ...behind(0.86, -0.25), ...both('shrug', [-4, -16]), thorax: [-6, 0, 0] },
      { t: 1.6, hold: 3, say: 'Éloignez les mains du dos, poitrine ouverte. Ne cambrez pas les reins.', ...behind(0.94, -0.37), ...both('shrug', [-4, -20]), thorax: [-12, 0, 0], neck: [-3, 0, 0] },
    ],
  },
  'chat-vache': {
    nom: 'Le chat et la vache', dose: '10 allers-retours lents', but: 'Assouplit toute la colonne, du bassin à la nuque.',
    cam: [72, 10, 2.5, [0, 0.4, 0.02]], props: [TAPIS], base: QUATRE,
    frames: [
      { t: 1.2, hold: 0.4, say: 'À quatre pattes, mains sous les épaules, genoux sous les hanches.' },
      { t: 2, hold: 1, say: 'Expirez : arrondissez le dos, menton vers la poitrine.', rot: [46, 0, 0], pos: [0, -0.35, 0.0], lumbar: [34, 0, 0], thorax: [34, 0, 0], neck: [22, 0, 0], head: [16, 0, 0], ...both('shrug', [0, 16]) },
      { t: 2.4, hold: 1, say: 'Inspirez : creusez doucement le dos, regard devant.', rot: [103, 0, 0], pos: [0, -0.35, 0], lumbar: [-24, 0, 0], thorax: [-12, 0, 0], neck: [-18, 0, 0], head: [-16, 0, 0], ...both('shrug', [2, -8]) },
    ],
  },
  'posture-enfant': {
    nom: 'La posture de l’enfant', dose: '1 min, en respirant', but: 'Étire en douceur le bas du dos et les épaules.',
    cam: [70, 12, 2.6, [0, 0.35, 0.05]], props: [TAPIS], base: QUATRE,
    frames: [
      { t: 1.4, hold: 0.6, say: 'Partez à quatre pattes, genoux légèrement écartés.', legL: kneel(1.5), legR: kneel(-1.5) },
      { t: 2.6, hold: 4, say: 'Reculez les fesses vers les talons, bras allongés, front vers le sol.', pos: [0, -0.56, -0.345], rot: [78, 0, 0], lumbar: [16, 0, 0], thorax: [4, 0, 0], neck: [-4, 0, 0], head: [2, 0, 0], legL: kneel(1.5), legR: kneel(-1.5), armL: floorHand(1, 0.56), armR: floorHand(-1, 0.56) },
    ],
  },

  // ------------------------------------------------------------------ bras, mains
  'triceps': {
    nom: 'La main dans le dos', dose: '3 fois 20 s', lateral: true, but: 'Étire le triceps, à l’arrière du bras.',
    cam: [158, 6, 2.0, [0, 1.3, 0]], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.4, say: 'Levez le bras vers le plafond.', armL: { at: [0.2, 1.84, 0.0], fingers: [0, 1, 0], palm: [-1, 0, 0], pole: [1, 0, 0.4] } },
      { t: 1.6, hold: 0.7, say: 'Pliez le coude, la main descend entre les omoplates.', armL: { at: [0.06, 1.39, -0.17], fingers: [-0.2, -1, 0], palm: [0, 0, 1], pole: [0.35, 1, 0.1] }, neck: [6, 0, 0] },
      { t: 1.6, hold: 3.2, say: 'L’autre main guide le coude vers l’arrière, sans forcer.', armL: { at: [0.04, 1.35, -0.165], fingers: [-0.2, -1, 0], palm: [0, 0, 1], pole: [0.2, 1, 0] }, neck: [8, 0, 0],
        armR: { near: 'lowerarm01_L', touch: [0.02, -0.03, -0.03], fingers: [1, 0.15, -0.3], palm: [0, -1, 0], world: 1, pole: [-1, 0.5, 0.1], curl: 0.3 } },
    ],
  },
  'biceps-mur': {
    nom: 'Le bras tendu au mur', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire le biceps et l’avant du bras.',
    cam: [-30, 8, 2.8, [0.15, 1.0, 0]], props: [{ type: 'wall', at: [0.66, 0, -0.3], turn: -90 }], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.7, say: 'Main à plat sur le mur, sur le côté, bras presque tendu.', armL: { at: [0.645, 1.24, -0.1], palm: [1, 0, 0], fingers: [0, 0.1, -1], pole: [0, -1, 0.2], curl: 0 } },
      { t: 2, hold: 3.5, say: 'Pivotez les pieds et le buste à l’opposé du mur. Tenez.', pos: [0.06, -0.01, 0.0], rot: [0, -32, 0], lumbar: [0, -6, 0], thorax: [0, -10, 0], armL: { at: [0.645, 1.24, -0.1], palm: [1, 0, 0], fingers: [0, 0.1, -1], pole: [0, -1, 0.2], curl: 0 },
        legL: { at: [0.13, 0, 0.09], dir: [-0.45, 0, 1] }, legR: { at: [-0.05, 0, -0.03], dir: [-0.7, 0, 1] } },
    ],
  },
  'extenseurs-poignet': {
    nom: 'Paume vers le bas', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire le dessus de l’avant-bras (coude du joueur de tennis, clavier).',
    cam: [48, 10, 1.7, [0.05, 1.15, 0.2]], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.6, say: 'Tendez le bras devant vous, paume vers le sol.', armL: { at: [0.13, 1.25, 0.58], fingers: [0, 0, 1], palm: [0, -1, 0], pole: [1, -0.5, 0], curl: 0.05 } },
      { t: 1.4, hold: 0.5, say: 'Laissez la main tomber vers le bas.', armL: { at: [0.13, 1.2, 0.54], fingers: [0, -0.9, 0.5], palm: [0, -0.5, -0.9], pole: [1, -0.5, 0], curl: 0.05 } },
      { t: 1.4, hold: 3.5, say: 'Avec l’autre main, ramenez les doigts vers vous. Coude tendu, sans douleur.', armL: { at: [0.08, 1.2, 0.46], fingers: [0, -1, -0.05], palm: [0, 0, -1], pole: [1, -0.5, 0], curl: 0.05 },
        armR: { near: 'finger3-1_L', at: [0, 0, 0], ...handGrab([0, 0, -1]), pole: [-1, -0.7, 0] } },
    ],
  },
  'flechisseurs-poignet': {
    nom: 'Paume vers l’avant', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire le dessous de l’avant-bras et le poignet.',
    cam: [48, 10, 1.7, [0.05, 1.15, 0.2]], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.6, say: 'Tendez le bras devant vous, paume vers le sol.', armL: { at: [0.13, 1.25, 0.58], fingers: [0, 0, 1], palm: [0, -1, 0], pole: [1, -0.5, 0], curl: 0.05 } },
      { t: 1.4, hold: 0.5, say: 'Relevez la main, comme pour dire « stop ».', armL: { at: [0.13, 1.33, 0.52], fingers: [0, 1, 0.25], palm: [0, -0.2, 1], pole: [1, -0.5, 0], curl: 0.02 } },
      { t: 1.4, hold: 3.5, say: 'Avec l’autre main, tirez doucement les doigts vers vous.', armL: { at: [0.13, 1.33, 0.5], fingers: [0, 1, -0.1], palm: [0, 0.1, 1], pole: [1, -0.5, 0], curl: 0 },
        armR: { near: 'finger3-1_L', at: [0, 0.0, 0], ...handGrab([0, 0, -1], 1), pole: [-1, -0.6, 0] } },
    ],
  },
  'glissement-doigts': {
    nom: 'Ouvrir, crocheter, fermer', dose: '10 répétitions, 3 fois par jour', lateral: true, but: 'Fait coulisser les tendons des doigts, soulage la raideur.',
    cam: [44, 6, 1.1, [0.16, 1.24, 0.2]], base: DEBOUT,
    frames: [
      { t: 1, hold: 1, say: 'Main ouverte, doigts bien tendus.', armL: openHand(0) },
      { t: 1.2, hold: 0.8, say: 'Pliez les doigts en crochet.', armL: openHand(0.55) },
      { t: 1.2, hold: 1, say: 'Fermez le poing sans serrer.', armL: openHand(1) },
      { t: 1.2, hold: 0.4, say: 'Rouvrez lentement en écartant les doigts.', armL: openHand(0) },
    ],
  },
  'cercles-poignet': {
    nom: 'Les cercles de poignet', dose: '10 tours dans chaque sens', lateral: true, but: 'Mobilise le poignet et relâche l’avant-bras.',
    cam: [35, 8, 1.3, [0.14, 1.15, 0.2]], base: DEBOUT,
    frames: [
      { t: 0.7, say: 'Coude plié contre vous, poing souple.', armL: wristDir(0, 0) },
      { t: 0.7, say: 'Dessinez de grands cercles lents avec la main.', armL: wristDir(0, 0.8) },
      { t: 0.7, armL: wristDir(-0.6, 0) }, { t: 0.7, armL: wristDir(0, -0.8) }, { t: 0.7, armL: wristDir(0.6, 0) },
      { t: 0.7, armL: wristDir(0, 0.8) }, { t: 0.7, armL: wristDir(-0.6, 0) }, { t: 0.7, armL: wristDir(0, -0.8) }, { t: 0.7, armL: wristDir(0.6, 0) },
    ],
  },

  // ------------------------------------------------------------------ ventre, bas du dos
  'respiration-ventre': {
    nom: 'La respiration par le ventre', dose: '3 à 5 min', but: 'Relâche le diaphragme et les tensions du ventre et du dos.',
    cam: [62, 16, 2.4, [0, 0.25, -0.05]], props: [TAPIS], base: pose(DOS, {
      armL: { touch: [0.05, 0.99, 0.12], fingers: [-1, -0.15, 0], pole: [1, 0.15, 0] }, armR: { touch: [-0.05, 1.0, 0.12], fingers: [1, -0.15, 0], pole: [-1, 0.15, 0] } }),
    frames: [
      { t: 3, hold: 0.6, say: 'Inspirez par le nez : le ventre se gonfle sous vos mains.', belly: 1 },
      { t: 4.5, hold: 0.6, say: 'Soufflez lentement par la bouche : le ventre redescend.', belly: -0.35 },
    ],
  },
  'sphinx': {
    nom: 'Le sphinx', dose: '3 fois 20 à 30 s', but: 'Étire les abdominaux et redonne de l’extension au bas du dos.',
    cam: [68, 10, 2.6, [0, 0.25, 0.05]], props: [TAPIS], base: pose(REST, {
      pos: [0, -0.665, 0], rot: [90, 0, 0],
      legL: prone(1), legR: prone(-1),
    }),
    frames: [
      { t: 1.8, hold: 0.8, say: 'Allongé sur le ventre, avant-bras au sol de chaque côté.', ...sphinxArms(1), lumbar: [-6, 0, 0], thorax: [-10, 0, 0], neck: [-4, 0, 0] },
      { t: 2.2, hold: 3.5, say: 'Redressez le buste sur les avant-bras, bassin au sol, épaules loin des oreilles.', ...sphinxArms(), lumbar: [-34, 0, 0], thorax: [-22, 0, 0], neck: [-4, 0, 0], head: [2, 0, 0], ...both('shrug', [-6, 0]) },
    ],
  },
  'genoux-poitrine': {
    nom: 'Les genoux vers la poitrine', dose: '5 fois 20 s', but: 'Étire les muscles du bas du dos et les fessiers.',
    cam: [66, 12, 2.4, [0, 0.3, -0.1]], props: [TAPIS], base: DOS,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Allongé sur le dos, genoux pliés, pieds au sol.' },
      { t: 2, hold: 0.5, say: 'Ramenez un genou, puis l’autre, vers la poitrine.', ...tuck(0.28), },
      { t: 1.8, hold: 3.5, say: 'Entourez vos genoux avec les mains et tirez doucement en soufflant.', rot: [-104, 0, 0], lumbar: [14, 0, 0], ...tuck(0.02, 0.5), ...holdKnees() },
    ],
  },
  'rotation-allonge': {
    nom: 'La torsion allongée', dose: '3 fois 20 s de chaque côté', lateral: true, but: 'Détend le bas du dos et le côté des hanches.',
    cam: [38, 32, 2.7, [0, 0.2, -0.1]], props: [TAPIS], base: pose(DOS, { armL: tee(1), armR: tee(-1) }),
    frames: [
      { t: 1.6, hold: 0.7, say: 'Sur le dos, bras en croix, genoux pliés et serrés.', legL: { at: [0.06, 0, 0.32], pole: [0, 1, 0.3] }, legR: { at: [-0.06, 0, 0.32], pole: [0, 1, 0.3] } },
      { t: 2.6, hold: 3.5, say: 'Laissez descendre les genoux du côté opposé, épaules au sol. Respirez.', ...twistLegs() },
    ],
  },

  // ------------------------------------------------------------------ hanches, cuisses, genoux
  'fente-genou': {
    nom: 'La fente genou au sol', dose: '3 fois 30 s', lateral: true, but: 'Étire le psoas et l’avant de la hanche, raccourcis par la position assise.',
    cam: [70, 6, 2.7, [0, 0.65, 0.08]], props: [TAPIS], base: pose(REST, {
      pos: [0, -0.4, 0], legL: kneel(1, -0.42), legR: { at: [-0.12, 0, 0.4] },
      armL: { hang: [0.08, 0.03] }, armR: { touch: [-0.12, 0.55, 0.13], fingers: [0, -1, 0], pole: [-1, -0.2, -0.6] },
    }),
    frames: [
      { t: 1.5, hold: 0.8, say: 'Genou du côté douloureux au sol, l’autre pied devant.' },
      { t: 1.4, hold: 0.8, say: 'Serrez la fesse et rentrez le bassin, dos droit.', rot: [-7, 0, 0], lumbar: [6, 0, 0] },
      { t: 2, hold: 3.5, say: 'Avancez le bassin : l’avant de la hanche s’étire. Tenez.', pos: [0, -0.435, 0.14], rot: [-10, 0, 0], lumbar: [6, 0, 0] },
    ],
  },
  'figure-quatre': {
    nom: 'La cheville sur le genou', dose: '3 fois 30 s', lateral: true, but: 'Étire le fessier et le piriforme.',
    cam: [24, 14, 2.4, [0, 0.72, 0.12]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Assis au bord d’une chaise, dos droit.' },
      { t: 2, hold: 0.8, say: 'Posez la cheville sur le genou opposé.', ...four() },
      { t: 2, hold: 3.5, say: 'Penchez le buste en avant, dos long, jusqu’à sentir l’étirement dans la fesse.', rot: [24, 0, 0], lumbar: [6, 0, 0], ...four(), neck: [-6, 0, 0] },
    ],
  },
  'quadriceps-debout': {
    nom: 'Le talon vers la fesse', dose: '3 fois 30 s', lateral: true, but: 'Étire l’avant de la cuisse et soulage le genou.',
    cam: [70, 6, 2.8, [0, 0.85, 0]], props: [{ type: 'chair', at: [-0.12, 0, 0.58], turn: 0 }], base: pose(DEBOUT, {
      armR: { at: [-0.2, 0.89, 0.33], palm: [0, -1, 0], fingers: [0, -0.2, 1], pole: [-1, -0.3, -0.6], curl: 0.35 }, legR: { at: [-0.08, 0, 0.02] },
    }),
    frames: [
      { t: 1.4, hold: 0.5, say: 'Debout, une main sur un appui stable.' },
      { t: 1.8, hold: 0.7, say: 'Pliez le genou et attrapez la cheville dans le dos.', legL: { at: [0.115, 0.7, -0.32], ankle: 1, dir: [0, 1, -0.6], up: [0, -0.6, -1], pole: [0, -0.8, 1] }, armL: { hang: [0.05, -0.22] }, shrugL: [-6, -12] },
      { t: 1.6, hold: 3.5, say: 'Rapprochez le talon de la fesse, genoux côte à côte, sans cambrer.', rot: [1, 0, 0], legL: { at: [0.115, 0.82, -0.2], ankle: 1, dir: [0, 1, -0.2], up: [0, -0.2, -1], pole: [0, -1, 0.35] }, armL: ankleGrab(), shrugL: [-4, -12] },
    ],
  },
  'ischios-assis': {
    nom: 'La jambe tendue devant', dose: '3 fois 30 s', lateral: true, but: 'Étire l’arrière de la cuisse.',
    cam: [68, 8, 2.6, [0, 0.65, 0.2]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.6, say: 'Au bord d’une chaise, tendez une jambe, talon au sol.', ...heel() },
      { t: 2.2, hold: 3.5, say: 'Basculez le bassin vers l’avant, dos plat, pointe de pied relevée.', rot: [32, 0, 0], lumbar: [2, 0, 0], neck: [-8, 0, 0], ...heel() },
    ],
  },
  'papillon': {
    nom: 'Le papillon', dose: '3 fois 30 s', but: 'Étire l’intérieur des cuisses.',
    cam: [18, 16, 2.2, [0, 0.42, 0.1]], props: [TAPIS], base: pose(SOL, butterfly(0.3)),
    frames: [
      { t: 1.5, hold: 0.8, say: 'Assis au sol, plantes de pieds jointes, dos droit.' },
      { t: 1.8, hold: 1, say: 'Laissez les genoux descendre vers le sol.', ...butterfly(0.0) },
      { t: 1.8, hold: 3, say: 'Penchez-vous un peu en avant, sans arrondir le dos.', ...butterfly(0.0), rot: [16, 0, 0], neck: [-4, 0, 0] },
    ],
  },
  'extension-genou': {
    nom: 'Tendre le genou', dose: '3 séries de 10, 5 s en haut', lateral: true, but: 'Réveille le quadriceps, qui protège l’articulation du genou.',
    cam: [62, 8, 2.5, [0, 0.65, 0.15]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.6, hold: 0.6, say: 'Assis droit, pieds au sol.' },
      { t: 2, hold: 2.2, say: 'Tendez la jambe lentement, contractez la cuisse et tenez 5 s.', legL: { at: [0.12, 0.44, 0.78], ankle: 1, dir: [0, 1, 0.25], up: [0, 0.25, -1], pole: [0, 1, 0.2] } },
    ],
  },

  // ------------------------------------------------------------------ jambes, pieds
  'mollet-mur': {
    nom: 'Pousser le mur', dose: '3 fois 30 s', lateral: true, but: 'Étire le mollet et le tendon d’Achille.',
    cam: [72, 6, 2.9, [0, 0.85, 0.1]], props: [{ type: 'wall', at: [0, 0, 0.52], turn: 180 }], base: pose(DEBOUT, wallHands()),
    frames: [
      { t: 1.6, hold: 0.6, say: 'Face au mur, mains à plat à hauteur d’épaules.' },
      { t: 1.8, hold: 0.8, say: 'Reculez la jambe douloureuse, talon au sol, genou tendu.', pos: [0, -0.06, -0.1], rot: [8, 0, 0], neck: [-6, 0, 0], legL: { at: [0.1, 0, -0.42], dir: [0, 0, 1] }, legR: { at: [-0.1, 0, 0.12] } },
      { t: 1.8, hold: 3.5, say: 'Pliez le genou avant et avancez le bassin, talon arrière collé au sol.', pos: [0, -0.085, -0.015], rot: [9, 0, 0], neck: [-6, 0, 0], legL: { at: [0.1, 0, -0.42], dir: [0, 0, 1] }, legR: { at: [-0.1, 0, 0.12] } },
    ],
  },
  'montees-pointes': {
    nom: 'Monter, descendre lentement', dose: '3 séries de 10', but: 'Renforce le mollet et le tendon d’Achille en douceur.',
    cam: [64, 5, 2.9, [0, 0.8, 0.1]], props: [{ type: 'chair', at: [0, 0, 0.49], turn: 0 }], base: pose(DEBOUT, {
      armL: { at: [0.15, 0.885, 0.25], palm: [0, -1, 0], fingers: [0, -0.2, 1], pole: [1, -0.4, -0.6], curl: 0.35 }, armR: { at: [-0.15, 0.885, 0.25], palm: [0, -1, 0], fingers: [0, -0.2, 1], pole: [-1, -0.4, -0.6], curl: 0.35 },
    }),
    frames: [
      { t: 0.8, hold: 0.8, say: 'Debout, les mains en appui léger, pieds écartés de la largeur du bassin.', ...tiptoe(0) },
      { t: 1.4, hold: 1, say: 'Montez sur la pointe des pieds, bien droit.', pos: [0, 0.075, 0.02], ...tiptoe(1) },
      { t: 3, hold: 0.4, say: 'Redescendez en 3 secondes, jusqu’au talon.', ...tiptoe(0) },
    ],
  },
  'cercles-cheville': {
    nom: 'Les cercles de cheville', dose: '10 tours dans chaque sens', lateral: true, but: 'Mobilise la cheville et relâche le bas de la jambe.',
    cam: [42, 12, 2.0, [0.05, 0.5, 0.35]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 0.8, say: 'Assis, décollez le pied du sol.', ...ankle(0, 0) },
      { t: 0.6, say: 'Dessinez de grands cercles avec la pointe du pied.', ...ankle(0, 0.6) },
      { t: 0.6, ...ankle(0.45, 0) }, { t: 0.6, ...ankle(0, -0.8) }, { t: 0.6, ...ankle(-0.45, 0) },
      { t: 0.6, ...ankle(0, 0.6) }, { t: 0.6, ...ankle(0.45, 0) }, { t: 0.6, ...ankle(0, -0.8) }, { t: 0.6, ...ankle(-0.45, 0) },
    ],
  },
  'tibia-genoux': {
    nom: 'Assis sur les talons', dose: '3 fois 20 s', but: 'Étire l’avant de la jambe et le dessus du pied.',
    cam: [66, 8, 2.4, [0, 0.55, -0.05]], props: [TAPIS], base: pose(REST, { pos: [0, -0.4, 0], legL: kneel(1, -0.42), legR: kneel(-1, -0.42), armL: thigh(1), armR: thigh(-1) }),
    frames: [
      { t: 1.5, hold: 0.7, say: 'À genoux, dessus des pieds à plat sur un tapis.', armL: { hang: [0.08, 0.05] }, armR: { hang: [-0.08, 0.05] } },
      { t: 2.4, hold: 3.5, say: 'Asseyez-vous doucement vers les talons. Arrêtez si le genou fait mal.', pos: [0, -0.6, -0.33] },
    ],
  },
  'balle-pied': {
    nom: 'La balle sous le pied', dose: '2 min par pied', lateral: true, but: 'Masse la voûte plantaire et assouplit l’aponévrose.',
    cam: [52, 12, 1.9, [0.05, 0.45, 0.35]], props: [CHAISE, { type: 'ball', follow: 1 }], base: ASSIS,
    frames: [
      { t: 1, hold: 0.4, say: 'Assis, posez le pied sur une balle de tennis.', ...ballFoot(0.36) },
      { t: 1.3, hold: 0.1, say: 'Faites-la rouler lentement du talon aux orteils.', ...ballFoot(0.29) },
      { t: 1.7, hold: 0.1, ...ballFoot(0.42) },
      { t: 1.7, hold: 0.1, ...ballFoot(0.29) },
      { t: 1.7, hold: 1.5, say: 'Insistez 10 s sur les points sensibles, sans douleur vive.', ...ballFoot(0.36) },
    ],
  },
  'orteils-tires': {
    nom: 'Tirer les orteils', dose: '10 fois 10 s, avant de se lever', lateral: true, but: 'Étire l’aponévrose plantaire, utile pour la douleur au talon le matin.',
    cam: [20, 14, 2.1, [0, 0.62, 0.15]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.8, hold: 0.7, say: 'Croisez la jambe, cheville posée sur le genou.', ...four(), armR: thigh(-1) },
      { t: 1.6, hold: 0.5, say: 'Attrapez les orteils avec la main.', rot: [9, 0, 0], ...four(), armR: toeGrab() },
      { t: 1.4, hold: 3.2, say: 'Tirez-les vers le tibia jusqu’à sentir la voûte s’étirer.', rot: [9, 0, 0], ...four(35), armR: toeGrab() },
    ],
  },
};

// --- petites fabriques de poses (hissées, donc utilisables plus haut) ---
function both(k, v) { return { [k + 'L']: v, [k + 'R']: v }; }
function tips(at, fingers, r) {
  const f = (sg) => ({ touch: [sg * at[0], at[1], at[2]], tip: 1, fingers: [sg * fingers[0], fingers[1], fingers[2]], pole: [sg, -0.35, 0.1], curl: 0.16, lift: 0.002, rub: [r, sg * 0.8] });
  return { armL: f(1), armR: f(-1) };
}
function elbowGrab() { return { at: undefined, touch: [0.0, 0.0, -0.03], world: 1, fingers: [0.9, 0.45, 0], palm: [0.1, 0, -1], curl: 0.35 }; }
function handGrab(palm, up) { return { at: undefined, touch: [0, up ? 0.03 : -0.02, 0.04], world: 1, fingers: [1, up ? 0.25 : -0.1, 0], palm, curl: 0.3 }; }
function forearmWall() { return { at: [0.43, 1.5, 0.12], fingers: [0, 1, 0.05], palm: [0.15, 0, 1], pole: [1, -0.75, 0], curl: 0.02 }; }
function behind(y, z) {
  const f = (sg) => ({ at: [sg * 0.03, y, z], fingers: [-sg * 0.75, -0.7, 0], palm: [0, 0.3, 1], pole: [sg, 0.1, -0.8], curl: 0.45 });
  return { armL: f(1), armR: f(-1) };
}
function openHand(curl) { return { at: [0.2, 1.3, 0.3], fingers: [0, 1, 0.05], palm: [-0.35, 0, 1], pole: [0.5, -1, -0.3], curl }; }
function wristDir(x, y) { return { at: [0.17 + x * 0.05, 1.1 + y * 0.05, 0.36], fingers: [x - 0.1, y, 1], palm: [-0.4, -1, 0.0], pole: [0.4, -1, -0.6], curl: 0.6 }; }
function prone(sg) { return { at: [sg * 0.1, 0.06, -0.86], ankle: 1, dir: [0, -0.12, -1], up: [0, -1, 0.1], pole: [0, -1, 0] }; }
function sphinxArms(low) {
  const f = (sg) => ({ at: [sg * (low ? 0.24 : 0.17), 0.038, 0.62], palm: [0, -1, 0], fingers: [0, 0, 1], pole: low ? [sg, 0.12, -0.1] : [sg * 0.35, -1, -0.5], curl: 0 });
  return { armL: f(1), armR: f(-1) };
}
function tuck(z, y = 0.42) {
  const f = (sg) => ({ at: [sg * 0.09, y, z], ankle: 1, dir: [0, 0.25, 1], up: [0, 1, -0.25], pole: [0, 0.8, -1] });
  return { legL: f(1), legR: f(-1) };
}
function holdKnees() {
  const f = (sg) => ({ near: `lowerleg01_${sg > 0 ? 'L' : 'R'}`, touch: [sg * 0.01, -0.07, 0.05], fingers: [-sg, 0.1, 0], pole: [sg, -0.2, 0.2], curl: 0.25 });
  return { armL: f(1), armR: f(-1) };
}
function tee(sg) { return { at: [sg * 0.6, 0.035, -0.45], palm: [0, 1, 0], fingers: [sg, 0, 0], pole: [0, 0, 1], curl: 0.15 }; }
function twistLegs() {
  return {
    roll: -62, pos: [0.03, -0.75, 0], lumbar: [0, 34, 0], thorax: [0, 24, 0],
    legL: { at: [-0.26, 0.17, 0.3], ankle: 1, dir: [-0.35, 0, 1], up: [-0.9, 0.4, 0], pole: [-1, 0.25, -0.1] },
    legR: { at: [-0.3, 0.06, 0.26], ankle: 1, dir: [-0.35, 0, 1], up: [-0.9, 0.4, 0], pole: [-1, 0.05, -0.1] },
  };
}
function four(toes = 0) {
  return {
    legL: { at: [-0.11, 0.615, 0.32], ankle: 1, dir: [-0.75, -0.3, 0.62], up: [0.35, 0.55, 0.75], pole: [1, 0.12, 0.5], toes },
    legR: { at: [-0.13, 0, 0.4] },
    armL: { near: 'lowerleg01_L', touch: [0.0, 0.04, 0.05], fingers: [0, -1, 0], pole: [1, 0.2, -0.6], curl: 0.15 },
    armR: { near: 'lowerleg02_L', touch: [0, -0.12, 0.05], fingers: [1, 0, 0], pole: [-1, -0.2, -0.3], curl: 0.25 },
  };
}
function toeGrab() { return { near: 'toe2-1_L', touch: [0, -0.02, 0.03], fingers: [1, 0, 0.2], pole: [-1, -0.2, 0], curl: 0.4 }; }
function ankleGrab() { return { near: 'foot_L', touch: [0.0, 0.0, 0.05], fingers: [-1, 0, 0], pole: [0.6, 0, -1], curl: 0.45 }; }
function heel() { return { legL: { at: [0.13, 0.03, 0.7], dir: [0, 0.85, 0.5], up: [0, 0.5, -0.85], pole: [0, 1, 0.3] } }; }
function butterfly(k) {
  const leg = (sg) => ({ at: [sg * 0.045, 0.075, 0.27], ankle: 1, dir: [sg * 0.1, 0, 1], up: [sg, 0.25 + k, 0], pole: [sg, 0.35 + k * 2.2, 0.15] });
  const arm = (sg) => ({ near: `lowerleg02_${sg > 0 ? 'L' : 'R'}`, touch: [0, -0.1, 0.06], fingers: [-sg * 0.3, -1, 0], pole: [sg, -0.2, -0.4], curl: 0.35 });
  return { legL: leg(1), legR: leg(-1), armL: arm(1), armR: arm(-1) };
}
function wallHands() {
  const f = (sg) => ({ at: [sg * 0.17, 1.27, 0.505], palm: [0, 0, 1], fingers: [0, 1, 0], pole: [sg * 0.8, -1, -0.2], curl: 0 });
  return { armL: f(1), armR: f(-1) };
}
function tiptoe(k) {
  const f = (sg) => ({ at: [sg * 0.1, 0, 0.02], ball: [sg * 0.08, 0, 1], dir: k ? [sg * 0.08, -0.62, 0.8] : [sg * 0.08, 0, 1], up: k ? [0, 0.8, 0.62] : [0, 1, 0], toes: k * 38 });
  return { legL: f(1), legR: f(-1) };
}
function ankle(x, y) { return { legL: { at: [0.13, 0.25, 0.55], ankle: 1, dir: [x, y - 0.1, 1], up: [-x * 0.4, 1, 0.1 - y], pole: [0, 1, 0.4] } }; }
function ballFoot(z) { return { legL: { at: [0.13, 0.066, z], dir: [0, -0.05, 1], up: [0, 1, 0.05], pole: [0, 1, 0.6] } }; }
