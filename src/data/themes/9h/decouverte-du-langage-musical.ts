import type { ThemeContent } from '../../types';

// Page d'accueil du thème : sous-thème « Rythmes et silences » (rythmes-et-silences.ts).
const theme: ThemeContent = {
  grade: '9h',
  slug: 'decouverte-du-langage-musical',
  title: 'Découverte du langage musical',
  description: "L'origine de l'écriture musicale, les rythmes, les silences et les signatures rythmiques.",
  colorVar: '--color-9h',
  icon: '🎼',
  interactive: true,
  intro:
    "La notation musicale actuelle est l'aboutissement d'une longue évolution, des neumes du Moyen-Âge jusqu'au système de portée et de fractions rythmiques que l'on utilise aujourd'hui. Pour la lire et l'écrire avec aisance, il faut maîtriser la durée des sons : les rythmes, les silences et les signatures rythmiques.",
  heroImage: '/images/themes/9h-decouverte-du-langage-musical.svg',
  sections: [],
  exercises: [],
};

export default theme;
