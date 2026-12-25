/* Masari — moteur générique de progression.
 *
 * Aucune règle métier liée à un domaine : les parcours, compétences et
 * étapes sont créés par l'utilisateur. Ce module ne fait que calculer :
 * pourcentages, XP, niveau, séries de jours (streak), activité
 * quotidienne pour la heatmap, et jalons (milestones) débloqués.
 */
window.M = window.M || {};

M.engine = (() => {
  "use strict";
  const U = M.utils;

  /* ---------- Progression ---------- */

  function skillProgress(skill) {
    const total = skill.steps.length;
    const done = skill.steps.filter((s) => s.done).length;
    return { done, total, percent: U.pct(done, total) };
  }

  function trackProgress(track) {
    let done = 0;
    let total = 0;
    track.skills.forEach((skill) => {
      const p = skillProgress(skill);
      done += p.done;
      total += p.total;
    });
    return { done, total, percent: U.pct(done, total) };
  }

  function totals(state) {
    let done = 0;
    let total = 0;
    let skills = 0;
    state.tracks.forEach((track) => {
      const p = trackProgress(track);
      done += p.done;
      total += p.total;
      skills += track.skills.length;
    });
    return {
      tracks: state.tracks.length,
      skills,
      stepsDone: done,
      stepsTotal: total,
      percent: U.pct(done, total),
    };
  }

  /* Prochaines étapes suggérées : la première étape non cochée de
     chaque compétence, dans l'ordre des parcours. */
  function nextSteps(state, limit) {
    const out = [];
    for (const track of state.tracks) {
      for (const skill of track.skills) {
        const step = skill.steps.find((s) => !s.done);
        if (step) out.push({ track, skill, step });
        if (out.length >= (limit || 5)) return out;
      }
    }
    return out;
  }

  /* ---------- XP et niveau ---------- */

  /* XP des étapes cochées + bonus journal : 1 XP par tranche de
     10 minutes de pratique consignée. */
  function xpTotal(state) {
    let xp = 0;
    state.tracks.forEach((track) =>
      track.skills.forEach((skill) =>
        skill.steps.forEach((step) => {
          if (step.done) xp += step.xp;
        })
      )
    );
    Object.values(state.journal).forEach((entry) => {
      xp += Math.floor((entry.minutes || 0) / 10);
    });
    return xp;
  }

  /* Courbe douce : niveau n demande 100 × n(n−1)/2 XP cumulés
     (niv. 2 à 100 XP, niv. 3 à 300, niv. 4 à 600, niv. 5 à 1000…). */
  function levelFromXp(xp) {
    let level = 1;
    while (100 * ((level + 1) * level) / 2 <= xp) level += 1;
    const floor = (100 * level * (level - 1)) / 2;
    const ceiling = (100 * (level + 1) * level) / 2;
    return {
      level,
      xp,
      xpInLevel: xp - floor,
      xpForNext: ceiling - floor,
      percent: U.pct(xp - floor, ceiling - floor),
    };
  }

  /* ---------- Journal, séries, heatmap ---------- */

  function journalTotals(state) {
    const entries = Object.entries(state.journal).filter(
      ([, e]) => (e.minutes || 0) > 0 || (e.note || "").trim()
    );
    const minutes = entries.reduce((sum, [, e]) => sum + (e.minutes || 0), 0);
    return {
      days: entries.length,
      minutes,
      averagePerActiveDay: entries.length ? Math.round(minutes / entries.length) : 0,
    };
  }

  /* Un jour est « actif » s'il contient des minutes de journal ou au
     moins une étape cochée ce jour-là. */
  function activeDays(state) {
    const days = new Set();
    Object.entries(state.journal).forEach(([key, entry]) => {
      if ((entry.minutes || 0) > 0) days.add(key);
    });
    state.tracks.forEach((track) =>
      track.skills.forEach((skill) =>
        skill.steps.forEach((step) => {
          if (step.done && step.doneAt) days.add(U.dayKey(step.doneAt));
        })
      )
    );
    return days;
  }

  function streaks(state) {
    const active = activeDays(state);
    const today = new Date();

    /* Série en cours : on tolère que la journée d'aujourd'hui ne soit
       pas encore commencée (on part alors d'hier). */
    let cursor = active.has(U.dayKey(today)) ? today : U.addDays(today, -1);
    let current = 0;
    while (active.has(U.dayKey(cursor))) {
      current += 1;
      cursor = U.addDays(cursor, -1);
    }

    let longest = 0;
    let run = 0;
    const sorted = [...active].sort();
    let previous = null;
    sorted.forEach((key) => {
      if (previous && U.dayKey(U.addDays(U.parseDayKey(previous), 1)) === key) {
        run += 1;
      } else {
        run = 1;
      }
      longest = Math.max(longest, run);
      previous = key;
    });

    return { current, longest, activeDays: active.size };
  }

  /* Intensité quotidienne pour la heatmap : minutes de journal +
     15 minutes « équivalent » par étape cochée. */
  function activityByDay(state) {
    const map = {};
    Object.entries(state.journal).forEach(([key, entry]) => {
      map[key] = (map[key] || 0) + (entry.minutes || 0);
    });
    state.tracks.forEach((track) =>
      track.skills.forEach((skill) =>
        skill.steps.forEach((step) => {
          if (step.done && step.doneAt) {
            const key = U.dayKey(step.doneAt);
            map[key] = (map[key] || 0) + 15;
          }
        })
      )
    );
    return map;
  }

  /* ---------- Jalons ---------- */

  function milestones(state) {
    const t = totals(state);
    const xp = xpTotal(state);
    const s = streaks(state);
    const j = journalTotals(state);
    const completedTracks = state.tracks.filter((track) => {
      const p = trackProgress(track);
      return p.total > 0 && p.done === p.total;
    }).length;

    const defs = [
      { id: "first-track", icon: "🌱", title: "Premier parcours", hint: "Créer un premier parcours", unlocked: t.tracks >= 1 },
      { id: "first-step", icon: "👣", title: "Premier pas", hint: "Cocher une première étape", unlocked: t.stepsDone >= 1 },
      { id: "steps-10", icon: "🔟", title: "10 étapes", hint: "Cocher 10 étapes", unlocked: t.stepsDone >= 10 },
      { id: "steps-50", icon: "🚀", title: "50 étapes", hint: "Cocher 50 étapes", unlocked: t.stepsDone >= 50 },
      { id: "steps-100", icon: "💯", title: "100 étapes", hint: "Cocher 100 étapes", unlocked: t.stepsDone >= 100 },
      { id: "xp-100", icon: "⭐", title: "100 XP", hint: "Atteindre 100 XP", unlocked: xp >= 100 },
      { id: "xp-500", icon: "🌟", title: "500 XP", hint: "Atteindre 500 XP", unlocked: xp >= 500 },
      { id: "xp-1000", icon: "🏆", title: "1 000 XP", hint: "Atteindre 1 000 XP", unlocked: xp >= 1000 },
      { id: "streak-3", icon: "🔥", title: "3 jours de suite", hint: "Être actif 3 jours consécutifs", unlocked: s.longest >= 3 },
      { id: "streak-7", icon: "🔥", title: "Une semaine pleine", hint: "Être actif 7 jours consécutifs", unlocked: s.longest >= 7 },
      { id: "streak-30", icon: "🌋", title: "30 jours de suite", hint: "Être actif 30 jours consécutifs", unlocked: s.longest >= 30 },
      { id: "journal-10h", icon: "⏱️", title: "10 heures consignées", hint: "Consigner 10 h de pratique au journal", unlocked: j.minutes >= 600 },
      { id: "journal-50h", icon: "🕰️", title: "50 heures consignées", hint: "Consigner 50 h de pratique au journal", unlocked: j.minutes >= 3000 },
      { id: "track-done", icon: "🎓", title: "Parcours terminé", hint: "Terminer entièrement un parcours", unlocked: completedTracks >= 1 },
      { id: "tracks-3", icon: "🗺️", title: "Explorateur", hint: "Mener 3 parcours en parallèle", unlocked: t.tracks >= 3 },
    ];
    return defs;
  }

  return {
    skillProgress, trackProgress, totals, nextSteps,
    xpTotal, levelFromXp, journalTotals, activeDays,
    streaks, activityByDay, milestones,
  };
})();
