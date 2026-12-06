import type { ThemeContent } from '../../types';

// Thème « Lecture de notes » (11H) : l'exercice venu de « Développement auditif » (identifiant d'origine
// conservé, pour la progression des élèves) et le jeu de lecture de notes en solo (public/jeux/solfege/).
const GRADE = '11h';
const id = (n: number) => `${GRADE}-lecture-de-notes-${n}`;
const DA = (n: number) => `${GRADE}-developpement-auditif-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: 'lecture-de-notes',
  title: 'Lecture de notes',
  description: 'Lire rapidement les notes en clé de sol et en clé de fa.',
  colorVar: '--color-11h',
  icon: '🎼',
  interactive: true,
  intro:
    "La position d'une note sur la portée indique sa hauteur, et la clé placée au début de la portée indique comment lire ces positions : en clé de sol, la note sur la 2e ligne est un sol ; en clé de fa, la note sur la 4e ligne est un fa. Plus tu lis vite, plus il est facile de jouer et de chanter une partition.",
  heroImage: '/images/themes/11h-lecture-de-notes.svg',
  sections: [],
  exercises: [
    {
      id: DA(3),
      number: 1,
      title: 'Lecture de notes',
      instructions: 'Observe la note (clé de sol ou clé de fa) et indique son nom.',
      engine: 'note-read',
      data: {
        count: 10,
        minStep: -4,
        maxStep: 9,
        mixClefs: true,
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
        src: '/jeux/solfege/11h/index.html?jeu=notes',
        title: 'Jeu — Lecture de notes',
        height: 640,
      },
    },
  ],
};

export default theme;
