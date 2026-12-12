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

Moneta est une application mobile Android de **comptes personnels en saisie manuelle**.
L'utilisateur note lui-même ses dépenses et ses revenus, les range par catégories,
suit ses porte-monnaie, ses budgets, ses dépenses récurrentes et l'argent qu'on lui doit.

- Aucune connexion bancaire, jamais.
- Fonctionne entièrement hors ligne ; les données restent sur le téléphone.
- Rapide et légère : seulement les écrans réellement utiles.
- Inspirée de l'usage de Money Lover, **sans en reprendre** ni les icônes, ni la mise en page exacte, ni les textes.

Usage d'abord personnel (Kinder), avec l'objectif d'une publication sur le Play Store en version finale.

## 2. Utilisateur et usage

- Utilisateur principal : Kinder, qui saisit ses opérations au fil de l'eau sur son téléphone.
- Il valide chaque étape par capture d'écran.
- Il possède un historique dans Money Lover, à importer (voir section 4.9).
- Usage sur ordinateur souhaité, mais **secondaire** : dernière version.

**Services** (R84 ; aucun service = écrire « aucun ». Jamais de clé ni de mot de passe ici)

| Service | À quoi il sert | Outil d'accès (ligne de commande, Kinder, Chrome en lecture) | État de connexion (connecté, à connecter, à vérifier) et date |
|---|---|---|---|
| Google (connexion et sauvegarde Google Drive) | Connexion du compte et sauvegarde des données | Kinder | à vérifier (testé par Kinder le 2026-11-24) |
| Google Play Console | Publication de l'APK | Kinder | à vérifier |

---

## 3. Socle technique

Socle existant **« Application locale React »** :
React + Vite + Capacitor + sql.js, hors ligne, données sur l'appareil.
Seule exception autorisée : sauvegarde dans le Google Drive personnel de l'utilisateur,
jamais vers un serveur de l'éditeur.

- Distribution : Android.
- Limites du projet : 20 modules maximum, 5 fichiers de documentation maximum,
  3 couches (Interface / Logique / Données), aucune structure vide « pour le futur ».
- **Aucune dépendance ajoutée sans l'accord de Kinder.** Dépendances validées
  au-delà du socle : l'accès à la galerie photo (pour les icônes personnalisées), les icônes Lucide (D24)
  et la bibliothèque officielle Google de connexion (D33).
- Projet totalement indépendant de Vault Watch (même socle, aucun code ni donnée partagés).

### Organisation du code (état au 2026-11-28 : 20 modules sur 20, limite atteinte)

| Couche | Modules | Rôle |
|---|---|---|
| Interface (`src/ui/`) | App, Accueil, Operations, Saisie, Comptes, Categories, Commun, Icones, Dessins, Budgets, Recurrentes, Prets, Graphiques, Reglages | Écrans, barre du bas, panneaux de saisie ; `Dessins` = dessins des icônes de catégorie |
| Logique (`src/logique/`) | argent, dates, importMoneyLover | Format des montants, totaux, regroupement par jour, recherche, dates, lecture de l'export Money Lover |
| Données (`src/donnees/`) | base, depot, sauvegarde | Base sql.js conservée sur l'appareil, lectures et écritures, sauvegarde et restauration Google Drive |

- Côté Android, un pont (`GoogleDrivePlugin.java`) obtient l'autorisation Google (D33) ; le fichier « Moneta - sauvegarde.sqlite » est envoyé directement au Drive.

- Montants enregistrés en centimes ; affichage au format français (1 234,56 €).
- La base évolue par étapes numérotées (`MIGRATIONS` dans `base.js`) : une mise à jour de l'appli ne perd jamais les données existantes.
- Données conservées dans le stockage interne du téléphone (IndexedDB de l'appli).
- Police Manrope intégrée (`public/polices/`), aucun chargement en ligne.
- Identifiant Android de l'appli : `fr.kinder.moneta` (définitif une fois publiée).
- Tests automatiques : `tests/` (130 tests au 2026-11-28), lancés par le banc d'essai `npm run banc` (résumé d'une page dans `rapports/`, non suivi).
- Mode démonstration : adresse `?demo` dans l'aperçu ; données d'exemple en mémoire, les vraies données ne sont jamais touchées.
- Partie Android écrite dans le projet : `GoogleDrivePlugin` (D33) et `PartagePlugin` (menu « Partager » d'Android pour l'export, D40), sans bibliothèque ajoutée.

## 4. Fonctionnalités (périmètre complet du produit)

### 4.1 Porte-monnaie
- L'utilisateur crée autant de porte-monnaie qu'il veut (ex. compte courant, épargne, espèces).
- Une vue « Tous les comptes » additionne les soldes ; on peut aussi n'en afficher qu'un.
- **Transfert** d'argent d'un porte-monnaie à un autre (ni dépense, ni revenu).
- Comptes « dans mon quotidien » ou « épargne et placements » (D61) : seul le total du quotidien est affiché en grand ; « Patrimoine » additionne les deux ; « Mettre à jour la valeur » d'un placement (écart ni dépense ni revenu).

