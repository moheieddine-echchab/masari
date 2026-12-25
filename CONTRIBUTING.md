# Contribuer à Masari

Merci de ton intérêt ! Masari est volontairement simple : HTML, CSS et
JavaScript vanilla, aucune dépendance, aucune étape de build. Toute
contribution doit préserver cette simplicité.

## Principes du projet

1. **Générique avant tout** : Masari ne connaît aucun domaine. Les parcours,
   compétences et étapes appartiennent à l'utilisateur ; n'ajoute aucun
   contenu prédéfini hors du modèle de démonstration fictif (`js/demo.js`),
   qui doit rester clairement fictif.
2. **100 % local** : aucune requête réseau, aucun traçage, aucun compte.
   Les données vivent dans `localStorage` et s'exportent en JSON.
3. **Zéro dépendance, zéro build** : l'application doit continuer à
   fonctionner en ouvrant `index.html` directement (`file://`). Pas de
   modules ES, pas de framework, pas de CDN.
4. **Français** : interface, commentaires et documentation en français.

## Lancer le projet

Ouvre `index.html` dans un navigateur, ou sers le dossier :

```bash
python3 -m http.server 8000
```

## Vérifier ton code

Chaque fichier JavaScript doit passer la vérification syntaxique :

```bash
for f in js/*.js; do node --check "$f" || echo "ERREUR: $f"; done
```

Teste ensuite à la main : création d'un parcours, d'une compétence et
d'étapes, coche/décoche, journal, export puis réimport du JSON, thèmes
clair et sombre, affichage mobile.

## Organisation du code

- Un fichier par responsabilité (voir `docs/architecture.md`).
- Chaque module expose un espace de noms sous `window.M`
  (`M.store`, `M.engine`, `M.views.*`…).
- Le rendu produit des chaînes HTML échappées via `M.utils.esc` ;
  les interactions passent par la délégation d'événements de `js/app.js`
  (`data-action`, `data-action-change`, `data-form`).
- Toute donnée entrante (import, stockage) passe par `M.store.sanitize`.

## Proposer une modification

1. Forke le dépôt et crée une branche descriptive
   (`feat/jalon-100-jours`, `fix/heatmap-fuseau`…).
2. Fais des commits petits et lisibles, en français ou en anglais.
3. Mets à jour `CHANGELOG.md` (section « Non publié ») et la documentation
   si le comportement visible change.
4. Ouvre une pull request en décrivant le problème, la solution et comment
   tu l'as testée.

## Idées de contributions

- Nouvelles icônes ou couleurs de parcours.
- Jalons supplémentaires dans `js/engine.js`.
- Traductions de l'interface.
- Améliorations d'accessibilité (lecteurs d'écran, contrastes, clavier).
- Tests automatisés du moteur (`js/engine.js`) sans dépendance lourde.
