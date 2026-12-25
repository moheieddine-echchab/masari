# Guide d'utilisation de Masari

Masari t'aide à avancer sur ce que **tu** choisis d'apprendre. Il démarre
vide : aucun parcours n'est imposé. Ce guide explique chaque notion, dans
l'ordre où tu vas les rencontrer.

## 1. Les trois niveaux : parcours, compétence, étape

| Niveau | Rôle | Exemple fictif |
| --- | --- | --- |
| **Parcours** | Le grand objectif | Apprendre la guitare |
| **Compétence** | Un bloc du parcours | Les bases · Rythme · Répertoire |
| **Étape** | Une action concrète à cocher | « Accorder les 6 cordes » |

Une bonne étape est **terminable en une session** et sans ambiguïté : tu sais
exactement quand elle est faite. Mieux vaut dix petites étapes qu'une énorme.

## 2. Créer ton premier parcours

1. Onglet **Parcours** → **＋ Nouveau** (ou le bouton de l'écran d'accueil).
2. Nom, description optionnelle, icône, couleur.
3. Ajoute une première **compétence**, puis des **étapes** avec leur
   difficulté : Facile (5 XP), Normale (10 XP), Importante (25 XP),
   Jalon majeur (50 XP).
4. Réordonne les étapes avec les flèches ↑ ↓, modifie-les avec ✎.

Tu peux mener plusieurs parcours en parallèle ; le tableau de bord les
affiche tous avec leur pourcentage.

> Pas encore d'idée ? Le bouton **« Voir un modèle fictif (guitare) »**
> charge un exemple complet et fictif pour explorer. Tu pourras tout
> effacer depuis l'onglet **Données**.

## 3. Cocher, gagner de l'XP, monter de niveau

Cocher une étape rapporte son XP. Le journal ajoute **1 XP par tranche de
10 minutes** de pratique consignée. Les niveaux suivent une courbe douce :
niveau 2 à 100 XP, niveau 3 à 300 XP, niveau 4 à 600 XP, niveau 5 à
1 000 XP… Ton niveau et ton XP sont toujours visibles en haut de l'écran.

Le **tableau de bord** suggère aussi tes **prochaines étapes** : la première
étape non cochée de chaque compétence. Parfait pour savoir quoi faire
maintenant, sans réfléchir.

## 4. Le journal et l'objectif quotidien

Chaque jour, consigne tes **minutes de pratique** et une **note** (« accords
Do → Sol », « 5 km en 31 min »…). Boutons d'ajout rapide (+10, +15, +25,
+45, +60 min) ou saisie libre. Tu peux aussi ajouter ou corriger un jour
passé.

L'**objectif quotidien** (30 minutes par défaut) se règle dans l'onglet
**Données**. La barre du jour se remplit au fur et à mesure.

## 5. Séries, heatmap et jalons

- Un jour est **actif** s'il contient des minutes de journal ou au moins une
  étape cochée.
- La **série** compte tes jours actifs consécutifs (la journée en cours ne
  casse pas la série si tu n'as encore rien fait).
- La **carte de chaleur** (onglet **Statistiques**) montre ton activité des
  26 dernières semaines : plus la case est foncée, plus la journée a été
  remplie.
- Les **jalons** récompensent les caps : première étape, 100/500/1 000 XP,
  3/7/30 jours de suite, 10 h consignées, parcours terminé…

## 6. Sauvegarder et transférer tes données

Tes données vivent dans le `localStorage` de ton navigateur, sur ton
appareil. Elles disparaissent si tu effaces les données du site.

- **Exporter** (onglet Données) : télécharge un fichier
  `masari-export-AAAA-MM-JJ.json` lisible.
- **Importer** : recharge un export (autre appareil, restauration). L'import
  remplace les données actuelles après confirmation, et valide le fichier
  avant de l'appliquer.
- **Tout effacer** : repart de zéro, irréversible sans export préalable.

Astuce : partage un modèle de parcours en exportant un fichier qui ne
contient que ce parcours — la personne qui l'importe récupère ta structure
d'étapes, prête à cocher.

## 7. Questions fréquentes

**Faut-il un compte ?** Non. Aucune inscription, aucun serveur.

**Mes données sont-elles envoyées quelque part ?** Non. Masari ne fait
aucune requête réseau.

**Puis-je l'utiliser hors ligne ?** Oui : ouvre `index.html` depuis ton
disque, tout fonctionne sans connexion.

**Comment changer de thème ?** Onglet Données → Thème : automatique
(système), clair ou sombre.

**J'ai tout perdu en changeant de navigateur.** Les données sont liées au
navigateur. Exporte un JSON depuis l'ancien et importe-le dans le nouveau.