### 4.2 Opérations
- Dépense ou revenu, saisi à la main : montant, catégorie, porte-monnaie, date, note.
- Monnaie : **euro uniquement**.
- Calculatrice à côté du champ montant (D58). Masquer une opération sans la supprimer (D60). Sélection multiple : changer catégorie, compte ou date, ou supprimer, en une fois (D69).

### 4.3 Catégories
- Catégories et sous-catégories (deux niveaux), séparées entre dépenses et revenus.
- Une liste de départ est fournie comme **modèle** ; tout est modifiable par l'utilisateur :
  nom, icône, ajout, suppression, sous-catégories.
- Icônes : bibliothèque d'icônes libre de droits intégrée à l'application,
  **ou** image choisie dans la galerie du téléphone.
- Appui long sur une catégorie : voir ses opérations, déplacer (rangement, D70, D71), modifier. Catégories repliables dans le choix (D59). Trois packs d'icônes au choix dans Réglages (D63).

Liste de départ (modèle) :

| Type | Catégorie | Sous-catégories |
|---|---|---|
| Dépense | Alimentation | Courses, Restaurant, Fast-food, Café/Bar |
| Dépense | Logement | Loyer, Électricité, Eau, Internet/Téléphone, Assurance |
| Dépense | Transports | Transports en commun, Carburant, Stationnement, Entretien |
| Dépense | Santé | — |
| Dépense | Shopping | Vêtements, Maison, Électronique, Hygiène |
| Dépense | Loisirs | Sorties, Jeux, Sport, Vacances |
| Dépense | Abonnements | — |
| Dépense | Cadeaux | — |
| Dépense | Frais bancaires | — |
| Dépense | Divers | — |
| Revenu | Salaire | — |
| Revenu | Prime | — |
| Revenu | Remboursement | — |
| Revenu | Vente | — |
| Revenu | Cadeau reçu | — |
| Revenu | Autres | — |

### 4.4 Prêts (argent qu'on me doit)
- Uniquement l'argent prêté à une autre personne, qu'elle doit rembourser.
- Suivi : montant prêté, personne, remboursements reçus, reste dû.
- Case « Compter dans mon solde », décochée par défaut (D34) : un prêt sert de mémoire, la dépense étant notée à part.
- Pas de suivi de mes propres dettes.

### 4.5 Budgets
- Créés par l'utilisateur dans l'application.
- Un budget = un nom, une ou plusieurs catégories choisies, un **montant maximum**.
- Période mensuelle, qui démarre **le 1er du mois par défaut** ; le jour de départ est modifiable.
- On peut **exclure une dépense précise** du calcul d'un budget
  (ex. un gros achat exceptionnel en courses qui ne compte pas dans le budget Alimentation).
- Affichage : dépensé / maximum, avec une barre de progression.

### 4.6 Dépenses (et revenus) récurrents
- L'utilisateur déclare une opération récurrente mensuelle (montant, catégorie, porte-monnaie, jour prévu).
- Chaque mois, elle apparaît **« À valider »**.
- L'utilisateur la valide en confirmant la **date réelle d'encaissement** ;
  elle ne compte dans le solde qu'une fois validée.

### 4.7 Graphiques (deux seulement)
1. Répartition des dépenses du mois par catégorie (camembert) : « où part mon argent ».
2. Évolution du solde total, mois après mois : « est-ce que j'épargne ».

### 4.8 Sauvegarde
- Par défaut : tout reste sur le téléphone. Aucun compte, aucune inscription.
- Option dans les réglages : connexion Google pour sauvegarder dans le Drive de l'utilisateur.
- Une fois connectée, **chaque changement est envoyé automatiquement** dans le Drive.
- Hors connexion : l'envoi attend le retour du réseau, sans perte.
- Restauration depuis le Drive sur un nouveau téléphone, avec confirmation (D31) ; bouton « Sauvegarder maintenant » (D46).

### 4.9 Import de l'historique Money Lover
- Mission à part, à partir d'un export Money Lover fourni par Kinder.
- Placée **juste après la saisie de base** (porte-monnaie, catégories, opérations),
  avant budgets et graphiques, pour tester ces derniers sur de vraies données.

### 4.10 Version ordinateur
- Utiliser Moneta sur PC avec les mêmes données (synchronisation via le Drive).
- **Dernière version** du projet : c'est la partie la plus délicate (modifications sur deux appareils).

### 4.11 Exclu
- Verrouillage à l'ouverture (empreinte ou code) : **non**.
- Plusieurs monnaies : non.
- Connexion bancaire : jamais.
- Suivi de mes propres dettes : non.

