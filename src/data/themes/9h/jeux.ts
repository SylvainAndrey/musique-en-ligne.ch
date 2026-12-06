import type { ThemeContent } from '../../types';

const GRADE = '9h';
const SLUG = 'jeux';

// Le jeu « Interstellar » et le sous-thème « Cycle d'orientation de la Glane » sont passés dans
// « Pratique instrumentale ». Les compétitions pour toute la classe sont des sous-thèmes (competition-*.ts),
// comme l'escape game (escape-game-musical.ts).
const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  title: 'Jeux',
  description: "Des jeux interactifs pour s'entraîner en s'amusant.",
  colorVar: '--color-9h',
  icon: '🎮',
  interactive: true,
  intro:
    "Des compétitions pour toute la classe : le jeu est projeté au tableau et chaque élève répond en direct avec son iPad ou son téléphone. Relève aussi en groupe les défis de l'escape game musical en résolvant des énigmes pour trouver codes secrets et mots de passe. Les morceaux à rejouer (Interstellar, « C'est le vent ») se trouvent dans « Pratique instrumentale ».",
  heroImage: '/images/themes/9h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [],
};

export default theme;
