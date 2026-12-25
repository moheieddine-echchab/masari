/* Masari — modèle de démonstration 100 % fictif.
 *
 * Chargé uniquement si l'utilisateur clique sur le bouton prévu :
 * l'application démarre vide. L'exemple « Apprendre la guitare » ne
 * décrit aucune personne réelle ; les dates sont générées par rapport
 * au jour du chargement pour que la heatmap et la série aient du sens.
 */
window.M = window.M || {};

M.demo = (() => {
  "use strict";
  const U = M.utils;

  function daysAgoIso(days) {
    return U.addDays(new Date(), -days).toISOString();
  }

  function step(title, xp, doneDaysAgo) {
    return {
      id: U.uid(),
      title,
      xp,
      done: doneDaysAgo !== null,
      doneAt: doneDaysAgo !== null ? daysAgoIso(doneDaysAgo) : null,
    };
  }

  function build() {
    const journal = {};
    const practice = [
      [6, 20, "Premiers accords, doigts qui piquent un peu."],
      [5, 25, "Enchaînement Do → Sol de plus en plus fluide."],
      [4, 15, "Session courte, travail du rythme au métronome."],
      [3, 30, "Première chanson entière, lentement."],
      [2, 20, "Accord de Fa : encore difficile, mais ça vient."],
      [1, 35, "Enregistrement pour écouter les progrès."],
      [0, 25, "Arpèges du matin."],
    ];
    practice.forEach(([daysAgo, minutes, note]) => {
      journal[U.dayKey(U.addDays(new Date(), -daysAgo))] = { minutes, note };
    });

    return {
      version: 1,
      tracks: [
        {
          id: U.uid(),
          title: "Apprendre la guitare (exemple fictif)",
          description:
            "Modèle de démonstration : remplace-le par ton propre parcours, ou supprime-le depuis l'onglet Données.",
          color: "#e17055",
          icon: "🎸",
          createdAt: daysAgoIso(6),
          skills: [
            {
              id: U.uid(),
              title: "Les bases",
              description: "Tenue, accordage et premiers accords ouverts.",
              steps: [
                step("Tenir la guitare et accorder les 6 cordes", 10, 6),
                step("Accords ouverts : Mi mineur et La mineur", 10, 5),
                step("Accords ouverts : Do, Sol et Ré", 10, 4),
                step("Enchaîner deux accords sans s'arrêter", 25, 3),
                step("L'accord de Fa (barré simplifié)", 25, null),
              ],
            },
            {
              id: U.uid(),
              title: "Rythme et main droite",
              description: "Régularité avant vitesse.",
              steps: [
                step("Battement régulier au métronome (60 bpm)", 10, 4),
                step("Motif rythmique bas-bas-haut", 10, 2),
                step("Jouer une chanson entière en rythme", 25, 1),
                step("Introduction aux arpèges", 25, null),
              ],
            },
            {
              id: U.uid(),
              title: "Répertoire",
              description: "Des morceaux simples, du début à la fin.",
              steps: [
                step("Premier morceau à 2 accords", 25, 3),
                step("Un morceau à 4 accords", 25, null),
                step("Jouer devant quelqu'un", 50, null),
              ],
            },
          ],
        },
        {
          id: U.uid(),
          title: "Photographie (exemple fictif)",
          description: "Deuxième exemple pour montrer plusieurs parcours en parallèle.",
          color: "#0984e3",
          icon: "📷",
          createdAt: daysAgoIso(3),
          skills: [
            {
              id: U.uid(),
              title: "Comprendre l'appareil",
              description: "",
              steps: [
                step("Ouverture, vitesse, ISO : le triangle d'exposition", 10, 2),
                step("Mode manuel : première sortie photo", 25, null),
                step("Composition : règle des tiers", 10, null),
              ],
            },
          ],
        },
      ],
      journal,
      settings: { theme: "auto", dailyGoalMinutes: 30 },
    };
  }

  return { build };
})();
