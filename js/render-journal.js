/* Masari — vue Journal : minutes de pratique et notes, jour par jour. */
window.M = window.M || {};
M.views = M.views || {};

M.views.journal = (state) => {
  "use strict";
  const U = M.utils;
  const totals = M.engine.journalTotals(state);
  const streak = M.engine.streaks(state);
  const goal = state.settings.dailyGoalMinutes;
  const todayKey = U.todayKey();
  const today = state.journal[todayKey] || { minutes: 0, note: "" };

  const keys = Object.keys(state.journal)
    .filter((key) => {
      const e = state.journal[key];
      return (e.minutes || 0) > 0 || (e.note || "").trim();
    })
    .sort()
    .reverse();

  return (
    '<section class="kpi-row">' +
    '<div class="card kpi"><span class="kpi-icon">⏱️</span><span class="kpi-value">' +
    U.fmtMinutes(totals.minutes) + '</span><span class="kpi-label">Total consigné</span></div>' +
    '<div class="card kpi"><span class="kpi-icon">📅</span><span class="kpi-value">' +
    totals.days + '</span><span class="kpi-label">Jours actifs</span></div>' +
    '<div class="card kpi"><span class="kpi-icon">🔥</span><span class="kpi-value">' +
    streak.current + ' j</span><span class="kpi-label">Série en cours (record : ' +
    streak.longest + " j)</span></div>" +
    '<div class="card kpi"><span class="kpi-icon">📊</span><span class="kpi-value">' +
    U.fmtMinutes(totals.averagePerActiveDay) +
    '</span><span class="kpi-label">Moyenne / jour actif</span></div>' +
    "</section>" +

    '<section class="card">' +
    "  <h2>Aujourd'hui — " + U.esc(U.fmtDay(todayKey)) + "</h2>" +
    '  <p class="muted">Objectif quotidien : ' + U.fmtMinutes(goal) +
    " · consigné : <strong>" + U.fmtMinutes(today.minutes || 0) + "</strong>" +
    ((today.minutes || 0) >= goal ? " — objectif atteint 🎉" : "") + "</p>" +
    M.ui.progressBar(U.clamp(U.pct(today.minutes || 0, goal), 0, 100), "#00b894") +
    '  <form class="journal-form" data-form="journal-today">' +
    '    <label>Minutes de pratique' +
    '      <input type="number" name="minutes" min="0" max="1440" step="5" value="' +
    (today.minutes || 0) + '"></label>' +
    '    <label class="grow">Note du jour' +
    '      <input type="text" name="note" maxlength="1000" placeholder="Qu\'as-tu travaillé ?" value="' +
    U.esc(today.note || "") + '"></label>' +
    '    <button class="btn btn-primary" type="submit">Enregistrer</button>' +
    "  </form>" +
    '  <div class="quick-add">' +
    [10, 15, 25, 45, 60]
      .map(
        (m) =>
          '<button class="btn btn-ghost btn-sm" data-action="journal-add" data-minutes="' +
          m + '">+' + m + " min</button>"
      )
      .join("") +
    "  </div>" +
    "</section>" +

    '<section class="card">' +
    '  <div class="section-head"><h2>Historique</h2>' +
    '  <button class="btn btn-ghost btn-sm" data-action="journal-past">＋ Jour passé</button></div>' +
    (keys.length
      ? '<ul class="journal-list">' +
        keys
          .map((key) => {
            const entry = state.journal[key];
            return (
              '<li class="journal-entry">' +
              '<span class="journal-date">' + U.esc(U.fmtDay(key)) + "</span>" +
              '<span class="journal-minutes">' + U.fmtMinutes(entry.minutes || 0) + "</span>" +
              '<span class="journal-note">' + U.esc(entry.note || "") + "</span>" +
              '<span class="row-actions">' +
              '<button class="icon-btn" title="Modifier" aria-label="Modifier l\'entrée" data-action="journal-edit" data-day="' + key + '">✎</button>' +
              '<button class="icon-btn danger" title="Supprimer" aria-label="Supprimer l\'entrée" data-action="journal-delete" data-day="' + key + '">✕</button>' +
              "</span></li>"
            );
          })
          .join("") +
        "</ul>"
      : '<p class="muted">Aucune entrée pour l\'instant. Consigne ta première session ci-dessus : ' +
        "chaque tranche de 10 minutes rapporte 1 XP.</p>") +
    "</section>"
  );
};
