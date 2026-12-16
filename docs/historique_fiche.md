# Historique de la fiche — Moneta (Monetico)

> Texte retiré de `PROJET_CONTEXTE.md` le 2026-12-16 (mission « Remise à plat des fiches », décision D3), déplacé mot pour mot, dans l'ordre d'origine.
> Les numéros de section et de critères (section 9, section 10, §…) cités dans la fiche et dans ce fichier renvoient à l'ANCIENNE numérotation, celle de ce document : le plan des étapes (ancienne section 9) et les critères des blocs A à I (ancienne section 10) sont ici.

---

# PROJET_CONTEXTE — Moneta

> Document de référence du projet. Toute décision figée est en section 6.
> Ce qui n'est pas écrit ici n'est pas décidé : on demande à Kinder.

Dernière mise à jour : 2026-11-28 — mission « Évolutions et APK final » close (APK 1.0.0), fusionnée dans main sur accord écrit de Kinder ; aucune mission en cours.

---

## STATUT — fait foi pour les statuts (lu par Pilotage et par le tableau de mission)

```
STATUT DU PROJET : En pause
MISSION : aucune
REPRISE
  Fait : APK 1.0.0 livré (blocs A à I, F, G et E), validé par Kinder le 2026-11-28 ; fusionné dans main sur accord écrit de Kinder.
  Reste : Bloc D, étape 15 « Moneta sur PC » (planifiée, critère en section 10, P9 à trancher avant).
  Prochaine action : Aucune : projet en pause (décision de Kinder, 2026-12-12) ; à sa reprise : lancer le Bloc D (étape 15, version ordinateur) ou garder Moneta en pause ?
  Branche : à vérifier (aucune mission ouverte)
  Date : 2026-12-12
SERVICES : section 2
IDÉES PARQUÉES :
  - Récurrentes à la date et « Ignorer ce mois » (branche bloc-h, D66) : réflexion à ouvrir après le bloc E
```

---

## 1. Vision

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 30 à 39) …]

## 2. Utilisateur et usage

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 43 à 47) …]
**Services** (R84 ; aucun service = écrire « aucun ». Jamais de clé ni de mot de passe ici)

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 50 à 53) …]

---

## 3. Socle technique

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 59 à 89) …]

## 4. Fonctionnalités (périmètre complet du produit)

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 93 à 180) …]

## 5. Charte graphique — piste C « Cap » (D75, remplace « Menthe claire »)

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 184 à 219) …]

## 6. Décisions figées

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 223 à 307) …]

## 7. Points ouverts (à trancher au moment indiqué)

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 311 à 314) …]

## 8. Méthode de travail

> **2026-11-28** : mission « Évolutions et APK final » close et fusionnée dans `main` sur accord écrit de Kinder (usage sur son téléphone, connexion Google sans problème ; pas de capture, R72 du projet Méthode).

Six phases, aucune ne se saute : débroussaillage → réflexion → figeage → plan → cadrage d'étape → implémentation.
Phases 1 à 5 terminées le 2026-11-03 (critères validés). **Phase en cours : 6 — Blocs F, I et G codés et vérifiés (2026-11-28), APK 1.0.0 refait et signé. Reste : fusion sur l'accord écrit de Kinder, puis sa capture finale.**

> Renvoi (D76) : blocs F, I et G forment une seule mission ; l'APK final est refait après la vérification.

**Avancement (2026-11-28)**

| Bloc | État |
|---|---|
| A — Saisie de base (étapes 1 à 6) | **Terminé** : vérifié par une autre IA sur le téléphone virtuel (D25), 4 défauts corrigés et revérifiés, fusionné dans la branche principale le 2026-11-03. À revoir sur le vrai téléphone à la fin : format de la date (téléphone virtuel en anglais), icône de l'appli. |
| B — Import (étape 7) | **Terminé** : vérifié par une autre IA avec le vrai export (1 858 opérations, solde 649,54 €), fusionné dans la branche principale le 2026-11-03. À noter : l'import a créé des catégories proches de celles du modèle (Abonnement / Abonnements, Bar / Café/Bar). |
| C — Le reste (étapes 8 à 14) | Codé, vérifié, fusionné dans la branche principale ; étape 14 validée par Kinder le 2026-11-24. En attente de sa capture pour la fermeture. |
| E — Refonte des écrans (E0 à E11) | Codé. Vérification finale par une autre IA le 2026-11-26 : F1 à F11 réussis ; un défaut grave (appui long sur les listes par mois) et sept défauts moindres corrigés puis contrôlés (D67). Fusionné le 2026-11-26 avec l'accord de Kinder. Reste : son test final avec capture. |
| F — Évolutions après usage | Codé (F0 à F7) et vérifié par une autre IA le 2026-11-28 (`rapports/resultat-verification-f-i-g.md`) ; sur claude/bloc-i, non fusionné. |
| I — Sélection et rangement | Codé (I1 à I4) et vérifié le 2026-11-28 ; sur claude/bloc-i, non fusionné. |
| G — Livraison | APK `Moneto-1.0.0.apk` refait le 2026-11-28 depuis claude/bloc-i : signé avec la clé de publication (même certificat que le 2026-11-26), version 1.0.0 (code 2). G4 : 14 critères sur 15 réussis, connexion Google non vérifiée (aucun compte sur le téléphone virtuel). G5 : documents à jour. Fusion en attente de l'accord écrit de Kinder ; capture de Kinder à faire. |
| D — Ordinateur (étape 15) | Pas commencé, après l'APK final. Avant de coder : P9. |

Fabrication de l'APK final : `npm run android`, puis `gradlew clean assembleRelease` (signature réglée hors du projet, `V:DEVkeys`) ; toute nouvelle livraison augmente `versionCode`. Version de test : `npm run android`, puis `gradlew assembleDebug` dans `android/` avec le Java d'Android Studio. Téléphone virtuel : `Medium_Phone_API_36.1`.

- Le plan découpe le produit en étapes ordonnées, chacune produisant quelque chose de visible à l'écran.
- Critères de validation : proposés par Claude Code, validés par Kinder avant toute ligne de code (D21, section 10).
- Code enchaîné bloc par bloc ; point de contrôle de Kinder sur le téléphone à la fin de chaque bloc.
- Le test de code ferme une étape ; la capture d'écran ferme la mission.
- Résultats rendus en langage fonctionnel (critère réussi / échoué), jamais de logs bruts.
- Une étape à la fois.

