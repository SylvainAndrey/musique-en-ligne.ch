import type { ThemeContent } from '../../types';

// Thème « Lecture de notes » (10H) : l'exercice venu de « Développement auditif » (identifiant d'origine
// conservé, pour la progression des élèves) et le jeu de lecture de notes en solo (public/jeux/solfege/).
const GRADE = '10h';
const SLUG = 'lecture-de-notes';
const id = (n: number) => `${GRADE}-${SLUG}-${n}`;
const DA = (n: number) => `${GRADE}-developpement-auditif-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  title: 'Lecture de notes',
  description: 'Lire rapidement le nom des notes en clé de sol et en clé de fa.',
  colorVar: '--color-10h',
  icon: '🎼',
  interactive: true,
  intro:
    "La position d'une note sur la portée indique sa hauteur, et la clé placée au début de la portée indique comment lire ces positions : en clé de sol, la note sur la 2e ligne est un sol ; en clé de fa, la note sur la 4e ligne est un fa. Plus tu lis vite, plus il est facile de jouer et de chanter une partition.",
  heroImage: '/images/themes/10h-lecture-de-notes.svg',
  sections: [],
  exercises: [
    {
      id: DA(2),
      number: 1,
      title: 'Lecture de notes',
      instructions: 'Observe la note et indique son nom.',
      engine: 'note-read',
      data: {
        count: 10,
        minStep: -4,
        maxStep: 9,
      },
    },
    {
      id: id(2),
      number: 2,
      title: 'Sprint de lecture',
      instructions:
        'Choisis la clé et le niveau, puis lance le sprint : nomme un maximum de notes en 60 secondes. Ton record est enregistré sur ton appareil.',
      engine: 'iframe-game',
      data: {
        src: '/jeux/solfege/10h/index.html?jeu=notes',
        title: 'Jeu — Lecture de notes',
        height: 640,
      },
    },
  ],
};

export default theme;
