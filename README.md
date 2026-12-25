# 🧭 Masari — ton parcours d'apprentissage, à ton rythme

**Masari** (مساري, « mon parcours ») est un suivi de progression **générique**,
gratuit et 100 % local. Tu crées tes propres parcours — une langue, un
instrument, un sport, une compétence technique, n'importe quoi — tu les
découpes en compétences puis en petites étapes à cocher, et Masari s'occupe
du reste : pourcentages, XP, niveaux, séries de jours, journal de pratique,
carte de chaleur d'activité et jalons.

Aucun compte, aucun serveur, aucun traçage : **tes données restent dans ton
navigateur** (`localStorage`) et tu peux les exporter en JSON à tout moment.

> Masari démarre **vide**. C'est toi qui définis tes parcours. Un modèle de
> démonstration entièrement fictif (« Apprendre la guitare ») est proposé au
> premier lancement pour découvrir l'interface — charge-le ou ignore-le.

## ✨ Fonctionnalités

- **Parcours → Compétences → Étapes** : crée, modifie, réordonne et supprime
  librement ; chaque parcours a sa couleur et son icône.
- **Progression en direct** : pourcentage par compétence, par parcours et
  global, anneaux et barres de progression, prochaines étapes suggérées.
- **XP et niveaux** : chaque étape vaut 5, 10, 25 ou 50 XP selon sa
  difficulté ; le journal rapporte 1 XP par tranche de 10 minutes.
- **Journal de pratique** : minutes et note par jour, objectif quotidien
  configurable, ajout rapide (+10, +15, +25…), historique modifiable.
- **Séries (streaks)** : jours actifs consécutifs, record personnel.
- **Carte de chaleur** : ton activité des 26 dernières semaines, façon
  graphe de contributions.
- **Jalons** : 15 réussites à débloquer (première étape, 100 XP, 7 jours de
  suite, parcours terminé…).
- **Export / import JSON** : sauvegarde, changement d'appareil, partage d'un
  modèle de parcours.
- **Thème clair / sombre / automatique**, interface responsive, accessible au
  clavier.
- **Zéro dépendance, zéro build** : HTML, CSS et JavaScript vanilla.

## 🚀 Démarrage rapide

### Option 1 — ouvrir le fichier (le plus simple)

Télécharge le dépôt, puis ouvre `index.html` dans ton navigateur. C'est tout :
les scripts sont classiques (pas de modules ES), donc l'application
fonctionne aussi en `file://`, sans serveur.

### Option 2 — petit serveur local

```bash
git clone <url-du-depot> masari
cd masari
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

### Option 3 — hébergement statique

Le dossier est un site statique : GitHub Pages, Netlify, Vercel ou n'importe
quel hébergeur de fichiers convient, sans configuration.

## 🧑‍🏫 Premiers pas

1. Clique sur **« Créer mon premier parcours »** (ou charge le modèle fictif
   pour explorer).
2. Donne-lui un nom, une icône, une couleur.
3. Ajoute une **compétence** (par exemple « Les bases »), puis des **étapes**
   concrètes et terminables (« Accorder les 6 cordes », « Premier morceau »…).
4. Coche les étapes au fur et à mesure, consigne tes minutes de pratique
   dans le **Journal**, et regarde ton XP, ta série et ta heatmap grandir.
5. Exporte une sauvegarde JSON depuis l'onglet **Données** de temps en temps :
   vider les données du navigateur efface le `localStorage`.

Guide détaillé : [docs/guide.md](docs/guide.md).

## 🗂️ Structure du projet

```
masari/
├── index.html              # Coquille de l'application
├── css/
│   ├── base.css            # Variables, thèmes clair/sombre, typographie
│   ├── layout.css          # Barre latérale, grilles, responsive
│   ├── components.css      # Cartes, boutons, étapes, modale, toast
│   └── heatmap.css         # Carte de chaleur d'activité
├── js/
│   ├── utils.js            # Dates, échappement, formatage
│   ├── store.js            # État, localStorage, validation des données
│   ├── engine.js           # Progression, XP, niveaux, streaks, jalons
│   ├── demo.js             # Modèle de démonstration fictif
│   ├── forms.js            # Formulaires modaux génériques
│   ├── import-export.js    # Export / import JSON, réinitialisation
│   ├── render-dashboard.js # Composants partagés + tableau de bord
│   ├── render-tracks.js    # Vue Parcours (compétences, étapes)
│   ├── render-journal.js   # Vue Journal
│   ├── render-stats.js     # Vues Statistiques et Données
│   └── app.js              # Navigation, actions, thème, point d'entrée
├── docs/
│   ├── guide.md            # Guide d'utilisation
│   └── architecture.md     # Architecture et modèle de données
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE                 # MIT
```

Détails techniques : [docs/architecture.md](docs/architecture.md).

## 🔒 Vie privée

- Aucune donnée n'est envoyée où que ce soit : pas de compte, pas
  d'analytics, pas de cookies, pas de requêtes réseau.
- Tout est stocké sous la clé `masari.v1` du `localStorage` de ton
  navigateur, sur ton appareil.
- L'export JSON est un fichier lisible qui t'appartient ; l'import valide
  et assainit les données avant de les appliquer.

## 🤝 Contribuer

Les contributions sont bienvenues : voir [CONTRIBUTING.md](CONTRIBUTING.md).
Idées simples pour commencer : nouvelles icônes de parcours, jalons
supplémentaires, traductions, améliorations d'accessibilité.

## 📜 Licence

[MIT](LICENSE) — utilise, modifie et partage librement.
