/* Masari — vues Statistiques (heatmap, jalons) et Données. */
window.M = window.M || {};
M.views = M.views || {};

M.views.stats = (state) => {
  "use strict";
  const U = M.utils;
  const activity = M.engine.activityByDay(state);
  const level = M.engine.levelFromXp(M.engine.xpTotal(state));
  const streak = M.engine.streaks(state);
  const milestones = M.engine.milestones(state);
  const unlocked = milestones.filter((m) => m.unlocked).length;

  /* Heatmap : 26 dernières semaines, colonnes = semaines (lundi en haut). */
  const WEEKS = 26;
  const today = new Date();
  const mondayOffset = (today.getDay() + 6) % 7;
  const start = U.addDays(today, -mondayOffset - (WEEKS - 1) * 7);
  let cells = "";
  for (let week = 0; week < WEEKS; week += 1) {
    cells += '<div class="heat-week">';
    for (let day = 0; day < 7; day += 1) {
      const date = U.addDays(start, week * 7 + day);
      const key = U.dayKey(date);
      const value = activity[key] || 0;
      const future = date > today;
      const intensity = future ? -1 : value === 0 ? 0 : value < 15 ? 1 : value < 30 ? 2 : value < 60 ? 3 : 4;
      cells +=
        '<span class="heat-cell heat-' + intensity + '" title="' +
        U.esc(U.fmtDay(key)) + " : " + U.fmtMinutes(value) + '"></span>';
    }
    cells += "</div>";
  }

  return (
    '<section class="card">' +
    "  <h2>Activité — 26 dernières semaines</h2>" +
    '  <p class="muted">Minutes de journal + 15 min par étape cochée. ' +
    "Série en cours : <strong>" + streak.current + " jour" + (streak.current > 1 ? "s" : "") +
    "</strong> · record : " + streak.longest + " · jours actifs : " + streak.activeDays + ".</p>" +
    '  <div class="heatmap" role="img" aria-label="Carte de chaleur de l\'activité des 26 dernières semaines">' +
    cells + "</div>" +
    '  <div class="heat-legend"><span>Moins</span>' +
    [0, 1, 2, 3, 4].map((i) => '<span class="heat-cell heat-' + i + '"></span>').join("") +
    "<span>Plus</span></div>" +
    "</section>" +

    '<section class="card">' +
    "  <h2>Niveau " + level.level + " — " + level.xp + " XP</h2>" +
    M.ui.progressBar(level.percent) +
    '  <p class="muted">' + level.xpInLevel + " / " + level.xpForNext +
    " XP dans ce niveau. Les étapes rapportent 5 à 50 XP selon leur difficulté ; " +
    "le journal rapporte 1 XP par tranche de 10 minutes.</p>" +
    "</section>" +

    (state.tracks.length
      ? '<section class="card"><h2>Progression par parcours</h2>' +
        state.tracks
          .map((track) => {
            const p = M.engine.trackProgress(track);
            return (
              '<div class="stat-row"><span>' + U.esc(track.icon) + " " +
              U.esc(track.title) + '</span><span class="muted">' + p.done + "/" +
              p.total + " · " + p.percent + " %</span></div>" +
              M.ui.progressBar(p.percent, track.color)
            );
          })
          .join("") +
        "</section>"
      : "") +

    '<section class="card">' +
    "  <h2>Jalons — " + unlocked + " / " + milestones.length + " débloqués</h2>" +
    '  <div class="milestone-grid">' +
    milestones
      .map(
        (m) =>
          '<div class="milestone' + (m.unlocked ? " is-unlocked" : "") + '">' +
          '<span class="milestone-icon" aria-hidden="true">' + m.icon + "</span>" +
          "<strong>" + U.esc(m.title) + "</strong>" +
          '<span class="muted small">' + U.esc(m.hint) + "</span>" +
          (m.unlocked ? '<span class="milestone-badge">Débloqué</span>' : "") +
          "</div>"
      )
      .join("") +
    "</div></section>"
  );
};

M.views.data = (state) => {
  "use strict";
  const totals = M.engine.totals(state);
  const journal = M.engine.journalTotals(state);
  const settings = state.settings;

  const themeOption = (value, label) =>
    '<option value="' + value + '"' +
    (settings.theme === value ? " selected" : "") + ">" + label + "</option>";

  return (
    '<section class="card">' +
    "  <h2>Préférences</h2>" +
    '  <form class="settings-form" data-form="settings">' +
    '    <label>Thème<select name="theme">' +
    themeOption("auto", "Automatique (système)") +
    themeOption("light", "Clair") +
    themeOption("dark", "Sombre") +
    "</select></label>" +
    '    <label>Objectif quotidien (minutes)' +
    '      <input type="number" name="dailyGoalMinutes" min="5" max="600" step="5" value="' +
    settings.dailyGoalMinutes + '"></label>' +
    '    <button class="btn btn-primary" type="submit">Enregistrer</button>' +
    "  </form>" +
    "</section>" +

    '<section class="card">' +
    "  <h2>Tes données t'appartiennent</h2>" +
    '  <p class="muted">Actuellement : ' + totals.tracks + " parcours, " +
    totals.stepsDone + " / " + totals.stepsTotal + " étapes cochées, " +
    journal.days + " jours de journal. Tout est stocké uniquement dans ce " +
    "navigateur (localStorage). Exporte régulièrement une sauvegarde JSON.</p>" +
    '  <div class="data-actions">' +
    '    <button class="btn btn-primary" data-action="export">⬇ Exporter en JSON</button>' +
    '    <label class="btn btn-ghost file-btn">⬆ Importer un JSON' +
    '      <input type="file" accept="application/json,.json" data-input-file="import" hidden></label>' +
    "  </div>" +
    "</section>" +

    '<section class="card">' +
    "  <h2>Modèle de démonstration</h2>" +
    '  <p class="muted">Un exemple entièrement fictif (« Apprendre la guitare », ' +
    "« Photographie ») pour découvrir l'application. Il remplace les données actuelles.</p>" +
    '  <button class="btn btn-ghost" data-action="load-demo">Charger le modèle fictif</button>' +
    "</section>" +

    '<section class="card danger-zone">' +
    "  <h2>Zone dangereuse</h2>" +
    '  <p class="muted">Efface définitivement parcours, étapes et journal de ce navigateur.</p>' +
    '  <button class="btn btn-danger" data-action="reset">Tout effacer</button>' +
    "</section>"
  );
};
