import type { ThemeContent } from '../../types';
import { guideCompetitionDicteeRythmique } from '../../guides/competitions-classe';

// Sous-thème de « Jeux » (11H) : jeu pour toute la classe, projeté au tableau ; les élèves répondent
// avec leur iPad ou leur téléphone (public/jeux/solfege/11h/classe/, serveur dans public/jeux/solfege/api/).
const GRADE = '11h';
const SLUG = 'competition-dictee-rythmique';
const id = (n: number) => `${GRADE}-${SLUG}-${n}`;

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'jeux',
  order: 2,
  title: 'Compétition de dictées rythmiques',
  description: "Toute la classe reconnaît le rythme joué parmi quatre autres.",
  colorVar: '--color-11h',
  icon: '🏆',
  interactive: true,
  intro:
    "Quatre rythmes s'affichent au tableau et l'un d'eux est joué : chaque élève choisit sur son appareil celui qu'il a entendu. Plus on répond vite, plus on gagne de points.",
  heroImage: '/images/themes/11h-jeux.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: id(1),
      number: 1,
      title: 'Compétition de dictées rythmiques',
      instructions:
        "Réservé à l'enseignant·e : indique la classe et le code enseignant, puis crée la partie et projette-la au tableau. Les élèves rejoignent avec le QR code ou sur musique-en-ligne.ch/jouer, avec leur prénom. Aucun résultat n'est enregistré.",
      teacherGuide: guideCompetitionDicteeRythmique('11H'),
      engine: 'iframe-game',
      data: {
        src: '/jeux/solfege/11h/classe/index.html?jeu=rythme',
        title: 'Jeu pour toute la classe — Compétition de dictées rythmiques',
        height: 760,
        hideDoneButton: true,
        openLabel: 'Ouvrir le jeu en grand ↗',
      },
    },
  ],
};

export default theme;
