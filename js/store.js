/* Masari — état applicatif et persistance locale.
 *
 * Tout vit dans le navigateur (localStorage) : aucun compte, aucun
 * serveur, aucune donnée envoyée où que ce soit. L'application démarre
 * VIDE : ce sont les utilisateurs qui créent leurs propres parcours.
 *
 * Modèle de données (version 1) :
 * {
 *   version: 1,
 *   tracks: [{
 *     id, title, description, color, icon, createdAt,
 *     skills: [{
 *       id, title, description,
 *       steps: [{ id, title, done, doneAt, xp }]
 *     }]
 *   }],
 *   journal: { "AAAA-MM-JJ": { minutes, note } },
 *   settings: { theme: "auto"|"light"|"dark", dailyGoalMinutes }
 * }
 */
window.M = window.M || {};

M.store = (() => {
  "use strict";

  const STORAGE_KEY = "masari.v1";
  const TRACK_COLORS = ["#6c5ce7", "#00b894", "#e17055", "#0984e3", "#d63031", "#e84393", "#f39c12", "#00cec9"];

  const emptyState = () => ({
    version: 1,
    tracks: [],
    journal: {},
    settings: { theme: "auto", dailyGoalMinutes: 30 },
  });

  let state = emptyState();
  const listeners = new Set();

  /* Validation défensive : un import ou un stockage corrompu ne doit
     jamais casser l'application, on retombe sur un état propre. */
  function sanitize(raw) {
    const clean = emptyState();
    if (!raw || typeof raw !== "object") return clean;

    if (Array.isArray(raw.tracks)) {
      clean.tracks = raw.tracks
        .filter((t) => t && typeof t.title === "string" && t.title.trim())
        .map((t, i) => ({
          id: typeof t.id === "string" && t.id ? t.id : M.utils.uid(),
          title: t.title.trim().slice(0, 120),
          description: typeof t.description === "string" ? t.description.slice(0, 500) : "",
          color: /^#[0-9a-fA-F]{6}$/.test(t.color || "") ? t.color : TRACK_COLORS[i % TRACK_COLORS.length],
          icon: typeof t.icon === "string" && t.icon ? t.icon.slice(0, 4) : "◆",
          createdAt: typeof t.createdAt === "string" ? t.createdAt : new Date().toISOString(),
          skills: Array.isArray(t.skills)
            ? t.skills
                .filter((s) => s && typeof s.title === "string" && s.title.trim())
                .map((s) => ({
                  id: typeof s.id === "string" && s.id ? s.id : M.utils.uid(),
                  title: s.title.trim().slice(0, 120),
                  description: typeof s.description === "string" ? s.description.slice(0, 500) : "",
                  steps: Array.isArray(s.steps)
                    ? s.steps
                        .filter((st) => st && typeof st.title === "string" && st.title.trim())
                        .map((st) => ({
                          id: typeof st.id === "string" && st.id ? st.id : M.utils.uid(),
                          title: st.title.trim().slice(0, 200),
                          done: st.done === true,
                          doneAt: st.done && typeof st.doneAt === "string" ? st.doneAt : null,
                          xp: [5, 10, 25, 50].includes(st.xp) ? st.xp : 10,
                        }))
                    : [],
                }))
            : [],
        }));
    }

    if (raw.journal && typeof raw.journal === "object") {
      Object.entries(raw.journal).forEach(([key, entry]) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(key) && entry && typeof entry === "object") {
          clean.journal[key] = {
            minutes: M.utils.clamp(Math.round(Number(entry.minutes) || 0), 0, 24 * 60),
            note: typeof entry.note === "string" ? entry.note.slice(0, 1000) : "",
          };
        }
      });
    }

    if (raw.settings && typeof raw.settings === "object") {
      if (["auto", "light", "dark"].includes(raw.settings.theme)) {
        clean.settings.theme = raw.settings.theme;
      }
      const goal = Math.round(Number(raw.settings.dailyGoalMinutes));
      if (goal >= 5 && goal <= 600) clean.settings.dailyGoalMinutes = goal;
    }

    return clean;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      state = raw ? sanitize(JSON.parse(raw)) : emptyState();
    } catch (err) {
      state = emptyState();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* Stockage plein ou indisponible : l'app continue en mémoire. */
      if (M.app && M.app.toast) M.app.toast("Impossible d'enregistrer localement (stockage indisponible).");
    }
    listeners.forEach((fn) => fn(state));
  }

  return {
    TRACK_COLORS,
    emptyState,
    sanitize,
    load,
    save,
    get: () => state,
    replace(next) {
      state = sanitize(next);
      save();
    },
    reset() {
      state = emptyState();
      save();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    findTrack: (trackId) => state.tracks.find((t) => t.id === trackId) || null,
    findSkill(trackId, skillId) {
      const track = this.findTrack(trackId);
      return track ? track.skills.find((s) => s.id === skillId) || null : null;
    },
  };
})();
