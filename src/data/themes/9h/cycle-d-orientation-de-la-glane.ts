import type { ThemeContent } from '../../types';

// Sous-thème de « Pratique instrumentale » (9H), venu de « Jeux » (identifiants d'origine conservés) : une version du jeu « C'est le vent » par classe du Cycle d'orientation de la Glane.
// Chaque jeu est un fichier autonome dans public/jeux/cest-le-vent-<classe>/index.html.
const GRADE = '9h';
const SLUG = 'cycle-d-orientation-de-la-glane';
const id = (classe: string) => `${GRADE}-${SLUG}-${classe}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'pratique-instrumentale',
  order: 1,
  title: "Cycle d'orientation de la Glane",
  description: "« C'est le vent » de Jean Naty-Boyer.",
  colorVar: '--color-9h',
  icon: '🎮',
  interactive: true,
  intro:
    "Chaque classe a sa propre version de « C'est le vent » (Jean Naty-Boyer). Choisis le jeu de ta classe, puis ta voix, et touche la bonne lame au bon moment pour jouer le morceau en rythme.",
  heroImage: '/images/themes/9h-pratique-instrumentale.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: id('9f'),
      number: 1,
      title: "C'est le vent — classe 9F",
      instructions:
        "Choisis ta voix (l’un des xylophones ou le rythme au tambour) et touche la bonne lame au bon moment pour jouer le morceau en rythme.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/cest-le-vent-9f/index.html',
        title: "Jeu — C'est le vent (9F)",
        height: 640,
      },
    },
    {
      id: id('9n'),
      number: 2,
      title: "C'est le vent — classe 9N",
      instructions:
        "Choisis ta voix (l’un des xylophones ou le rythme au tambour) et touche la bonne lame au bon moment pour jouer le morceau en rythme.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/cest-le-vent-9n/index.html',
        title: "Jeu — C'est le vent (9N)",
        height: 640,
      },
    },
    {
      id: id('9s'),
      number: 3,
      title: "C'est le vent — classe 9S",
      instructions:
        "Choisis ta voix (l’un des xylophones ou le rythme au tambour) et touche la bonne lame au bon moment pour jouer le morceau en rythme.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/cest-le-vent-9s/index.html',
        title: "Jeu — C'est le vent (9S)",
        height: 640,
      },
    },
    {
      id: id('9t'),
      number: 4,
      title: "C'est le vent — classe 9T",
      instructions:
        "Choisis ta voix (l’un des xylophones ou le rythme au tambour) et touche la bonne lame au bon moment pour jouer le morceau en rythme.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/cest-le-vent-9t/index.html',
        title: "Jeu — C'est le vent (9T)",
        height: 640,
      },
    },
    {
      id: id('9u'),
      number: 5,
      title: "C'est le vent — classe 9U",
      instructions:
        "Choisis ta voix (l’un des xylophones ou le rythme au tambour) et touche la bonne lame au bon moment pour jouer le morceau en rythme.",
      engine: 'iframe-game',
      data: {
        src: '/jeux/cest-le-vent-9u/index.html',
        title: "Jeu — C'est le vent (9U)",
        height: 640,
      },
    },
  ],
};

export default theme;