### 4.12 Apparence
- Charte « Cap » et logo « Moneto » (D75). Mode sombre : Automatique (par défaut), Clair ou Sombre, dans Réglages (D62).

## 5. Charte graphique — piste C « Cap » (D75, remplace « Menthe claire »)

Maquette de référence : `rapports/maquettes-charte.html`, piste C. Les valeurs sont écrites dans les deux blocs de `src/style.css`.

| Rôle | Clair | Sombre |
|---|---|---|
| Fond de l'application | `#F3F5FC` | `#0C0F1F` |
| Cartes / surfaces | `#FFFFFF` | `#171B31` |
| Texte principal | `#101530` | `#EEF0FC` |
| Texte secondaire | `#4A5170` | `#A9AFD0` |
| Couleur principale (boutons, onglet actif, barre de budget) | `#2B45D4` | `#9EADFF` |
| Texte sur la couleur principale | `#FFFFFF` | `#0C1245` |
| Couleur principale, appui | `#2236AC` | `#BBC5FF` |
| Fond doux (carte « À valider ») | `#E7EBFD` | `#232A52` |
| Fond des barres de progression / séparateurs | `#DFE3F3` / `#ECEEF8` | `#2A3052` / `#282E4D` |
| Montant positif (entrées) | `#0A6E4A` | `#5FD3A4` |
| Montant négatif (sorties) | `#B4232F` | `#FF9098` |
| Bandeau du solde / texte sur le bandeau | `#2B45D4` / `#FFFFFF` | `#222E80` / `#F2F4FF` |

- **Logo** : signe bleu (« m » en deux arches, pièce jaune `#FFC857`) et mot « moneto », en tracés ; mêmes dessins pour l'icône et le lancement Android.
- **Accueil** : titre, compte affiché, recherche et solde (42 px, centré) sur un bandeau aux coins bas arrondis ; boutons et « + » en formes rondes.
- Police : **Manrope** (400 à 800), embarquée dans l'application (pas de chargement en ligne).
- Solde total : gras 800. Textes courants : 15 px. Libellés secondaires : 12–13 px.
- Cartes : coins arrondis 20 px.
- Icônes de catégorie : dessins en couleur « Fluent Emoji Flat » (Microsoft, MIT), sans fond de couleur ; une catégorie sans icône reçoit un dessin deviné d'après son nom (D42, remplace D35).
- Bouton « + » central : rond de 56 px, couleur principale, légère ombre, en relief dans la barre du bas.
- Barre du bas : Accueil · Opérations · « + » · Budgets · Comptes.
- Zones tactiles : 44 px minimum. Contrastes lisibles (4,5:1 minimum pour le texte).

Écran d'accueil de référence (de haut en bas, D53 à partir du bloc E) : sélecteur de compte + recherche ;
solde total ; carte du mois (entrées, sorties en pastilles) ; carte « À valider · N » (une ligne et un bouton Valider par récurrente) ;
carte des budgets (reste à dépenser) ; opérations du jour ; graphiques (D39) ; barre du bas.

Présentation commune des écrans (bloc E, D47 à D55) :
- **Ligne d'opération** (D48) : dessin de la catégorie ; titre = note (sinon la catégorie) ; dessous = catégorie (sinon la catégorie parente) ; montant à droite, rouge ou vert ; pas de compte. Opérations groupées par jour dans un seul bloc, total du jour dans le titre du jour.
- **Fiche de détail** (D47, D49) : toucher une ligne l'ouvre, en page pleine, flèche ← unique ; carte centrale (dessin, titre, montant en grand) ; informations une par ligne ; actions en bas (Modifier en bouton, Dupliquer si possible, Supprimer en lien rouge avec confirmation).
- **Panneau du bas** : réservé aux formulaires et aux confirmations.
- Vocabulaire : « compte » partout, jamais « porte-monnaie » (D54).

## 6. Décisions figées

