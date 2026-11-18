# PROJET_CONTEXTE — Moneta

> Document de référence du projet. Toute décision figée est en section 6.
> Ce qui n'est pas écrit ici n'est pas décidé : on demande à Kinder.

Dernière mise à jour : 2026-11-18 — retouches D47 (récurrentes à la date) et D48 (charte et listes unifiées) codées, critères du bloc H validés par Kinder ; en attente de ses captures sur téléphone (phase 6).

---

## STATUT — fait foi pour les statuts (lu par Pilotage et par le tableau de mission)

```
STATUT DU PROJET : En développement
MISSION : Bloc A — Saisie de base (étapes 1 à 6) — Close
MISSION : Bloc B — Import (étape 7) — Close
MISSION : Bloc C — Le reste (étapes 8 à 14) — En implémentation (seule mission active, R29)
PHASE : 6 Implémentation
  Étape : 8 à 13 Budgets, récurrentes, prêts, graphiques, icône galerie, réglages — Close — critère : critères de la section 10 vérifiés sur le téléphone virtuel le 2026-11-04 (écart de l'étape 12 accepté, D29)
  Étape : 14 Sauvegarde Google Drive — Codée, vérification à faire — critère : sans connexion Google l'appli fonctionne ; connecté, « Dernière sauvegarde : à l'instant » ; la sauvegarde suit chaque modification, « en attente » hors connexion, puis part seule ; restauration depuis le Drive (section 10, 7 critères)
  Étape : Corrections après test (D34 à D41) — Codées, vérifiées dans l'aperçu — critère : section 10, « Corrections après test »
  Étape : Retouches D47 et D48 (bloc H) — Codées, 48 tests réussis, vérifiées dans l'aperçu ; captures de Kinder sur téléphone à faire — critère : section 10, « Retouches D47 et D48 »
  Étape : 15 Moneta sur PC — Planifiée — critère : voir section 10 (P9 à trancher avant)
MISSION : Bloc D — Version ordinateur (étape 15) — En attente (1)
SESSIONS : aucune
IDÉES PARQUÉES :
  - aucune notée
```
*(Bloc écrit le 2026-11-10 par le tri des projets, d'après la version en ligne de la branche `bloc-c` du 2026-11-04.)*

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

### Organisation du code (état au 2026-11-17 : 19 modules sur 20)

| Couche | Modules | Rôle |
|---|---|---|
| Interface (`src/ui/`) | App, Accueil, Operations, Saisie, Comptes, Categories, Commun, Icones, Budgets, Recurrentes, Prets, Graphiques, Reglages | Écrans, barre du bas, panneaux de saisie |
| Logique (`src/logique/`) | argent, dates, importMoneyLover | Format des montants, totaux, regroupement par jour, recherche, dates, lecture de l'export Money Lover |
| Données (`src/donnees/`) | base, depot, sauvegarde | Base sql.js conservée sur l'appareil, lectures et écritures, sauvegarde et restauration Google Drive |

- Côté Android, un pont (`GoogleDrivePlugin.java`) obtient l'autorisation Google (D33) ; le fichier « Moneta - sauvegarde.sqlite » est envoyé directement au Drive.

- Montants enregistrés en centimes ; affichage au format français (1 234,56 €).
- La base évolue par étapes numérotées (`MIGRATIONS` dans `base.js`) : une mise à jour de l'appli ne perd jamais les données existantes.
- Données conservées dans le stockage interne du téléphone (IndexedDB de l'appli).
- Police Manrope intégrée (`public/polices/`), aucun chargement en ligne.
- Identifiant Android de l'appli : `fr.kinder.moneta` (définitif une fois publiée).
- Tests automatiques : `tests/` (48 tests au 2026-11-18).
- Partie Android écrite dans le projet : `GoogleDrivePlugin` (D33) et `PartagePlugin` (menu « Partager » d'Android pour l'export, D40), sans bibliothèque ajoutée.

## 4. Fonctionnalités (périmètre complet du produit)

### 4.1 Porte-monnaie
- L'utilisateur crée autant de porte-monnaie qu'il veut (ex. compte courant, épargne, espèces).
- Une vue « Tous les comptes » additionne les soldes ; on peut aussi n'en afficher qu'un.
- **Transfert** d'argent d'un porte-monnaie à un autre (ni dépense, ni revenu).

### 4.2 Opérations
- Dépense ou revenu, saisi à la main : montant, catégorie, porte-monnaie, date, note.
- Monnaie : **euro uniquement**.

### 4.3 Catégories
- Catégories et sous-catégories (deux niveaux), séparées entre dépenses et revenus.
- Une liste de départ est fournie comme **modèle** ; tout est modifiable par l'utilisateur :
  nom, icône, ajout, suppression, sous-catégories.
- Icônes : bibliothèque d'icônes libre de droits intégrée à l'application,
  **ou** image choisie dans la galerie du téléphone.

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

## 5. Charte graphique — piste A « Menthe claire »

Maquette de référence (écran d'accueil) : https://claude.ai/artifact/EPjjEzJ3CvzYuFy8MGXZQ2 (artboard « A · Menthe claire »).

| Rôle | Valeur |
|---|---|
| Fond de l'application | `#F4F7F6` |
| Cartes / surfaces | `#FFFFFF` |
| Texte principal | `#0F1A17` |
| Texte secondaire | `#4B5B56` |
| Couleur principale (boutons, onglet actif, barre de budget) | `#0F766E` |
| Couleur principale, survol / appui | `#115E59` |
| Fond doux (carte « À valider ») | `#E6F4F1` |
| Fond des barres de progression, séparateurs | `#E3ECE9` / `#EDF2F0` |
| Montant positif (entrées) | `#067647` |
| Montant négatif (sorties) | `#B42318` |

- Police : **Manrope** (400 à 800), embarquée dans l'application (pas de chargement en ligne).
- Solde total : 36 px, gras 800. Textes courants : 15 px. Libellés secondaires : 12–13 px.
- Cartes : coins arrondis 20 px, fond blanc sur fond menthe très clair.
- Icônes de catégorie : dessins en couleur « Fluent Emoji Flat » (Microsoft, MIT), sans fond de couleur ; une catégorie sans icône reçoit un dessin deviné d'après son nom (D42, remplace D35).
- Bouton « + » central : carré arrondi 56 px, couleur principale, légère ombre, en relief dans la barre du bas.
- Barre du bas : Accueil · Opérations · « + » · Budgets · Comptes.
- Zones tactiles : 44 px minimum. Contrastes lisibles (4,5:1 minimum pour le texte).

### Briques communes (D48)

Chaque brique est construite une seule fois ; un écran ne refait jamais la sienne. Valeurs dans `src/style.css`, briques dans `src/ui/Commun.jsx` (et `ListeOperations` dans `Operations.jsx`).

| Brique | Règle |
|---|---|
| **Écran** (onglet ou écran secondaire) | Marges 20 px en haut, 16 px sur les côtés. Titre 24 px gras, marge basse 18 px. Un écran secondaire a la flèche « ‹ » (44 px) à gauche du titre. |
| **Page plein écran** (`PagePleine`) | Détail d'un budget, d'un prêt, d'un graphique. Même fond, mêmes marges, même titre et même flèche « ‹ » qu'un écran secondaire ; le contenu défile ; le bouton retour du téléphone la ferme. Les panneaux du bas s'ouvrent par-dessus. |
| **Carte** | Fond blanc, coins 20 px, marge intérieure 16 px, 16 px d'espace dessous. Une carte cliquable n'a ni bordure ni ombre. |
| **Titre de section** | 13 px, gras, majuscules, gris ; 20 px au-dessus (28 px hors d'un jour). |
| **Ligne de transaction** (`ListeOperations`) | La seule présentation d'une opération, partout : dessin de la catégorie à gauche, nom en gras, sous-titre gris 12 px (catégorie parente · note · porte-monnaie), montant à droite (vert « + », rouge « − », gris pour un transfert). Lignes groupées par jour, une carte par jour, 56 px de haut au moins. Toucher = modifier ; appui long = Modifier / Dupliquer / Supprimer. Un bouton peut s'ajouter à droite (ex. « Exclure ») ; une ligne exclue est grisée et barrée. |
| **Ligne de liste** (porte-monnaie, catégories, prêts, récurrentes) | Même ligne que ci-dessus : pastille à gauche, nom, valeur à droite, dans une carte ; séparateur fin entre lignes. |
| **Panneau du bas** (`Feuille`) | Formulaires et confirmations : titre 18 px gras, champs de 48 px, bouton principal en bas. Jamais pour afficher une liste. |
| **Fenêtre pleine page de choix** | Choix d'une catégorie : mêmes titre et flèche « ‹ » ; bouton de validation en bas. |
| **Boutons** | Principal (vert, 48 px, pleine largeur) ; secondaire (gris menthe) ; « danger » (rouge, pour confirmer une suppression) ; « lien-danger » (texte rouge en bas d'un formulaire). Petit bouton (44 px) pour une action dans une ligne. |
| **Montants** | Format français, vert pour une entrée, rouge pour une sortie ; jamais de couleur seule : le signe « + » ou « − » l'accompagne. |

Écran d'accueil de référence (de haut en bas) : sélecteur de porte-monnaie + recherche ;
solde total ; carte du mois (entrées, sorties) ; carte de budget avec barre ;
carte « À valider » (récurrente) avec bouton Valider ; liste des opérations du jour ; barre du bas.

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
| D47 | Récurrentes (précise D10) : la carte « À valider » n'apparaît que lorsque le jour prévu est arrivé (et pas dès le 1er du mois). Une récurrente non traitée reste sur l'accueil, y compris d'un mois précédent (à partir du mois de sa création), jusqu'à ce qu'on la valide ou qu'on l'ignore pour ce mois. La date proposée est le jour prévu, modifiable. Rien ne se valide seul. Pas de notification sur le téléphone (dépendance non validée). Validée, la dépense compte dans le solde et dans les budgets. | 2026-11-18 |
| D48 | Charte et briques communes (complète D17) : les règles de chaque brique (en-tête de page, carte, ligne de transaction, fenêtre, boutons, espacements) sont écrites en section 5 ; les briques sont construites une seule fois dans `Commun.jsx` (aucun module ajouté) et tous les écrans les utilisent. Toutes les listes de transactions (accueil, Opérations, détail d'un budget, détail d'un graphique) sont identiques à celle de l'onglet Opérations, et chaque transaction s'ouvre au toucher. Ordre : charte et listes d'abord, récurrentes ensuite. | 2026-11-18 |
| D46 | Retouches après test sur téléphone (Kinder, 2026-11-17, 3 blocs). Budgets : catégories choisies en fenêtre pleine page ; icône par budget ; détail avec transactions et bouton Modifier ; historique mois par mois (dépensé, écart, variation) ; à la création, encadré « Argent disponible » (solde + salaire + lignes « Autre ») comparé au total des budgets, sans blocage. Transactions : appui long → Dupliquer ; filtres par compte et par catégorie ; saisie à mémoire (dernière date saisie, catégorie habituelle d'un montant répété au moins 2 fois, notes déjà utilisées proposées) ; sous-catégories repliables ; glissement entre mois en carrousel. Graphiques : camembert et courbe cliquables vers les opérations ; bouton « Sauvegarder maintenant » (Drive) qui affiche l'erreur exacte. | 2026-11-17 |

## 7. Points ouverts (à trancher au moment indiqué)

| # | Point | Quand |
|---|---|---|
| P1 | **Nom** : « Moneta » est aussi une banque tchèque (MONETA Money Bank) présente sur le Play Store ; « Monetico » est le service de paiement du Crédit Mutuel / CIC. Vérifier la disponibilité du nom avant publication (mission Recherche). | Avant la version publiée |
| P9 | Version ordinateur : forme (appli dans le navigateur ou installée) et règle en cas de modification sur les deux appareils. | Avant l'étape 15 |

## 8. Méthode de travail

Six phases, aucune ne se saute : débroussaillage → réflexion → figeage → plan → cadrage d'étape → implémentation.
Phases 1 à 5 terminées le 2026-11-03 (critères validés). **Phase en cours : 6 — Implémentation, bloc C.**

**Avancement (2026-11-04)**

| Bloc | État |
|---|---|
| A — Saisie de base (étapes 1 à 6) | **Terminé** : vérifié par une autre IA sur le téléphone virtuel (D25), 4 défauts corrigés et revérifiés, fusionné dans la branche principale le 2026-11-03. À revoir sur le vrai téléphone à la fin : format de la date (téléphone virtuel en anglais), icône de l'appli. |
| B — Import (étape 7) | **Terminé** : vérifié par une autre IA avec le vrai export (1 858 opérations, solde 649,54 €), fusionné dans la branche principale le 2026-11-03. À noter : l'import a créé des catégories proches de celles du modèle (Abonnement / Abonnements, Bar / Café/Bar). |
| C — Le reste (étapes 8 à 14) | En cours sur la branche `bloc-c`. Étapes 8 à 13 codées (budgets, récurrentes, prêts, graphiques, icône depuis la galerie, réglages), 25 tests réussis, vérifiées sur le téléphone virtuel le 2026-11-04 : tous les critères réussis (écart de l'étape 12 accepté, D29). Étape 14 codée (sauvegarde automatique, attente hors connexion, restauration), 27 tests réussis ; projet Google « Moneta » prêt (`moneta-513715`). **Reprise** : sur le PC utilisé, ajouter le client Android de ce PC dans le projet Google s'il n'existe pas (seul celui du PC portable est créé), ajouter le compte Google de Kinder sur le téléphone virtuel, puis vérifier les 7 critères de l'étape 14 ; ensuite fusion de `bloc-c` avec l'accord de Kinder. |
| D — Ordinateur (étape 15) | Pas commencé. Avant de coder : P9. |

Fabrication de l'appli : `npm run android`, puis `gradlew assembleDebug` dans `android/` avec le Java d'Android Studio. Téléphone virtuel : `Medium_Phone_API_36.1`.

- Le plan découpe le produit en étapes ordonnées, chacune produisant quelque chose de visible à l'écran.
- Critères de validation : proposés par Claude Code, validés par Kinder avant toute ligne de code (D21, section 10).
- Code enchaîné bloc par bloc ; point de contrôle de Kinder sur le téléphone à la fin de chaque bloc.
- Le test de code ferme une étape ; la capture d'écran ferme la mission.
- Résultats rendus en langage fonctionnel (critère réussi / échoué), jamais de logs bruts.
- Une étape à la fois.

## 9. Plan des étapes (phase 4, validé le 2026-11-03)

Chaque étape produit quelque chose de visible à l'écran. Une étape à la fois, dans cet ordre.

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

**Bloc D — Version ordinateur**

| # | Étape | Ce que Kinder verra |
|---|---|---|
| 15 | Moneta sur PC | Moneta ouverte sur l'ordinateur avec les mêmes données que le téléphone. |

P1 (nom) se tranche avant la publication.

## 10. Critères de validation par étape

> Proposés par Claude Code et **validés par Kinder le 2026-11-03**, propositions comprises (décisions D21, D22).
> Chaque critère se vérifie à l'écran, sans lire de code. Les « propositions » sont validées et valent règle.

**Valables pour toutes les étapes**
- Tout fonctionne en mode avion.
- Après fermeture complète et réouverture de l'appli, tout ce qui a été saisi est toujours là.
- Les écrans respectent la charte « Menthe claire » (section 5) ; montants au format français (1 234,56 €).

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

**Retouches D47 et D48 (2026-11-18), critères validés par Kinder le 2026-11-18**
- Bloc H1 — Charte et listes (D48) : (1) la section 5 décrit, pour chaque brique (en-tête de page, carte, ligne de transaction, fenêtre, boutons, espacements), l'aspect et les tailles ; (2) l'accueil, l'onglet Opérations, le détail d'un budget et le détail d'un graphique (part du camembert, point de la courbe) affichent la même ligne de transaction : dessin de la catégorie, nom, sous-titre, montant en vert ou rouge, cartes regroupées par jour ; (3) dans chacune de ces listes, toucher une transaction l'ouvre en modification, l'appui long propose Modifier / Dupliquer / Supprimer, et au retour les totaux du budget ou du graphique ont suivi ; (4) les écrans Comptes, Catégories, Budgets, Prêts, Récurrentes, Réglages et Saisie ont le même en-tête, les mêmes cartes, les mêmes boutons et les mêmes fenêtres : sur les captures de chaque écran, la liste des écarts à la charte est vide.
- Bloc H2 — Récurrentes (D47) : (5) une récurrente prévue le 20 n'apparaît pas dans « À valider » avant le 20, et apparaît le 20 ; (6) Valider propose le jour prévu comme date, modifiable ; juste après, le solde du porte-monnaie et le « dépensé » du budget qui contient sa catégorie ont bougé du montant ; (7) tant qu'elle n'est pas validée, aucun solde ni budget ne change, et elle reste sur l'accueil les jours suivants, y compris le mois d'après si elle n'a pas été traitée ; (8) « Ignorer ce mois » la retire de l'accueil pour ce mois sans créer d'opération ; (9) elle revient le mois suivant à son jour prévu.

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

→ **Point de contrôle Kinder** : vérification du bloc C sur le téléphone.

### Bloc D — Version ordinateur

**Étape 15 — Moneta sur PC** — à trancher avant : P9 (forme et règle de conflit)
1. Moneta s'ouvre sur l'ordinateur et, après connexion au même compte Google, affiche les mêmes porte-monnaie, opérations et soldes que le téléphone.
2. Une opération ajoutée sur le PC apparaît sur le téléphone, et inversement.
3. Proposition : si le même élément est modifié sur les deux appareils, la modification la plus récente l'emporte.

→ **Point de contrôle Kinder** : vérification finale sur les deux appareils.
