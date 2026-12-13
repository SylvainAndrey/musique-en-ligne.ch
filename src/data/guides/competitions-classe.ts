// Modes d'emploi pour l'enseignant des compétitions de classe (jeu projeté au tableau, élèves sur
// iPad ou téléphone ; voir public/jeux/solfege/<degré>/classe/). Les étapes communes sont écrites
// une seule fois ; chaque jeu ajoute ses réglages et le déroulement d'une question.
type Step = { title: string; text: string };

const prepare: Step = {
  title: 'Avant la séance',
  text: "Ouvrez cette page sur l'ordinateur relié au projecteur, puis cliquez sur « Ouvrir le jeu en grand ↗ » (ou « Plein écran ») pour que toute la classe voie bien le tableau. Les élèves ont besoin d'un iPad ou d'un téléphone connecté à Internet, sans compte ni application.",
};
/** L'exemple de nom de classe suit le degré de la page (« 9H A », « 10H A », « 11H A »). */
type Degre = '9H' | '10H' | '11H';
const classe = (degre: Degre): Step => ({
  title: 'Indiquer la classe',
  text: `Écrivez le nom de la classe (par exemple « ${degre} A »). Si l'accès est protégé, le code enseignant est demandé la première fois, puis retenu sur cet ordinateur.`,
});
const create: Step = {
  title: 'Créer la partie',
  text: "Cliquez sur « Créer la partie » : un code QR et un code à 4 chiffres s'affichent au tableau.",
};
const join: Step = {
  title: 'Faire rejoindre les élèves',
  text: "Les élèves scannent le code QR, ou vont sur musique-en-ligne.ch/jouer et entrent le code à 4 chiffres, puis leur prénom. Les prénoms apparaissent au tableau au fur et à mesure ; le × à côté d'un nom retire un élève. Quand tout le monde est là, cliquez sur « Commencer ».",
};
const end: Step = {
  title: 'Fin de la partie',
  text: "Après la dernière question (ou avec « Terminer la partie »), le podium et les 10 meilleurs s'affichent. « Rejouer avec les mêmes élèves » relance une partie sans les faire rejoindre à nouveau ; « Nouvelle partie » permet de changer les réglages. Aucun résultat n'est enregistré : prénoms et points sont effacés du serveur 3 minutes après la fin.",
};
const tip: Step = {
  title: 'Astuces',
  text: "« Enchaîner automatiquement les questions » passe à la question suivante 8 secondes après chaque réponse : pratique pour circuler dans la classe. Si le tableau est peu visible, cochez l'option qui affiche aussi la question sur les appareils des élèves.",
};

export const guideCompetitionRythmique = (degre: Degre): Step[] => [
  prepare,
  classe(degre),
  {
    title: 'Choisir les réglages',
    text: "Rythmes créés au hasard ou tirés d'un exercice, niveau, longueur (1 à 4 mesures), tempo et nombre de questions. Cochez « Métronome pendant que les élèves jouent » pour les guider, ou décochez-le pour ne garder que le décompte.",
  },
  create,
  join,
  {
    title: 'Pendant une question',
    text: "Le rythme s'affiche au tableau. Après le décompte, tous les élèves le tapent en même temps du doigt sur leur appareil, qui sonne comme des claves. Les points vont à la précision. « ↻ Refaire ce rythme » le fait rejouer, « Question suivante → » passe au suivant. Pour une polyrythmie, la classe est partagée en deux groupes (G1 et G2) : chaque élève voit son groupe sur son appareil.",
  },
  end,
  { title: 'Astuce', text: "« Enchaîner automatiquement les questions » passe au rythme suivant 8 secondes après chaque réponse : pratique pour circuler dans la classe." },
];

export const guideCompetitionDicteeRythmique = (degre: Degre): Step[] => [
  prepare,
  classe(degre),
  {
    title: 'Choisir les réglages',
    text: "Rythmes créés au hasard ou tirés d'un exercice, niveau, tempo, nombre de questions et temps pour répondre (de 5 à 20 secondes).",
  },
  create,
  join,
  {
    title: 'Pendant une question',
    text: "Quatre rythmes (A, B, C, D) s'affichent et le tableau en joue un : « ▶ Réécouter » le fait entendre à nouveau. Chaque élève choisit sur son appareil le rythme entendu ; plus il répond vite, plus il gagne de points. « Afficher la réponse » montre la solution, puis « Question suivante → » passe à la suivante.",
  },
  end,
  tip,
];

export const guideCompetitionLectureDeNotes = (degre: Degre): Step[] => [
  prepare,
  classe(degre),
  {
    title: 'Choisir les réglages',
    text: "Clé (sol, fa ou les deux mélangées), niveau (de 1, une note dans la portée, à 6, deux mesures de 8 notes), nombre de questions et temps pour répondre (de 5 à 20 secondes).",
  },
  create,
  join,
  {
    title: 'Pendant une question',
    text: "Une note ou une suite de notes s'affiche au tableau ; chaque élève touche son nom sur son appareil. Plus il répond vite, plus il gagne de points. « Afficher la réponse » montre la solution, puis « Question suivante → » passe à la suivante.",
  },
  end,
  tip,
];
