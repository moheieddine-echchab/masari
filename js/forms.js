/* Masari — formulaires modaux génériques.
 *
 * Un seul composant <dialog> réutilisé pour créer / modifier un
 * parcours, une compétence, une étape ou une entrée de journal.
 * Champs supportés : text, textarea, number, date, select, color.
 */
window.M = window.M || {};

M.forms = (() => {
  "use strict";
  const U = M.utils;
  let dialog = null;

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "modal";
    dialog.innerHTML =
      '<form method="dialog" class="modal-card" novalidate>' +
      '  <h2 class="modal-title"></h2>' +
      '  <div class="modal-fields"></div>' +
      '  <div class="modal-actions">' +
      '    <button type="button" class="btn btn-ghost" data-close>Annuler</button>' +
      '    <button type="submit" class="btn btn-primary">Enregistrer</button>' +
      "  </div>" +
      "</form>";
    document.body.appendChild(dialog);
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    return dialog;
  }

  function fieldHtml(field) {
    const id = "field-" + field.name;
    const label = '<label for="' + id + '">' + U.esc(field.label) + "</label>";
    const required = field.required ? " required" : "";
    let control = "";
    if (field.type === "textarea") {
      control =
        '<textarea id="' + id + '" name="' + field.name + '" rows="3" placeholder="' +
        U.esc(field.placeholder || "") + '">' + U.esc(field.value || "") + "</textarea>";
    } else if (field.type === "select") {
      control =
        '<select id="' + id + '" name="' + field.name + '">' +
        field.options
          .map(
            (opt) =>
              '<option value="' + U.esc(opt.value) + '"' +
              (String(opt.value) === String(field.value) ? " selected" : "") +
              ">" + U.esc(opt.label) + "</option>"
          )
          .join("") +
        "</select>";
    } else if (field.type === "color") {
      control =
        '<div class="color-row">' +
        M.store.TRACK_COLORS.map(
          (color) =>
            '<label class="color-dot" style="--dot:' + color + '">' +
            '<input type="radio" name="' + field.name + '" value="' + color + '"' +
            (color === field.value ? " checked" : "") + ">" +
            '<span class="sr-only">' + color + "</span></label>"
        ).join("") +
        "</div>";
    } else {
      control =
        '<input id="' + id + '" name="' + field.name + '" type="' + (field.type || "text") + '"' +
        ' value="' + U.esc(field.value == null ? "" : field.value) + '"' +
        (field.placeholder ? ' placeholder="' + U.esc(field.placeholder) + '"' : "") +
        (field.min != null ? ' min="' + field.min + '"' : "") +
        (field.max != null ? ' max="' + field.max + '"' : "") +
        (field.maxLength ? ' maxlength="' + field.maxLength + '"' : "") +
        required + ">";
    }
    const hint = field.hint ? '<p class="field-hint">' + U.esc(field.hint) + "</p>" : "";
    return '<div class="field">' + label + control + hint + "</div>";
  }

  /* open({ title, submitLabel, fields, onSubmit(values) }) */
  function open(config) {
    const dlg = ensureDialog();
    dlg.querySelector(".modal-title").textContent = config.title;
    dlg.querySelector(".modal-fields").innerHTML = config.fields.map(fieldHtml).join("");
    const submitBtn = dlg.querySelector('button[type="submit"]');
    submitBtn.textContent = config.submitLabel || "Enregistrer";

    const form = dlg.querySelector("form");
    form.onsubmit = (event) => {
      event.preventDefault();
      const values = {};
      config.fields.forEach((field) => {
        const input = form.querySelector('[name="' + field.name + '"]:checked') ||
          form.querySelector('[name="' + field.name + '"]');
        values[field.name] = input ? input.value.trim() : "";
      });
      const missing = config.fields.find(
        (field) => field.required && !values[field.name]
      );
      if (missing) {
        M.app.toast("Le champ « " + missing.label + " » est requis.");
        const input = form.querySelector('[name="' + missing.name + '"]');
        if (input) input.focus();
        return;
      }
      dlg.close();
      config.onSubmit(values);
    };

    dlg.showModal();
    const first = dlg.querySelector("input, textarea, select");
    if (first) first.focus();
  }

  /* Confirmation simple, sans window.confirm (style cohérent). */
  function confirm(config) {
    const dlg = ensureDialog();
    dlg.querySelector(".modal-title").textContent = config.title;
    dlg.querySelector(".modal-fields").innerHTML =
      '<p class="modal-text">' + U.esc(config.message) + "</p>";
    const submitBtn = dlg.querySelector('button[type="submit"]');
    submitBtn.textContent = config.confirmLabel || "Confirmer";
    const form = dlg.querySelector("form");
    form.onsubmit = (event) => {
      event.preventDefault();
      dlg.close();
      config.onConfirm();
    };
    dlg.showModal();
    submitBtn.focus();
  }

  return { open, confirm };
})();