## 9. Plan des étapes (phase 4, validé le 2026-11-03)

Chaque étape produit quelque chose de visible à l'écran. Une étape à la fois, dans cet ordre.

Renvoi (D76) : blocs F, I et G réunis en une seule mission ; l'APK final est refait après la vérification.

**Bloc A — Saisie de base**

| # | Étape | Ce que Kinder verra |
|---|---|---|
| 1 | Coquille de l'appli | Moneta s'ouvre sur le téléphone avec la charte et la police, et la barre du bas (Accueil · Opérations · + · Budgets · Comptes) ; écrans vides. |
| 2 | Porte-monnaie | Onglet Comptes : créer, renommer, supprimer un porte-monnaie avec solde de départ ; total « Tous les comptes ». |
| 3 | Catégories | Liste de départ avec sous-catégories, entièrement modifiable ; icônes de la bibliothèque intégrée (P2, P3). |
| 4 | Saisir une opération | Le « + » ouvre la saisie dépense/revenu (montant, catégorie, porte-monnaie, date, note) ; le solde change aussitôt. |
| 5 | Liste et accueil | Onglet Opérations : liste, modification, suppression, recherche. Accueil : solde, carte du mois, opérations du jour. |
| 6 | Transferts | Déplacer de l'argent entre deux porte-monnaie ; les deux soldes bougent, sans dépense ni revenu. |

**Bloc B — Import**

| # | Étape | Ce que Kinder verra |
|---|---|---|
| 7 | Import Money Lover | L'historique apparaît avec les bons soldes, catégories et dates (P4). |

**Bloc C — Le reste**

| # | Étape | Ce que Kinder verra |
|---|---|---|
| 8 | Budgets | Onglet Budgets : « dépensé / maximum » avec barre ; exclusion d'une dépense ; jour de départ modifiable. |
| 9 | Récurrentes | Carte « À valider » chaque mois ; validation avec la date réelle, le solde ne change qu'à ce moment. |
| 10 | Prêts | Écran de l'argent qu'on me doit : personne, montant, remboursements, reste dû (P2). |
| 11 | Graphiques | Camembert des dépenses du mois et courbe du solde mois après mois (P2). |
| 12 | Icônes depuis la galerie | Choisir une photo du téléphone comme icône de catégorie. |
| 13 | Réglages | Écran Réglages regroupant les options, dont l'entrée de la sauvegarde (P2). |
| 14 | Sauvegarde Google Drive | Après connexion Google : « dernière sauvegarde : à l'instant », fichier visible dans le Drive ; restauration sur un autre téléphone (D31). |

**Bloc E — Refonte des écrans** (plan validé par Kinder le 2026-11-18 ; démarre à la clôture du bloc C, D56)

Contraintes de toute la mission : aucune dépendance ajoutée ; aucun nouveau module (19 sur 20, la fiche commune va dans `Commun.jsx`) ; aucune modification de la base de données ; hors ligne inchangé.

