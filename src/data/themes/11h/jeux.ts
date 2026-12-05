import type { ThemeContent } from '../../types';

// Page d'accueil du thème : sous-thèmes « Jeu musical sur Interstellar » (jeu-musical-no-time-for-caution.ts)
// et « Escape Game musical » (escape-game-musical.ts).

const GRADE = '11h';
const SLUG = 'jeux';

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  title: 'Jeux',
  description: "Des jeux interactifs pour s'entraîner en s'amusant.",
  colorVar: '--color-11h',
  icon: '🎮',
  interactive: true,
  intro:
    "Deux façons de jouer avec la musique : rejoue « No Time For Caution », tiré de la musique du film Interstellar, sous la forme d'un jeu rythmique, ou relève en groupe les défis de l'escape game musical en résolvant des énigmes pour trouver codes secrets et mots de passe.",
  heroImage: '/images/themes/11h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [],
};

export default theme;
