import type { ThemeContent } from '../../types';
import { guideCompetitionLectureDeNotes } from '../../guides/competitions-classe';

// Sous-thème de « Jeux » (10H) : jeu pour toute la classe, projeté au tableau ; les élèves répondent
// avec leur iPad ou leur téléphone (public/jeux/solfege/10h/classe/, serveur dans public/jeux/solfege/api/).
const GRADE = '10h';
const SLUG = 'competition-lecture-de-notes';
const id = (n: number) => `${GRADE}-${SLUG}-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'jeux',
  order: 3,
  title: 'Compétition de lecture de notes',
  description: "Toute la classe nomme les notes affichées au tableau.",
  colorVar: '--color-10h',
  icon: '🏆',
  interactive: true,
  intro:
    "Une note ou une suite de notes s'affiche au tableau : chaque élève touche son nom sur son appareil. Plus on répond vite, plus on gagne de points.",
  heroImage: '/images/themes/10h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: id(1),
      number: 1,
      title: 'Compétition de lecture de notes',
      instructions:
        "Réservé à l'enseignant·e : indique la classe et le code enseignant, puis crée la partie et projette-la au tableau. Les élèves rejoignent avec le QR code ou sur musique-en-ligne.ch/jouer, avec leur prénom. Aucun résultat n'est enregistré.",
      teacherGuide: guideCompetitionLectureDeNotes('10H'),
      engine: 'iframe-game',
      data: {
        src: '/jeux/solfege/10h/classe/index.html?jeu=notes',
        title: 'Jeu pour toute la classe — Compétition de lecture de notes',
        height: 760,
        hideDoneButton: true,
        openLabel: 'Ouvrir le jeu en grand ↗',
      },
    },
  ],
};

export default theme;
