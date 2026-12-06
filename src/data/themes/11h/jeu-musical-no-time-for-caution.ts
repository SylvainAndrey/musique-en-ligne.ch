import type { ThemeContent } from '../../types';

// Sous-thème de « Pratique instrumentale » (11H), venu de « Jeux ». Identifiant d'origine conservé (progression des élèves).
const GRADE = '11h';
const id = (n: number) => `${GRADE}-jeux-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: 'jeu-musical-no-time-for-caution',
  parent: 'pratique-instrumentale',
  order: 1,
  title: 'Jeu musical sur Interstellar « No Time For Caution »',
  description: 'Joue en rythme « No Time For Caution » de Hans Zimmer, arrangé par Sylvain Andrey.',
  colorVar: '--color-11h',
  icon: '🎮',
  interactive: true,
  intro:
    "Rejoue « No Time For Caution », tiré de la musique du film Interstellar (Hans Zimmer, arr. Sylvain Andrey), sous la forme d'un jeu rythmique : choisis ta voix, touche la bonne touche au bon moment et vise le meilleur score possible.",
  heroImage: '/images/themes/11h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: id(1),
      number: 1,
      title: 'No Time For Caution',
      instructions:
        'Choisis ta voix (l’un des trois xylophones, la main droite ou la main gauche du piano, ou la guitare basse) et touche la bonne touche au bon moment pour jouer le morceau en rythme.',
      engine: 'iframe-game',
      data: {
        src: '/jeux/no-time-for-caution/index.html',
        title: 'Jeu — No Time For Caution',
        height: 640,
      },
    },
  ],
};

export default theme;
