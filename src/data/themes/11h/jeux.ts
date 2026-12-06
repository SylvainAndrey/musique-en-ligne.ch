import type { ThemeContent } from '../../types';

// Page d'accueil du thème : compétitions pour toute la classe (competition-*.ts) et « Escape Game musical »
// (escape-game-musical.ts). Le jeu « No Time For Caution » est passé dans « Pratique instrumentale ».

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
    "Des compétitions pour toute la classe : le jeu est projeté au tableau et chaque élève répond en direct avec son iPad ou son téléphone. Relève aussi en groupe les défis de l'escape game musical en résolvant des énigmes pour trouver codes secrets et mots de passe. Le morceau à rejouer (« No Time For Caution ») se trouve dans « Pratique instrumentale ».",
  heroImage: '/images/themes/11h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [],
};

export default theme;
