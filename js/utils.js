/* Masari — utilitaires partagés (aucune dépendance). */
window.M = window.M || {};

M.utils = (() => {
  "use strict";

  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

  const esc = (value) =>
    String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const pct = (done, total) =>
    total > 0 ? Math.round((done / total) * 100) : 0;

  /* Clé de jour locale au format AAAA-MM-JJ (jamais UTC : le journal
     doit suivre le fuseau de l'utilisateur). */
  const dayKey = (date) => {
    const d = date instanceof Date ? date : new Date(date);
    const pad = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };

  const todayKey = () => dayKey(new Date());

  const parseDayKey = (key) => {
    const parts = String(key).split("-").map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  };

  const addDays = (date, days) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  };

  const fmtDay = (key) =>
    parseDayKey(key).toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const fmtMinutes = (minutes) => {
    const m = Math.max(0, Math.round(minutes || 0));
    if (m < 60) return m + " min";
    const h = Math.floor(m / 60);
    const rest = m % 60;
    return rest ? h + " h " + String(rest).padStart(2, "0") : h + " h";
  };

  const debounce = (fn, delay) => {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  return {
    uid, esc, clamp, pct, dayKey, todayKey, parseDayKey,
    addDays, fmtDay, fmtMinutes, debounce,
  };
})();
