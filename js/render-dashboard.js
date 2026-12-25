/* Masari — composants partagés + vue Tableau de bord. */
window.M = window.M || {};

M.ui = (() => {
  "use strict";
  const U = M.utils;

  function progressBar(percent, color) {
    return (
      '<div class="bar" role="progressbar" aria-valuenow="' + percent +
      '" aria-valuemin="0" aria-valuemax="100">' +
      '<div class="bar-fill" style="width:' + percent + "%" +
      (color ? ";background:" + color : "") + '"></div></div>'
    );
  }

  function ring(percent, color, size) {
    const r = 34;
    const circumference = 2 * Math.PI * r;
    const offset = circumference * (1 - percent / 100);
    return (
      '<svg class="ring" width="' + (size || 84) + '" height="' + (size || 84) +
      '" viewBox="0 0 84 84" role="img" aria-label="' + percent + ' %">' +
      '<circle class="ring-bg" cx="42" cy="42" r="' + r + '"></circle>' +
      '<circle class="ring-fill" cx="42" cy="42" r="' + r + '"' +
      ' stroke="' + (color || "var(--accent)") + '"' +
      ' stroke-dasharray="' + circumference.toFixed(1) + '"' +
      ' stroke-dashoffset="' + offset.toFixed(1) + '"></circle>' +
      '<text class="ring-text" x="42" y="47" text-anchor="middle">' + percent + "%</text>" +
      "</svg>"
    );
  }

  function emptyState() {
    return (
      '<section class="empty card">' +
      '  <div class="empty-icon" aria-hidden="true">🧭</div>' +
      "  <h2>Ton parcours commence ici</h2>" +
      "  <p>Masari démarre <strong>vide</strong> : crée ton premier parcours " +
      "(une langue, un instrument, un sport, une compétence…), découpe-le en " +
      "compétences puis en petites étapes, et coche-les au fur et à mesure.</p>" +
      '  <div class="empty-actions">' +
      '    <button class="btn btn-primary" data-action="new-track">＋ Créer mon premier parcours</button>' +
      '    <button class="btn btn-ghost" data-action="load-demo">Voir un modèle fictif (guitare)</button>' +
      "  </div>" +
      '  <p class="empty-note">Tout reste dans ton navigateur : aucun compte, ' +
      "aucune donnée envoyée. Export JSON à tout moment depuis l'onglet Données.</p>" +
      "</section>"
    );
  }

  function trackCard(track) {
    const p = M.engine.trackProgress(track);
    return (
      '<article class="card track-card" style="--track:' + U.esc(track.color) + '">' +
      '  <button class="track-card-main" data-action="open-track" data-track="' + track.id + '">' +
      '    <span class="track-icon" aria-hidden="true">' + U.esc(track.icon) + "</span>" +
      '    <span class="track-card-body">' +
      '      <span class="track-title">' + U.esc(track.title) + "</span>" +
      (track.description
        ? '      <span class="track-desc">' + U.esc(track.description) + "</span>"
        : "") +
      '      <span class="track-meta">' + p.done + " / " + p.total + " étapes · " +
      track.skills.length + " compétence" + (track.skills.length > 1 ? "s" : "") + "</span>" +
      progressBar(p.percent, track.color) +
      "    </span>" +
      ring(p.percent, track.color, 64) +
      "  </button>" +
      "</article>"
    );
  }

  return { progressBar, ring, emptyState, trackCard };
})();

M.views = M.views || {};

M.views.dashboard = (state) => {
  "use strict";
  const U = M.utils;
  if (!state.tracks.length) return M.ui.emptyState();

  const totals = M.engine.totals(state);
  const level = M.engine.levelFromXp(M.engine.xpTotal(state));
  const streak = M.engine.streaks(state);
  const journal = M.engine.journalTotals(state);
  const next = M.engine.nextSteps(state, 5);
  const today = state.journal[U.todayKey()];
  const goal = state.settings.dailyGoalMinutes;
  const todayMinutes = today ? today.minutes || 0 : 0;

  const kpi = (icon, value, label) =>
    '<div class="card kpi"><span class="kpi-icon" aria-hidden="true">' + icon +
    '</span><span class="kpi-value">' + value + '</span><span class="kpi-label">' +
    label + "</span></div>";

  return (
    '<section class="kpi-row">' +
    kpi("⭐", level.xp + " XP", "Niveau " + level.level) +
    kpi("🔥", streak.current + " j", "Série en cours") +
    kpi("✅", totals.stepsDone + " / " + totals.stepsTotal, "Étapes cochées") +
    kpi("⏱️", U.fmtMinutes(journal.minutes), "Pratique consignée") +
    "</section>" +

    '<section class="card level-card">' +
    M.ui.ring(totals.percent, null, 84) +
    '<div class="level-body">' +
    "  <h2>Progression globale : " + totals.percent + " %</h2>" +
    "  <p>Niveau " + level.level + " — encore " +
    (level.xpForNext - level.xpInLevel) + " XP avant le niveau " + (level.level + 1) + ".</p>" +
    M.ui.progressBar(level.percent) +
    '  <p class="goal-line">Objectif du jour : ' + U.fmtMinutes(todayMinutes) +
    " / " + U.fmtMinutes(goal) +
    (todayMinutes >= goal ? " — atteint, bravo 🎉" : "") + "</p>" +
    M.ui.progressBar(U.clamp(U.pct(todayMinutes, goal), 0, 100), "#00b894") +
    "</div></section>" +

    '<div class="section-head"><h2>Mes parcours</h2>' +
    '<button class="btn btn-primary btn-sm" data-action="new-track">＋ Nouveau parcours</button></div>' +
    '<section class="track-grid">' +
    state.tracks.map(M.ui.trackCard).join("") +
    "</section>" +

    (next.length
      ? '<section class="card"><h2>Prochaines étapes</h2><ul class="next-list">' +
        next
          .map(
            ({ track, skill, step }) =>
              '<li><label class="step-check">' +
              '<input type="checkbox" data-action-change="toggle-step" data-track="' +
              track.id + '" data-skill="' + skill.id + '" data-step="' + step.id + '">' +
              '<span class="step-title">' + U.esc(step.title) + "</span></label>" +
              '<span class="next-context">' + U.esc(track.icon) + " " + U.esc(track.title) +
              " · " + U.esc(skill.title) + " · +" + step.xp + " XP</span></li>"
          )
          .join("") +
        "</ul></section>"
      : '<section class="card"><h2>🎉 Tout est coché</h2>' +
        "<p>Ajoute de nouvelles étapes ou un nouveau parcours pour continuer.</p></section>")
  );
};
