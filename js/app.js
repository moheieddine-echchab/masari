/* Masari — point d'entrée : navigation, actions, thème, toasts.
 *
 * Architecture : scripts classiques (pas de modules ES) pour que
 * l'application fonctionne aussi en ouvrant index.html directement
 * (file://), sans serveur ni étape de build. Chaque fichier expose un
 * espace de noms sous window.M ; voir docs/architecture.md.
 */
window.M = window.M || {};

M.app = (() => {
  "use strict";
  const U = M.utils;

  const ui = {
    view: "dashboard",
    selectedTrackId: null,
    stepQuery: "",
  };

  const VIEWS = {
    dashboard: { title: "Tableau de bord", render: () => M.views.dashboard(M.store.get()) },
    tracks: { title: "Parcours", render: () => M.views.tracks(M.store.get(), ui) },
    journal: { title: "Journal", render: () => M.views.journal(M.store.get()) },
    stats: { title: "Statistiques", render: () => M.views.stats(M.store.get()) },
    data: { title: "Données", render: () => M.views.data(M.store.get()) },
  };

  /* ---------- Rendu ---------- */

  function applyTheme() {
    const theme = M.store.get().settings.theme;
    const dark =
      theme === "dark" ||
      (theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }

  function renderHeader() {
    const state = M.store.get();
    const level = M.engine.levelFromXp(M.engine.xpTotal(state));
    const streak = M.engine.streaks(state);
    const el = document.getElementById("header-stats");
    if (el) {
      el.innerHTML =
        '<span class="chip" title="Niveau et expérience">⭐ Niv. ' + level.level +
        " · " + level.xp + " XP</span>" +
        '<span class="chip" title="Série de jours actifs">🔥 ' + streak.current + " j</span>";
    }
  }

  function render() {
    applyTheme();
    renderHeader();
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.nav === ui.view);
      if (btn.dataset.nav === ui.view) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    const title = document.getElementById("view-title");
    if (title) title.textContent = VIEWS[ui.view].title;
    const main = document.getElementById("view");
    const scroll = window.scrollY;
    main.innerHTML = VIEWS[ui.view].render();
    window.scrollTo(0, scroll);
  }

  function navigate(view) {
    if (!VIEWS[view]) return;
    ui.view = view;
    if (location.hash !== "#" + view) history.replaceState(null, "", "#" + view);
    render();
  }

  let toastTimer = null;
  function toast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 3200);
  }

  /* ---------- Formulaires CRUD ---------- */

  const ICON_CHOICES = ["◆", "🎸", "📷", "💻", "🗣️", "🏃", "📚", "🎨", "🧮", "🌍", "🎹", "✍️"];

  function trackForm(existing) {
    M.forms.open({
      title: existing ? "Modifier le parcours" : "Nouveau parcours",
      fields: [
        { name: "title", label: "Nom du parcours", required: true, maxLength: 120,
          placeholder: "Ex. : Apprendre la guitare", value: existing ? existing.title : "" },
        { name: "description", label: "Description (optionnel)", type: "textarea",
          placeholder: "Ton objectif, en une ou deux phrases.", value: existing ? existing.description : "" },
        { name: "icon", label: "Icône", type: "select",
          options: ICON_CHOICES.map((icon) => ({ value: icon, label: icon })),
          value: existing ? existing.icon : "◆" },
        { name: "color", label: "Couleur", type: "color",
          value: existing ? existing.color : M.store.TRACK_COLORS[0] },
      ],
      onSubmit(values) {
        const state = M.store.get();
        if (existing) {
          Object.assign(existing, values);
          toast("Parcours modifié.");
        } else {
          const track = {
            id: U.uid(), skills: [], createdAt: new Date().toISOString(), ...values,
          };
          state.tracks.push(track);
          ui.selectedTrackId = track.id;
          toast("Parcours créé. Ajoute-lui une première compétence !");
        }
        M.store.save();
        navigate("tracks");
      },
    });
  }

  function skillForm(track, existing) {
    M.forms.open({
      title: existing ? "Modifier la compétence" : "Nouvelle compétence",
      fields: [
        { name: "title", label: "Nom de la compétence", required: true, maxLength: 120,
          placeholder: "Ex. : Les bases", value: existing ? existing.title : "" },
        { name: "description", label: "Description (optionnel)", type: "textarea",
          value: existing ? existing.description : "" },
      ],
      onSubmit(values) {
        if (existing) Object.assign(existing, values);
        else track.skills.push({ id: U.uid(), steps: [], ...values });
        M.store.save();
        toast(existing ? "Compétence modifiée." : "Compétence ajoutée.");
        render();
      },
    });
  }

  function stepForm(track, skill, existing) {
    M.forms.open({
      title: existing ? "Modifier l'étape" : "Nouvelle étape",
      fields: [
        { name: "title", label: "Étape à cocher", required: true, maxLength: 200,
          placeholder: "Une action concrète et terminable", value: existing ? existing.title : "" },
        { name: "xp", label: "Difficulté (XP)", type: "select",
          options: [
            { value: 5, label: "Facile — 5 XP" },
            { value: 10, label: "Normale — 10 XP" },
            { value: 25, label: "Importante — 25 XP" },
            { value: 50, label: "Jalon majeur — 50 XP" },
          ],
          value: existing ? existing.xp : 10 },
      ],
      onSubmit(values) {
        const xp = Number(values.xp);
        if (existing) Object.assign(existing, { title: values.title, xp });
        else skill.steps.push({ id: U.uid(), title: values.title, xp, done: false, doneAt: null });
        M.store.save();
        toast(existing ? "Étape modifiée." : "Étape ajoutée.");
        render();
      },
    });
  }

  function journalForm(dayKey) {
    const state = M.store.get();
    const entry = state.journal[dayKey] || { minutes: 0, note: "" };
    M.forms.open({
      title: dayKey ? "Journal — " + U.fmtDay(dayKey) : "Journal — jour passé",
      fields: [
        ...(dayKey === null
          ? [{ name: "day", label: "Date", type: "date", required: true, value: U.todayKey() }]
          : []),
        { name: "minutes", label: "Minutes de pratique", type: "number",
          min: 0, max: 1440, value: entry.minutes || 0 },
        { name: "note", label: "Note", type: "textarea", value: entry.note || "" },
      ],
      onSubmit(values) {
        const key = dayKey || values.day;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) { toast("Date invalide."); return; }
        state.journal[key] = {
          minutes: U.clamp(Math.round(Number(values.minutes) || 0), 0, 1440),
          note: values.note.slice(0, 1000),
        };
        M.store.save();
        toast("Journal enregistré.");
        render();
      },
    });
  }

  /* ---------- Actions (délégation d'événements) ---------- */

  function handleAction(action, el) {
    const state = M.store.get();
    const track = el.dataset.track ? M.store.findTrack(el.dataset.track) : null;
    const skill = track && el.dataset.skill
      ? track.skills.find((s) => s.id === el.dataset.skill) : null;
    const step = skill && el.dataset.step
      ? skill.steps.find((s) => s.id === el.dataset.step) : null;

    switch (action) {
      case "new-track": trackForm(null); break;
      case "edit-track": if (track) trackForm(track); break;
      case "delete-track":
        if (!track) break;
        M.forms.confirm({
          title: "Supprimer ce parcours ?",
          message: "« " + track.title + " » et toutes ses étapes seront supprimés.",
          confirmLabel: "Supprimer",
          onConfirm() {
            state.tracks = state.tracks.filter((t) => t.id !== track.id);
            if (ui.selectedTrackId === track.id) ui.selectedTrackId = null;
            M.store.save(); toast("Parcours supprimé."); render();
          },
        });
        break;
      case "open-track":
        ui.selectedTrackId = el.dataset.track;
        navigate("tracks");
        break;
      case "new-skill": if (track) skillForm(track, null); break;
      case "edit-skill": if (track && skill) skillForm(track, skill); break;
      case "delete-skill":
        if (!track || !skill) break;
        M.forms.confirm({
          title: "Supprimer cette compétence ?",
          message: "« " + skill.title + " » et ses " + skill.steps.length + " étapes seront supprimées.",
          confirmLabel: "Supprimer",
          onConfirm() {
            track.skills = track.skills.filter((s) => s.id !== skill.id);
            M.store.save(); toast("Compétence supprimée."); render();
          },
        });
        break;
      case "new-step": if (track && skill) stepForm(track, skill, null); break;
      case "edit-step": if (track && skill && step) stepForm(track, skill, step); break;
      case "delete-step":
        if (!skill || !step) break;
        skill.steps = skill.steps.filter((s) => s.id !== step.id);
        M.store.save(); toast("Étape supprimée."); render();
        break;
      case "move-step": {
        if (!skill || !step) break;
        const index = skill.steps.indexOf(step);
        const target = index + Number(el.dataset.dir || 0);
        if (target < 0 || target >= skill.steps.length) break;
        skill.steps.splice(index, 1);
        skill.steps.splice(target, 0, step);
        M.store.save(); render();
        break;
      }
      case "journal-add": {
        const key = U.todayKey();
        const entry = state.journal[key] || { minutes: 0, note: "" };
        entry.minutes = U.clamp((entry.minutes || 0) + Number(el.dataset.minutes || 0), 0, 1440);
        state.journal[key] = entry;
        M.store.save(); toast("+" + el.dataset.minutes + " min consignées."); render();
        break;
      }
      case "journal-past": journalForm(null); break;
      case "journal-edit": journalForm(el.dataset.day); break;
      case "journal-delete":
        delete state.journal[el.dataset.day];
        M.store.save(); toast("Entrée supprimée."); render();
        break;
      case "load-demo": M.data.loadDemo(() => navigate("dashboard")); break;
      case "export": M.data.exportJson(); break;
      case "reset": M.data.resetAll(() => navigate("dashboard")); break;
      default: break;
    }
  }

  function init() {
    M.store.load();
    const fromHash = location.hash.replace("#", "");
    if (VIEWS[fromHash]) ui.view = fromHash;

    document.addEventListener("click", (event) => {
      const nav = event.target.closest("[data-nav]");
      if (nav) { navigate(nav.dataset.nav); return; }
      const el = event.target.closest("[data-action]");
      if (el) handleAction(el.dataset.action, el);
    });

    document.addEventListener("change", (event) => {
      const toggle = event.target.closest('[data-action-change="toggle-step"]');
      if (toggle) {
        const track = M.store.findTrack(toggle.dataset.track);
        const skill = track && track.skills.find((s) => s.id === toggle.dataset.skill);
        const step = skill && skill.steps.find((s) => s.id === toggle.dataset.step);
        if (!step) return;
        step.done = toggle.checked;
        step.doneAt = toggle.checked ? new Date().toISOString() : null;
        M.store.save();
        if (toggle.checked) toast("Étape cochée : +" + step.xp + " XP 🎉");
        render();
        return;
      }
      const fileInput = event.target.closest('[data-input-file="import"]');
      if (fileInput && fileInput.files && fileInput.files[0]) {
        M.data.importJson(fileInput.files[0], () => navigate("dashboard"));
        fileInput.value = "";
      }
    });

    const onSearch = U.debounce((value) => { ui.stepQuery = value; render();
      const input = document.querySelector('[data-input="step-query"]');
      if (input) { input.focus(); input.setSelectionRange(value.length, value.length); }
    }, 200);
    document.addEventListener("input", (event) => {
      if (event.target.matches('[data-input="step-query"]')) onSearch(event.target.value);
    });

    document.addEventListener("submit", (event) => {
      const form = event.target.closest("[data-form]");
      if (!form) return;
      event.preventDefault();
      const state = M.store.get();
      const data = new FormData(form);
      if (form.dataset.form === "journal-today") {
        state.journal[U.todayKey()] = {
          minutes: U.clamp(Math.round(Number(data.get("minutes")) || 0), 0, 1440),
          note: String(data.get("note") || "").slice(0, 1000),
        };
        M.store.save(); toast("Journal du jour enregistré."); render();
      }
      if (form.dataset.form === "settings") {
        state.settings.theme = String(data.get("theme") || "auto");
        state.settings.dailyGoalMinutes = U.clamp(
          Math.round(Number(data.get("dailyGoalMinutes")) || 30), 5, 600);
        M.store.save(); toast("Préférences enregistrées."); render();
      }
    });

    window.matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", applyTheme);

    render();
  }

  document.addEventListener("DOMContentLoaded", init);

  return { toast, navigate, render };
})();
