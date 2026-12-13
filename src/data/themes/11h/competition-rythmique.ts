import type { ThemeContent } from '../../types';
import { guideCompetitionRythmique } from '../../guides/competitions-classe';

// Sous-thème de « Jeux » (11H) : jeu pour toute la classe, projeté au tableau ; les élèves répondent
// avec leur iPad ou leur téléphone (public/jeux/solfege/11h/classe/, serveur dans public/jeux/solfege/api/).
const GRADE = '11h';
const SLUG = 'competition-rythmique';
const id = (n: number) => `${GRADE}-${SLUG}-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'jeux',
  order: 1,
  title: 'Compétition rythmique',
  description: "Toute la classe tape le rythme affiché au tableau.",
  colorVar: '--color-11h',
  icon: '🏆',
  interactive: true,
  intro:
    "Un rythme s'affiche au tableau : après le décompte, tous les élèves le tapent en même temps sur leur appareil, qui sonne comme des claves. Les points vont à la précision, et les polyrythmies se jouent à deux groupes.",
  heroImage: '/images/themes/11h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: id(1),
      number: 1,
      title: 'Compétition rythmique',
      instructions:
        "Réservé à l'enseignant·e : indique la classe et le code enseignant, puis crée la partie et projette-la au tableau. Les élèves rejoignent avec le QR code ou sur musique-en-ligne.ch/jouer, avec leur prénom. Aucun résultat n'est enregistré.",
      teacherGuide: guideCompetitionRythmique('11H'),
      engine: 'iframe-game',
      data: {
        src: '/jeux/solfege/11h/classe/index.html?jeu=tape',
        title: 'Jeu pour toute la classe — Compétition rythmique',
        height: 760,
        hideDoneButton: true,
        openLabel: 'Ouvrir le jeu en grand ↗',
      },
    },
  ],
};

export default theme;
