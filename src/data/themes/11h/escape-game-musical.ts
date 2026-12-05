import type { ThemeContent } from '../../types';

// Sous-thème de « Jeux » (11H) : page où les 5 groupes entrent les réponses de l'escape game.
// Les réponses ne sont PAS écrites en clair (le dépôt est public) : seules leurs empreintes SHA-256
// figurent ici, calculées sur « musique-en-ligne/escape/<n° d'énigme>/<réponse en minuscules, sans
// accents ni espaces> ». Les réponses sont dans le dossier « Escape game – Réponses des énigmes ».
// Pour changer une réponse : recalculer l'empreinte avec la même règle (voir src/scripts/exercises/escape-game.ts).
const GRADE = '11h';
const SLUG = 'escape-game-musical';

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'jeux',
  order: 2,
  title: 'Escape Game musical',
  description: 'Sept énigmes musicales à résoudre en groupe pour trouver codes secrets et mots de passe.',
  colorVar: '--color-11h',
  icon: '🔐',
  interactive: true,
  intro:
    "Par groupe, résolvez les sept énigmes musicales de l'escape game. Chaque énigme cache un code secret ou un mot de passe : entrez-le ci-dessous pour débloquer l'énigme suivante, jusqu'au mot de passe final !",
  heroImage: '/images/themes/11h-escape-game.svg',
  hideExercisesHeading: true,
  sections: [],
  exercises: [
    {
      id: `${GRADE}-${SLUG}-1`,
      number: 1,
      title: 'Entrez vos réponses',
      instructions:
        "Choisissez votre groupe, puis entrez le code secret ou le mot de passe de chaque énigme. Une bonne réponse débloque l'énigme suivante. Votre progression est gardée sur cet appareil.",
      engine: 'escape-game',
      data: {
        id: '11h-escape-game-musical',
        groups: 5,
        successUrl: '/11h/jeux/escape-game-musical/felicitations/',
        enigmes: [
          { number: 1, title: 'Le mot secret', prompt: 'Le mot secret', hash: '826d1bfe14cfdcc8615fe1d65bb37dd7991179ae2f30243896f19c334f910153' },
          { number: 2, title: 'Le code rythmique', prompt: 'Le code secret (4 chiffres)', numeric: true, hash: '94ad9607ca794d88d65255563d8b2729e348b368cd01b5e1ed091f7ad8195fe3' },
          {
            number: 3,
            title: 'Les cinq extraits',
            prompt: 'Le mot de passe',
            help: "Écoutez les cinq extraits, répondez aux questions de votre feuille et assemblez les lettres pour former le mot de passe.",
            extracts: [{ label: 'Extrait 1' }, { label: 'Extrait 2' }, { label: 'Extrait 3' }, { label: 'Extrait 4' }, { label: 'Extrait 5' }],
            hash: '58b9cd90fda2a61417b3c8b15254d6b7ceab840a65936c3dc989c1148c64a5e9',
          },
          { number: 4, title: 'Les additions de rythmes', prompt: 'Le code secret (4 chiffres)', numeric: true, hash: '80619d99f95c64c4ad5cc64a57ef08a402eb21b521030a5a80debd67b2aa82bd' },
          { number: 5, title: 'Les mesures à compléter', prompt: 'Le code secret (4 chiffres)', numeric: true, hash: '3738b942db49fce03d24584faddb658434cd3e264ad44671d55963aa2bdf04bb' },
          {
            number: 6,
            title: 'La mélodie au xylophone',
            prompt: "Le code donné par l'enseignant",
            help: "Jouez la mélodie sans faute à l'enseignant : il vous donnera le code qui débloque la dernière énigme.",
            numeric: true,
            hash: '63b238e57d34cec41e60a1d294131216cc24ebf976e1aeb708dadbf87123e6a5',
          },
          {
            number: 7,
            title: 'La dernière enveloppe',
            prompt: 'Le mot de passe final',
            help: "Trouvez la dernière enveloppe cachée dans la salle et entrez le mot de passe final qu'elle contient.",
            hashByGroup: { '1': '9045764b2171428c4291e2759e424e82bbaf902e79e61dfd55995ed8eee5d1c2', '2': '6201c9e9eff29e1654a8c4732d2376fa1ca1525d598dfa93558b32deefdc6345', '3': 'a12e4d2109a8f1c795ae89305e65c7ffebc4b01abd08e766aa3d9e6c1d059544', '4': '72339b103483df0b20acdb1b83e53730d50d6f85b529acb975ae90bb493c87a5', '5': 'db28b25cf74ce3fc8a8bd93fd1269b0a086fcac2dbfddf5d5a88527c8cc57df3' },
          },
        ],
      },
    },
  ],
};

export default theme;
