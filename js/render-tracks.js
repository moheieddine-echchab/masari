/* Masari — vue Parcours : liste, détail, compétences et étapes. */
window.M = window.M || {};
M.views = M.views || {};

M.views.tracks = (state, ui) => {
  "use strict";
  const U = M.utils;

  if (!state.tracks.length) return M.ui.emptyState();

  const selected =
    state.tracks.find((t) => t.id === ui.selectedTrackId) || state.tracks[0];
  const p = M.engine.trackProgress(selected);
  const query = (ui.stepQuery || "").toLowerCase();

  const skillHtml = (skill) => {
    const sp = M.engine.skillProgress(skill);
    const steps = skill.steps.filter(
      (step) => !query || step.title.toLowerCase().includes(query)
    );
    return (
      '<section class="card skill" style="--track:' + U.esc(selected.color) + '">' +
      '  <header class="skill-head">' +
      "    <div><h3>" + U.esc(skill.title) + "</h3>" +
      (skill.description ? '<p class="muted">' + U.esc(skill.description) + "</p>" : "") +
      '    <p class="muted small">' + sp.done + " / " + sp.total + " étapes · " + sp.percent + " %</p></div>" +
      '    <div class="row-actions">' +
      '      <button class="btn btn-ghost btn-sm" data-action="edit-skill" data-track="' + selected.id + '" data-skill="' + skill.id + '">Modifier</button>' +
      '      <button class="btn btn-ghost btn-sm danger" data-action="delete-skill" data-track="' + selected.id + '" data-skill="' + skill.id + '">Supprimer</button>' +
      "    </div>" +
      "  </header>" +
      M.ui.progressBar(sp.percent, selected.color) +
      '<ul class="step-list">' +
      (steps.length
        ? steps
            .map(
              (step) =>
                '<li class="step' + (step.done ? " is-done" : "") + '">' +
                '<label class="step-check">' +
                '<input type="checkbox" data-action-change="toggle-step" data-track="' +
                selected.id + '" data-skill="' + skill.id + '" data-step="' + step.id + '"' +
                (step.done ? " checked" : "") + ">" +
                '<span class="step-title">' + U.esc(step.title) + "</span></label>" +
                '<span class="step-meta">+' + step.xp + " XP" +
                (step.done && step.doneAt
                  ? " · " + U.fmtDay(U.dayKey(step.doneAt))
                  : "") +
                "</span>" +
                '<span class="row-actions">' +
                '<button class="icon-btn" title="Monter" aria-label="Monter l\'étape" data-action="move-step" data-dir="-1" data-track="' + selected.id + '" data-skill="' + skill.id + '" data-step="' + step.id + '">↑</button>' +
                '<button class="icon-btn" title="Descendre" aria-label="Descendre l\'étape" data-action="move-step" data-dir="1" data-track="' + selected.id + '" data-skill="' + skill.id + '" data-step="' + step.id + '">↓</button>' +
                '<button class="icon-btn" title="Modifier" aria-label="Modifier l\'étape" data-action="edit-step" data-track="' + selected.id + '" data-skill="' + skill.id + '" data-step="' + step.id + '">✎</button>' +
                '<button class="icon-btn danger" title="Supprimer" aria-label="Supprimer l\'étape" data-action="delete-step" data-track="' + selected.id + '" data-skill="' + skill.id + '" data-step="' + step.id + '">✕</button>' +
                "</span></li>"
            )
            .join("")
        : '<li class="muted">' +
          (query ? "Aucune étape ne correspond à la recherche." : "Aucune étape pour l'instant.") +
          "</li>") +
      "</ul>" +
      '<button class="btn btn-ghost btn-sm" data-action="new-step" data-track="' +
      selected.id + '" data-skill="' + skill.id + '">＋ Ajouter une étape</button>' +
      "</section>"
    );
  };

  return (
    '<div class="tracks-layout">' +
    '<aside class="tracks-side">' +
    '  <div class="section-head"><h2>Parcours</h2>' +
    '  <button class="btn btn-primary btn-sm" data-action="new-track">＋ Nouveau</button></div>' +
    state.tracks
      .map((track) => {
        const tp = M.engine.trackProgress(track);
        return (
          '<button class="track-tab' + (track.id === selected.id ? " is-active" : "") +
          '" data-action="open-track" data-track="' + track.id +
          '" style="--track:' + U.esc(track.color) + '">' +
          '<span aria-hidden="true">' + U.esc(track.icon) + "</span> " +
          '<span class="track-tab-title">' + U.esc(track.title) + "</span>" +
          '<span class="track-tab-pct">' + tp.percent + " %</span></button>"
        );
      })
      .join("") +
    "</aside>" +

    '<div class="tracks-main">' +
    '  <section class="card track-hero" style="--track:' + U.esc(selected.color) + '">' +
    '    <div class="track-hero-icon" aria-hidden="true">' + U.esc(selected.icon) + "</div>" +
    "    <div class=\"track-hero-body\"><h2>" + U.esc(selected.title) + "</h2>" +
    (selected.description ? '<p class="muted">' + U.esc(selected.description) + "</p>" : "") +
    '    <p class="muted small">' + p.done + " / " + p.total + " étapes · " + p.percent + " %</p>" +
    M.ui.progressBar(p.percent, selected.color) +
    "    </div>" +
    M.ui.ring(p.percent, selected.color, 76) +
    "  </section>" +
    '  <div class="toolbar">' +
    '    <input type="search" class="search" placeholder="Rechercher une étape…" ' +
    'value="' + U.esc(ui.stepQuery || "") + '" data-input="step-query" aria-label="Rechercher une étape">' +
    '    <button class="btn btn-primary btn-sm" data-action="new-skill" data-track="' + selected.id + '">＋ Compétence</button>' +
    '    <button class="btn btn-ghost btn-sm" data-action="edit-track" data-track="' + selected.id + '">Modifier le parcours</button>' +
    '    <button class="btn btn-ghost btn-sm danger" data-action="delete-track" data-track="' + selected.id + '">Supprimer</button>' +
    "  </div>" +
    (selected.skills.length
      ? selected.skills.map(skillHtml).join("")
      : '<section class="card"><h3>Aucune compétence</h3>' +
        "<p>Découpe ce parcours en compétences (par exemple « Les bases », " +
        "« Pratique », « Projet final »), puis ajoute des étapes à cocher dans chacune.</p>" +
        '<button class="btn btn-primary" data-action="new-skill" data-track="' +
        selected.id + '">＋ Ajouter une compétence</button></section>') +
    "</div></div>"
  );
};
