# PROJET_CONTEXTE — Moneta

> Document de référence du projet. Toute décision figée est en section 6.
> Ce qui n'est pas écrit ici n'est pas décidé : on demande à Kinder.
> Le plan des étapes, les critères des blocs A à I, l'avancement par bloc et le détail des anciens statuts sont dans `docs/historique_fiche.md`, mot pour mot ; le journal court est `CHANGELOG.md`.

**Famille** : Perso
**Dernière mise à jour** : 2026-12-16

---

## STATUT — fait foi pour les statuts (lu par Pilotage)

```
STATUT DU PROJET : En pause
MISSION : aucune
REPRISE
  Fait : APK 1.0.0 livré (blocs A à I, F, G et E), validé par Kinder le 2026-11-28 ; fusionné dans main sur accord écrit de Kinder.
  Reste : Bloc D, étape 15 « Moneta sur PC » (planifiée, critère en section 9, P9 à trancher avant).
  Prochaine action : Aucune : projet en pause (décision de Kinder, 2026-12-12) ; à sa reprise : lancer le Bloc D (étape 15, version ordinateur) ou garder Moneta en pause ?
  Branche : meta/pause-2026-11-29 (dépôt Monetico ; branche de pause fusionnée, retour sur la branche principale prévu à l'étape 7 de la mission « Remise à plat des fiches »)
  Date : 2026-12-16
SERVICES : section 2
IDÉES PARQUÉES :
  - Récurrentes à la date et « Ignorer ce mois » (branche bloc-h, D66) : réflexion à ouvrir après le bloc E
```

---

## 1. IDENTITÉ

| Champ | Valeur |
|---|---|
| Nom | Moneta (dossier Monetico) |
| Famille | Perso |
| Type | Mobile (Android, React + Capacitor) |
| Objectif (1 phrase) | Comptes personnels en saisie manuelle, hors ligne |
| Statut | Voir le bloc STATUT en tête de fichier |
| Publié | APK 1.0.0 livré le 2026-11-28 ; publication Play Store : objectif de la version finale (état Play Console : à vérifier) |
| Utilisateurs | Kinder |
| Dernière mise à jour | 2026-12-16 |

Moneta est une application mobile Android de **comptes personnels en saisie manuelle**.
L'utilisateur note lui-même ses dépenses et ses revenus, les range par catégories,
suit ses porte-monnaie, ses budgets, ses dépenses récurrentes et l'argent qu'on lui doit.

- Aucune connexion bancaire, jamais.
- Fonctionne entièrement hors ligne ; les données restent sur le téléphone.
- Rapide et légère : seulement les écrans réellement utiles.
- Inspirée de l'usage de Money Lover, **sans en reprendre** ni les icônes, ni la mise en page exacte, ni les textes.

Usage d'abord personnel (Kinder), avec l'objectif d'une publication sur le Play Store en version finale.

- Utilisateur principal : Kinder, qui saisit ses opérations au fil de l'eau sur son téléphone.
- Il valide chaque étape par capture d'écran.
- Il possède un historique dans Money Lover, à importer (voir section 4.9).
- Usage sur ordinateur souhaité, mais **secondaire** : dernière version.


---

## 2. STACK ET SERVICES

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

**Services** (R84 ; aucun service = écrire « aucun ». Jamais de clé ni de mot de passe ici)

| Service | À quoi il sert | Outil d'accès (ligne de commande, Kinder, Chrome en lecture) | État de connexion (connecté, à connecter, à vérifier) et date |
|---|---|---|---|
| Google (connexion et sauvegarde Google Drive) | Connexion du compte et sauvegarde des données | Kinder | à vérifier (testé par Kinder le 2026-11-24) |
| Google Play Console | Publication de l'APK | Kinder | à vérifier |

---

## 4. FONCTIONNALITÉS (périmètre complet du produit)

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

---

## 5. RÈGLES SPÉCIFIQUES AU PROJET — charte graphique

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

---

## 6. DÉCISIONS FIGÉES

> Reprise mot pour mot de l'ancienne section 6 (tableau D1 à D76, puis règle R69). Les renvois « section 10 » visent les critères d'origine, dans `docs/historique_fiche.md`.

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

---

## 8. SESSION EN COURS

**Graphify :** ☐ GRAPH_REPORT.md absent (aucun graphe dans le dossier) : à signaler, Kinder décide (R28)
**Objectif de la session :** aucune session en cours (projet en pause)
**Graphe mis à jour :** ☐ Non

---

## 9. BACKLOG

1. **Bloc D — Version ordinateur (étape 15)** : en attente, à trancher avant le point ouvert P9. Critère :

**Étape 15 — Moneta sur PC** — à trancher avant : P9 (forme et règle de conflit)
1. Moneta s'ouvre sur l'ordinateur et, après connexion au même compte Google, affiche les mêmes porte-monnaie, opérations et soldes que le téléphone.
2. Une opération ajoutée sur le PC apparaît sur le téléphone, et inversement.
3. Proposition : si le même élément est modifié sur les deux appareils, la modification la plus récente l'emporte.

→ **Point de contrôle Kinder** : vérification finale sur les deux appareils.

**Points ouverts** (ancienne section 7)

| # | Point | Quand |
|---|---|---|
| P1 | **Nom** : « Moneta » est aussi une banque tchèque (MONETA Money Bank) présente sur le Play Store ; « Monetico » est le service de paiement du Crédit Mutuel / CIC. Vérifier la disponibilité du nom avant publication (mission Recherche). | Avant la version publiée |
| P9 | Version ordinateur : forme (appli dans le navigateur ou installée) et règle en cas de modification sur les deux appareils. | Avant l'étape 15 |

---

## 10. TESTS ET BANC D'ESSAI

- Tests automatiques : `tests/` (130 tests au 2026-11-28), lancés par le banc d'essai `npm run banc` (résumé d'une page dans `rapports/`, non suivi).
- Résumé du dernier N3 de `main` : à vérifier
- Rouges connus : à vérifier
- Ouvrir en mode démonstration : adresse `?demo` dans l'aperçu
