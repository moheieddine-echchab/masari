/* Masari — export / import JSON.
 *
 * Les données appartiennent à l'utilisateur : un fichier JSON lisible,
 * réimportable tel quel (sauvegarde, changement d'appareil, partage
 * d'un modèle de parcours). L'import passe par la même validation
 * défensive que le chargement initial (voir store.sanitize).
 */
window.M = window.M || {};

M.data = (() => {
  "use strict";

  function exportJson() {
    const payload = {
      app: "masari",
      exportedAt: new Date().toISOString(),
      data: M.store.get(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "masari-export-" + M.utils.todayKey() + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    M.app.toast("Export téléchargé.");
  }

  function importJson(file, onDone) {
    const reader = new FileReader();
    reader.onerror = () => M.app.toast("Lecture du fichier impossible.");
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        /* Accepte le format d'export { app, data } comme un état brut. */
        const candidate = parsed && parsed.data ? parsed.data : parsed;
        const clean = M.store.sanitize(candidate);
        if (!clean.tracks.length && !Object.keys(clean.journal).length) {
          M.app.toast("Ce fichier ne contient aucune donnée Masari reconnaissable.");
          return;
        }
        M.forms.confirm({
          title: "Importer ces données ?",
          message:
            "L'import remplace entièrement les parcours et le journal actuels (" +
            clean.tracks.length + " parcours, " +
            Object.keys(clean.journal).length + " jours de journal). " +
            "Pense à exporter tes données actuelles avant si tu veux les garder.",
          confirmLabel: "Importer et remplacer",
          onConfirm() {
            M.store.replace(clean);
            M.app.toast("Données importées.");
            if (onDone) onDone();
          },
        });
      } catch (err) {
        M.app.toast("Fichier invalide : ce n'est pas du JSON lisible.");
      }
    };
    reader.readAsText(file);
  }

  function loadDemo(onDone) {
    const apply = () => {
      M.store.replace(M.demo.build());
      M.app.toast("Modèle de démonstration chargé (données fictives).");
      if (onDone) onDone();
    };
    const state = M.store.get();
    if (state.tracks.length || Object.keys(state.journal).length) {
      M.forms.confirm({
        title: "Charger le modèle de démonstration ?",
        message:
          "Le modèle fictif (« Apprendre la guitare »…) remplace tes données actuelles. " +
          "Exporte-les d'abord si tu veux les conserver.",
        confirmLabel: "Remplacer par le modèle",
        onConfirm: apply,
      });
    } else {
      apply();
    }
  }

  function resetAll(onDone) {
    M.forms.confirm({
      title: "Tout effacer ?",
      message:
        "Tous les parcours, étapes et le journal stockés dans ce navigateur seront supprimés. " +
        "Cette action est irréversible sans export préalable.",
      confirmLabel: "Tout effacer",
      onConfirm() {
        M.store.reset();
        M.app.toast("Données effacées. Masari repart de zéro.");
        if (onDone) onDone();
      },
    });
  }

  return { exportJson, importJson, loadDemo, resetAll };
})();
