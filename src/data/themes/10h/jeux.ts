import type { ThemeContent } from '../../types';

const GRADE = '10h';
const SLUG = 'jeux';

// Le jeu « Star Wars » est passé dans « Pratique instrumentale ». Les compétitions pour toute la
// classe sont des sous-thèmes (competition-*.ts),
// comme l'escape game (escape-game-musical.ts).
const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  title: 'Jeux',
  description: "Des jeux interactifs pour s'entraîner en s'amusant.",
  colorVar: '--color-10h',
  icon: '🎮',
  interactive: true,
  intro:
    "Des compétitions pour toute la classe : le jeu est projeté au tableau et chaque élève répond en direct avec son iPad ou son téléphone. Relève aussi en groupe les défis de l'escape game musical en résolvant des énigmes pour trouver codes secrets et mots de passe. Le morceau à rejouer (Star Wars) se trouve dans « Pratique instrumentale ».",
  heroImage: '/images/themes/10h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [],
};

export default theme;
