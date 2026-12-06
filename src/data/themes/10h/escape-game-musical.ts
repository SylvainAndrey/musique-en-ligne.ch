import type { ThemeContent } from '../../types';

// Sous-thème de « Jeux » (10H) : page où les 5 groupes entrent les réponses de l'escape game.
// Les réponses ne sont PAS écrites en clair (le dépôt est public) : seules leurs empreintes SHA-256
// figurent ici, calculées sur « musique-en-ligne/escape/<n° d'énigme>/<réponse en minuscules, sans
// accents ni espaces> ». Les réponses sont dans le dossier « Escape game – Réponses des énigmes ».
// Pour changer une réponse : recalculer l'empreinte avec la même règle (voir src/scripts/exercises/escape-game.ts).
const GRADE = '10h';
const SLUG = 'escape-game-musical';

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'jeux',
  order: 4,
  title: 'Escape Game musical',
  description: 'Sept énigmes musicales à résoudre en groupe pour trouver codes secrets et mots de passe.',
  colorVar: '--color-10h',
  icon: '🔐',
  interactive: true,
  intro:
    "Par groupe, résolvez les sept énigmes musicales de l'escape game. Chaque énigme cache un code secret ou un mot de passe : entrez-le ci-dessous pour débloquer l'énigme suivante, jusqu'au mot de passe final !",
  heroImage: '/images/themes/10h-escape-game.svg',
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
        id: '10h-escape-game-musical',
        groups: 5,
        successUrl: '/10h/jeux/escape-game-musical/felicitations/',
        enigmes: [
          {
            number: 1,
            title: 'Le mot secret',
            statement: 'Lisez les notes et traduisez-les en lettres afin de découvrir le mot secret.',
            image: `/images/10h-escape-game/enigme-1.png`,
            imageWidth: 560,
            imageAlt: 'Six notes sur une portée en clé de sol et le tableau Do = C, Ré = D, Mi = E, Fa = F, Sol = G, La = A, Si = B.',
            prompt: 'Le mot secret',
            hash: '826d1bfe14cfdcc8615fe1d65bb37dd7991179ae2f30243896f19c334f910153',
          },
          {
            number: 2,
            title: 'Le code rythmique',
            statement: 'Écoutez ces 4 mesures et repérez le rythme que vous entendez. Les 4 numéros forment le code secret. Pour chaque mesure, il n’y a que deux rythmes possibles.',
            extracts: [{ label: 'Dictée rythmique', src: '/audio/escape-game/enigme-2-dictee-rythmique.mp3' }],
            image: `/images/10h-escape-game/enigme-2.png`,
            imageAlt: 'Quatre mesures, chacune avec deux propositions de rythmes numérotées de 1 à 3.',
            prompt: 'Le code secret (4 chiffres)',
            numeric: true,
            hash: '94ad9607ca794d88d65255563d8b2729e348b368cd01b5e1ed091f7ad8195fe3',
          },
          {
            number: 3,
            title: 'Les cinq extraits',
            prompt: 'Le mot de passe',
            statement: 'Écoutez ces 5 extraits. Pour chaque question, trouvez la lettre de la bonne réponse afin de créer le mot de passe.',
            questions: [
              { text: 'Question n° 1 : Quel instrument joue la mélodie ?', options: [['S', 'la trompette'], ['M', 'le violon']] },
              { text: 'Question n° 2 : Quel est ce chant ?', options: [['A', 'Douce nuit'], ['E', 'We Wish You a Merry Christmas']] },
              { text: 'Question n° 3 : Combien de temps y a-t-il dans chaque mesure ?', options: [['P', '3 temps'], ['L', '4 temps']] },
              { text: 'Question n° 4 : Ce chant connu est joué…', options: [['U', 'en majeur (comme l’original)'], ['I', 'en mineur']] },
              { text: 'Question n° 5 : Quel est ce chant et d’où vient-il ?', options: [['V', 'Jingle Bells – États-Unis'], ['N', 'Deck the Halls – pays de Galles']] },
            ],
            extracts: [
              { label: 'Extrait 1', src: '/audio/escape-game/enigme-3-extrait-1.mp3' },
              { label: 'Extrait 2', src: '/audio/escape-game/enigme-3-extrait-2.mp3' },
              { label: 'Extrait 3', src: '/audio/escape-game/enigme-3-extrait-3.mp3' },
              { label: 'Extrait 4', src: '/audio/escape-game/enigme-3-extrait-4.mp3' },
              { label: 'Extrait 5', src: '/audio/escape-game/enigme-3-extrait-5.mp3' },
            ],
            hash: '58b9cd90fda2a61417b3c8b15254d6b7ceab840a65936c3dc989c1148c64a5e9',
          },
          {
            number: 4,
            title: 'Les additions de rythmes',
            statement: 'Additionnez le nombre de temps de chaque rythme. Le résultat de chaque calcul constitue le code secret. Rappel : le point ajoute la moitié de la valeur de la note.',
            image: `/images/10h-escape-game/enigme-4.png`,
            imageWidth: 560,
            imageAlt: 'Quatre additions de valeurs de notes et de silences.',
            prompt: 'Le code secret (4 chiffres)',
            numeric: true,
            hash: '80619d99f95c64c4ad5cc64a57ef08a402eb21b521030a5a80debd67b2aa82bd',
          },
          {
            number: 5,
            title: 'Les mesures à compléter',
            statement: 'Complétez les mesures avec un rythme du tableau. Chaque chiffre constitue le code secret.',
            image: `/images/10h-escape-game/enigme-5.png`,
            imageAlt: 'Tableau de sept rythmes numérotés et quatre mesures à compléter (3/4, 5/4, 2/4 et 4/4).',
            prompt: 'Le code secret (4 chiffres)',
            numeric: true,
            hash: '3738b942db49fce03d24584faddb658434cd3e264ad44671d55963aa2bdf04bb',
          },
          {
            number: 6,
            title: 'La mélodie au xylophone',
            statement: 'Entraînez-vous à jouer cette mélodie au xylophone, puis jouez-la sans faute à l’enseignant afin d’obtenir l’énigme suivante.',
            image: `/images/10h-escape-game/enigme-6.png`,
            imageAlt: 'Mélodie de quatre mesures en 4/4 à jouer au xylophone. Première note : Do.',
            prompt: "Le code donné par l'enseignant",
            help: "Jouez la mélodie sans faute à l'enseignant : il vous donnera le code qui débloque la dernière énigme.",
            numeric: true,
            hash: '63b238e57d34cec41e60a1d294131216cc24ebf976e1aeb708dadbf87123e6a5',
          },
          {
            number: 7,
            title: 'La dernière enveloppe',
            statement: 'Grâce aux indices suivants, trouvez la dernière enveloppe qui vous fera terminer l’aventure. L’enveloppe est cachée à l’intérieur de la salle. Soyez prudents dans votre recherche !',
            textByGroup: {
              '1': [
                "« On me frappe sans pitié, et pourtant je chante toujours.",
                "J’ai la voix d’un chanteur qui n’est ni basse ni baryton.",
                "Je dors à l’abri des regards sous mon domicile adoré. »",
              ],
              '2': [
                "« Je vis en hauteur avec des voisins qui me ressemblent comme des frères et sœurs.",
                "Je vis à l’abri sous le poids de la connaissance.",
                "Pour me trouver tu auras besoin du nombre de planètes du système solaire avant que Pluton soit rétrogradée,",
                "Et du nombre de types de signatures rythmiques existantes. »",
              ],
              '3': [
                "« Mon cousin est couché par terre et on le réveille à coups de pied.",
                "Ses deux petits frères sont toujours accrochés à lui.",
                "Moi, je suis seul mais j’ai trois jambes. »",
              ],
              '4': [
                "« Je suis né d’un seul arbre.",
                "On me trait volontiers de peau de vache mais c’est faux.",
                "Je sais chanter trois voix différentes. »",
              ],
              '5': [
                "« Je vis dans une table qui n’a que trois pieds.",
                "On dit que je suis marteau mais ce n’est pas vrai.",
                "Lorsque je pédale, je n’avance pas d’un mètre. »",
              ],
            },
            closing: 'Ouvrez l’enveloppe et entrez le mot de passe final qu’elle contient pour terminer l’escape game !',
            prompt: 'Le mot de passe final',
            hashByGroup: { '1': '9045764b2171428c4291e2759e424e82bbaf902e79e61dfd55995ed8eee5d1c2', '2': '6201c9e9eff29e1654a8c4732d2376fa1ca1525d598dfa93558b32deefdc6345', '3': 'a12e4d2109a8f1c795ae89305e65c7ffebc4b01abd08e766aa3d9e6c1d059544', '4': '72339b103483df0b20acdb1b83e53730d50d6f85b529acb975ae90bb493c87a5', '5': 'db28b25cf74ce3fc8a8bd93fd1269b0a086fcac2dbfddf5d5a88527c8cc57df3' },
          },
        ],
      },
    },
  ],
};

export default theme;