| # | Étape | Ce que Kinder verra |
|---|---|---|
| E0 | Banc d'essai et démonstration | Une commande lance les tests et écrit un résumé ; l'appli s'ouvre en mode démonstration avec des données d'essai complètes. |
| E1 | Ligne unique (D48) | Les opérations, une par ligne, note en titre, groupées par jour avec le total du jour. |
| E2 | Fiche d'une opération (D47, D49) | Toucher une opération ouvre sa fiche ; Modifier, Dupliquer, Supprimer en bas. |
| E3 | Haut de l'onglet Opérations (D50) | Recherche et filtres en icônes, résumé sur une ligne ; au moins 4 opérations visibles sans défiler. |
| E4 | Budgets, liste et fiche (D51) | Le reste à dépenser en avant ; la fiche d'un budget avec ses dépenses et ses mois précédents. |
| E5 | Budgets et prévu (D52) — **opus** (calcul d'argent : période de budget qui démarre un autre jour que le 1er, sur deux mois du calendrier, sans contredire D41) | La partie « Prévu » avec les récurrentes à valider, la barre en deux teintes. |
| E6 | Accueil (D53) | « À valider · N » regroupé avant les budgets ; budgets avec le reste. |
| E7 | Comptes (D54) | Total en grand, bloc « Gérer », fiche d'un compte ; « compte » partout. |
| E8 | Récurrentes (D54) | Dépenses / Revenus avec totaux, état du mois ; fiche avec Valider. |
| E9 | Prêts (D54) | En cours / Remboursés ; fiche avec remboursements. |
| E10 | Alignement des autres écrans (D55) | Catégories, Réglages, Graphiques et formulaires avec le même en-tête, la même flèche, les mêmes boutons. |
| E11 | Clôture | Vérification par une autre IA en mode démonstration, fusion avec l'accord de Kinder, test final de Kinder avec capture. |

**Bloc F — Évolutions après usage** (plan validé par Kinder le 2026-11-24 ; démarre à la clôture du bloc E, D57)

Contraintes de toute la mission : aucune dépendance ajoutée ; 20 modules maximum (19 aujourd'hui) ; hors ligne inchangé ; la base évolue par une migration numérotée, sans perte de données.

| # | Étape | Ce que Kinder verra |
|---|---|---|
| F0 | Nom (mission Recherche, sans code) | Un verdict sur « Moneto » (marque, Play Store) ; Kinder choisit le nom définitif. |
| F1 | Calculatrice (D58) | Un bouton calculatrice à côté du montant ; `3+2` donne `5`. |
| F2 | Catégories repliables (D59) | Dans le choix de catégorie, des flèches qui déplient les sous-catégories. |
| F3 | Masquer du solde (D60) — **opus** (calcul d'argent dans le solde, les budgets et les graphiques) | « Masquer » sur une opération : elle devient grisée et ne compte plus. |
| F4 | Épargne et placements (D61) — **opus** (nouvelle règle de calcul et migration de la base) | La case « Compter dans mon quotidien », le bloc Épargne, le Patrimoine, « Mettre à jour la valeur ». |
| F5 | Packs d'icônes (D63) | Réglages › Icônes, trois packs avec aperçu. |
| F6 | Charte et logo (D64), maquettes | 3 pistes (logo, couleurs claires et sombres, police) ; Kinder en choisit une. |
| F7 | Application de la charte et mode sombre (D62) | La nouvelle charte partout, et Réglages › Apparence : Automatique, Clair, Sombre. |
| F8 | Clôture | Vérification par une autre IA, fusion sur accord écrit de Kinder, test final avec capture. |

**Bloc G — Livraison de l'APK final** (plan validé par Kinder le 2026-11-24 ; démarre à la clôture du bloc F, D65)

Contraintes : aucune dépendance ajoutée ; la clé de signature n'est ni lue, ni affichée, ni versionnée ; aucune fonction nouvelle.

| # | Étape | Ce que Kinder verra |
|---|---|---|
| G0 | Clé de signature | L'emplacement de la clé dans `V:\DEV\keys` est repéré (sans lire son contenu) ; signature configurée par un fichier local non versionné. |
| G1 | Version et nom | Version 1.0.0 (code de version supérieur à l'APK de test), nom et icône issus de F0 et F6. |
| G2 | Connexion Google pour l'APK final | Kinder ajoute l'empreinte de la clé de publication au projet Google `moneta-513715`, guidé pas à pas. |
| G3 | Fabrication de l'APK final | Un fichier `Moneta-1.0.0.apk` signé, prêt à installer. |
| G4 | Vérification sur le téléphone virtuel | L'APK final s'installe, se lance, et la connexion Google fonctionne. |
| G5 | Clôture | Documents à jour, fusion sur accord écrit de Kinder, test final sur son vrai téléphone avec captures (D25). |

**Bloc D — Version ordinateur** (en attente (4), après l'APK final)

| # | Étape | Ce que Kinder verra |
|---|---|---|
| 15 | Moneta sur PC | Moneta ouverte sur l'ordinateur avec les mêmes données que le téléphone. |

P1 (nom) se tranche avant la publication.

**Bloc I — Sélection multiple et rangement des catégories** (D68 à D72 ; après le bloc F, avant le bloc G)

| Étape | Contenu | Ce que Kinder voit |
|---|---|---|
| I1 | Sélection d'opérations (D69) | « Sélectionner » dans le menu de l'appui long, des cases à cocher et une barre en bas. |
| I2 | Actions groupées (D69) | Changer la catégorie, le compte ou la date, ou supprimer, en une fois. |
| I3 | Opérations d'une catégorie (D70) | Appui long sur une catégorie : trois boutons ; « Voir ses opérations » avec « Tout sélectionner ». |
| I4 | Déplacer une catégorie (D71) — **opus** (les budgets doivent garder les bons montants) | « Déplacer », le message d'annonce, puis le nouveau rangement. |
| I5 | Clôture | Vérification par une autre IA, fusion avec l'accord de Kinder, test final avec capture. |

## 10. Critères de validation par étape

> Proposés par Claude Code et **validés par Kinder le 2026-11-03**, propositions comprises (décisions D21, D22).
> Chaque critère se vérifie à l'écran, sans lire de code. Les « propositions » sont validées et valent règle.

**Valables pour toutes les étapes**
- Tout fonctionne en mode avion.
- Après fermeture complète et réouverture de l'appli, tout ce qui a été saisi est toujours là.
- Les écrans respectent la charte « Cap » (section 5), en clair et en sombre ; montants au format français (1 234,56 €).

### Bloc A — Saisie de base

**Étape 1 — Coquille de l'appli**
1. Moneta s'installe sur le téléphone Android ; son nom « Moneta » apparaît sous son icône.
2. À l'ouverture : fond menthe très clair, textes en police Manrope.
3. La barre du bas montre Accueil · Opérations · « + » · Budgets · Comptes ; le « + » est un carré vert arrondi en relief.
4. Toucher chaque onglet affiche un écran différent avec son titre ; l'onglet actif est en vert.

**Étape 2 — Porte-monnaie**
1. Dans Comptes, je crée un porte-monnaie (nom + solde de départ) ; il apparaît dans la liste avec son solde.
2. Je peux le renommer, changer son solde de départ, le supprimer après une demande de confirmation.
3. Le total « Tous les comptes » est égal à la somme des soldes.
4. En haut de l'accueil, le sélecteur permet d'afficher « Tous les comptes » ou un seul porte-monnaie.
5. Proposition (P6) : un porte-monnaie qui contient des opérations ne peut pas être supprimé ; un message l'explique.

**Étape 3 — Catégories** — à trancher avant : P2 (où se trouve l'écran) et P3 (bibliothèque d'icônes)
1. La liste de départ (section 4.3) s'affiche, séparée en Dépenses et Revenus, les sous-catégories sous leur catégorie.
2. J'ajoute, renomme, supprime une catégorie ou une sous-catégorie.
3. Je change l'icône d'une catégorie en la choisissant dans la bibliothèque ; elle s'affiche dans une pastille carrée arrondie.
4. Proposition (P6) : une catégorie utilisée par des opérations ne peut pas être supprimée ; un message l'explique.

**Étape 4 — Saisir une opération**
1. Le « + » ouvre la saisie : Dépense ou Revenu, montant en euros, catégorie (ou sous-catégorie), porte-monnaie, date (aujourd'hui par défaut), note facultative.
2. Après enregistrement, le solde du porte-monnaie et le total baissent (dépense) ou montent (revenu) du montant saisi.
3. Sans montant ou sans catégorie, l'enregistrement est refusé avec un message clair.

**Étape 5 — Liste et accueil**
1. L'onglet Opérations liste toutes les opérations, regroupées par jour, les plus récentes en haut ; dépenses en rouge, revenus en vert.
2. Toucher une opération permet de la modifier ou de la supprimer ; les soldes se recalculent.
3. La loupe permet de retrouver une opération par sa note ou sa catégorie.
4. Le sélecteur de porte-monnaie filtre la liste et l'accueil.
5. L'accueil montre, comme la maquette : solde total, carte du mois (entrées et sorties du mois en cours), opérations du jour. Les cartes Budget et « À valider » arrivent aux étapes 8 et 9.

**Étape 6 — Transferts**
1. Dans la saisie, un choix « Transfert » : porte-monnaie de départ, d'arrivée, montant, date.
2. Le départ baisse, l'arrivée monte, le total « Tous les comptes » ne change pas.
3. Le transfert ne compte ni dans les entrées ni dans les sorties de la carte du mois.
4. Il apparaît dans la liste des opérations avec un aspect distinct (ni rouge ni vert).

→ **Point de contrôle** (D25) : vérification du bloc A par une autre IA sur le téléphone virtuel.

### Bloc B — Import

**Étape 7 — Import Money Lover** — à trancher avant : P4 (format, à partir d'un vrai export fourni par Kinder)
1. Un bouton « Importer depuis Money Lover » permet de choisir le fichier d'export sur le téléphone (emplacement : voir P2).
2. Après import, un résumé affiche le nombre d'opérations, de porte-monnaie et de catégories importés.
3. Les soldes de 2 ou 3 porte-monnaie choisis par Kinder sont identiques à ceux de Money Lover à la date de l'export.
4. Quelques opérations témoins choisies par Kinder ont la même date, le même montant, la même catégorie et la même note.
5. Proposition : importer deux fois le même fichier ne crée pas de doublons.

**Import Money Lover propre (2026-11-17, D43)**
1. Importer l'export du 16/11 : 1 885 opérations importées, 4 à venir non importées, aucune erreur.
2. Les catégories sont rangées sous leurs parents (Alimentation : Courses, Restaurant, Fast-food, Café, Bar, Boulangerie ; Banque : Frais & charges, Retraits ; etc.), sans doublon avec les catégories existantes.
3. Aucune catégorie utilisée n'est sans dessin : chaque pastille de la liste, de la saisie et des graphiques montre un dessin en couleur.
4. Réimporter le même fichier n'ajoute aucune opération ni catégorie.

**Retouches D44 (2026-11-17)**
1. Opérations : le solde du compte s'affiche en grand, au centre, en haut de chaque mois ; « À venir » montre le solde prévu et son calcul (« Aujourd'hui X + à venir Y » ou « Rien de prévu : le solde prévu est le solde d'aujourd'hui »).
2. Glisser le doigt vers la gauche ou la droite passe au mois suivant ou précédent.
3. Saisie : toucher « Catégorie » ouvre une fenêtre pleine page (recherche, catégories et sous-catégories) ; choisir ferme la fenêtre et le formulaire reste propre ; le bouton retour du téléphone ferme la fenêtre.
4. Import de l'export du 17/11 : Factures contient Abonnement, Assurances, Facture d'électricité, Facture de téléphone.

→ **Point de contrôle Kinder** : vérification de l'import sur ses vraies données.

**Retouches D46 (2026-11-17), critères validés par Kinder**
- Bloc E — Budgets : (1) les catégories d'un budget se choisissent dans une fenêtre pleine page, le champ affiche « 3 catégories » ; (2) une icône choisie apparaît sur la carte du budget ; (3) toucher un budget montre ses transactions et un bouton « Modifier le budget » ; (4) l'historique liste chaque mois (dépensé / maximum, rouge si dépassé, variation) avec des totaux égaux aux transactions ; (5) à la création, « Argent disponible » = solde + salaire + lignes « Autre », avec total des budgets et reste libre (ou dépassement).
- Bloc F — Transactions : (7) appui long → Dupliquer ouvre la création pré-remplie ; (8) filtre par compte et par catégorie (parent = sous-catégories comprises), totaux qui suivent ; (9) la date proposée est celle de la dernière saisie, un montant déjà saisi 2 fois propose sa catégorie, « car » propose « Carrefour » et remplit la catégorie ; (10) Catégories : parents repliés, la flèche déplie ; (11) glissement entre mois : le contenu suit le doigt puis finit en carrousel.
- Bloc G — Graphiques et sauvegarde : (12) toucher une part du camembert ou sa ligne ouvre les transactions de cette catégorie, total égal à la part ; (13) toucher un point de la courbe donne date, solde, variation et les opérations du mois ; (14) « Sauvegarder maintenant » met à jour la date de dernière sauvegarde, ou affiche l'erreur exacte.

### Bloc C — Le reste

**Étape 8 — Budgets**
1. Dans Budgets, je crée un budget : nom, catégories cochées, montant maximum ; jour de départ le 1er par défaut, modifiable.
2. Chaque budget affiche « dépensé / maximum » avec sa barre de progression.
3. Proposition : en cas de dépassement, la barre et le montant passent en rouge.
4. Je peux exclure une dépense précise d'un budget ; le montant dépensé baisse d'autant.
5. Au jour de départ suivant, le budget repart à zéro.
6. L'accueil affiche une carte budget, comme sur la maquette.

**Étape 9 — Récurrentes**
1. Je déclare une opération récurrente mensuelle : dépense ou revenu, montant, catégorie, porte-monnaie, jour prévu.
2. Chaque mois, une carte « À valider » (fond vert doux) apparaît sur l'accueil avec un bouton Valider.
3. Tant qu'elle n'est pas validée, aucun solde ne change.
4. Valider demande la date réelle d'encaissement (jour prévu proposé) ; l'opération apparaît alors dans la liste à cette date et le solde change.
5. La liste des récurrentes permet de les modifier ou de les supprimer.

**Étape 10 — Prêts** — à trancher avant : P2 (où se trouve l'écran) et P7 (effet sur le solde)
1. Je crée un prêt : personne, montant, date.
2. J'ajoute des remboursements reçus ; le reste dû = montant prêté − remboursements.
3. Un prêt entièrement remboursé est marqué « Remboursé ».

**Étape 11 — Graphiques** — à trancher avant : P2 (où se trouve l'écran)
1. Le camembert montre la répartition des dépenses du mois par catégorie, avec montants et pourcentages ; je peux changer de mois.
2. La courbe montre le solde total en fin de mois. Proposition : sur les 12 derniers mois.
3. Pour un mois choisi par Kinder, les montants du camembert correspondent à la liste des opérations.

**Étape 12 — Icônes depuis la galerie**
1. En changeant l'icône d'une catégorie, je peux choisir une photo de la galerie ~~; le téléphone demande l'autorisation la première fois~~ (D29 : aucune autorisation demandée par le sélecteur de photos d'Android).
2. La photo s'affiche dans la pastille de la catégorie partout dans l'appli (liste, opérations, graphiques).

**Étape 13 — Réglages** — à trancher avant : P2 (où se trouve l'écran)
1. Un écran Réglages est accessible et regroupe les options. Proposition : Catégories, Import Money Lover, Sauvegarde, version de l'appli.

**Étape 14 — Sauvegarde Google Drive** — restauration incluse (D31)
1. Sans connexion Google, toute l'appli fonctionne ; aucun compte n'est jamais demandé.
2. Dans Réglages, je me connecte à Google ; l'écran affiche « Dernière sauvegarde : à l'instant ».
3. Après une modification, le fichier de sauvegarde Moneta est mis à jour dans mon Drive (date visible dans Drive).
4. En mode avion, une modification est marquée « en attente » ; au retour du réseau, elle part seule et l'écran revient à « à l'instant ».
5. Sur un téléphone où Moneta vient d'être installée, après connexion au même compte Google dans Réglages, Moneta propose « Restaurer la sauvegarde du [date] » ; après confirmation, porte-monnaie, opérations, catégories (icônes comprises), budgets, récurrentes et prêts réapparaissent, avec les mêmes soldes.
6. Si le téléphone contient déjà des données, une confirmation annonce clairement que la restauration remplace ce qu'il y a sur le téléphone ; en cas de refus, rien ne change.
7. Un bouton « Restaurer depuis le Drive » reste disponible à tout moment dans Réglages.

**Corrections après test (2026-11-17, D34 à D40)** — vérification avec le reste du bloc C, à la fin
1. Icônes (D42) : chaque catégorie s'affiche avec un dessin en couleur, sans initiale, partout (liste, saisie, graphiques, catégories), y compris celles créées par l'import.
2. Saisie : la catégorie se choisit dans un menu déroulant ; la flèche d'une catégorie montre ses sous-catégories.
3. Prêts : la case « Compter dans mon solde » est décochée au départ ; décochée, le solde ne bouge ni au prêt ni au remboursement ; cochée, il baisse puis remonte.
4. Opérations : onglets par mois et « À venir », chacun avec entrées, sorties et total ; « À venir » montre les opérations datées après aujourd'hui et les récurrentes à valider, avec le solde prévu. Le solde de l'accueil ne compte pas ces opérations futures (D41).
5. Appui long sur une opération : menu Modifier / Supprimer ; Supprimer demande confirmation.
6. Accueil : le camembert du mois et la courbe du solde apparaissent en bas.
7. Réglages : « Exporter au format Money Lover » ouvre le menu Partager avec un fichier CSV ; réimporté dans Moneta, il n'ajoute aucune opération.

**Correction du plantage de « À venir » (D56, avant la clôture du bloc C)** — N2 (navigation qu'aucun test simulé ne joue)
1. Avec au moins une récurrente à valider, Opérations › « À venir » s'affiche (liste, récurrentes à valider, solde prévu), sans écran blanc ; avec un compte filtré, seules ses récurrentes apparaissent.

→ **Point de contrôle Kinder** : vérification du bloc C sur le téléphone.

### Bloc E — Refonte des écrans (critères validés par Kinder le 2026-11-18)

> Niveaux de preuve (R34) : **N1** = tests de calcul ou écrans rendus sans navigateur (outil de rendu de React, déjà présent, aucune dépendance) ; **N2** = appli ouverte dans le navigateur (serveur local), raison tirée de la liste fermée : « une navigation qu'aucun test simulé ne joue » (le projet n'a aucun test qui touche l'écran).

**E0 — Banc d'essai et démonstration**
1. (N1) Une seule commande lance les tests et écrit un résumé d'une page : date, version du code, niveau, vert ou rouge par test, durées.
2. (N2) Le mode démonstration ouvre l'appli avec 2 comptes, 3 mois d'opérations, 2 budgets dont un dépassé, 2 récurrentes à valider, une dépense datée plus tard et 2 prêts dont un remboursé ; ces données ne touchent jamais les vraies données.

**E1 — Ligne unique (D48)**
1. (N1) Titre = note, sinon la catégorie ; dessous = catégorie, sinon la catégorie parente ; montant à droite, rouge (sortie) ou vert (entrée) ; pas de compte sur la ligne.
2. (N1) Chaque titre de jour porte le total du jour, égal à la somme de ses opérations ; les opérations d'un jour forment un seul bloc.
3. (N1) Transfert : titre = note, sinon « Transfert » ; dessous « Compte A → Compte B » ; montant ni rouge ni vert.
4. (N2) La même ligne apparaît dans Opérations, sur l'Accueil, dans la fiche d'un budget et dans le détail des graphiques.

**E2 — Fiche d'une opération (D47, D49)**
1. (N2) Toucher une opération ouvre sa fiche en page pleine : dessin, titre, montant en grand, type et date, puis catégorie, compte, note, budget.
2. (N2) Modifier ouvre le formulaire rempli ; Dupliquer ouvre une création pré-remplie ; Supprimer demande confirmation, puis l'opération disparaît et le solde change.
3. (N2) La flèche ← et le bouton retour du téléphone ramènent à la liste, sur le même mois.
4. (N1) La ligne « Budget » de la fiche permet d'exclure l'opération de ce budget, puis de l'y remettre ; le dépensé du budget change d'autant.
5. (N2) L'appui long ouvre toujours le menu Modifier / Dupliquer / Supprimer.

**E3 — Haut de l'onglet Opérations (D50)**
1. (N2) Sur un écran de téléphone (390 × 800), au moins 4 opérations sont visibles sans défiler.
2. (N2) La loupe ouvre la recherche, qui porte sur toutes les opérations.
3. (N2) L'icône des filtres permet de choisir compte et catégorie ; un filtre actif affiche une étiquette avec × ; toucher × l'efface.
4. (N1) Les pastilles entrées, sorties et variation donnent les mêmes montants qu'avant.

**E4 — Budgets, liste et fiche (D51)**
1. (N1) Chaque carte affiche le reste = maximum − dépensé ; en cas de dépassement, « Dépassé de X € » en rouge et barre rouge.
2. (N2) Toucher un budget ouvre sa fiche : reste en grand, barre, période, dépenses en ligne unique, mois précédents en petites barres (rouges si dépassés), Modifier et Supprimer (avec confirmation).
3. (N2) Toucher une dépense de la fiche du budget ouvre la fiche de l'opération.
4. (N1) Une dépense exclue reste dans la liste, grisée et barrée, et n'est pas comptée.

**E5 — Budgets et prévu (D52)** — étape **opus** (calcul d'argent : une période qui démarre le 15 couvre deux mois du calendrier ; ne pas contredire D41)
1. (N1) Le dépensé ne compte que les dépenses datées jusqu'à aujourd'hui ; une dépense datée demain n'y est pas.
2. (N1) Prévu = dépenses datées plus tard dans la période + récurrentes non validées des catégories du budget dont la date prévue tombe dans la période ; vérifié aussi avec un budget qui démarre le 15.
3. (N2) La fiche affiche « Prévu d'ici la fin de la période » sur fond vert doux, avec son total, la barre en deux teintes et « Après le prévu : X € restants ».
4. (N2) Valider une récurrente depuis la fiche demande la date réelle ; elle passe ensuite dans les dépenses, le reste baisse, et elle disparaît de « À valider » sur l'Accueil.

**E6 — Accueil (D53)**
1. (N2) De haut en bas : compte, solde, carte du mois en pastilles, « À valider · N » (une carte, une ligne et un bouton par récurrente), budgets avec leur reste, opérations du jour, graphiques.
2. (N2) Valider depuis l'Accueil fonctionne comme avant (D10) ; sans rien à valider, la carte n'apparaît pas.
3. (N2) Les liens « Tout voir › » ouvrent l'onglet correspondant.

**E7 — Comptes (D54)**
1. (N2) Total en grand ; même dessin de porte-monnaie pour tous les comptes ; bloc « Gérer » avec des résumés exacts (récurrentes à valider, « On me doit »).
2. (N2) La fiche d'un compte montre son solde et son solde de départ ; « Voir ses opérations › » ouvre Opérations filtré sur ce compte.
3. (N1) La suppression d'un compte qui contient des opérations reste refusée (D22).
4. (N1) Le mot « porte-monnaie » n'apparaît plus dans aucun texte de l'appli.

**E8 — Récurrentes (D54)**
1. (N2) Liste rangée en Dépenses et Revenus, chacun avec son total par mois ; chaque ligne indique « à valider » ou « validée ».
2. (N2) La fiche montre Valider si elle est à valider, sinon « Validée le … » ; Modifier et Supprimer en bas.

**E9 — Prêts (D54)**
1. (N2) « On me doit » en grand ; prêts rangés en « En cours » et « Remboursés ».
2. (N2) La fiche d'un prêt montre le reste dû, la mention « pour mémoire » ou « compté dans mon solde », les remboursements et « Ajouter un remboursement ».

**E10 — Alignement des autres écrans (D55)**
1. (N2) Catégories, Réglages, Graphiques, Récurrentes et Prêts ont le même en-tête avec la même flèche ←.
2. (N2) Tous les formulaires ont le même titre, le même bouton Enregistrer et Supprimer en lien rouge.
3. (N1) Aucune fonction n'a disparu : tous les tests existants passent.

**E11 — Clôture** : selon `3_CHANTIER.md` §6 (N3, vérification par une autre IA en mode démonstration, documents, envoi, fusion sur accord écrit de Kinder, test final de Kinder avec capture).

**Critères de fin de mission du bloc E** (R9, une capture chacun, mode démonstration, écran de téléphone 390 × 800)

| # | Ce que la capture montre |
|---|---|
| F1 | Opérations, « Ce mois-ci » : au moins 4 opérations avec la nouvelle ligne, sans défiler. |
| F2 | La fiche de l'opération « Carrefour » avec Modifier, Dupliquer et Supprimer. |
| F3 | L'onglet Budgets : un reste en vert et un budget « Dépassé de… » en rouge. |
| F4 | La fiche d'un budget avec sa partie « Prévu » et la barre en deux teintes. |
| F5 | L'Accueil : « À valider · 2 » regroupé, placé avant les budgets. |
| F6 | Les Comptes avec le bloc « Gérer ». |
| F7 | La fiche d'une récurrente à valider, avec son bouton Valider. |
| F8 | La fiche d'un prêt, avec ses remboursements. |
| F9 | L'onglet « À venir » ouvert, sans écran blanc. |
| F10 | L'écran Catégories avec la nouvelle flèche ←. |
| F11 | Le détail d'une part du camembert, avec la nouvelle ligne. |

→ **Point de contrôle Kinder** : test final avec capture (R11).

### Bloc F — Évolutions après usage (critères validés par Kinder le 2026-11-24)

> Niveaux de preuve (R34) : N1 = tests de calcul ou écrans rendus sans navigateur ; N2 = appli ouverte dans le navigateur (« une navigation qu'aucun test simulé ne joue ») ; N3 = sans code.

**F0 — Nom** (N3)
1. Un verdict écrit sur « Moneto » : marque, Play Store, variantes proposées si besoin.
2. Kinder choisit le nom ; il est noté en section 6.

**F1 — Calculatrice (D58)**
1. (N1) `3+2` donne 5 ; `10-2,50` donne 7,50 ; `2×3,5` donne 7 ; `7÷2` donne 3,50 ; arrondi au centime.
2. (N1) Résultat nul, négatif ou calcul incomplet (`3+`) : refusé avec un message clair.
3. (N2) Le bouton ouvre le clavier ; « OK » met le résultat dans le champ montant ; taper `3+2` dans le champ et le quitter le transforme en `5`.

**F2 — Catégories repliables (D59)**
1. (N2) À l'ouverture du choix de catégorie, les grandes catégories sont repliées, sauf celle déjà choisie.
2. (N2) La flèche déplie et replie ; toucher le nom choisit la grande catégorie, toucher une sous-catégorie choisit celle-ci.
3. (N2) La recherche déplie les catégories qui contiennent un résultat ; même comportement dans les récurrentes et les budgets.

**F3 — Masquer du solde (D60)**
1. (N1) Une opération masquée n'entre ni dans le solde du compte, ni dans les entrées et sorties du mois, ni dans les budgets, ni dans les graphiques ; la réafficher rétablit tout.
2. (N1) Un transfert masqué ne change aucun des deux soldes.
3. (N2) L'opération masquée reste dans l'historique, grisée et barrée ; « Masquer » et « Réafficher » apparaissent à l'appui long.
4. (N1) Les opérations masquées sont conservées par la sauvegarde, l'export et la restauration.

**F4 — Épargne et placements (D61)**
1. (N1) Le total en grand ne compte que les comptes « dans mon quotidien » ; « Patrimoine » = quotidien + épargne.
2. (N1) Un compte non coché n'entre ni dans les entrées et sorties, ni dans les budgets, ni dans la courbe du quotidien.
3. (N1) Un transfert du quotidien vers l'épargne baisse le solde du quotidien sans compter comme dépense.
4. (N1) « Mettre à jour la valeur » : l'écart n'est ni dépense, ni revenu, ni compté dans les budgets.
5. (N1) Les comptes existants restent « dans mon quotidien » : les soldes d'avant ne bougent pas après mise à jour.
6. (N2) Le bloc « Épargne et placements » avec son total apparaît ; la case est décochée par défaut pour livret, assurance vie et pocket.

**F5 — Packs d'icônes (D63)**
1. (N2) Réglages › Icônes propose trois packs avec aperçu ; en choisir un change les icônes de toutes les catégories sans icône personnalisée.
2. (N1) Une icône choisie à la main ou venue de la galerie n'est jamais écrasée ; le pack choisi est conservé après réouverture.

**F6 — Charte et logo (D64)** (N3)
1. 3 pistes en maquette (logo, couleurs claires et sombres, police) ; Kinder en choisit une, notée en section 6 (remplace D17).

**F7 — Charte appliquée et mode sombre (D62)**
1. (N2) La charte choisie s'applique partout, avec le nouveau logo et la nouvelle icône d'appli.
2. (N1) Contrastes de 4,5:1 minimum, en clair et en sombre.
3. (N2) Apparence : Automatique suit le téléphone ; Clair et Sombre sont forcés ; le choix est gardé après réouverture.
4. (N1) Tous les tests existants passent ; aucune fonction n'a disparu.

**F8 — Clôture** : selon `3_CHANTIER.md` §6 (vérification par une autre IA, fusion sur accord écrit de Kinder, test final de Kinder avec capture).

**Critères de fin de mission du bloc F** (une capture chacun, écran de téléphone)

| # | Ce que la capture montre |
|---|---|
| G1 | La calculatrice ouverte, avec `3+2` et le résultat 5. |
| G2 | Le choix de catégorie avec une grande catégorie dépliée et les autres repliées. |
| G3 | Une opération masquée, grisée dans l'historique, avec le solde sans elle. |
| G4 | Comptes : le bloc « Épargne et placements » et le Patrimoine. |
| G5 | Réglages › Icônes avec les trois packs. |
| G6 | L'accueil en mode sombre avec la nouvelle charte et le logo. |

→ **Point de contrôle Kinder** : test final avec capture (R11).

### Bloc G — Livraison de l'APK final (critères validés par Kinder le 2026-11-24)

> Niveaux de preuve (R34) : N1 = tests de calcul ou de réglages sans navigateur ; N2 = appli lancée sur le téléphone virtuel ; N3 = sans code.

**G0 — Clé de signature** (N3) : l'emplacement de la clé est confirmé par Kinder ; la clé n'est ni lue, ni affichée, ni versionnée ; le fichier local de signature est ignoré par git.

**G1 — Version et nom**
1. (N1) La version est 1.0.0 et le code de version est supérieur à celui de l'APK de test.
2. (N1) Tous les tests existants passent.

**G2 — Connexion Google pour l'APK final**
1. (N3) L'empreinte de la clé de publication est déclarée dans le projet Google, par Kinder avec son compte (aucun identifiant saisi à sa place).

**G3 — Fabrication de l'APK final**
1. (N3) Le fichier est créé et vérifié signé avec la clé de publication, pas la clé de test.
2. (N1) Il contient la version finale (les tests passent sur le même code).

**G4 — Vérification sur le téléphone virtuel**
1. (N2) L'APK s'installe et Moneta s'ouvre avec le bon nom et la bonne icône.
2. (N2) Hors connexion l'appli fonctionne ; la connexion Google propose le compte, sans exiger de compte à l'ouverture.

**G5 — Clôture** : selon `3_CHANTIER.md` §6 (vérification par une autre IA, fusion sur accord écrit de Kinder, test final de Kinder avec captures).

**Critères de fin de mission du bloc G** (une capture chacun, sur le vrai téléphone de Kinder)

| # | Ce que la capture montre |
|---|---|
| H1 | L'icône et le nom de l'appli sur l'écran d'accueil du téléphone. |
| H2 | Réglages › Sauvegarde : connecté à Google, « Dernière sauvegarde : à l'instant ». |
| H3 | Une opération saisie, puis l'écran de restauration qui la propose depuis le Drive. |
| H4 | Réglages : la version 1.0.0. |

→ **Point de contrôle Kinder** : test final avec captures (R11).

### Bloc I — Sélection multiple et rangement des catégories (critères validés par Kinder le 2026-11-26)

> N2 = appli ouverte dans le navigateur ; raison : « une navigation qu'aucun test simulé ne joue ».

**I1 — Sélection d'opérations**
1. (N2) Dans l'onglet Opérations (mois, « À venir », recherche), l'appui long propose « Sélectionner » ; l'opération est cochée et un toucher coche ou décoche les autres, sans ouvrir de fiche.
2. (N2) La barre en bas affiche le nombre coché ; « Annuler » ou le retour du téléphone quitte la sélection sans rien changer.
3. (N2) Les transferts et les récurrentes à valider ne se cochent pas. Sur l'Accueil et dans les fiches, le menu de l'appui long reste comme avant.

**I2 — Actions groupées**
1. (N1) Changer la catégorie, le compte ou la date modifie toutes les opérations cochées et elles seules ; montants, notes et exclusions de budget ne changent pas.
2. (N1) Après un changement ou une suppression, soldes, budgets et totaux sont justes.
3. (N1) Dépenses et revenus cochés ensemble : le changement de catégorie est impossible, avec un message.
4. (N2) Supprimer demande confirmation en annonçant le nombre ; refuser ne supprime rien.

**I3 — Opérations d'une catégorie**
1. (N2) L'appui long sur une catégorie ou sous-catégorie propose « Voir ses opérations », « Déplacer », « Modifier » ; le simple toucher fait comme avant.
2. (N1) La liste contient toutes les opérations de la catégorie, sous-catégories comprises, tout l'historique ; son total est la somme des lignes.
3. (N2) « Tout sélectionner » coche toute la liste et les actions d'I2 fonctionnent ; les opérations qui changent de catégorie quittent la liste.

**I4 — Déplacer une catégorie**
1. (N1) Une sous-catégorie va sous une autre grande catégorie ou devient grande catégorie ; ses opérations et récurrentes la gardent.
2. (N1) Une catégorie avec sous-catégories, déplacée : elle et ses sous-catégories sont côte à côte sous la destination ; un budget qui la suivait compte les mêmes dépenses qu'avant.
3. (N1) Seules les destinations du même type (dépense ou revenu) sont proposées ; si la destination a déjà une sous-catégorie du même nom, le déplacement est refusé avec un message.
4. (N2) Avant de confirmer, un message annonce le regroupement et nomme les budgets dont le contenu change ; « Annuler » ne change rien.
5. (N1) Aucune opération n'est perdue ; tous les tests existants passent ; la structure de la base ne change pas.

**I5 — Clôture** : selon `3_CHANTIER.md` §6.

**Critères de fin de mission du bloc I** (une capture chacun, mode démonstration, écran 390 × 800)

| # | Ce que la capture montre |
|---|---|
| I-F1 | Opérations : trois opérations cochées et la barre d'actions. |
| I-F2 | La confirmation « Supprimer 3 opérations ? ». |
| I-F3 | L'appui long sur une catégorie : les trois boutons. |
| I-F4 | Les opérations d'une catégorie, avec le total et « Tout sélectionner ». |
| I-F5 | Le message avant déplacement, qui nomme un budget touché. |
| I-F6 | La liste des catégories après le déplacement. |

### Bloc D — Version ordinateur

[… passage resté dans la fiche PROJET_CONTEXTE.md (lignes d'origine 803 à 808) …]

---

## 11. BACKLOG

### Sorti du bloc STATUT le 2026-12-12

```
STATUT DU PROJET : En pause
MISSION : Évolutions et APK final (blocs F, I et G réunis) — Close (validée par Kinder le 2026-11-28 sans capture ; dispense écrite : « Je valide j'ai utilisé sur téléphone, connexion google sans problème, clôture et fusionne »)
  Étape : F0 à F7 — Close — critère : section 10, « Bloc F » (tests de code ; icône et lancement Android non vus à l'écran)
  Étape : I1 à I4 — Close — critère : section 10, « Bloc I » (130 tests réussis)
  Étape : G0 à G3 — Close — critère : section 10, « Bloc G » (clé créée par Kinder, version 1.0.0, client Google « Moneto publication », APK signé vérifié)
  Étape : Suite complète des tests — Close — critère : 3_CHANTIER §6, C1 et C3 : le build passe ; le niveau N3 passe par le banc, tout vert ou rouges connus
  Étape : Vérification finale par une sous-conversation neuve — Close — critère : section 10, F8, I5 et G4 : vérification par une session neuve ; l'APK s'installe et Moneta s'ouvre avec le bon nom et la bonne icône, hors connexion l'appli fonctionne, la connexion Google propose le compte
  Étape : APK refait et documentation — Close — critère : section 10, G5 : APK refait après la vérification, documents à jour, fusion sur accord écrit de Kinder, test final sur son vrai téléphone avec captures
MISSION : Bloc A — Saisie de base (étapes 1 à 6) — Close
MISSION : Bloc B — Import (étape 7) — Close
MISSION : Bloc C — Le reste (étapes 8 à 14, fusionné dans main, R29) — Close (validée par Kinder le 2026-11-28 sans capture ; dispense écrite : « Monetico est validé, je l'utilise depuis une semaine »)
PHASE : aucune mission en cours
  Étape : 8 à 13 Budgets, récurrentes, prêts, graphiques, icône galerie, réglages — Close — critère : critères de la section 10 vérifiés sur le téléphone virtuel le 2026-11-04 (écart de l'étape 12 accepté, D29)
  Étape : 14 Sauvegarde Google Drive — Close — critère 1 vérifié sur le téléphone virtuel (2026-11-18) ; critères 2 à 7 : les 6 manipulations testées et validées par Kinder avec sa connexion Google (2026-11-24, sur l'APK de test du 2026-11-24) — critère : sans connexion Google l'appli fonctionne ; connecté, « Dernière sauvegarde : à l'instant » ; la sauvegarde suit chaque modification, « en attente » hors connexion, puis part seule ; restauration depuis le Drive (section 10, 7 critères)
  Étape : Corrections après test (D34 à D41) — Codées, vérifiées dans l'aperçu — critère : section 10, « Corrections après test »
  Étape : Retouches D44, D45, D46 — Codées et fusionnées dans main (2026-11-17)
  Étape : Correction du plantage de « À venir » (D56) — Codée et vérifiée (branche claude/correction-a-venir-d56, 43 tests réussis, 2026-11-18) — critère : avec au moins une récurrente à valider, l'onglet Opérations › « À venir » s'affiche (liste et solde prévu), sans écran blanc
MISSION : Bloc E — Refonte des écrans (étapes E0 à E11) — Close (validée par Kinder le 2026-11-28 sans capture ; dispense écrite : « Monetico est validé, je l'utilise depuis une semaine »)
  Étape : E0 à E10 — Close — critère : section 10, « Bloc E » (tests de code, 78 réussis le 2026-11-26)
  Étape : E11 Clôture — Close — critère : fusion sur accord écrit de Kinder (2026-11-26) faite ; test final avec capture dispensé par Kinder le 2026-11-28 (R72)
MISSION : Bloc D — Version ordinateur (étape 15) — En attente (5)
  Étape : 15 Moneta sur PC — Planifiée — critère : voir section 10 (P9 à trancher avant)
SESSIONS : aucune
IDÉES PARQUÉES :
  - Récurrentes à la date et « Ignorer ce mois » (branche bloc-h, D66) : réflexion à ouvrir après le bloc E
```
*(Bloc mis à jour le 2026-11-26 par la réflexion « sélection multiple et rangement des catégories ».)*
