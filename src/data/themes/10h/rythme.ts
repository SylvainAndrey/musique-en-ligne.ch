import type { ThemeContent } from '../../types';

// Thème « Rythme » (10H) : les rythmes à taper en solo (public/jeux/solfege/).
const GRADE = '10h';
const SLUG = 'rythme';
const id = (n: number) => `${GRADE}-${SLUG}-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  title: 'Rythme',
  description: 'Exerce différents exercices rythmiques',
  colorVar: '--color-10h',
  icon: '🥁',
  interactive: true,
  intro:
    "Lis le rythme, écoute-le si besoin, puis joue-le en tapant sur l'écran ou sur la barre d'espace : chaque frappe sonne comme des claves. Après un décompte, un trait suit la mesure et chaque note est corrigée. Réussis à 80 % pour faire monter le tempo.",
  heroImage: '/images/themes/10h-rythme.svg',
  sections: [],
  exercises: [
    {
      id: id(1),
      number: 1,
      title: 'Rythmes à taper',
      instructions:
        "Choisis des rythmes créés au hasard (niveau et nombre de mesures) ou un exercice numéroté, puis joue-les en rythme. Pour une polyrythmie, choisis ta voix : l'appareil joue l'autre.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/solfege/10h/index.html?jeu=rythme',
        title: 'Jeu — Rythmes à taper',
        height: 680,
      },
    },
  ],
};

export default theme;
