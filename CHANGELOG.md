# CHANGELOG — Moneta

## 2026-11-28 — Mission « Évolutions et APK final » close et fusionnée
- Validation et accord de fusion de Kinder : « Je valide j'ai utilisé sur téléphone, connexion google sans problème, clôture et fusionne ». Connexion Google (capture H2) prouvée par son usage, sans capture (dispense).

## 2026-11-28 — Évolutions et APK final : APK refait et documentation (étape close)
- APK 1.0.0 (version 2) refait depuis claude/bloc-i, signé avec la clé de publication (même certificat que l'APK du 2026-11-26, pas la clé de test). L'ancien est gardé dans `rapports/Moneto-1.0.0-avant-verification.apk`.
- Contenu de l'appli identique à celui de l'APK du 2026-11-26 (504 fichiers de contenu comparés, aucune différence, contrôlé par la session mère) ; version lue dans l'APK : 1.0.0. 130 tests réussis.
- Résumé final de la mission « Évolutions et APK final » (blocs F, I et G) : calculatrice ; catégories repliables ; masquer une opération ; épargne et placements (case « dans mon quotidien », Patrimoine, mise à jour de la valeur) ; trois packs d'icônes ; charte « Cap », logo « Moneto » et mode sombre ; sélection multiple d'opérations (catégorie, compte, date, suppression en une fois) ; déplacer une catégorie avec annonce des budgets touchés.
- Vérification finale : 14 critères sur 15 réussis. La connexion Google n'est pas vérifiée (aucun compte sur le téléphone virtuel) : à voir sur le téléphone de Kinder (capture H2).
- Fusion non faite : elle attend l'accord écrit de Kinder. Mission en attente de sa capture.
- Étape réalisée sur Haiku au lieu de Sonnet (le mod « aiguilleur », encore actif sur ce poste, a changé le modèle) ; signature, contenu de l'APK et documents relus par la session mère.

## 2026-11-28 — Évolutions et APK final : vérification finale (étape close)
- Sous-conversation neuve (Sonnet), aperçu et téléphone virtuel : G1 à G6, I-F1 à I-F6, installation avec nom et icône, hors connexion : 14 critères réussis sur 15, aucun échec.
- Non vérifié : la connexion Google propose le compte (l'écran Google s'ouvre, mais le téléphone virtuel n'a aucun compte) ; à prouver par la capture H2 de Kinder sur son téléphone.
- Défauts de visuel non bloquants, pour la clôture : bande de l'heure d'une autre couleur que le bandeau (aperçu et mode forcé) ; onglet de mois coupé ; opération masquée très pâle en clair ; packs « Couleur plat » et « 3D » presque identiques ; flèche aussi sur les catégories sans sous-catégorie ; grand vide autour de la flèche retour, jauge hors de la carte ; titre « Aujourd'hui » redondant.

## 2026-11-28 — Évolutions et APK final : suite complète des tests (étape close)
- Banc d'essai sur claude/bloc-i (version b309061) : 130 tests réussis sur 130, aucun rouge ; le build passe ; aucun fichier hors périmètre ; main n'a rien de plus que la branche.
- Le banc de ce projet ne couvre que les calculs et les écrans simulés (N1) : l'écran et le téléphone sont vus à la vérification finale.
- Graphify absent sur ce projet (R28) : signalé, non construit.

## 2026-11-28 — Blocs C et E clos, dispense de capture
- Kinder valide sans capture (« monetico est validé je l'utilise depuis une semaine ») : blocs C et E « Close ». La dispense ne couvre pas la mission F, I et G.

## 2026-11-28 — Statuts à jour (chantier final, étape 1)
- Blocs F, I et G réunis en une mission « Évolutions et APK final » (D76) ; F8, I5, G4 et G5 remplacés par 3 étapes planifiées ; l'APK final est refait après la vérification.
- Bloc E : étape E11 « En attente de ma capture » ; Bloc C : ligne finit par « En attente de ma capture » ; projet « Actif ».

## 2026-11-26 — Bloc G : APK final 1.0.0 fabriqué (phase 6)

- Nom « Moneto » (D73), charte « Cap » (D75). Clé de signature créée par Kinder ; client Android « Moneto publication » créé dans le projet Google, à la demande de Kinder.
- `Moneto-1.0.0.apk` : signé avec la clé de publication, version 1.0.0 (code 2), 130 tests réussis. Fabriqué depuis la branche claude/bloc-i.
- Pas encore fait : vérifications par une autre IA (F8, I5, G4), installation sur un téléphone, connexion Drive avec cet APK, fusions.
- À noter pour la clôture : l'export ne dit pas qu'une opération est masquée ; après un déplacement, une ligne importée vraiment nouvelle recrée la catégorie à sa place d'origine ; case « quotidien » décochée d'office d'après le nom (livret, assurance vie, pocket) ; F3 d'abord réalisée sur Sonnet puis relue sur Opus.

## 2026-11-26 — Bloc I, étape I4 : déplacer une catégorie (D71)

- « Déplacer » (appui long) : vers une autre grande catégorie du même type (ordre alphabétique) ou « Aucune ». Une catégorie déplacée emmène ses sous-catégories, côte à côte sous la destination ; un budget qui la suivait suit aussi ses anciennes sous-catégories (mêmes dépenses). Message avant confirmation (regroupement, budgets dont le contenu change) ; refus si un nom existe déjà sous la destination. Base inchangée.
- Import : une opération déjà présente est reconnue au nom de sa catégorie, plus à son rangement (réimport sans doublon après déplacement) ; la catégorie n'est créée que pour une opération ajoutée. 8 tests ajoutés ; aperçu vérifié, pas sur téléphone.

## 2026-11-26 — Bloc I, étape I3 : opérations d'une catégorie (D68, D70)

- Catégories : l'appui long sur une catégorie ou sous-catégorie propose « Voir ses opérations » et « Modifier » (« Déplacer » : préparé, affiché à l'étape I4) ; le simple toucher ne change pas.
- « Voir ses opérations » : page pleine, tous comptes et tout l'historique, sous-catégories comprises, total sans les masquées, « Tout sélectionner » et actions groupées. 3 tests ajoutés ; aperçu vérifié, pas sur téléphone.

## 2026-11-26 — Bloc I, étape I2 : actions groupées (D69)

- Barre de sélection : Catégorie (dépenses seules ou revenus seuls, sinon message), Compte, Date, Supprimer (confirmation avec le nombre). Seules les cochées changent, en un seul enregistrement ; montants, notes et exclusions de budget inchangés. 7 tests ajoutés.

## 2026-11-26 — Bloc I, étape I1 : sélection d'opérations (D69)

- Onglet Opérations : appui long, « Sélectionner », cases à cocher et barre en bas (nombre, « Annuler », retour du téléphone). Transferts, mises à jour de valeur et récurrentes à valider ne se cochent pas ; changer de mois, de recherche ou de filtre quitte la sélection. Accueil et fiches inchangés. Composants réutilisables ; aperçu vérifié, pas sur téléphone.

## 2026-11-26 — Bloc F, étape F7 (seconde moitié) : charte « Cap », logo et nom « Moneto » (D62, D73, D75)

- Couleurs « Cap » en clair et en sombre (remplacent « Menthe claire » et le sombre provisoire) ; solde de l'accueil sur bandeau, boutons ronds, ordre de l'accueil inchangé. Logo « Moneto » en tracés (bandeau, Réglages › À propos), nouvelle icône d'appli et écran de lancement clair et sombre en vecteurs (les anciennes images sont retirées). Nom « Moneto » partout où il se lit, export compris. Inchangés : identifiant, fichier de sauvegarde Drive, données gardées sur le téléphone, import. 112 tests réussis, aperçu vérifié ; la partie Android (icône, lancement) n'est pas encore assemblée ni vue sur téléphone.

## 2026-11-26 — Bloc F, étape F5 : packs d'icônes de catégories (D63, D74)

- Réglages › Icônes : « Couleur plat » (par défaut), « 3D » et « Trait simple » avec aperçu ; le pack choisi vaut partout et reste après réouverture. Les données ne sont pas réécrites ; les photos de la galerie restent telles quelles. 70 images « Fluent Emoji 3D » (MIT) ajoutées dans `public/icones3d/` (2,2 Mo), sans dépendance.

## 2026-11-26 — Bloc F, étape F7 (première moitié) : mécanisme du mode sombre (D62)

- Réglages › Apparence : Automatique (par défaut, suit le téléphone), Clair, Sombre ; choix gardé et posé avant le premier affichage ; barre d'état accordée. Toutes les couleurs de l'appli sont nommées par rôle et écrites en tête de `style.css` ; le clair ne change pas, le sombre est provisoire (en attendant la charte, D64). Écran non encore vérifié.

## 2026-11-26 — Bloc F, étape F4 : épargne et placements (D61)

- Case « Compter dans mon quotidien » par compte (comptes existants cochés, soldes inchangés ; nouveau compte décoché si son nom contient livret, assurance vie ou pocket). Total en grand, entrées et sorties, budgets, camembert, courbe, « À venir » et « Argent disponible » ne comptent que le quotidien ; onglet Comptes : bloc « Épargne et placements » avec son total et ligne « Patrimoine ». « Mettre à jour la valeur » sur la fiche d'un compte hors quotidien : écart ni dépense ni revenu, visible et supprimable dans son historique, absent de l'export. Base : nouvelle colonne sans perte ; démo : un « Livret A ».

## 2026-11-26 — Bloc F, étape F3 : masquer une opération du solde (D60)

- « Masquer » / « Réafficher » à l’appui long et dans la fiche : l’opération reste dans l’historique, grisée et barrée, et n’est plus comptée (soldes, entrées et sorties, budgets, graphiques ; transferts compris). Elle reste dans la sauvegarde et dans l’export ; une copie n’est jamais masquée.
- Base : nouvelle colonne, sans perte de données ; la 11e place est laissée vide pour que les bases passées par « bloc-h » reçoivent aussi la suite.

## 2026-11-26 — Bloc F, étape F2 : catégories repliables (D59)

- Choix de catégorie (saisie, récurrentes, budgets, et filtre de l’historique qui partage la même fenêtre) : sous-catégories repliées à l’ouverture sauf la sélection, flèche pour déplier, la recherche montre les résultats.

## 2026-11-26 — Bloc F, étape F1 : calculatrice (D58)

- Bouton calculatrice à droite du montant (opérations et récurrentes) ; un calcul tapé dans le champ est remplacé par son résultat, arrondi au centime ; résultat nul, négatif ou incomplet refusé avec un message. Clavier du téléphone changé pour offrir les signes (non vérifié sur téléphone).

## 2026-11-26 — Bloc I : Plan prêt

- Plan I1 à I5 et critères validés par Kinder (« je valide »). Ordre : bloc F, bloc I, bloc G (APK final), puis bloc D (PC). Aucun code.

## 2026-11-26 — Réflexion bloc I : décisions figées (D69 à D72), plan et critères proposés

- Kinder : « je fige ». Plan I1 à I5 et critères écrits (sections 9 et 10), en attente de sa validation. Aucun code.

## 2026-11-26 — Réflexion « sélection multiple et rangement des catégories » (phase 1), décision D68

- Trois demandes de Kinder : sélection multiple d'opérations à modifier d'un coup ; déplacer catégories et sous-catégories ; appui long sur une catégorie pour voir et modifier ses dépenses.
- D68 ajuste D47 : l'appui long vaut aussi sur les catégories. Aucun code.

## 2026-11-26 — Bloc E fusionné dans la branche principale

- Accord écrit de Kinder (« Oui, fusionne »). Statut : en attente de sa capture.

## 2026-11-26 — Bloc E « Refonte des écrans » : résumé de clôture (avant fusion)

- Les écrans sont refaits : ligne d'opération unique, fiche de détail commune, budgets avec reste et prévu, accueil réordonné, comptes, récurrentes et prêts avec leur fiche. Banc d'essai et mode démonstration ajoutés.
- Vérifié par une autre IA : F1 à F11 réussis ; défauts corrigés puis contrôlés. 78 tests réussis. Aucune dépendance, aucun module ni changement de base de données.
- Pas de carte du code (graphify absent du projet).
- Reste : accord de fusion, test final de Kinder avec capture.

## 2026-11-26 — Bloc E : défauts de la vérification corrigés avant la fusion (D67)

- Récurrentes à valider : même présentation que les autres lignes, total sur chaque jour, date prévue gardée dans « À venir ».
- Validation : la date proposée n'est jamais future.
- Camembert arrêté à aujourd'hui ; son détail est groupé par jour et chaque opération s'ouvre.
- Mois précédents d'un budget démarrant le 29, 30 ou 31 : plus de période en double ni manquante.
- Chaque écran s'ouvre en haut ; flèche et titre alignés ; « 1er » et pluriels corrigés.
- 78 tests réussis.

## 2026-11-26 — Bloc E : vérification finale et correction de l'appui long (phase 6)

- Vérification par une autre IA en mode démonstration : critères F1 à F11 réussis ; un défaut grave hors critères (E2, critère 5) : sur les listes par mois, le menu de l'appui long ne faisait plus rien.
- Corrigé (la liste du mois reçoit à nouveau ses actions) ; test ajouté (rouge avant, vert après), 74 tests réussis.

## 2026-11-26 — Décision D66 : branche « bloc-h » gardée de côté

- Branche en ligne du 18/11 découverte à la clôture du bloc E, jamais fusionnée. Décision de Kinder : la garder de côté ; récurrentes à la date à reprendre après le bloc E.
- Elle ajoute un élément à la base de données : à vérifier avant le bloc F si une version issue de cette branche a été installée sur le téléphone.

## 2026-11-26 — Bloc E « Refonte des écrans » : étapes E0 à E10 (phase 6)

- E0 : banc d'essai (`npm run banc`) et mode démonstration (adresse `?demo`, base en mémoire, les vraies données ne sont jamais touchées).
- E1 : ligne d'opération unique et total du jour (D48).
- E2 : fiche d'une opération en page pleine, exclusion d'un budget depuis la fiche (D47, D49).
- E3 : haut de l'onglet Opérations, recherche et filtres en icônes (D50).
- E4 : budgets, reste à dépenser en avant, fiche d'un budget (D51).
- E5 : budgets et prévu, barre en deux teintes, validation depuis la fiche (D52).
- E6 : accueil réordonné, « À valider » regroupé (D53).
- E7 : comptes, bloc « Gérer », fiche d'un compte, « compte » partout (D54).
- E8 : récurrentes en dépenses et revenus avec totaux, fiche avec Valider (D54).
- E9 : prêts « En cours » / « Remboursés », fiche d'un prêt (D54).
- E10 : même en-tête, même flèche et mêmes boutons sur les autres écrans (D55).
- 73 tests réussis. Aucune dépendance ajoutée, aucune modification de la base de données.

## 2026-11-24 — Bloc C : étape 14 validée par Kinder

- APK de test refabriqué (Java 21 d'Android Studio) ; Kinder a testé les 6 manipulations de la sauvegarde Google Drive (connexion, envoi, mode avion, restauration, confirmation de remplacement) et les a validées par écrit.
- Bloc C : étape 14 close ; bloc fusionné dans main, en attente de la capture de Kinder pour la fermeture (R11). Le bloc E peut démarrer (R29).
- Aucun code modifié.

## 2026-11-24 — Feuille de route vers l'APK final : bloc G « Livraison » (Plan prêt)

- Audit : 43 tests réussis ; seul un APK de test existe (version 1.0, sans signature de publication) ; aucune étape du plan ne produisait l'APK final.
- Ordre fixé : bloc C (test de l'étape 14 par Kinder), bloc E, bloc F, bloc G, puis bloc D (PC) après l'APK final.
- Décision D65 : livrable = APK signé installable directement ; Play Store hors périmètre. Plan G0 à G5 (clé de signature, version, empreinte Google, fabrication, vérification, clôture) et critères validés par Kinder.
- Aucun code modifié.

## 2026-11-24 — Mise à plat (v7.7, lot 1) : statut unique Actif

## 2026-11-24 — Réflexion « Évolutions après usage » : Plan prêt (phase 4, bloc F)

- Plan F0 à F8 (nom, calculatrice, catégories repliables, masquer, épargne, packs d'icônes, charte et logo, mode sombre, clôture) et critères validés par Kinder (« je valide ») : sections 9 et 10 du PROJET_CONTEXTE. F3 et F4 marquées « opus ». Statut : Plan prêt, en attente (2) ; le bloc D passe en attente (3).
- Aucun code modifié.

## 2026-11-24 — Réflexion « Évolutions après usage » (phases 1 à 3, bloc F)

- Sept demandes de Kinder après usage : calculatrice dans la saisie, catégories repliables dans le choix, masquer une dépense du solde, mode sombre, vrai logo et charte, packs d'icônes, épargne et placements hors quotidien.
- Décisions D57 à D64 figées par Kinder (« je fige »). Ajuste D44 (D59) ; complète D42 (D63) ; remplacera D17 (D64) une fois la piste de charte choisie.
- Nom préféré « Moneto », à vérifier avant tout dessin (P1). Le bloc F passe après le bloc E (D57).
- Plan et critères : voir l'entrée ci-dessus.

## 2026-11-18 — Reprise du bloc C : étape 14, critère 1 (phase 6)

- Appli fabriquée sur ce PC (Java 21 d'Android Studio) et lancée sur le téléphone virtuel : sans connexion Google, tout fonctionne et Réglages › Sauvegarde propose « Se connecter à Google » sans jamais exiger de compte (critère 1 réussi).
- Critères 2 à 7 (connexion, envoi, mode avion, restauration) : Kinder les teste lui-même avec son compte Google ; non vérifiés par l'IA.

## 2026-11-18 — Correction du plantage de « À venir » (D56)

- L'onglet Opérations › « À venir » ne donne plus d'écran blanc quand une récurrente est à valider ; avec un compte filtré, seules les récurrentes de ce compte apparaissent. Test automatique ajouté.

## 2026-11-18 — Réflexion « Refonte des écrans » (phases 1 à 4, bloc E : Plan prêt)

- Audit réel des écrans (code et aperçu en taille téléphone, données d'essai) : opérations et budgets peu lisibles, quatre façons d'afficher une liste, détails tantôt en panneau tantôt en modification directe, aucune fiche de lecture.
- Défauts constatés : l'onglet « À venir » plante (écran blanc) dès qu'une récurrente est à valider ; un budget compte déjà une dépense datée plus tard (incohérent avec D41).
- Idées de Kinder triées (toutes retenues) ; D38 ajustée par le protocole de contradiction (option « ajustement »).
- Décisions D47 à D56 figées par Kinder, avec maquettes : toucher = fiche de détail, ligne d'opération unique, fiche unique en page pleine, haut d'Opérations compact, budgets avec reste et partie « Prévu », Accueil, Comptes / Récurrentes / Prêts, périmètre, ordre des missions. Section 5 mise à jour (écran d'accueil de référence, présentation commune).
- Plan du bloc E (E0 à E11) et ses critères validés par Kinder (section 9 et 10) ; E5 marquée « opus ». Ordre : le bloc C finit par la correction de « À venir » et l'étape 14, puis bloc E, puis bloc D.
- Aucun code modifié.

## 2026-11-17 — Retouches après test sur téléphone, 2e série (D46)

- Budgets : fenêtre de choix des catégories, icône, historique mois par mois, encadré « Argent disponible » à la création.
- Opérations : Dupliquer (appui long), filtres compte et catégorie, saisie à mémoire, sous-catégories repliables, glissement en carrousel.
- Graphiques : camembert et courbe cliquables. Drive : bouton « Sauvegarder maintenant » et erreur exacte affichée.

## 2026-11-17 — Fichier d'import prêt (D45)

- L'import lit les colonnes facultatives « Parent » et « Icon » et les fichiers réenregistrés par Excel (« ; » et virgule décimale). Fichier prêt : « Moneta - import prêt.csv ». Vérifié : 1888 opérations, solde −203,54 €, 24 catégories créées, réimport sans doublon.

## 2026-11-17 — Retouches après test sur téléphone (D44)

- Retours de Kinder : solde peu visible, « solde prévu » incompréhensible, glissement entre mois, choix de catégorie à alléger, écart de 12 € avec Money Lover.
- Opérations : solde du compte en grand au centre (solde du jour / fin de mois / prévu) ; « Total » devient « Variation du mois (entrées − sorties) », qui n'est pas le solde ; le solde prévu explique son calcul. Aucun chiffre en dur : tout vient des opérations (le solde prévu égale le solde du jour quand rien n'est à venir).
- Glissement horizontal entre les mois ; choix de catégorie en fenêtre pleine page avec recherche.
- Import : rangement revu d'après les écrans Money Lover de Kinder (Factures regroupe Abonnement, Assurances, factures d'électricité et de téléphone ; Autres dépenses, En Attente, Famille au premier niveau).
- Nouvel export (1 893 lignes, dont 5 datées après aujourd'hui, non importées par D26) : solde des opérations importées −203,54 €. Money Lover indique 215,54 € : écart de 12 € non expliqué par le fichier, en attente du signe et de l'heure du solde Money Lover.
- Fichier Excel de contrôle des catégories et des opérations remis à Kinder. 35 tests réussis.

## 2026-11-17 — Import Money Lover propre (D43)

- Nouvel export de Kinder (16/11) : 1 889 lignes, 49 catégories, un compte ; 4 opérations à venir non importées. Le solde obtenu est −197,79 € (649,54 € sur l'export du 03/11) : à confirmer par Kinder avec le solde affiché par Money Lover.
- D43 : table de correspondance catégories Money Lover → catégories Moneta (parents, noms existants réutilisés, icône à la création), validée par Kinder. Dessins ajoutés : chaussure, sac à main, sablier, billets, cocktail.
- Vérifié sur le vrai fichier : 1 885 opérations, 22 catégories créées, aucune sans icône, réimport sans aucun ajout. 3 tests ajoutés (35 au total).
- Connexion Google : l'adresse de Kinder ajoutée aux utilisateurs tests du projet (erreur « accès bloqué » sur le téléphone).

## 2026-11-17 — Nouvelles icônes (D42) et vérification du bloc C

- Kinder trouve les icônes laides : trois styles comparés, choix du style A. D42 : dessins en couleur « Fluent Emoji Flat » (Microsoft, MIT), copiés dans `src/ui/dessins.js` (pas de dépendance ajoutée), sans rond de couleur ; catégories créées par l'import : dessin deviné d'après le nom.
- Vérifié sur le téléphone virtuel (opérations, catégories, choix d'icône) ; 32 tests réussis.
- Vérification du bloc C : 7 critères « Corrections » et D41 réussis ; étape 14 : critère 1 réussi, 2 à 7 en attente de la connexion Google de Kinder. Client OAuth « Moneta Android - PC principal » ajouté dans le projet Google (empreinte du PC principal).

## 2026-11-17 — Corrections après le test de Kinder (phase 6, bloc C, D34 à D41)

- Retours de Kinder sur 8 points ; il demande de corriger directement, les tests finaux se feront à la fin du projet.
- D34 : prêt « pour mémoire » par défaut (case « Compter dans mon solde ») ; les prêts existants passent pour mémoire.
- D35 : icônes de catégorie en ronds de couleur vive, pictogramme blanc. D36 : catégorie choisie dans un menu déroulant.
- D37 : onglet Opérations par mois + « À venir », avec entrées, sorties et total ; la carte du mois de l'accueil s'arrête à aujourd'hui.
- D38 : appui long sur une opération (Modifier / Supprimer). D39 : graphiques en bas de l'accueil. D40 : export au modèle Money Lover par le menu Partager.
- D41 (validé par Kinder) : le solde ne compte une opération future qu'à sa date ; « À venir » affiche le solde prévu.
- 5 tests ajoutés (32 au total, tous réussis) ; parcours vérifié dans l'aperçu en taille téléphone. Pas de module ajouté (19 sur 20) ; partie Android de l'export écrite mais pas encore fabriquée (pas de kit Android sur ce poste).
- Question de Kinder sur la récupération des données par Google : la restauration est codée mais l'étape 14 n'a jamais été vérifiée ; la connexion n'est autorisée que pour l'appli fabriquée sur le PC portable.
- Travail sur la branche `claude/correction-plan-post-test-swy1de`, partie de `bloc-c` (non fusionnée).

## 2026-11-10 — Tri des projets (lot 6)

- Bloc STATUT écrit dans PROJET_CONTEXTE.md (mission « Bloc C », phase 6), d'accord avec la version en ligne : étapes 8 à 13 vérifiées, étape 14 codée, vérification à faire. La copie locale de `bloc-c` a été alignée sur la version en ligne ; son seul commit local (D29, restauration depuis le Drive) est gardé dans `V:\DEV\_archives\monetico-bloc-c-local-2026-11\` et sur la branche `archive/monetico-bloc-c-local-2026-11`.

## 2026-11-04 — Vérification du bloc C, étapes 8 à 13 (phase 6)

- Poste de travail équipé pour fabriquer l'appli : Java 21 (Temurin), kit Android 36, téléphone virtuel `Medium_Phone_API_36.1`. Ce poste n'a que 8 Go de mémoire : le téléphone virtuel y est lent et Android s'est arrêté une fois (pas Moneta).
- Vérification sur le téléphone virtuel, avec le vrai export (1 858 opérations, solde 649,54 € retrouvé) : tous les critères des étapes 8 à 13 réussis, ainsi que les critères généraux (mode avion, données conservées après arrêt complet du téléphone).
- Recoupements : camembert de novembre = 724,13 € = sorties du mois ; octobre = 1 793,50 € = somme des 40 dépenses de la liste.
- D29 : écart de l'étape 12 accepté par Kinder (aucune autorisation demandée par le sélecteur de photos d'Android, critère 1).
- Remarques sans échec : la courbe du solde n'affiche que la valeur du dernier mois ; elle montre un solde négatif de janvier à octobre, à comparer avec Money Lover.
- Étape 14 (sauvegarde Google Drive) non commencée.
- D30 : P5 abandonné (pas de revue Hermès). D31 : la restauration depuis le Drive fait partie de l'étape 14 (P8 tranché). D32 : critères de restauration 14.5 à 14.7 validés. D33 : bibliothèque officielle Google de connexion validée comme dépendance.
- Étape 14 codée : connexion Google dans Réglages, envoi automatique de « Moneta - sauvegarde.sqlite » au Drive après chaque modification, « en attente du réseau » hors connexion puis envoi au retour du réseau, restauration (proposée à la connexion si une sauvegarde existe, et bouton « Restaurer depuis le Drive »), avec confirmation si le téléphone contient déjà des données. 2 tests ajoutés (27 au total). À vérifier sur le téléphone virtuel une fois le projet Google préparé par Kinder.
- Projet Google Cloud « Moneta » (`moneta-513715`, compte personnel de Kinder) : accès au Drive activé, écran de consentement en mode test (Kinder seul utilisateur de test, règlement Google accepté avec son accord), client Android pour le PC portable. Reste à ajouter le client Android de l'autre PC (empreinte de sa clé de test).
- Mission close pour aujourd'hui : vérification de l'étape 14 reportée (probablement sur un autre PC), `bloc-c` non fusionné.

## 2026-11-03 — Bloc C (phase 6)

- Étape 8 codée : budgets (nom, catégories cochées, maximum, jour de départ), « dépensé / maximum » avec barre, rouge en cas de dépassement, exclusion d'une dépense, carte sur l'accueil. Cocher une catégorie inclut ses sous-catégories.
- Étape 9 codée : récurrentes mensuelles, carte « À valider » sur l'accueil, validation avec la date réelle ; écran des récurrentes placé dans l'onglet Comptes (comme Catégories, D23). Supprimer l'opération validée remet le mois « À valider ».
- 6 tests ajoutés (23 au total). Vérification par une autre IA prévue à la fin du bloc C (D25).
- D27 : place des écrans Prêts, Graphiques et Réglages validée par Kinder (P2 tranché).
- D28 : effet des prêts et remboursements sur le solde validé par Kinder (P7 tranché).
- Étape 10 codée : prêts (personne, montant, date, porte-monnaie), remboursements, reste dû, « Remboursé » ; total « On me doit ».
- Étape 11 codée : camembert des dépenses du mois (les 6 plus grosses catégories, le reste regroupé), changement de mois, courbe du solde total en fin de mois sur 12 mois ; dessinés dans l'appli, sans module ajouté.
- Étape 12 codée : photo de la galerie comme icône de catégorie, recadrée et réduite ; choix par le sélecteur de photos d'Android, qui ne demande pas d'autorisation (écart avec le critère 1, qui en prévoyait une).
- Étape 13 codée : écran Réglages (roue dentée de l'onglet Comptes) avec l'import Money Lover, déplacé depuis Comptes, et la version de l'appli. La sauvegarde y sera ajoutée à l'étape 14.

## 2026-11-03 — Bloc B, import Money Lover (phases 5 et 6)

- Export réel analysé : 1 866 opérations, un compte, 49 catégories, 8 opérations à venir. P4 tranché.
- D26 : règles de l'import validées par Kinder (emplacement, catégories, opérations à venir, événement, doublons, solde de contrôle 649,54 €).
- Étape 7 codée : bouton dans Comptes, résumé d'import, import en une seule fois (tout ou rien), 5 tests ajoutés (17 au total).
- Vérifiée par une autre IA sur le téléphone virtuel avec le vrai export : tous les critères réussis. Corrigé : espace des milliers dans le résumé (« 1 858 »).
- Bloc B fusionné dans la branche principale avec l'accord de Kinder. Suite : bloc C, étape 8 (budgets).

## 2026-11-03 — Reprise sur le PC principal (phase 6, bloc A)

- Dépôt récupéré depuis GitHub ; 12 tests réussis ; fichier d'installation fabriqué et lancé sur le téléphone virtuel Android.
- D25 : point de contrôle de fin de bloc par une autre IA sur le téléphone virtuel ; installation sur le vrai téléphone à la fin du projet.
- Vérification du bloc A par une autre IA : 26 critères réussis sur 26 ; 4 défauts corrigés sans module ajouté : le bouton retour du téléphone ferme le panneau ou l'écran ouvert au lieu de quitter l'appli ; plus de contour orange après un choix ; le message d'erreur de la saisie disparaît dès la correction ; la liste ne défile plus sous l'heure.
- Corrections revérifiées par une autre IA : tout réussi. Bloc A fusionné dans la branche principale avec l'accord de Kinder. Suite : bloc B, à partir d'un vrai export Money Lover.

## 2026-11-03 — Implémentation, bloc A (phase 6)

- Étape 1 (coquille) et étape 2 (porte-monnaie) codées et vérifiées dans l'aperçu ; installation sur téléphone en attente du kit Android.
- Police Manrope intégrée à l'appli (licence libre, pas une dépendance).
- D23 : l'écran Catégories est placé dans l'onglet Comptes.
- D24 : bibliothèque d'icônes Lucide validée (P3 tranché).
- Étapes 3 à 6 codées et vérifiées dans l'aperçu : catégories avec icônes, saisie, liste et accueil, recherche, transferts. 12 tests automatiques réussis.
- Projet Android créé ; fabrication du fichier d'installation en attente du kit Android sur le poste.
- Bloc A complet dans l'aperçu ; point de contrôle sur téléphone à faire.
- Envoyé sur GitHub (branches `main` et `bloc-a`), non fusionné.
- **Reprise sur le PC principal de Kinder**, dans cet ordre : installer le kit Android, fabriquer le fichier d'installation, vérifier le bloc A sur le téléphone, fusionner `bloc-a` avec l'accord de Kinder, puis bloc B (import) à partir d'un vrai export Money Lover.

## 2026-11-03 — Critères de validation (phase 5)

- Dépôt relié à github.com/Kinder2149/Monetico (le nom affiché de l'appli reste Moneta, D1).
- Nouvelle méthode validée par Kinder (D21) : critères proposés par Claude Code et validés d'un bloc, code enchaîné avec un point de contrôle à la fin de chaque bloc.
- Critères des 15 étapes validés par Kinder, propositions comprises (PROJET_CONTEXTE, section 10 ; décision D22).
- Nouveaux points ouverts P7 à P9 (P6 tranché par D22).

## 2026-11-03 — Plan (phase 4)

- Dépôt git local créé ; premier enregistrement limité aux trois fichiers de documentation.
- Plan du produit en 15 étapes validé par Kinder (PROJET_CONTEXTE, section 9 ; décision D20).
- Point ouvert P2 élargi : la place de l'écran Catégories dans la navigation sera aussi tranchée (dès l'étape 3).
- Aucun code écrit. Prochaine phase : 5 — cadrage de l'étape 1 (coquille de l'appli).

## 2026-11-03 — Figeage (phase 3)

- Création de la base documentaire : PROJET_CONTEXTE.md, CHANGELOG.md, CLAUDE.md.
- Vision, périmètre et 19 décisions figées (PROJET_CONTEXTE, section 6) validés par Kinder.
- Charte graphique retenue : piste A « Menthe claire ».
- Nom retenu : Moneta (vérification de disponibilité à faire avant publication).
- Aucun code écrit à ce stade. Prochaine phase : 4 — Plan.
