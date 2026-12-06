import type { ThemeContent } from '../../types';

// Sous-thème de « Développement auditif » (10H) : la dictée rythmique en solo (public/jeux/solfege/).
const GRADE = '10h';
const SLUG = 'dictee-rythmique';
const id = (n: number) => `${GRADE}-${SLUG}-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'developpement-auditif',
  order: 1,
  title: 'Dictée rythmique',
  description: 'Écoute un rythme et retrouve-le parmi quatre propositions.',
  colorVar: '--color-10h',
  icon: '👂',
  interactive: true,
  intro:
    "Pour reconnaître un rythme à l'oreille, compte les temps pendant le décompte, puis repère où tombent les notes et les silences. Tu peux réécouter le rythme autant de fois que tu veux.",
  heroImage: '/images/themes/10h-developpement-auditif.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: id(1),
      number: 1,
      title: 'Dictée rythmique',
      instructions:
        "Écoute le rythme, puis choisis A, B, C ou D. Tu peux choisir des rythmes créés au hasard (par niveau) ou un exercice numéroté.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/solfege/10h/index.html?jeu=dictee',
        title: 'Jeu — Dictée rythmique',
        height: 620,
      },
    },
  ],
};

export default theme;
