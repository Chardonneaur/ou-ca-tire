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
  // ------------------------------------------------------------------ compléments
  'rotation-tete': {
    nom: 'Regarder derrière soi', dose: '5 fois de chaque côté, 5 à 10 s', but: 'Entretient la rotation du cou, utile quand la nuque est raide.',
    cam: [0, 8, 1.8, [0, 1.0, 0]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.4, hold: 0.5, say: 'Assis droit, menton à l’horizontale, épaules relâchées.' },
      { t: 1.8, hold: 2, say: 'Tournez lentement la tête, comme pour regarder par-dessus l’épaule. Tenez.', neck: [0, 30, 0], head: [0, 32, 0] },
      { t: 1.8, hold: 0.4, say: 'Revenez au centre en soufflant.' },
      { t: 1.8, hold: 2, say: 'Faites la même chose de l’autre côté, sans hausser l’épaule.', neck: [0, -30, 0], head: [0, -32, 0] },
    ],
  },
  'resistance-nuque': {
    nom: 'Pousser sans bouger', dose: '5 fois 5 s par direction', but: 'Renforce la nuque en douceur, sans mouvement.',
    cam: [38, 6, 1.7, [0, 1.02, 0]], props: [CHAISE], base: ASSIS, lateral: true,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Posez la paume sur le front, tête droite.', armL: { touch: [0.02, 1.6, 0.14], fingers: [-1, 0.5, 0], pole: [1, -0.7, 0.3], curl: 0.1 } },
      { t: 0.6, hold: 2.6, say: 'Poussez le front contre la main, qui résiste. Rien ne bouge. Tenez 5 s.', neck: [2, 0, 0], head: [2, 0, 0], armL: { touch: [0.02, 1.6, 0.14], fingers: [-1, 0.5, 0], pole: [1, -0.7, 0.3], curl: 0.1 } },
      { t: 1.6, hold: 0.5, say: 'Placez la paume sur le côté de la tête, au-dessus de l’oreille.', armL: { touch: [0.075, 1.6, 0.04], fingers: [0, 1, -0.2], pole: [1, -0.6, 0.1], curl: 0.1 } },
      { t: 0.6, hold: 2.6, say: 'Poussez la tête contre la main sans l’incliner. Tenez 5 s, puis relâchez.', neck: [0, 0, 1.5], head: [0, 0, 1.5], armL: { touch: [0.075, 1.6, 0.04], fingers: [0, 1, -0.2], pole: [1, -0.6, 0.1], curl: 0.1 } },
    ],
  },
  'pincer-trapeze': {
    nom: 'Pétrir le trapèze', dose: '1 à 2 min', lateral: true, but: 'Relâche un trapèze dur au toucher.',
    cam: [14, 10, 1.6, [0.03, 1.02, 0]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.5, hold: 0.6, say: 'Posez la main opposée sur le muscle, entre le cou et l’épaule.', armR: trap(0) },
      { t: 0.5, hold: 3.6, say: 'Attrapez le muscle entre la paume et les doigts, puis pétrissez lentement.', armR: trap(0.01, 0.5) },
      { t: 1.2, hold: 2.6, say: 'Gardez la pression et inclinez doucement la tête à l’opposé, en soufflant.', neck: [0, 0, -14], head: [0, 0, -8], armR: trap(0, 0.5) },
    ],
  },
  'serrer-omoplates': {
    nom: 'Serrer les omoplates', dose: '10 fois 5 à 10 s', but: 'Réveille les muscles qui tiennent le haut du dos droit.',
    cam: [150, 10, 2.1, [0, 1.12, 0]], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.6, say: 'Debout, coudes pliés à angle droit, près du corps.', ...elbows(0.2, 0.36, 0) },
      { t: 1.4, hold: 2.8, say: 'Tirez les coudes en arrière et rapprochez les omoplates. Tenez.', ...elbows(0.27, 0.13, 0.25), ...both('shrug', [-5, -20]), thorax: [-6, 0, 0] },
      { t: 1.6, hold: 0.4, say: 'Relâchez lentement, sans laisser les épaules monter.', ...elbows(0.2, 0.36, 0) },
    ],
  },
  'ange-mur': {
    nom: 'L’ange contre le mur', dose: '8 à 10 fois, lentement', but: 'Redonne de la mobilité au haut du dos et aux épaules.',
    cam: [28, 6, 2.7, [0, 1.1, 0]], props: [{ type: 'wall', at: [0, 0, -0.14] }], base: DEBOUT,
    frames: [
      { t: 1.5, hold: 0.7, say: 'Dos au mur, bras en chandelier, dos des mains vers le mur.', ...angel(0.4, 1.52) },
      { t: 2.4, hold: 0.8, say: 'Glissez les mains vers le haut, côtes basses.', ...angel(0.27, 1.8) },
      { t: 2.4, hold: 0.6, say: 'Redescendez en serrant les omoplates vers le bas.', ...angel(0.42, 1.46), ...both('shrug', [-4, -6]) },
    ],
  },
  'rotation-externe': {
    nom: 'Ouvrir la porte', dose: '2 à 3 séries de 10', lateral: true, but: 'Renforce la coiffe des rotateurs, qui stabilise l’épaule.',
    cam: [14, 14, 2.0, [0.05, 1.12, 0]], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.5, say: 'Coude plié à angle droit, collé au corps, main devant vous.', armL: door(0.12, 0.33, -0.2) },
      { t: 1.8, hold: 1, say: 'Écartez la main vers l’extérieur sans décoller le coude.', armL: door(0.42, 0.2, 1) },
      { t: 2, hold: 0.3, say: 'Revenez en freinant le mouvement.', armL: door(0.12, 0.33, -0.2) },
    ],
  },
  'torsion-assise': {
    nom: 'Tourner le buste assis', dose: '5 à 10 fois de chaque côté', but: 'Assouplit le milieu du dos, souvent figé par la position assise.',
    cam: [0, 14, 2.2, [0, 0.95, 0]], props: [CHAISE], base: pose(ASSIS, {
      armL: { touch: [-0.12, 1.31, 0.06], fingers: [-1, 0.3, 0], pole: [0.4, -1, 0.6], curl: 0.1 }, armR: { touch: [0.12, 1.3, 0.06], lift: 0.02, fingers: [1, 0.3, 0], pole: [-0.4, -1, 0.6], curl: 0.1 } }),
    frames: [
      { t: 1.5, hold: 0.5, say: 'Assis droit, bras croisés, mains sur les épaules.' },
      { t: 1.8, hold: 1.4, say: 'Tournez le buste en soufflant, le bassin reste face à vous.', lumbar: [0, 14, 0], thorax: [0, 30, 0] },
      { t: 1.6, hold: 0.3, say: 'Revenez au centre en inspirant.' },
      { t: 1.8, hold: 1.4, say: 'Tournez de l’autre côté, sans élan.', lumbar: [0, -14, 0], thorax: [0, -30, 0] },
    ],
  },
  'extension-dossier': {
    nom: 'S’ouvrir sur le dossier', dose: '8 à 10 fois', but: 'Redresse le milieu du dos après une longue position penchée.',
    cam: [74, 6, 2.1, [0, 0.95, 0]], props: [CHAISE], base: pose(ASSIS, { ...headHands() }),
    frames: [
      { t: 1.6, hold: 0.6, say: 'Assis au fond de la chaise, mains derrière la tête, coudes ouverts.' },
      { t: 2, hold: 1.6, say: 'Inspirez et ouvrez la poitrine vers le plafond, par-dessus le dossier.', thorax: [-26, 0, 0], lumbar: [-4, 0, 0], neck: [-3, 0, 0] },
      { t: 2, hold: 0.5, say: 'Soufflez et revenez, en portant la tête avec les mains.', thorax: [6, 0, 0] },
    ],
  },
  'balle-dos': {
    nom: 'La balle entre dos et mur', dose: '1 à 2 min par côté', lateral: true, but: 'Masse les points durs entre la colonne et l’omoplate.',
    cam: [80, 6, 2.5, [0, 1.0, 0]], props: [{ type: 'wall', at: [0, 0, -0.158] }, { type: 'ball', at: [0.075, 1.17, -0.124] }], base: pose(DEBOUT, {
      legL: { at: [0.12, 0, 0.16] }, legR: { at: [-0.12, 0, 0.16] }, armL: { at: [-0.1, 1.24, 0.17], fingers: [-1, 0.3, 0], palm: [0, 0, -1], pole: [0.5, -1, 0.5] } }),
    frames: [
      { t: 1.5, hold: 0.7, say: 'Placez une balle entre le mur et le muscle, jamais sur la colonne.', pos: [0, -0.05, 0] },
      { t: 2.2, hold: 0.4, say: 'Pliez les genoux : la balle roule lentement le long du muscle.', pos: [0, -0.11, 0] },
      { t: 2.2, hold: 0.4, say: 'Remontez en gardant une pression supportable.', pos: [0, -0.02, 0] },
      { t: 1.4, hold: 2, say: 'Arrêtez-vous 20 s sur un point sensible et respirez.', pos: [0, -0.06, 0] },
    ],
  },
  'massage-avant-bras': {
    nom: 'Masser l’avant-bras', dose: '2 min', lateral: true, but: 'Détend les muscles qui relèvent la main et les doigts.',
    cam: [30, 20, 1.6, [0.06, 0.85, 0.15]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.5, hold: 0.6, say: 'Posez l’avant-bras sur la cuisse, main relâchée.', armR: forearm(0.05) },
      { t: 1, hold: 3, say: 'Appuyez sur le muscle, juste sous le coude, en petits cercles.', armR: { ...forearm(0.05), rub: [0.01, 0.8] } },
      { t: 2.6, hold: 0.3, say: 'Glissez lentement vers le poignet en gardant la pression.', armR: forearm(0.17) },
      { t: 1.4, hold: 0.2, say: 'Revenez au coude sans appuyer, puis recommencez.', armR: { ...forearm(0.05), lift: 0.03 } },
    ],
  },
  'priere': {
    nom: 'La prière', dose: '3 fois 15 à 30 s', but: 'Étire les deux poignets et le dessous des avant-bras.',
    cam: [16, 6, 1.6, [0, 1.15, 0.1]], base: DEBOUT,
    frames: [
      { t: 1.5, hold: 0.7, say: 'Joignez les paumes devant la poitrine, doigts vers le haut.', ...pray(1.27) },
      { t: 2.2, hold: 3.2, say: 'Descendez les mains, coudes vers l’extérieur, paumes toujours collées. Tenez.', ...pray(1.12) },
      { t: 1.4, hold: 0.3, say: 'Remontez les mains pour relâcher.', ...pray(1.27) },
    ],
  },
  'pouce-oppose': {
    nom: 'Le pouce vers l’auriculaire', dose: '10 répétitions', lateral: true, but: 'Garde le pouce mobile, sans le forcer.',
    cam: [24, 6, 0.95, [0.17, 1.28, 0.2]], base: DEBOUT,
    frames: [
      { t: 1, hold: 0.8, say: 'Ouvrez la main, pouce écarté.', armL: { ...openHand(0), thumb: 0 } },
      { t: 1.4, hold: 1.2, say: 'Amenez le pouce en travers de la paume, vers l’auriculaire.', armL: { ...openHand(0.12), thumb: 1.25 } },
      { t: 1.4, hold: 0.4, say: 'Rouvrez en écartant doucement le pouce.', armL: { ...openHand(0), thumb: 0 } },
    ],
  },
  'massage-pouce': {
    nom: 'Masser la base du pouce', dose: '1 min', lateral: true, but: 'Relâche les muscles de la pince, sollicités par le téléphone.',
    cam: [10, 26, 1.3, [0.02, 1.12, 0.2]], base: pose(DEBOUT, { armL: { at: [0.07, 1.1, 0.3], fingers: [-0.7, 0.1, 0.7], palm: [0, 1, -0.2], pole: [0.7, -1, -0.3], curl: 0.2 } }),
    frames: [
      { t: 1.4, hold: 0.5, say: 'Tournez la paume vers le haut, main détendue.' },
      { t: 1.4, hold: 4, say: 'Avec l’autre main, massez la partie charnue sous le pouce, en cercles.', armR: { near: 'finger1-1_L', touch: [0, 0.01, 0.03], tip: 1, world: 1, fingers: [1, -0.3, 0.2], pole: [-1, -0.6, 0], curl: 0.3, rub: [0.008, 0.8] } },
    ],
  },
  'bascule-bassin': {
    nom: 'La bascule du bassin', dose: '10 fois 5 s', but: 'Remet le bas du dos en mouvement, même quand il est très raide.',
    cam: [74, 8, 2.2, [0, 0.2, -0.05]], props: [TAPIS], base: DOS,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Sur le dos, genoux pliés, pieds à plat.' },
      { t: 1.6, hold: 2.2, say: 'Serrez le ventre et plaquez le bas du dos au sol. Tenez 5 s.', rot: [-101, 0, 0], lumbar: [13, 0, 0] },
      { t: 1.8, hold: 0.8, say: 'Relâchez : le bas du dos se creuse légèrement.', rot: [-82, 0, 0], lumbar: [-11, 0, 0], pos: [0, -0.835, 0] },
    ],
  },
  'pont': {
    nom: 'Le pont', dose: '2 à 3 séries de 10', but: 'Renforce les fessiers, qui soulagent le bas du dos.',
    cam: [72, 8, 2.4, [0, 0.28, -0.05]], props: [TAPIS], base: DOS,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Sur le dos, genoux pliés, pieds écartés de la largeur du bassin.' },
      { t: 2, hold: 1.8, say: 'Serrez les fesses et montez le bassin, jusqu’à aligner épaules, hanches et genoux.', pos: [0, -0.585, -0.05], rot: [-117, 0, 0], neck: [22, 0, 0], head: [6, 0, 0] },
      { t: 2.4, hold: 0.4, say: 'Redescendez lentement, le dos se repose de haut en bas.' },
    ],
  },
  'bras-jambe': {
    nom: 'Bras et jambe opposés', dose: '8 à 10 fois de chaque côté', lateral: true, but: 'Apprend au dos à rester stable quand les membres bougent.',
    cam: [74, 10, 2.9, [0, 0.42, 0.05]], props: [TAPIS], base: QUATRE,
    frames: [
      { t: 1.4, hold: 0.6, say: 'À quatre pattes, ventre légèrement serré, dos plat.' },
      { t: 2, hold: 2.2, say: 'Tendez un bras devant et la jambe opposée derrière, sans creuser le dos.', armL: { at: [0.17, 0.62, 0.98], fingers: [0, 0, 1], palm: [-1, 0, 0], pole: [1, -0.5, 0], curl: 0.05 }, legR: { at: [-0.1, 0.47, -0.84], ankle: 1, dir: [0, -1, -0.15], up: [0, -0.15, 1], pole: [0, -1, 0] } },
      { t: 1.8, hold: 0.4, say: 'Revenez en contrôlant, puis changez de côté.' },
    ],
  },
  'extension-debout': {
    nom: 'Se cambrer debout', dose: '5 à 10 fois, plusieurs fois par jour', but: 'Compense les longues périodes assises ou penchées.',
    cam: [76, 6, 2.6, [0, 0.95, 0]], base: pose(DEBOUT, { ...backHands() }),
    frames: [
      { t: 1.5, hold: 0.7, say: 'Debout, pieds écartés, mains dans le creux du dos.' },
      { t: 2, hold: 1.4, say: 'Penchez le buste en arrière en gardant les genoux tendus.', pos: [0, 0, 0.05], rot: [-5, 0, 0], lumbar: [-18, 0, 0], thorax: [-10, 0, 0], neck: [-3, 0, 0] },
      { t: 1.8, hold: 0.4, say: 'Redressez-vous en soufflant.' },
    ],
  },
  'jambe-cote': {
    nom: 'Lever la jambe de côté', dose: '2 à 3 séries de 10', lateral: true, but: 'Renforce le moyen fessier, sur le côté de la hanche.',
    cam: [16, 6, 2.9, [0.05, 0.85, 0]], props: [{ type: 'chair', at: [-0.1, 0, 0.58], turn: 0 }], base: pose(DEBOUT, { ...rail() }),
    frames: [
      { t: 1.4, hold: 0.5, say: 'Debout, mains sur un appui, buste bien droit.' },
      { t: 1.8, hold: 1.2, say: 'Écartez la jambe sur le côté, pointe de pied vers l’avant.', pos: [-0.04, 0, 0], legL: { at: [0.36, 0.13, 0], ankle: 1, dir: [0.05, 0, 1], up: [-0.38, 1, 0] } },
      { t: 2, hold: 0.3, say: 'Redescendez lentement, sans pencher le buste.' },
    ],
  },
  'jambes-croisees': {
    nom: 'Croiser et s’incliner', dose: '3 fois 30 s', lateral: true, but: 'Étire le côté de la hanche et de la cuisse.',
    cam: [6, 6, 2.9, [0, 0.95, 0]], base: pose(DEBOUT, { pos: [0, -0.012, 0] }),
    frames: [
      { t: 1.6, hold: 0.7, say: 'Croisez la jambe douloureuse derrière l’autre.', ...crossLegs() },
      { t: 1.8, hold: 0.7, say: 'Levez le bras du même côté.', ...crossLegs(), armL: { at: [0.1, 1.85, 0.03], in: 'spine01', fingers: [-0.1, 1, 0], palm: [-1, 0, 0], pole: [1, 0.3, 0] } },
      { t: 2, hold: 3.2, say: 'Inclinez le buste à l’opposé et poussez la hanche vers l’extérieur. Tenez.', ...crossLegs(), pos: [0.06, -0.015, 0], lumbar: [0, 0, -18], thorax: [0, 0, -14], neck: [0, 0, -4], armL: { at: [0.05, 1.85, 0.03], in: 'spine01', fingers: [-0.3, 1, 0], palm: [-1, -0.3, 0], pole: [1, 0.3, 0] } },
    ],
  },
  'genou-oppose': {
    nom: 'Le genou vers l’épaule opposée', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire le piriforme, au fond de la fesse.',
    cam: [54, 22, 2.4, [0, 0.25, -0.12]], props: [TAPIS], base: DOS,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Sur le dos, genoux pliés.' },
      { t: 1.8, hold: 0.6, say: 'Ramenez un genou vers vous et tenez-le avec les deux mains.', legL: { at: [0.09, 0.45, 0.06], ankle: 1, dir: [0, 0.25, 1], up: [0, 1, -0.25], pole: [0.1, 0.8, -1] }, ...holdOne() },
      { t: 1.8, hold: 3.2, say: 'Tirez-le doucement en diagonale, vers l’épaule opposée. Tenez.', legL: { at: [0.05, 0.47, 0.0], ankle: 1, dir: [0.1, 0.25, 1], up: [0, 1, -0.25], pole: [-0.32, 0.8, -1] }, ...holdOne() },
    ],
  },
  'ischios-allonge': {
    nom: 'La jambe vers le plafond', dose: '3 fois 30 s', lateral: true, but: 'Étire l’arrière de la cuisse sans charger le dos.',
    cam: [70, 10, 2.6, [0, 0.38, -0.08]], props: [TAPIS], base: DOS,
    frames: [
      { t: 1.6, hold: 0.6, say: 'Sur le dos, attrapez l’arrière d’une cuisse avec les deux mains.', legL: { at: [0.1, 0.42, 0.3], ankle: 1, dir: [0, 0.4, 1], up: [0, 1, -0.4], pole: [0, 1, -0.6] }, ...holdThigh() },
      { t: 2.4, hold: 3.4, say: 'Tendez le genou vers le plafond jusqu’à sentir l’étirement. Tenez.', legL: { at: [0.1, 0.83, 0.13], ankle: 1, dir: [0, 0.25, -1], up: [0, -1, -0.25], pole: [0, 0.3, -1] }, ...holdThigh() },
      { t: 1.6, hold: 0.3, say: 'Pliez le genou pour relâcher.', legL: { at: [0.1, 0.42, 0.3], ankle: 1, dir: [0, 0.4, 1], up: [0, 1, -0.4], pole: [0, 1, -0.6] }, ...holdThigh() },
    ],
  },
  'ecraser-serviette': {
    nom: 'Écraser la serviette', dose: '10 fois 5 à 10 s', lateral: true, but: 'Réveille le quadriceps sans plier le genou.',
    cam: [60, 14, 2.5, [0, 0.35, 0.25]], props: [TAPIS, { type: 'roll', at: [0.12, 0.004, 0.4] }], base: pose(SOL, {
      rot: [-10, 0, 0], armL: propHand(1), armR: propHand(-1), legR: { at: [-0.13, 0, 0.42], pole: [0, 1, 0.3] } }),
    frames: [
      { t: 1.5, hold: 0.7, say: 'Assis au sol, une serviette roulée sous le genou.', legL: { at: [0.12, 0.062, 0.765], ankle: 1, dir: [0, 1, 0.35], up: [0, 0.35, -1], pole: [0, 1, 0] } },
      { t: 1.2, hold: 2.8, say: 'Appuyez le genou vers le sol et ramenez la pointe du pied vers vous. Tenez.', legL: { at: [0.12, 0.085, 0.785], ankle: 1, dir: [0, 1, -0.15], up: [0, -0.15, -1], pole: [0, 1, 0] } },
      { t: 1, hold: 0.8, say: 'Relâchez complètement la cuisse.', legL: { at: [0.12, 0.062, 0.765], ankle: 1, dir: [0, 1, 0.35], up: [0, 0.35, -1], pole: [0, 1, 0] } },
    ],
  },
  'demi-squat': {
    nom: 'La petite flexion', dose: '2 à 3 séries de 10', but: 'Renforce cuisses et fessiers pour décharger le genou.',
    cam: [68, 6, 2.8, [0, 0.8, 0.1]], props: [{ type: 'chair', at: [0, 0, 0.61], turn: 0 }], base: pose(DEBOUT, { ...rail(0.37, 0.15) }),
    frames: [
      { t: 1.4, hold: 0.5, say: 'Debout, mains sur un appui, pieds écartés de la largeur des épaules.' },
      { t: 2.2, hold: 1, say: 'Pliez les genoux et reculez les fesses, comme pour vous asseoir.', pos: [0, -0.17, -0.12], rot: [24, 0, 0], neck: [-8, 0, 0] },
      { t: 1.8, hold: 0.4, say: 'Remontez en poussant dans les talons.' },
    ],
  },
  'masser-cuisse': {
    nom: 'Masser la cuisse', dose: '2 min', lateral: true, but: 'Relâche le quadriceps après l’effort.',
    cam: [40, 16, 2.0, [0.05, 0.75, 0.15]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.5, hold: 0.5, say: 'Assis, posez les deux mains sur la cuisse, près du genou.', ...thighHands(0.57) },
      { t: 2.8, hold: 0.3, say: 'Remontez lentement vers la hanche en appuyant avec les paumes.', ...thighHands(0.67) },
      { t: 1.5, hold: 0.2, say: 'Revenez vers le genou sans appuyer.', ...thighHands(0.57, 0.02) },
    ],
  },
  'fente-laterale': {
    nom: 'La fente sur le côté', dose: '3 fois 20 à 30 s', lateral: true, but: 'Étire l’intérieur de la cuisse, debout.',
    cam: [6, 8, 3.0, [0, 0.75, 0]], base: DEBOUT,
    frames: [
      { t: 1.6, hold: 0.7, say: 'Écartez largement les pieds, pointes vers l’avant.', pos: [0, -0.08, 0], legL: { at: [0.4, 0, 0], dir: [0.15, 0, 1] }, legR: { at: [-0.4, 0, 0], dir: [-0.15, 0, 1] } },
      { t: 2, hold: 3.2, say: 'Pliez le genou du côté sain et gardez l’autre jambe tendue. Tenez.', pos: [-0.2, -0.18, -0.06], rot: [18, 0, 0], neck: [-6, 0, 0], legL: { at: [0.4, 0, 0], dir: [0.15, 0, 1] }, legR: { at: [-0.4, 0, 0], dir: [-0.2, 0, 1], pole: [-0.35, 0, 1] }, armR: thigh(-1), armL: { touch: [0.05, 0.68, 0.13], fingers: [-0.5, -1, 0], pole: [1, -0.2, -0.4], curl: 0.1 } },
    ],
  },
  'mollet-flechi': {
    nom: 'Pousser le mur, genou plié', dose: '3 fois 30 s', lateral: true, but: 'Étire le soléaire, le muscle profond du mollet, près du tendon d’Achille.',
    cam: [72, 6, 2.9, [0, 0.8, 0.1]], props: [{ type: 'wall', at: [0, 0, 0.52], turn: 180 }], base: pose(DEBOUT, wallHands()),
    frames: [
      { t: 1.6, hold: 0.6, say: 'Face au mur, un petit pas en arrière avec la jambe douloureuse.', pos: [0, -0.03, 0], legL: { at: [0.1, 0, -0.2] }, legR: { at: [-0.1, 0, 0.14] } },
      { t: 2, hold: 3.4, say: 'Pliez les deux genoux en gardant le talon arrière au sol. Tenez.', pos: [0, -0.15, 0.03], rot: [5, 0, 0], neck: [-4, 0, 0], legL: { at: [0.1, 0, -0.2] }, legR: { at: [-0.1, 0, 0.14] } },
    ],
  },
  'lever-pointes': {
    nom: 'Lever les pointes de pied', dose: '3 séries de 10 à 15', but: 'Renforce l’avant de la jambe, utile contre la périostite.',
    cam: [62, 8, 2.2, [0, 0.5, 0.25]], props: [CHAISE], base: ASSIS,
    frames: [
      { t: 1.2, hold: 0.5, say: 'Assis, pieds à plat, genoux à angle droit.' },
      { t: 1.2, hold: 1.4, say: 'Levez les pointes de pied, talons au sol. Tenez 2 s.', legL: { at: [0.13, 0.012, 0.4], dir: [0, 0.5, 1], up: [0, 1, -0.5], toes: 12 }, legR: { at: [-0.13, 0.012, 0.4], dir: [0, 0.5, 1], up: [0, 1, -0.5], toes: 12 } },
      { t: 1.8, hold: 0.3, say: 'Redescendez lentement.' },
    ],
  },
  'equilibre': {
    nom: 'Tenir sur un pied', dose: '3 fois 30 s', lateral: true, but: 'Rééduque l’équilibre et protège la cheville des entorses.',
    cam: [32, 6, 2.9, [0, 0.85, 0.1]], props: [{ type: 'chair', at: [0, 0, 0.6], turn: 0 }], base: DEBOUT,
    frames: [
      { t: 1.4, hold: 0.7, say: 'Debout, une main posée sur un appui.', armR: rail(0.36, 0.15).armR },
      { t: 1.8, hold: 1, say: 'Portez le poids sur la jambe à travailler et décollez l’autre pied.', pos: [0.07, 0, 0], legL: { at: [0.1, 0, 0.02] }, legR: { at: [-0.1, 0.22, -0.16], ankle: 1, dir: [0, -0.5, 1], up: [0, 1, 0.5] }, armR: rail(0.36, 0.15).armR },
      { t: 1.4, hold: 3, say: 'Lâchez l’appui si vous êtes stable, regard fixé au loin.', pos: [0.07, 0, 0], legL: { at: [0.1, 0, 0.02] }, legR: { at: [-0.1, 0.22, -0.16], ankle: 1, dir: [0, -0.5, 1], up: [0, 1, 0.5] }, armL: { hang: [0.25, 0.08] }, armR: { hang: [-0.25, 0.08] } },
    ],
  },
  'serviette-orteils': {
    nom: 'Ramasser la serviette', dose: '10 répétitions, 1 à 2 fois par jour', lateral: true, but: 'Renforce les petits muscles qui soutiennent la voûte du pied.',
    cam: [46, 20, 1.5, [0.08, 0.28, 0.4]], props: [CHAISE, { type: 'towel', at: [0.14, 0.001, 0.56] }], base: ASSIS,
    frames: [
      { t: 1, hold: 0.6, say: 'Assis, le pied à plat sur une serviette.', legL: { at: [0.13, 0.008, 0.4], toes: 14 } },
      { t: 1.2, hold: 1.3, say: 'Repliez les orteils pour froisser la serviette vers vous, talon au sol.', legL: { at: [0.13, 0.014, 0.4], dir: [0, 0.1, 1], up: [0, 1, -0.1], toes: -34 } },
      { t: 1.2, hold: 0.5, say: 'Relâchez en écartant les orteils.', legL: { at: [0.13, 0.008, 0.4], toes: 14 } },
    ],
  },
  'dessus-pied': {
    nom: 'Étirer le dessus du pied', dose: '3 fois 20 s', lateral: true, but: 'Étire le cou-de-pied et les muscles qui relèvent les orteils.',
    cam: [74, 6, 2.6, [0, 0.72, 0.05]], props: [{ type: 'chair', at: [0, 0, 0.58], turn: 0 }], base: pose(DEBOUT, { ...rail(0.34, 0.15) }),
    frames: [
      { t: 1.5, hold: 0.6, say: 'Debout, mains en appui, poids sur la jambe saine.', legL: { at: [0.11, 0, -0.06] } },
      { t: 1.8, hold: 3.2, say: 'Posez le dessus des orteils au sol, derrière vous, et avancez doucement la cheville.', pos: [0, -0.03, 0.03], legL: { at: [0.11, 0.165, -0.24], ankle: 1, dir: [0, -1, -0.3], up: [0, -0.3, 1], toes: -25 } },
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
function trap(r, curl = 0.25) { return { touch: [0.09, 1.38, -0.01], fingers: [0.3, 0, -1], pole: [-0.5, -1, 0.5], curl, rub: [r, 0.7] }; }
function elbows(x, z, out) {
  const f = (sg) => ({ at: [sg * x, 1.09, z], fingers: [sg * out, 0, 1], palm: [-1 * sg, 0, 0], pole: [sg * 0.15, -0.6, -1], curl: 0.3 });
  return { armL: f(1), armR: f(-1) };
}
function angel(x, y) {
  const f = (sg) => ({ at: [sg * x, y, -0.075], fingers: [0, 1, 0], palm: [0, 0, 1], pole: [sg, -0.7, 0], curl: 0.05 });
  return { armL: f(1), armR: f(-1) };
}
function door(x, z, out) { return { at: [x, 1.09, z], fingers: [out, 0, 1], palm: [-1, 0, out], pole: [0.1, -1, -0.8], curl: 0.3 }; }
function headHands() {
  const f = (sg) => ({ touch: [sg * 0.03, 1.57, -0.06], fingers: [-sg, 0.15, 0], pole: [sg, 0.15, 0.1], curl: 0.15, lift: sg > 0 ? 0.004 : 0.02 });
  return { armL: f(1), armR: f(-1) };
}
function forearm(d) { return { near: 'lowerarm01_L', touch: [0.72 * d + 0.02, -0.74 * d + 0.03, 0.97 * d], fingers: [1, 0, -0.3], world: 1, pole: [-1, -0.5, 0.2], curl: 0.3 }; }
function pray(y) {
  const f = (sg) => ({ at: [sg * 0.003, y, 0.24], fingers: [0, 1, 0.1], palm: [-sg, 0, 0], pole: [sg, y < 1.2 ? 0.15 : -0.6, 0], curl: 0 });
  return { armL: f(1), armR: f(-1) };
}
function backHands() {
  const f = (sg) => ({ touch: [sg * 0.075, 0.97, -0.12], fingers: [-sg * 0.4, -1, 0], pole: [sg, 0, -0.7], curl: 0.05 });
  return { armL: f(1), armR: f(-1) };
}
function rail(z = 0.34, x = 0.17) {
  const f = (sg) => ({ at: [sg * x, 0.885, z], palm: [0, -1, 0], fingers: [0, -0.2, 1], pole: [sg, -0.4, -0.6], curl: 0.35 });
  return { armL: f(1), armR: f(-1) };
}
function crossLegs() { return { legL: { at: [-0.08, 0, -0.1] }, legR: { at: [0.0, 0, 0.12] } }; }
function holdOne() {
  return {
    armL: { near: 'lowerleg01_L', touch: [0.04, -0.06, 0.05], fingers: [-1, 0.1, 0], pole: [1, -0.2, 0.2], curl: 0.25 },
    armR: { near: 'lowerleg01_L', touch: [-0.03, -0.1, 0.05], fingers: [1, 0.1, 0], pole: [-1, -0.2, 0.2], curl: 0.25 },
  };
}
function holdThigh() {
  return {
    armL: { near: 'lowerleg01_L', touch: [0.05, 0.17, -0.05], fingers: [-1, 0, 0], pole: [1, -0.1, 0.1], curl: 0.35 },
    armR: { near: 'lowerleg01_L', touch: [-0.06, 0.2, -0.05], fingers: [1, 0, 0], pole: [-1, -0.1, 0.1], curl: 0.35 },
  };
}
function propHand(sg) { return { at: [sg * 0.24, 0.036, -0.23], palm: [0, -1, 0], fingers: [sg * 0.6, 0, -1], pole: [sg * 0.6, 0, -1], curl: 0 }; }
function thighHands(y, lift = 0.004) {
  const f = (x, sg, up = 0) => ({ touch: [x, y + up, 0.13], lift, fingers: [-sg * 0.35, -1, 0], pole: [sg, -0.2, -0.7], curl: 0.12 });
  return { armL: f(0.15, 1), armR: f(0.09, -1, 0.05) };
}
