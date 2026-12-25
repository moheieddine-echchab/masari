# Changelog

Toutes les modifications notables de Masari sont consignées ici.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)
et le projet adhère au [versionnage sémantique](https://semver.org/lang/fr/).

## [1.0.0] — 2026-12-25

Première version publique.

### Ajouté

- Parcours, compétences et étapes entièrement créés par l'utilisateur
  (l'application démarre vide), avec couleur et icône par parcours.
- Progression en pourcentage par compétence, parcours et globale,
  anneaux SVG et prochaines étapes suggérées.
- XP (5/10/25/50 par étape, 1 XP par tranche de 10 minutes de journal)
  et niveaux à courbe douce.
- Journal de pratique quotidien : minutes, note, objectif configurable,
  ajout rapide, édition des jours passés.
- Séries de jours actifs (streak en cours et record).
- Carte de chaleur d'activité sur 26 semaines.
- 15 jalons débloquables.
- Modèle de démonstration fictif optionnel (« Apprendre la guitare »,
  « Photographie »), chargé uniquement sur demande.
- Export et import JSON avec validation défensive des données.
- Thèmes clair, sombre et automatique ; interface responsive.
- Aucune dépendance, aucun build : fonctionne en ouvrant `index.html`.