| # | Décision | Date |
|---|---|---|
| D1 | Nom de l'application : **Moneta** (voir point ouvert P1). | 2026-11-02 |
| D2 | Socle : Application locale React (React + Vite + Capacitor + sql.js), Android, hors ligne. | 2026-11-02 |
| D3 | Aucune connexion bancaire ; saisie manuelle uniquement. | 2026-11-02 |
| D4 | Porte-monnaie multiples, vue « Tous les comptes », transferts entre porte-monnaie. | 2026-11-02 |
| D5 | Catégories / sous-catégories (2 niveaux) ; la liste de départ n'est qu'un modèle ; tout est modifiable. | 2026-11-02 |
| D6 | Icônes : bibliothèque libre de droits intégrée + ajout depuis la galerie. | 2026-11-02 |
| D7 | Dépendance validée par Kinder : accès à la galerie photo. Toute autre dépendance demande son accord. | 2026-11-02 |
| D8 | Prêts : uniquement l'argent qu'on me doit, avec remboursements reçus. | 2026-11-02 |
| D9 | Budgets : créés dans l'app, catégories choisies, montant maximum, période mensuelle démarrant le 1er par défaut (modifiable), exclusion possible d'une dépense précise. | 2026-11-02 |
| D10 | Récurrentes : « À valider » chaque mois, validation avec la date réelle d'encaissement ; ne comptent qu'une fois validées. | 2026-11-02 |
| D11 | Graphiques : répartition des dépenses du mois + évolution du solde. Rien d'autre sans demande. | 2026-11-02 |
| D12 | Euro uniquement. | 2026-11-02 |
| D13 | Sauvegarde locale par défaut ; Google Drive en option, envoi automatique à chaque changement, file d'attente hors connexion. Aucun compte requis. | 2026-11-02 |
| D14 | Pas de verrouillage à l'ouverture. | 2026-11-02 |
| D15 | Import Money Lover : étape dédiée juste après la saisie de base. | 2026-11-02 |
| D16 | Version ordinateur : dernière version du projet. | 2026-11-02 |
| D17 | Charte graphique : piste A « Menthe claire » (section 5). | 2026-11-02 |
| D18 | Inspiration Money Lover uniquement : aucune reprise de ses icônes, mise en page exacte ou textes. | 2026-11-02 |
| D19 | Projet indépendant de Vault Watch : aucun code, aucune donnée, aucun dépôt partagés. | 2026-11-02 |
| D20 | Plan du produit en 15 étapes ordonnées (section 9), validé par Kinder. | 2026-11-03 |
| D21 | Méthode : Claude Code propose les critères de validation de toutes les étapes (section 10), Kinder les valide d'un bloc ; le code s'enchaîne ensuite sans attendre entre les étapes, avec un point de contrôle de Kinder sur le téléphone à la fin de chaque bloc (A, B, C, D). | 2026-11-03 |
| D22 | Critères de la section 10 validés, propositions comprises : suppression refusée d'un porte-monnaie ou d'une catégorie qui contient des opérations ; budget dépassé en rouge ; import sans doublons ; courbe du solde sur 12 mois ; en cas de modification sur deux appareils, la plus récente l'emporte. | 2026-11-03 |
| D23 | Navigation (P2, en partie) : l'écran Catégories est accessible depuis l'onglet Comptes, sous les porte-monnaie. | 2026-11-03 |
| D24 | Bibliothèque d'icônes (P3) : Lucide (licence ISC), dépendance validée par Kinder. Seules les icônes proposées dans l'appli y sont intégrées. | 2026-11-03 |
| D25 | Point de contrôle de fin de bloc (remplace celui de D21) : vérification par une autre IA sur le téléphone virtuel Android du PC, avec capture et verdict par critère. Kinder installe l'appli sur son vrai téléphone une seule fois, à la fin du projet. | 2026-11-03 |
| D26 | Import Money Lover (P4 tranché sur l'export réel du 2026-11-03 : fichier CSV, colonnes ID, Note, Amount, Category, Account, Currency, Date JJ/MM/AAAA, Event, Exclude Report). Bouton d'import dans l'onglet Comptes, sous Catégories. Catégories reprises telles quelles : rattachées à une catégorie Moneta de même nom (majuscules, accents et ponctuation ignorés), sinon créées. Opérations datées après le jour de l'import non importées (elles relèvent des récurrentes, étape 9). L'événement est ajouté à la note. Réimporter le même fichier n'ajoute rien, les doubles réels de l'historique sont gardés. Solde de contrôle : Caisse D'épargne 649,54 € au 2026-11-03, confirmé par Kinder. | 2026-11-03 |
| D27 | Navigation (P2 tranché) : Prêts = rubrique de l'onglet Comptes, sous Récurrentes ; Graphiques = s'ouvrent en touchant la carte du mois de l'accueil ; Réglages = bouton roue dentée en haut de l'onglet Comptes, regroupant Import Money Lover, Sauvegarde et version de l'appli (Catégories reste aussi dans Comptes, D23). Récurrentes : rubrique de l'onglet Comptes. | 2026-11-03 |
| D28 | Prêts (P7 tranché) : un prêt fait baisser le solde du porte-monnaie d'où part l'argent, un remboursement fait monter celui où il arrive ; ni l'un ni l'autre ne compte dans les entrées et sorties du mois ni dans les budgets. L'import Money Lover ne crée pas de prêts. | 2026-11-03 |
| D29 | Icône depuis la galerie (étape 12, critère 1) : le choix passe par le sélecteur de photos d'Android, qui ne demande aucune autorisation ; écart avec le critère accepté par Kinder. | 2026-11-04 |
| D30 | P5 abandonné : pas de revue Hermès avant la sauvegarde Google Drive. | 2026-11-04 |
| D31 | P8 tranché : la restauration des données depuis le Drive (ex. nouveau téléphone) fait partie de l'étape 14. | 2026-11-04 |
| D32 | Critères de restauration 14.5 à 14.7 (section 10) validés par Kinder. | 2026-11-04 |
| D33 | Dépendance validée par Kinder : bibliothèque officielle Google de connexion (Google Play services), reliée à Moneta par un pont écrit dans le projet, pour autoriser l'accès aux seuls fichiers créés par Moneta dans le Drive. | 2026-11-04 |
| D34 | Prêts (modifie D28) : case « Compter dans mon solde », décochée par défaut. Décochée, ni le prêt ni ses remboursements ne changent les soldes (pour mémoire). Cochée, D28 s'applique. Les prêts créés avant passent pour mémoire. | 2026-11-17 |
| D35 | Icônes de catégorie en couleur (modifie la section 5) : pastille ronde de couleur vive, pictogramme Lucide blanc ; couleur fixée par l'icône (couleur stable tirée du nom pour une catégorie sans icône). Aucune reprise des dessins de Money Lover (D18). | 2026-11-17 |
| D36 | Choix de la catégorie à la saisie (et dans les récurrentes) : menu déroulant ; la flèche d'une catégorie déplie ses sous-catégories. | 2026-11-17 |
| D37 | Onglet Opérations rangé par mois : un onglet par mois (« Ce mois-ci », « Mois dernier », puis « Octobre 2026 »…) et « À venir », chacun avec entrées, sorties et total. « Ce mois-ci » s'arrête à aujourd'hui ; « À venir » = opérations datées après aujourd'hui + récurrentes pas encore validées de ce mois et du suivant. La carte du mois de l'accueil compte aussi jusqu'à aujourd'hui. La recherche porte sur toutes les opérations. | 2026-11-17 |
| D38 | Appui long sur une opération : menu Modifier / Supprimer (avec confirmation). Le simple toucher ouvre toujours la modification. | 2026-11-17 |
| D39 | Accueil : camembert du mois et courbe du solde en bas de l'accueil (l'écran Graphiques reste accessible par la carte du mois, D27). | 2026-11-17 |
| D40 | Export au modèle Money Lover : bouton dans Réglages, fichier CSV aux mêmes colonnes que l'import, envoyé par le menu « Partager » d'Android. Réimporter ce fichier n'ajoute rien. Transferts, prêts, budgets et récurrentes non exportés (absents du modèle). | 2026-11-17 |
| D41 | Solde du jour : une opération (ou un prêt compté) datée dans le futur ne compte dans les soldes qu'à sa date ; la courbe du mois en cours s'arrête aussi à aujourd'hui. L'onglet « À venir » affiche ces opérations, leur total et le « Solde prévu » une fois elles passées (récurrentes à valider comprises), comme Money Lover. | 2026-11-17 |
| D42 | Icônes de catégorie (remplace D35 et la partie « catégories » de D24) : dessins en couleur « Fluent Emoji Flat » de Microsoft (licence MIT), choisis par Kinder parmi trois styles ; copiés dans `src/ui/dessins.js`, aucune dépendance ajoutée ; plus de rond de couleur ; catégorie sans icône (import) : dessin deviné d'après son nom, sinon un colis. Lucide reste pour les icônes de l'interface. | 2026-11-17 |
| D43 | Import Money Lover, catégories (complète D26 sur l'export réel du 2026-11-16 : 1 889 lignes, 49 catégories), validé par Kinder : table de correspondance dans `src/logique/importMoneyLover.js` ; chaque catégorie Money Lover est rangée sous un parent Moneta (Alimentation, Logement, Assurances, Transports, Santé, Shopping, Loisirs, Abonnements, Cadeaux, Banque, Bureau de tabac, Divers ; revenus au premier niveau), avec une icône à la création. Les noms Moneta déjà existants sont réutilisés (Essence → Carburant, Sports → Sport, Vehicle Maintenance → Entretien, Électronique & électroménager → Électronique, Facture d'électricité → Électricité) ; Retrait et Retrait B → Retraits ; Cadeaux (revenu) → Cadeau reçu ; Autres revenus → Autres. Catégorie absente de la table : reprise telle quelle (D26). | 2026-11-17 |
| D44 | Retouches après test sur téléphone (Kinder, 2026-11-17) : onglet Opérations avec le solde du compte en grand au centre (solde du jour, en fin de mois, ou solde prévu = solde du jour + opérations à venir + récurrentes), « Variation du mois (entrées − sorties) » distincte du solde ; glisser le doigt change de mois ; choix de catégorie dans une fenêtre pleine page avec recherche ; import : Factures regroupe Abonnement, Assurances, Facture d'électricité et Facture de téléphone, et Autres dépenses, En Attente et Famille sont au premier niveau (comme dans Money Lover). | 2026-11-17 |
| D45 | Fichier d'import prêt à l'emploi : l'import accepte des colonnes facultatives « Parent » et « Icon » (elles priment sur la table de correspondance) et un fichier réenregistré par Excel (séparateur « ; », virgule décimale). Fichier fourni : « Moneta - import prêt.csv » (1893 opérations, dont 5 à venir non importées), identique à la feuille « À importer » du classeur Excel. | 2026-11-17 |
| D46 | Retouches après test sur téléphone (Kinder, 2026-11-17, 3 blocs). Budgets : catégories choisies en fenêtre pleine page ; icône par budget ; détail avec transactions et bouton Modifier ; historique mois par mois (dépensé, écart, variation) ; à la création, encadré « Argent disponible » (solde + salaire + lignes « Autre ») comparé au total des budgets, sans blocage. Transactions : appui long → Dupliquer ; filtres par compte et par catégorie ; saisie à mémoire (dernière date saisie, catégorie habituelle d'un montant répété au moins 2 fois, notes déjà utilisées proposées) ; sous-catégories repliables ; glissement entre mois en carrousel. Graphiques : camembert et courbe cliquables vers les opérations ; bouton « Sauvegarder maintenant » (Drive) qui affiche l'erreur exacte. | 2026-11-17 |
| D47 | Toucher une ligne ouvre sa **fiche de détail** (opérations, budgets, récurrentes, prêts, comptes) ; les actions sont dans la fiche. Ajuste D38 (protocole de contradiction, option « ajustement » choisie par Kinder), qui disait « Le simple toucher ouvre toujours la modification ». L'appui long reste, sur les opérations seulement : Modifier / Dupliquer / Supprimer (D38, D46). | 2026-11-18 |
| D48 | **Ligne d'opération unique** partout (Opérations, Accueil, fiche d'un budget, détail des graphiques) : dessin de la catégorie ; titre = note, sinon la catégorie ; dessous = catégorie, sinon la catégorie parente ; montant à droite, rouge (sortie) ou vert (entrée) ; pas de compte sur la ligne. Une ligne par opération, groupées par jour dans un seul bloc, total du jour dans le titre du jour. Transfert : titre = note, sinon « Transfert » ; dessous « Compte A → Compte B » ; montant ni rouge ni vert. | 2026-11-18 |
| D49 | **Fiche de détail unique** : page pleine, même flèche ← partout ; carte centrale (dessin, titre, montant en grand, type et date) ; informations une par ligne ; actions en bas : Modifier (bouton vert), Dupliquer quand c'est possible, Supprimer (lien rouge, avec confirmation). Le panneau qui monte du bas est réservé aux formulaires et aux confirmations. | 2026-11-18 |
| D50 | **Haut de l'onglet Opérations** : recherche et filtres en icônes à côté du titre ; étiquette « X × » quand un filtre est actif ; onglets des mois gardés (D37) ; solde en grand gardé (D44), avec en dessous une ligne de pastilles entrées / sorties / variation. | 2026-11-18 |
| D51 | **Budgets** : chaque carte met en avant le reste à dépenser (ou « Dépassé de X € » en rouge) ; sous-titre « [mois] · N jours restants ». Fiche d'un budget : reste en grand, barre, période, dépenses (ligne D48, toucher = fiche de l'opération), mois précédents en petites barres (rouges si dépassés), Modifier / Supprimer. L'exclusion d'une dépense (D9) se fait depuis la fiche de l'opération ; une dépense exclue reste visible, grisée et barrée. | 2026-11-18 |
| D52 | **Budgets et prévu** : le « dépensé » ne compte que les dépenses datées jusqu'à aujourd'hui, comme le solde (D41). Partie « Prévu d'ici la fin de la période » (fond vert doux) : dépenses datées plus tard dans la période + récurrentes non validées des catégories du budget dont la date prévue tombe dans la période, chacune avec un bouton Valider (D10). Barre en deux teintes (dépensé, prévu) et « Après le prévu : X € restants ». | 2026-11-18 |
| D53 | **Accueil** : carte « À valider · N » regroupée (une ligne et un petit bouton Valider par récurrente), placée avant les budgets (modifie l'ordre de l'écran de référence, section 5) ; carte des budgets avec le reste à dépenser ; carte du mois en pastilles ; opérations du jour en ligne D48 ; liens « Tout voir › » vers les onglets. | 2026-11-18 |
| D54 | **Comptes, Récurrentes, Prêts** : même dessin de porte-monnaie pour tous les comptes ; bloc « Gérer » (Catégories, Récurrentes, Prêts) avec un court résumé chacun ; fiche d'un compte (solde, solde de départ, « Voir ses opérations › » = Opérations filtré). Récurrentes rangées en Dépenses / Revenus avec total par mois et état du mois ; fiche avec Valider ou « Validée le … ». Prêts rangés en « En cours » / « Remboursés » ; fiche avec reste dû, mention pour mémoire / compté, remboursements et « Ajouter un remboursement ». Le mot « compte » remplace « porte-monnaie » dans toute l'appli. | 2026-11-18 |
| D55 | **Périmètre de la refonte** : les 10 écrans. Catégories, Réglages, Graphiques et formulaires de saisie seulement alignés (même en-tête, même flèche, mêmes lignes, mêmes boutons), sans changement de fonctionnement. Aucune fonction nouvelle ; aucune dépendance ; aucun nouveau module (la fiche commune va dans Commun) ; aucune modification de la base de données. | 2026-11-18 |
| D56 | **Ordre des missions** : le bloc C se termine par la correction du plantage de l'onglet « À venir » (écran blanc dès qu'une récurrente est à valider, constaté le 2026-11-18), puis la vérification de l'étape 14. Bloc E (refonte des écrans) en attente (1), bloc D (version ordinateur) en attente (2). | 2026-11-18 |
| D57 | **Ordre** : le bloc F « Évolutions après usage » passe après le bloc E et avant le bloc D (PC). | 2026-11-24 |
| D58 | **Calculatrice** : bouton à droite du champ montant, clavier `+ − × ÷ =`, résultat arrondi au centime ; `3+2` tapé directement devient `5` en quittant le champ ; résultat nul ou négatif refusé. | 2026-11-24 |
| D59 | **Catégories repliables dans le choix de catégorie** (saisie, récurrentes, budgets) : flèche par grande catégorie, repliées à l'ouverture sauf celle déjà choisie, la recherche déplie. Ajuste D44. | 2026-11-24 |
| D60 | **Masquer du solde** : l'opération reste dans l'historique, grisée et barrée, mais n'est comptée ni dans le solde, ni dans les entrées et sorties, ni dans les budgets, ni dans les graphiques. Actions « Masquer » et « Réafficher » à côté de Modifier, Dupliquer, Supprimer. Un transfert est masquable aussi. | 2026-11-24 |
| D61 | **Épargne et placements** : case « Compter dans mon quotidien » par compte, décochée par défaut pour livret, assurance vie, pocket. Le total en grand ne compte que les comptes cochés ; bloc « Épargne et placements » avec son total, et « Patrimoine » = les deux. Transferts entre tous les comptes toujours possibles (D4). Action « Mettre à jour la valeur » : l'écart n'est ni dépense ni revenu. Pas de notion de banque. | 2026-11-24 |
| D62 | **Mode sombre** : réglage Automatique (par défaut), Clair, Sombre dans Réglages ; contrastes 4,5:1 minimum ; couleurs définies avec la nouvelle charte (D64). | 2026-11-24 |
| D63 | **Packs d'icônes de catégories** : trois packs (Couleur plat = l'actuel, 3D, Trait simple), un seul actif, choix dans Réglages avec aperçu ; une icône choisie à la main ou venue de la galerie n'est jamais écrasée ; aucune dépendance ajoutée. Complète D42. | 2026-11-24 |
| D64 | **Nom et charte** : nom préféré « Moneto », à vérifier (marque, Play Store) avant tout dessin, variantes proposées si besoin (P1). Ensuite 3 pistes de charte et de logo en maquette ; la piste choisie remplace « Menthe claire » (D17). Identifiant Android `fr.kinder.moneta` inchangé pour l'instant. | 2026-11-24 |
| D65 | **Livrable final** : un APK signé avec la clé de publication, installable directement sur le téléphone de Kinder. Le Play Store (format AAB, fiche, vérification du nom P1) est hors périmètre, mission à part plus tard. Le bloc D (PC) passe après l'APK final. L'identifiant `fr.kinder.moneta` ne change pas. | 2026-11-24 |
| D66 | **Branche en ligne « bloc-h »** (18/11, jamais fusionnée) : gardée de côté, ni fusionnée ni supprimée. Ses numéros « D47 » et « D48 » ne sont pas ceux de ce tableau. Ses **récurrentes à la date** (« À valider » à partir du jour prévu, maintenue tant que non traitée, « Ignorer ce mois ») seront reprises après le bloc E, par une courte réflexion ; ses écrans harmonisés sont remplacés par le bloc E. | 2026-11-26 |
| D67 | **Corrections avant la fusion du bloc E** (précisent D37, D41, D46, D52, D55) : le camembert et son détail s'arrêtent à aujourd'hui ; dans le détail d'un graphique, les opérations sont groupées par jour et s'ouvrent ; une récurrente à valider garde sa date prévue dans « À venir », même passée, avec la présentation de la ligne D48 ; la date proposée à la validation n'est jamais future ; chaque écran s'ouvre en haut. | 2026-11-26 |
| D68 | **Appui long sur les catégories** (ajuste D47, protocole de contradiction, option « ajustement » choisie par Kinder) : l'appui long vaut aussi sur les catégories et sous-catégories et fait apparaître des boutons ; D47 disait « L'appui long reste, sur les opérations seulement ». Le simple toucher ne change pas. Boutons précis à définir par la réflexion en cours. | 2026-11-26 |
| D69 | **Sélection multiple d'opérations** : appui long sur une opération, puis « Sélectionner » ; un toucher coche ou décoche ; une barre en bas propose Catégorie, Compte, Date et Supprimer (confirmation avec le nombre). La catégorie ne se change que sur des dépenses seules ou des revenus seuls ; les transferts ne se cochent pas ; la note et le montant restent modifiés un par un. | 2026-11-26 |
| D70 | **Appui long sur une catégorie** (D68) : « Voir ses opérations » (liste groupée par jour, tout l'historique, total, sous-catégories comprises, sélection avec « Tout sélectionner »), « Déplacer », « Modifier » (comme le simple toucher). | 2026-11-26 |
| D71 | **Rangement des catégories** : « Déplacer » vers une autre grande catégorie, ou « Aucune » ; deux niveaux (D5), ordre alphabétique, jamais entre dépenses et revenus. Les sous-catégories d'une catégorie déplacée la suivent, côte à côte avec elle. Budgets et graphiques suivent le nouveau rangement, mois passés compris ; un budget qui suivait la catégorie regroupée compte toujours les mêmes dépenses. Un message annonce le regroupement et les budgets touchés avant confirmation. | 2026-11-26 |
| D72 | **Bloc I** « Sélection multiple et rangement » : après le bloc F, avant le bloc G (APK final). Aucune dépendance ajoutée. Les récurrentes à la date (D66) restent à part. | 2026-11-26 |
| D73 | **Nom (F0)** : « **Moneto** », choisi par Kinder en connaissant le verdict « risqué » (au moins trois applis de budget du Play Store portent ce nom, une société financière aussi ; registres de marques non consultés directement). À revoir avant toute publication (P1). Identifiant `fr.kinder.moneta` inchangé (D64, D65). | 2026-11-26 |
| D74 | **Pack d'icônes 3D** (F5) : Kinder autorise le téléchargement d'environ 70 images « Fluent Emoji 3D » de Microsoft (licence MIT) depuis `github.com/microsoft/fluentui-emoji`, intégrées à l'appli ; aucune dépendance. | 2026-11-26 |
| D75 | **Charte et logo (F6)** : Kinder choisit la **piste C « Cap »** (bleu, solde sur bandeau, police Manrope gardée, logo « Moneto » de la maquette `rapports/maquettes-charte.html`). Elle remplace « Menthe claire » (D17, section 5), en clair et en sombre. | 2026-11-26 |
| D76 | **Mission réunie** : blocs F, I et G forment une seule mission ; l'APK final est refait après la vérification (décision de Kinder, R69 du projet Méthode) ; remplace sur ce point l'ordre F, I, G des décisions antérieures. | 2026-11-28 |

### Règles reprises de la méthode v9 (12/12/2026)

> Textes sortis de METHODO par la v9, copiés mot pour mot (mission C du chantier v9, étape C2).

**R69** (tri : P Monetico ; source : registre, ligne 231, absente de METHODO)
> **R69** — Monetico : les blocs F, I et G forment une seule mission ; l'APK final est refait après la vérification de cette mission. (mission « Chantier final »)

## 7. Points ouverts (à trancher au moment indiqué)

| # | Point | Quand |
|---|---|---|
| P1 | **Nom** : « Moneta » est aussi une banque tchèque (MONETA Money Bank) présente sur le Play Store ; « Monetico » est le service de paiement du Crédit Mutuel / CIC. Vérifier la disponibilité du nom avant publication (mission Recherche). | Avant la version publiée |
| P9 | Version ordinateur : forme (appli dans le navigateur ou installée) et règle en cas de modification sur les deux appareils. | Avant l'étape 15 |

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

**Étape 15 — Moneta sur PC** — à trancher avant : P9 (forme et règle de conflit)
1. Moneta s'ouvre sur l'ordinateur et, après connexion au même compte Google, affiche les mêmes porte-monnaie, opérations et soldes que le téléphone.
2. Une opération ajoutée sur le PC apparaît sur le téléphone, et inversement.
3. Proposition : si le même élément est modifié sur les deux appareils, la modification la plus récente l'emporte.

→ **Point de contrôle Kinder** : vérification finale sur les deux appareils.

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
