import type { ThemeContent } from '../../types';

// Sous-thème de « Jeux » (9H) : page où les 5 groupes entrent les réponses de l'escape game.
// Les réponses ne sont PAS écrites en clair (le dépôt est public) : seules leurs empreintes SHA-256
// figurent ici, calculées sur « musique-en-ligne/escape/<n° d'énigme>/<réponse en minuscules, sans
// accents ni espaces> ». Les réponses sont dans le dossier « Escape game – Réponses des énigmes ».
// Pour changer une réponse : recalculer l'empreinte avec la même règle (voir src/scripts/exercises/escape-game.ts).
const GRADE = '9h';
const SLUG = 'escape-game-musical';

const theme: ThemeContent = {
  grade: GRADE,
  slug: SLUG,
  parent: 'jeux',
  order: 4,
  title: 'Escape Game musical',
  description: 'Six énigmes musicales à résoudre en groupe pour trouver codes secrets et mots de passe.',
  colorVar: '--color-9h',
  icon: '🔐',
  interactive: true,
  intro:
    "Par groupe, résolvez les six énigmes musicales de l'escape game. Chaque énigme cache un code secret ou un mot de passe : entrez-le ci-dessous pour débloquer l'énigme suivante, jusqu'au mot de passe final !",
  heroImage: '/images/themes/9h-escape-game.svg',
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
        id: '9h-escape-game-musical',
        groups: 5,
        successUrl: '/9h/jeux/escape-game-musical/felicitations/',
        enigmes: [
          {
            number: 1,
            title: 'Le mot secret',
            statement: 'Lisez les notes et traduisez-les en lettres afin de découvrir le mot secret.',
            image: `/images/9h-escape-game/enigme-1.png`,
            imageAlt: 'Six notes sur une portée en clé de sol, un aide-mémoire avec le nom des notes de Do à Sol et le tableau Do = C, Ré = D, Mi = E, Fa = F, Sol = G, La = A, Si = B.',
            prompt: 'Le mot secret',
            hash: '826d1bfe14cfdcc8615fe1d65bb37dd7991179ae2f30243896f19c334f910153',
          },
          {
            number: 2,
            title: 'Les cinq extraits',
            prompt: 'Le mot de passe',
            statement: 'Écoutez ces 5 extraits. Pour chaque question, trouvez la lettre de la bonne réponse afin de créer le mot de passe.',
            questions: [
              { text: 'Question n° 1 : Quel instrument joue la mélodie ?', options: [['S', 'la trompette'], ['M', 'le violon']] },
              { text: 'Question n° 2 : Quel est ce chant ?', options: [['A', 'Douce nuit'], ['E', 'We Wish You a Merry Christmas']] },
              { text: 'Question n° 3 : Combien de temps y a-t-il dans chaque mesure ?', options: [['P', '3 temps'], ['L', '4 temps']] },
              { text: 'Question n° 4 : Ce chant connu est joué… (majeur = plutôt lumineux et joyeux ; mineur = plutôt sombre et triste)', options: [['U', 'en majeur (comme l’original)'], ['I', 'en mineur']] },
              { text: 'Question n° 5 : Quel est ce chant et d’où vient-il ?', options: [['V', 'Jingle Bells – États-Unis'], ['N', 'Deck the Halls – pays de Galles']] },
            ],
            extracts: [
              { label: 'Extrait 1', src: '/audio/escape-game/enigme-3-extrait-1.mp3' },
              { label: 'Extrait 2', src: '/audio/escape-game/enigme-3-extrait-2.mp3' },
              { label: 'Extrait 3', src: '/audio/escape-game/enigme-3-extrait-3.mp3' },
              { label: 'Extrait 4', src: '/audio/escape-game/enigme-3-extrait-4.mp3' },
              { label: 'Extrait 5', src: '/audio/escape-game/enigme-3-extrait-5.mp3' },
            ],
            hash: '04c9461466585295285312ac570c92924e094ae24b250e4a68af17436572a0f4',
          },
          {
            number: 3,
            title: 'Les additions de rythmes',
            statement: 'Additionnez le nombre de temps de chaque rythme. Le résultat de chaque calcul constitue le code secret.',
            image: `/images/9h-escape-game/enigme-3.png`,
            imageWidth: 720,
            imageAlt: 'Quatre additions de valeurs de notes et de silences, avec un aide-mémoire des valeurs (ronde = 4 temps, blanche = 2, noire = 1, croche = ½, soupir = 1, le point ajoute la moitié).',
            prompt: 'Le code secret (4 chiffres)',
            numeric: true,
            hash: '13bb00fac84911b9564bd5eb96b2cb9c24b1fc6ba0ec62b0fedf302dcbc7a955',
          },
          {
            number: 4,
            title: 'Les mesures à compléter',
            statement: 'Complétez les mesures avec un rythme du tableau. Chaque chiffre constitue le code secret.',
            image: `/images/9h-escape-game/enigme-4.png`,
            imageAlt: 'Tableau de sept rythmes numérotés et quatre mesures à compléter (3/4, 4/4, 2/4 et 2/4), avec un rappel des valeurs.',
            prompt: 'Le code secret (4 chiffres)',
            numeric: true,
            hash: '5e9251d0abd5073c57b064bad248ff717ba0e379dcd1e52997797e8db65541c0',
          },
          {
            number: 5,
            title: 'La mélodie au xylophone',
            statement: 'Entraînez-vous à jouer cette mélodie au xylophone, puis jouez-la sans faute à l’enseignant afin d’obtenir l’énigme suivante.',
            image: `/images/9h-escape-game/enigme-5.png`,
            imageAlt: 'Mélodie de quatre mesures en 4/4 à jouer au xylophone, avec le nom des notes : Do Do Sol Sol, La La Sol, Fa Fa Mi Mi, Ré Ré Do.',
            prompt: "Le code donné par l'enseignant",
            help: "Jouez la mélodie sans faute à l'enseignant : il vous donnera le code qui débloque la dernière énigme.",
            numeric: true,
            hash: '49ffa66446b261ef0512452a8dd1f21d83d04917828f01632655226c8e076ce0',
          },
          {
            number: 6,
            title: 'La dernière enveloppe',
            statement: 'Grâce aux indices suivants, trouvez la dernière enveloppe qui vous fera terminer l’aventure. L’enveloppe est cachée à l’intérieur de la salle. Soyez prudents dans votre recherche !',
            textByGroup: {
              '1': [
                "« On me frappe sans pitié, et pourtant je chante toujours.",
                "J’ai la voix d’un chanteur qui n’est ni basse ni baryton.",
                "Je dors à l’abri des regards sous mon domicile adoré. »",
                "Indice bonus : je suis un instrument à lames… ni le plus aigu, ni le plus grave.",
              ],
              '2': [
                "« Je vis en hauteur avec des voisins qui me ressemblent comme des frères et sœurs.",
                "Je vis à l’abri sous le poids de la connaissance.",
                "Pour me trouver tu auras besoin du nombre de planètes du système solaire avant que Pluton soit rétrogradée,",
                "Et du nombre de types de signatures rythmiques existantes. »",
                "Indice bonus : cherche du côté des casiers : le nom de la classe commence par « 9VG ».",
              ],
              '3': [
                "« Mon cousin est couché par terre et on le réveille à coups de pied.",
                "Ses deux petits frères sont toujours accrochés à lui.",
                "Moi, je suis seul mais j’ai trois jambes.",
                "Tout le monde me craint car je peux pincer. »",
                "Indice bonus : je fais partie de la batterie.",
              ],
              '4': [
                "« Je suis né d’un seul arbre.",
                "On me trait volontiers de peau de vache mais c’est faux.",
                "Je sais chanter trois voix différentes. »",
                "Indice bonus : je viens d’Afrique de l’Ouest et on me joue avec les mains.",
              ],
              '5': [
                "« Je vis dans une table qui n’a que trois pieds.",
                "On dit que je suis marteau mais ce n’est pas vrai.",
                "Lorsque je pédale, je n’avance pas d’un mètre. »",
                "Indice bonus : j’ai des touches blanches et noires.",
              ],
            },
            closing: 'Ouvrez l’enveloppe et entrez le mot de passe final qu’elle contient pour terminer l’escape game !',
            prompt: 'Le mot de passe final',
            hashByGroup: { '1': 'd9ef34c35be2389ac434d5d67dc142e2a03f037d10116aa66e7c6909f195efff', '2': '9110c24d92dbe671fb040b49636738d035c7c2c80be2d7ed395026100af9a612', '3': 'ffd6962ad06bfd14e3911637108c839de06480b57cac8c1c787e1e64aa2aad08', '4': '13b79c3cb563c2270fcfc78d07721062b6d210ae942f7bc5229724d1d9f41539', '5': '6ebafd42af556eb6619e55124789b9e79941e1ab265091cfe6ab32ba1e34eec9' },
          },
        ],
      },
    },
  ],
};

export default theme;
