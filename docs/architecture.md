# Architecture de Masari

Masari est une application web statique en HTML/CSS/JavaScript vanilla :
aucune dépendance, aucun build, aucun serveur. Elle fonctionne en ouvrant
`index.html` directement (`file://`) comme sur n'importe quel hébergement
statique.

## Choix techniques

- **Scripts classiques, pas de modules ES** : les modules ES sont bloqués en
  `file://` par les politiques CORS des navigateurs. Chaque fichier expose
  donc un espace de noms sous `window.M`, chargé dans l'ordre déclaré par
  `index.html`.
- **Rendu par chaînes HTML** : chaque vue est une fonction pure
  `(state, ui) → string`. Tout contenu utilisateur passe par
  `M.utils.esc` avant insertion.
- **Délégation d'événements** : un seul écouteur par type d'événement dans
  `js/app.js`, piloté par attributs `data-action`, `data-action-change`,
  `data-form`, `data-nav`. Le re-rendu complet d'une vue ne perd donc aucun
  gestionnaire.
- **Persistance `localStorage`** sous la clé `masari.v1`, avec validation
  défensive systématique (`M.store.sanitize`) au chargement comme à
  l'import.

## Modules

| Fichier | Rôle |
| --- | --- |
| `js/utils.js` | Dates locales, échappement HTML, formatage, identifiants |
| `js/store.js` | État, chargement/sauvegarde, assainissement des données |
| `js/engine.js` | Moteur générique : progression, XP, niveaux, séries, heatmap, jalons |
| `js/demo.js` | Modèle de démonstration fictif, chargé sur demande uniquement |
| `js/forms.js` | Formulaires modaux génériques (`<dialog>`) et confirmations |
| `js/import-export.js` | Export/import JSON, chargement du modèle, réinitialisation |
| `js/render-dashboard.js` | Composants partagés (`M.ui`) et vue Tableau de bord |
| `js/render-tracks.js` | Vue Parcours : compétences, étapes, recherche |
| `js/render-journal.js` | Vue Journal : saisie du jour, historique |
| `js/render-stats.js` | Vues Statistiques (heatmap, jalons) et Données |
| `js/app.js` | Navigation, actions CRUD, thème, toasts, point d'entrée |

## Modèle de données (version 1)

```json
{
  "version": 1,
  "tracks": [
    {
      "id": "…",
      "title": "Apprendre la guitare",
      "description": "…",
      "color": "#e17055",
      "icon": "🎸",
      "createdAt": "2026-01-01T10:00:00.000Z",
      "skills": [
        {
          "id": "…",
          "title": "Les bases",
          "description": "",
          "steps": [
            { "id": "…", "title": "Accorder les 6 cordes",
              "done": true, "doneAt": "2026-01-02T18:30:00.000Z", "xp": 10 }
          ]
        }
      ]
    }
  ],
  "journal": {
    "2026-01-02": { "minutes": 25, "note": "Premiers accords." }
  },
  "settings": { "theme": "auto", "dailyGoalMinutes": 30 }
}
```

L'export JSON enveloppe cet état : `{ "app": "masari", "exportedAt": "…",
"data": { … } }`. L'import accepte aussi un état brut sans enveloppe.

## Règles du moteur (`js/engine.js`)

- **Progression** : `étapes cochées / étapes totales`, par compétence, par
  parcours et globale.
- **XP** : somme des XP des étapes cochées (5/10/25/50) + 1 XP par tranche
  de 10 minutes de journal.
- **Niveau** : le niveau `n` demande `100 × n(n−1)/2` XP cumulés.
- **Jour actif** : minutes de journal > 0 **ou** au moins une étape cochée
  ce jour-là (date locale, jamais UTC).
- **Série en cours** : jours actifs consécutifs en remontant depuis
  aujourd'hui, en tolérant une journée courante pas encore commencée.
- **Heatmap** : 26 semaines, intensité = minutes de journal + 15 minutes
  par étape cochée, 5 paliers (0, <15, <30, <60, ≥60).
- **Jalons** : dérivés de l'état à chaque rendu, jamais stockés — ils ne
  peuvent donc pas se désynchroniser des données.

## Sécurité et robustesse

- Aucune donnée utilisateur n'est insérée sans échappement HTML.
- `sanitize` borne les longueurs, rejette les couleurs non hexadécimales,
  normalise les XP aux valeurs autorisées et ignore tout champ inconnu :
  un fichier importé malveillant ou corrompu ne peut ni casser l'app ni y
  injecter de contenu actif.
- Un `localStorage` indisponible ou plein dégrade proprement : l'app
  continue en mémoire et prévient l'utilisateur.
