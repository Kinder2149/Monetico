// Lectures et écritures métier. Les montants sont en centimes.
import { cleNom, PARENTS_IMPORT } from '../logique/importMoneyLover.js';
import { decaler, decalerMois, datesPrevuesDansPeriode, moisDe } from '../logique/dates.js';
import { etatBudget, etatPrevu, partagerDepenses } from '../logique/argent.js';

// Tri alphabétique français (accents compris : « Électricité » avant « Internet »).
const parNom = (a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });

// Soldes au soir du jour `jusquau` (D41 : l'appli passe aujourd'hui, le futur n'y compte pas) ;
// sans date, toutes les opérations comptent (solde prévu). Les opérations masquées ne comptent jamais (D60).
// `quotidien` (D61) : vrai si le compte compte dans mon quotidien, faux pour l'épargne et les placements.
// Une mise à jour de la valeur (« hausse » ou « baisse ») change le solde du compte, sans être ni revenu ni dépense.
export function listerPorteMonnaie(base, jusquau = '9999-12-31') {
  return base.lire(
    `SELECT p.id, p.nom, p.solde_depart AS soldeDepart, p.quotidien,
            p.solde_depart + COALESCE((
              SELECT SUM(CASE o.type WHEN 'revenu' THEN o.montant WHEN 'hausse' THEN o.montant ELSE -o.montant END)
              FROM operation o WHERE o.porte_monnaie_id = p.id AND o.date <= :j AND o.masquee = 0
            ), 0) + COALESCE((
              SELECT SUM(o.montant) FROM operation o WHERE o.vers_porte_monnaie_id = p.id AND o.date <= :j AND o.masquee = 0
            ), 0) - COALESCE((
              SELECT SUM(pr.montant) FROM pret pr WHERE pr.porte_monnaie_id = p.id AND pr.compte_solde = 1 AND pr.date <= :j
            ), 0) + COALESCE((
              SELECT SUM(r.montant) FROM remboursement r JOIN pret pr ON pr.id = r.pret_id
              WHERE r.porte_monnaie_id = p.id AND pr.compte_solde = 1 AND r.date <= :j
            ), 0) AS solde
     FROM porte_monnaie p`, { ':j': jusquau }
  ).map((p) => ({ ...p, quotidien: p.quotidien === 1 })).sort(parNom);
}

// Sans `quotidien`, un compte compte dans mon quotidien (import, comptes d'avant D61).
export function creerPorteMonnaie(base, { nom, soldeDepart, quotidien = true }) {
  return base.ecrire('INSERT INTO porte_monnaie (nom, solde_depart, quotidien) VALUES (?, ?, ?)', [nom, soldeDepart, quotidien ? 1 : 0]);
}

export function modifierPorteMonnaie(base, id, { nom, soldeDepart, quotidien = true }) {
  base.ecrire('UPDATE porte_monnaie SET nom = ?, solde_depart = ?, quotidien = ? WHERE id = ?', [nom, soldeDepart, quotidien ? 1 : 0, id]);
}

// Case proposée pour un nouveau compte (D61) : décochée pour un livret, une assurance vie ou une pocket,
// reconnus à leur nom (l'appli n'a pas de type de compte ni de notion de banque).
export function quotidienParDefaut(nom) {
  const simple = (nom ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return !/livret|assurance[\s-]*vie|pocket/.test(simple);
}

// « Mettre à jour la valeur » (D61) : l'écart entre la nouvelle valeur et le solde du jour `date` devient
// une opération « hausse » ou « baisse », visible dans l'historique du compte et supprimable.
// Elle n'est ni dépense ni revenu, et ne compte dans aucun budget. Aucun écart : rien n'est créé (null).
export function mettreAJourValeur(base, porteMonnaieId, valeur, date) {
  const compte = listerPorteMonnaie(base, date).find((p) => p.id === porteMonnaieId);
  const ecart = valeur - compte.solde;
  if (ecart === 0) return null;
  return base.ecrire(
    `INSERT INTO operation (type, montant, porte_monnaie_id, date, note) VALUES (?, ?, ?, ?, '')`,
    [ecart > 0 ? 'hausse' : 'baisse', Math.abs(ecart), porteMonnaieId, date]
  );
}

// Un porte-monnaie qui contient des opérations ne peut pas être supprimé (D22).
export function porteMonnaieUtilise(base, id) {
  return base.lire(
    `SELECT 1 FROM operation WHERE porte_monnaie_id = ? OR vers_porte_monnaie_id = ?
     UNION SELECT 1 FROM recurrente WHERE porte_monnaie_id = ?
     UNION SELECT 1 FROM pret WHERE porte_monnaie_id = ?
     UNION SELECT 1 FROM remboursement WHERE porte_monnaie_id = ? LIMIT 1`, [id, id, id, id, id]
  ).length > 0;
}

export function supprimerPorteMonnaie(base, id) {
  base.ecrire('DELETE FROM porte_monnaie WHERE id = ?', [id]);
}

// Catégories d'un type ('depense' ou 'revenu'), chacune avec ses sous-catégories.
export function listerCategories(base, type) {
  const toutes = base.lire(
    `SELECT id, nom, type, parent_id AS parentId, icone FROM categorie
     WHERE type = ?`, [type]
  ).sort(parNom);
  return toutes
    .filter((c) => c.parentId === null)
    .map((c) => ({ ...c, sous: toutes.filter((s) => s.parentId === c.id) }));
}

export function creerCategorie(base, { nom, type, parentId = null, icone = null }) {
  return base.ecrire('INSERT INTO categorie (nom, type, parent_id, icone) VALUES (?, ?, ?, ?)', [nom, type, parentId, icone]);
}

export function modifierCategorie(base, id, { nom, icone }) {
  base.ecrire('UPDATE categorie SET nom = ?, icone = ? WHERE id = ?', [nom, icone, id]);
}

// Une catégorie utilisée par des opérations (elle ou une de ses sous-catégories) ne peut pas être supprimée (D22).
export function categorieUtilisee(base, id) {
  return base.lire(
    `SELECT 1 FROM operation WHERE categorie_id = ?
       OR categorie_id IN (SELECT id FROM categorie WHERE parent_id = ?)
     UNION SELECT 1 FROM recurrente WHERE categorie_id = ?
       OR categorie_id IN (SELECT id FROM categorie WHERE parent_id = ?) LIMIT 1`, [id, id, id, id]
  ).length > 0;
}

// Supprime la catégorie et ses sous-catégories.
export function supprimerCategorie(base, id) {
  base.ecrire('DELETE FROM categorie WHERE id = ?', [id]);
}

// --- Rangement des catégories (D71) ---
// Deux niveaux seulement (D5) : la catégorie déplacée et ses sous-catégories vont côte à côte sous la destination.
// Un budget qui suivait la catégorie déplacée suit aussi ses anciennes sous-catégories : il compte les mêmes dépenses.

// Destinations possibles, par ordre alphabétique : les autres grandes catégories du même type (sauf le parent actuel).
// `aucune` : la catégorie peut devenir grande catégorie (c'est une sous-catégorie).
export function destinationsDeplacement(base, categorie) {
  return {
    aucune: categorie.parentId !== null,
    categories: listerCategories(base, categorie.type).filter((c) => c.id !== categorie.id && c.id !== categorie.parentId),
  };
}

// Ce que le déplacement de `id` vers `versId` (null = « Aucune ») changerait, sans rien changer :
// { erreur } si c'est impossible, sinon { categorie, vers, deplacees, budgets } (budgets dont le contenu change, nommés).
export function apercuDeplacement(base, id, versId) {
  const toutes = base.lire('SELECT id, nom, type, parent_id AS parentId FROM categorie');
  const parId = new Map(toutes.map((c) => [c.id, c]));
  const categorie = parId.get(id);
  const vers = versId === null ? null : parId.get(versId);
  if (!categorie) return { erreur: "Cette catégorie n'existe plus." };
  if (vers && (vers.type !== categorie.type || vers.parentId !== null || vers.id === id)) {
    return { erreur: 'Cette destination ne convient pas.' };
  }
  const sous = toutes.filter((c) => c.parentId === id).sort(parNom);
  if (!vers && (categorie.parentId === null || sous.length)) return { erreur: 'Cette catégorie est déjà une grande catégorie.' };
  if (vers && categorie.parentId === vers.id) return { erreur: `« ${categorie.nom} » est déjà rangée sous « ${vers.nom} ».` };

  // Noms en double sous la destination (ou parmi les grandes catégories pour « Aucune ») : refus.
  const deplacees = [categorie, ...sous];
  const voisines = toutes.filter((c) => c.type === categorie.type && c.parentId === (vers?.id ?? null) && c.id !== id);
  const vus = new Map(voisines.map((c) => [cleNom(c.nom), c.nom]));
  for (const c of deplacees) {
    if (vus.has(cleNom(c.nom))) {
      return {
        erreur: vers
          ? `« ${vers.nom} » a déjà une sous-catégorie « ${vus.get(cleNom(c.nom))} » : renomme l'une des deux avant de déplacer.`
          : `Il existe déjà une grande catégorie « ${vus.get(cleNom(c.nom))} » : renomme l'une des deux avant de déplacer.`,
      };
    }
    vus.set(cleNom(c.nom), c.nom);
  }

  // Catégories comptées par chaque budget (une catégorie suivie inclut ses sous-catégories), avant et après.
  const ids = new Set(deplacees.map((c) => c.id));
  const parentApres = (c) => (ids.has(c.id) ? (vers?.id ?? null) : c.parentId);
  const comptees = (liens, parent) => new Set(toutes.filter((c) => liens.includes(c.id) || liens.includes(parent(c))).map((c) => c.id));
  const budgets = listerBudgets(base).filter((b) => {
    const avant = comptees(b.categorieIds, (c) => c.parentId);
    const liensApres = b.categorieIds.includes(id) ? [...b.categorieIds, ...sous.map((s) => s.id)] : b.categorieIds;
    const apres = comptees(liensApres, parentApres);
    return avant.size !== apres.size || [...avant].some((c) => !apres.has(c));
  }).map((b) => b.nom);
  return { categorie, vers, deplacees, budgets };
}

// Déplace la catégorie `id` sous `versId` (null = elle devient grande catégorie), en une seule fois.
// Opérations, récurrentes et exclusions gardent leur catégorie. Lève une erreur (message) si c'est impossible.
export function deplacerCategorie(base, id, versId) {
  base.lot(() => {
    const apercu = apercuDeplacement(base, id, versId);
    if (apercu.erreur) throw new Error(apercu.erreur);
    const sous = apercu.deplacees.slice(1).map((c) => c.id);
    for (const { budgetId } of base.lire('SELECT budget_id AS budgetId FROM budget_categorie WHERE categorie_id = ?', [id])) {
      for (const s of sous) base.ecrire('INSERT OR IGNORE INTO budget_categorie (budget_id, categorie_id) VALUES (?, ?)', [budgetId, s]);
    }
    base.ecrire('UPDATE categorie SET parent_id = ? WHERE parent_id = ?', [versId, id]);
    base.ecrire('UPDATE categorie SET parent_id = ? WHERE id = ?', [versId, id]);
  });
}

// --- Opérations ---

const CHAMPS_OPERATION = `
  o.id, o.type, o.montant, o.date, o.note, o.masquee,
  o.porte_monnaie_id AS porteMonnaieId, p.nom AS porteMonnaie,
  o.vers_porte_monnaie_id AS versPorteMonnaieId, vers.nom AS versPorteMonnaie,
  o.categorie_id AS categorieId, c.nom AS categorie, c.icone AS icone, c.parent_id AS categorieParentId, parent.nom AS categorieParent`;

const JOINTURES_OPERATION = `
  FROM operation o
  JOIN porte_monnaie p ON p.id = o.porte_monnaie_id
  LEFT JOIN porte_monnaie vers ON vers.id = o.vers_porte_monnaie_id
  LEFT JOIN categorie c ON c.id = o.categorie_id
  LEFT JOIN categorie parent ON parent.id = c.parent_id`;

// type : 'depense', 'revenu' ou 'transfert' (sans catégorie, avec un porte-monnaie d'arrivée).
function valeursOperation({ type, montant, categorieId = null, porteMonnaieId, versPorteMonnaieId = null, date, note = '' }) {
  const transfert = type === 'transfert';
  return [type, montant, transfert ? null : categorieId, porteMonnaieId, transfert ? versPorteMonnaieId : null, date, note];
}

export function creerOperation(base, operation) {
  return base.ecrire(
    `INSERT INTO operation (type, montant, categorie_id, porte_monnaie_id, vers_porte_monnaie_id, date, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)`, valeursOperation(operation)
  );
}

export function modifierOperation(base, id, operation) {
  base.ecrire(
    `UPDATE operation SET type = ?, montant = ?, categorie_id = ?, porte_monnaie_id = ?,
       vers_porte_monnaie_id = ?, date = ?, note = ?
     WHERE id = ?`, [...valeursOperation(operation), id]
  );
}

// « Masquer » ou « Réafficher » (D60). Une copie ou une nouvelle opération n'est jamais masquée.
export function masquerOperation(base, id, masquee) {
  base.ecrire('UPDATE operation SET masquee = ? WHERE id = ?', [masquee ? 1 : 0, id]);
}

const lireOperation = (o) => ({ ...o, masquee: o.masquee === 1 });

export function supprimerOperation(base, id) {
  base.ecrire('DELETE FROM operation WHERE id = ?', [id]);
}

// --- Actions groupées (D69) ---
// Dépenses et revenus seulement ; tout ou rien, avec un seul enregistrement (donc une seule sauvegarde).

const GROUPABLE = "id = ? AND type IN ('depense', 'revenu')";

// Change la catégorie, le compte et/ou la date des opérations `ids` ; ce qui n'est pas fourni ne bouge pas.
// La catégorie doit être du même type (dépense ou revenu) que toutes les opérations, sinon rien ne change.
export function modifierOperations(base, ids, { categorieId, porteMonnaieId, date }) {
  const champs = Object.entries({ categorie_id: categorieId, porte_monnaie_id: porteMonnaieId, date })
    .filter(([, valeur]) => valeur !== undefined);
  if (champs.length === 0 || ids.length === 0) return;
  base.lot(() => {
    const type = categorieId === undefined ? null : base.lire('SELECT type FROM categorie WHERE id = ?', [categorieId])[0]?.type;
    for (const id of ids) {
      if (categorieId !== undefined && base.lire(`SELECT 1 FROM operation WHERE ${GROUPABLE} AND type <> ?`, [id, type ?? '']).length) {
        throw new Error("La catégorie ne correspond pas au type de l'opération.");
      }
      base.ecrire(`UPDATE operation SET ${champs.map(([champ]) => `${champ} = ?`).join(', ')} WHERE ${GROUPABLE}`,
        [...champs.map(([, valeur]) => valeur), id]);
    }
  });
}

export function supprimerOperations(base, ids) {
  if (ids.length === 0) return;
  base.lot(() => {
    for (const id of ids) base.ecrire(`DELETE FROM operation WHERE ${GROUPABLE}`, [id]);
  });
}

// --- Budgets (D9) ---

export function listerBudgets(base) {
  const liens = base.lire('SELECT budget_id AS budgetId, categorie_id AS categorieId FROM budget_categorie');
  return base.lire('SELECT id, nom, maximum, jour_depart AS jourDepart, icone FROM budget').sort(parNom)
    .map((b) => ({ ...b, categorieIds: liens.filter((l) => l.budgetId === b.id).map((l) => l.categorieId) }));
}

function lierCategories(base, budgetId, categorieIds) {
  base.ecrire('DELETE FROM budget_categorie WHERE budget_id = ?', [budgetId]);
  for (const id of categorieIds) {
    base.ecrire('INSERT INTO budget_categorie (budget_id, categorie_id) VALUES (?, ?)', [budgetId, id]);
  }
}

export function creerBudget(base, { nom, maximum, jourDepart = 1, categorieIds, icone = null }) {
  return base.lot(() => {
    const id = base.ecrire('INSERT INTO budget (nom, maximum, jour_depart, icone) VALUES (?, ?, ?, ?)', [nom, maximum, jourDepart, icone]);
    lierCategories(base, id, categorieIds);
    return id;
  });
}

export function modifierBudget(base, id, { nom, maximum, jourDepart, categorieIds, icone = null }) {
  base.lot(() => {
    base.ecrire('UPDATE budget SET nom = ?, maximum = ?, jour_depart = ?, icone = ? WHERE id = ?', [nom, maximum, jourDepart, icone, id]);
    lierCategories(base, id, categorieIds);
  });
}

export function supprimerBudget(base, id) {
  base.ecrire('DELETE FROM budget WHERE id = ?', [id]);
}

// Dépenses de la période dans les catégories du budget (et leurs sous-catégories), avec `exclue`.
// Seules les dépenses des comptes « dans mon quotidien » comptent (D61).
export function depensesDuBudget(base, budgetId, { debut, fin }) {
  return base.lire(
    `SELECT ${CHAMPS_OPERATION},
            EXISTS (SELECT 1 FROM budget_exclusion e WHERE e.budget_id = ? AND e.operation_id = o.id) AS exclue
     ${JOINTURES_OPERATION}
     WHERE o.type = 'depense' AND o.date >= ? AND o.date <= ? AND p.quotidien = 1
       AND (o.categorie_id IN (SELECT categorie_id FROM budget_categorie WHERE budget_id = ?)
            OR c.parent_id IN (SELECT categorie_id FROM budget_categorie WHERE budget_id = ?))
     ORDER BY o.date DESC, o.id DESC`, [budgetId, debut, fin, budgetId, budgetId]
  ).map((o) => ({ ...lireOperation(o), exclue: o.exclue === 1 }));
}

// Exclut une dépense du calcul d'un budget, ou l'y remet.
export function exclureDuBudget(base, budgetId, operationId, exclue) {
  base.ecrire(exclue
    ? 'INSERT OR IGNORE INTO budget_exclusion (budget_id, operation_id) VALUES (?, ?)'
    : 'DELETE FROM budget_exclusion WHERE budget_id = ? AND operation_id = ?', [budgetId, operationId]);
}

// Récurrentes de dépense des catégories du budget (sous-catégories comprises), pas encore validées pour le mois
// de leur date prévue, et dont cette date tombe dans la période — même si elle est déjà passée (D52).
export function recurrentesDuBudget(base, budget, periode) {
  const suivie = (r) => r.type === 'depense' && r.quotidien
    && (budget.categorieIds.includes(r.categorieId) || budget.categorieIds.includes(r.categorieParentId));
  const aValider = new Map(); // mois → identifiants pas encore validés
  const estAValider = (id, mois) => {
    if (!aValider.has(mois)) aValider.set(mois, new Set(recurrentesAValider(base, mois).map((r) => r.id)));
    return aValider.get(mois).has(id);
  };
  return listerRecurrentes(base).filter(suivie)
    .flatMap((r) => datesPrevuesDansPeriode(r.jour, periode)
      .filter(({ mois }) => estAValider(r.id, mois))
      .map(({ mois, date }) => ({ ...r, mois, date })))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Situation d'un budget sur une période, vue le jour `jour` (D52) : `depenses` jusqu'à ce jour et leur total,
// puis le prévu : dépenses datées plus tard (`aVenir`) et récurrentes à valider (`recurrentes`).
export function situationBudget(base, budget, periode, jour) {
  const { passees, aVenir } = partagerDepenses(depensesDuBudget(base, budget.id, periode), jour);
  const recurrentes = recurrentesDuBudget(base, budget, periode);
  const etat = etatBudget(budget.maximum, passees);
  return {
    periode, depenses: passees, aVenir, recurrentes, ...etat,
    ...etatPrevu(budget.maximum, etat.depense, [...aVenir, ...recurrentes]),
  };
}

// Budgets qui suivent cette dépense (par sa catégorie ou sa catégorie parente), avec `exclue` (D51 : depuis la fiche de l'opération).
export function budgetsDeLOperation(base, operation) {
  if (operation.type !== 'depense') return [];
  return base.lire(
    `SELECT b.id, b.nom,
            EXISTS (SELECT 1 FROM budget_exclusion e WHERE e.budget_id = b.id AND e.operation_id = :o) AS exclue
     FROM budget b
     WHERE EXISTS (SELECT 1 FROM budget_categorie bc
                   WHERE bc.budget_id = b.id
                     AND (bc.categorie_id = :c OR bc.categorie_id = (SELECT parent_id FROM categorie WHERE id = :c)))`,
    { ':o': operation.id, ':c': operation.categorieId }
  ).sort(parNom).map((b) => ({ ...b, exclue: b.exclue === 1 }));
}

// Récurrentes rangées en dépenses et revenus (D54), chacune avec `valideeLe` (date réelle de l'opération
// créée pour le mois `mois`, ou null si elle est à valider), et le total par mois de chaque groupe.
export function recurrentesDuMois(base, mois) {
  const validees = new Map(base.lire(
    `SELECT v.recurrente_id AS id, o.date FROM recurrente_validation v
     JOIN operation o ON o.id = v.operation_id WHERE v.mois = ?`, [mois]
  ).map((v) => [v.id, v.date]));
  const toutes = listerRecurrentes(base).map((r) => ({ ...r, valideeLe: validees.get(r.id) ?? null }));
  const groupe = (type) => {
    const liste = toutes.filter((r) => r.type === type);
    return { liste, total: liste.reduce((somme, r) => somme + r.montant, 0) };
  };
  return { depenses: groupe('depense'), revenus: groupe('revenu') };
}

// Résumés du bloc « Gérer » de l'onglet Comptes (D54) : catégories, récurrentes (dont à valider ce mois-ci)
// et argent qu'on me doit encore.
export function resumesGerer(base, mois) {
  return {
    categories: base.lire('SELECT COUNT(*) AS n FROM categorie')[0].n,
    recurrentes: listerRecurrentes(base).length,
    aValider: recurrentesAValider(base, mois).length,
    onMeDoit: listerPrets(base).reduce((somme, p) => somme + p.resteDu, 0),
  };
}

// --- Récurrentes (D10) ---

export function listerRecurrentes(base) {
  return base.lire(
    `SELECT r.id, r.type, r.montant, r.jour, r.note,
            r.categorie_id AS categorieId, c.nom AS categorie, c.icone AS icone, c.parent_id AS categorieParentId,
            parent.nom AS categorieParent,
            r.porte_monnaie_id AS porteMonnaieId, p.nom AS porteMonnaie, p.quotidien = 1 AS quotidien
     FROM recurrente r
     JOIN categorie c ON c.id = r.categorie_id
     LEFT JOIN categorie parent ON parent.id = c.parent_id
     JOIN porte_monnaie p ON p.id = r.porte_monnaie_id
     ORDER BY r.jour, c.nom`
  ).map((r) => ({ ...r, quotidien: r.quotidien === 1 }));
}

const valeursRecurrente = ({ type, montant, categorieId, porteMonnaieId, jour, note = '' }) =>
  [type, montant, categorieId, porteMonnaieId, jour, note];

export function creerRecurrente(base, recurrente) {
  return base.ecrire(
    `INSERT INTO recurrente (type, montant, categorie_id, porte_monnaie_id, jour, note)
     VALUES (?, ?, ?, ?, ?, ?)`, valeursRecurrente(recurrente)
  );
}

export function modifierRecurrente(base, id, recurrente) {
  base.ecrire(
    `UPDATE recurrente SET type = ?, montant = ?, categorie_id = ?, porte_monnaie_id = ?, jour = ?, note = ?
     WHERE id = ?`, [...valeursRecurrente(recurrente), id]
  );
}

// Les opérations déjà validées restent dans la liste.
export function supprimerRecurrente(base, id) {
  base.ecrire('DELETE FROM recurrente WHERE id = ?', [id]);
}

// Récurrentes pas encore validées pour le mois `mois` (« AAAA-MM »).
export function recurrentesAValider(base, mois) {
  const validees = new Set(base.lire('SELECT recurrente_id AS id FROM recurrente_validation WHERE mois = ?', [mois]).map((v) => v.id));
  return listerRecurrentes(base).filter((r) => !validees.has(r.id));
}

// Valider = créer l'opération à la date réelle d'encaissement ; c'est seulement là que le solde change.
export function validerRecurrente(base, recurrente, mois, date) {
  return base.lot(() => {
    const operationId = creerOperation(base, {
      type: recurrente.type, montant: recurrente.montant, categorieId: recurrente.categorieId,
      porteMonnaieId: recurrente.porteMonnaieId, date, note: recurrente.note,
    });
    base.ecrire('INSERT INTO recurrente_validation (recurrente_id, mois, operation_id) VALUES (?, ?, ?)',
      [recurrente.id, mois, operationId]);
    return operationId;
  });
}

// --- Prêts (D8, D28) ---

// Prêts avec leurs remboursements et le reste dû ; ceux encore dus d'abord, puis les plus récents.
export function listerPrets(base) {
  const remboursements = base.lire(
    `SELECT r.id, r.pret_id AS pretId, r.montant, r.date, r.porte_monnaie_id AS porteMonnaieId, p.nom AS porteMonnaie
     FROM remboursement r JOIN porte_monnaie p ON p.id = r.porte_monnaie_id
     ORDER BY r.date DESC, r.id DESC`
  );
  return base.lire(
    `SELECT pr.id, pr.personne, pr.montant, pr.date, pr.note, pr.porte_monnaie_id AS porteMonnaieId, p.nom AS porteMonnaie,
            pr.compte_solde AS compteSolde
     FROM pret pr JOIN porte_monnaie p ON p.id = pr.porte_monnaie_id`
  ).map(({ compteSolde, ...pr }) => {
    const siens = remboursements.filter((r) => r.pretId === pr.id);
    const rembourse = siens.reduce((somme, r) => somme + r.montant, 0);
    return { ...pr, compteSolde: compteSolde === 1, remboursements: siens, rembourse, resteDu: pr.montant - rembourse };
  }).sort((a, b) => (a.resteDu === 0) - (b.resteDu === 0) || b.date.localeCompare(a.date) || b.id - a.id);
}

// compteSolde (D34) : faux par défaut, le prêt n'est qu'un pense-bête ; vrai, il suit D28.
const valeursPret = ({ personne, montant, date, porteMonnaieId, note = '', compteSolde = false }) =>
  [personne, montant, date, porteMonnaieId, note, compteSolde ? 1 : 0];

export function creerPret(base, pret) {
  return base.ecrire('INSERT INTO pret (personne, montant, date, porte_monnaie_id, note, compte_solde) VALUES (?, ?, ?, ?, ?, ?)', valeursPret(pret));
}

export function modifierPret(base, id, pret) {
  base.ecrire('UPDATE pret SET personne = ?, montant = ?, date = ?, porte_monnaie_id = ?, note = ?, compte_solde = ? WHERE id = ?', [...valeursPret(pret), id]);
}

// Supprime le prêt et ses remboursements : les soldes reviennent comme avant le prêt.
export function supprimerPret(base, id) {
  base.ecrire('DELETE FROM pret WHERE id = ?', [id]);
}

export function ajouterRemboursement(base, pretId, { montant, date, porteMonnaieId }) {
  return base.ecrire('INSERT INTO remboursement (pret_id, montant, date, porte_monnaie_id) VALUES (?, ?, ?, ?)',
    [pretId, montant, date, porteMonnaieId]);
}

export function supprimerRemboursement(base, id) {
  base.ecrire('DELETE FROM remboursement WHERE id = ?', [id]);
}

// --- Graphiques (D11) ---

// Dépenses de la période par catégorie (une sous-catégorie compte dans sa catégorie), les plus grosses d'abord.
// Comptes « dans mon quotidien » seulement (D61).
export function depensesParCategorie(base, { debut, fin }) {
  return base.lire(
    `SELECT COALESCE(parent.id, c.id) AS id, COALESCE(parent.nom, c.nom) AS nom,
            COALESCE(parent.icone, c.icone) AS icone, SUM(o.montant) AS montant
     FROM operation o
     JOIN categorie c ON c.id = o.categorie_id
     LEFT JOIN categorie parent ON parent.id = c.parent_id
     JOIN porte_monnaie p ON p.id = o.porte_monnaie_id
     WHERE o.type = 'depense' AND o.date >= ? AND o.date <= ? AND o.masquee = 0 AND p.quotidien = 1
     GROUP BY COALESCE(parent.id, c.id)
     ORDER BY montant DESC`, [debut, fin]
  );
}

// Solde du quotidien le soir du jour `date` (D61) : comptes « dans mon quotidien » seulement, prêts comptés
// dans le solde compris (D28, D34). Un transfert vers l'épargne le fait baisser sans être une dépense.
export function soldeTotalAu(base, date) {
  return listerPorteMonnaie(base, date).filter((p) => p.quotidien).reduce((somme, p) => somme + p.solde, 0);
}

// --- Import (D26) ---

// Importe des opérations { type, montant, categorie, porteMonnaie, date, note } en une seule fois.
// Porte-monnaie et catégories sont retrouvés par leur nom, ou créés. Une opération déjà présente
// n'est pas ajoutée une seconde fois (les doubles réels du fichier sont gardés).
export function importerOperations(base, operations) {
  return base.lot(() => {
    const resume = { operations: 0, dejaPresentes: 0, porteMonnaieCrees: 0, categoriesCreees: 0, porteMonnaie: new Set() };
    const porteMonnaie = new Map(base.lire('SELECT id, nom FROM porte_monnaie').map((p) => [cleNom(p.nom), p.id]));
    // Catégories existantes : par (type, parent, nom), et par nom seul pour celles sans correspondance.
    const categories = new Map();
    const parNomSeul = new Map();
    const lignesCategories = base.lire('SELECT id, nom, type, parent_id AS parentId FROM categorie');
    const nomParId = new Map(lignesCategories.map((c) => [c.id, c.nom]));
    for (const c of lignesCategories) {
      categories.set(`${c.type}/${c.parentId ? cleNom(nomParId.get(c.parentId)) : ''}/${cleNom(c.nom)}`, c.id);
      if (!parNomSeul.has(c.type + cleNom(c.nom))) parNomSeul.set(c.type + cleNom(c.nom), c.id);
    }

    function idPorteMonnaie(nom) {
      if (!porteMonnaie.has(cleNom(nom))) {
        porteMonnaie.set(cleNom(nom), creerPorteMonnaie(base, { nom, soldeDepart: 0 }));
        resume.porteMonnaieCrees++;
      }
      return porteMonnaie.get(cleNom(nom));
    }

    function creer(nom, type, parent, parentId, icone) {
      const cle = `${type}/${parent ? cleNom(parent) : ''}/${cleNom(nom)}`;
      if (!categories.has(cle)) {
        categories.set(cle, creerCategorie(base, { nom, type, parentId, icone: icone ?? null }));
        resume.categoriesCreees++;
      }
      return categories.get(cle);
    }

    // Avec une correspondance (D43) : catégorie rangée sous son parent, créés au besoin avec leur icône.
    // Sans correspondance : retrouvée par son nom, sinon créée au premier niveau (D26).
    function idCategorie(o) {
      const { categorie: nom, type, categorieParent: parent, categorieIcone: icone } = o;
      if (!parent && !icone) return parNomSeul.get(type + cleNom(nom)) ?? creer(nom, type, null, null, null);
      const parentId = parent ? creer(parent, type, null, null, PARENTS_IMPORT[parent]) : null;
      return creer(nom, type, parent, parentId, icone);
    }

    // Nombre d'opérations déjà en base pour chaque contenu identique. La catégorie y est reconnue à son nom,
    // pas à son rangement : une catégorie déplacée (D71) ne fait pas réimporter ses opérations. La catégorie
    // n'est cherchée ou créée que pour une opération vraiment ajoutée.
    const signature = (o) => [o.type, o.montant, cleNom(o.categorie ?? ''), o.porteMonnaieId, o.date, o.note].join('|');
    const presentes = new Map();
    for (const o of base.lire(`SELECT o.type, o.montant, c.nom AS categorie, o.porte_monnaie_id AS porteMonnaieId, o.date, o.note
                               FROM operation o LEFT JOIN categorie c ON c.id = o.categorie_id WHERE o.type != 'transfert'`)) {
      presentes.set(signature(o), (presentes.get(signature(o)) ?? 0) + 1);
    }

    for (const o of operations) {
      const valeurs = {
        type: o.type, montant: o.montant, date: o.date, note: o.note,
        porteMonnaieId: idPorteMonnaie(o.porteMonnaie),
      };
      resume.porteMonnaie.add(valeurs.porteMonnaieId);
      const s = signature({ ...valeurs, categorie: o.categorie });
      if (presentes.get(s) > 0) {
        presentes.set(s, presentes.get(s) - 1);
        resume.dejaPresentes++;
      } else {
        creerOperation(base, { ...valeurs, categorieId: idCategorie(o) });
        resume.operations++;
      }
    }
    return { ...resume, porteMonnaie: resume.porteMonnaie.size };
  });
}

// Opérations les plus récentes d'abord ; filtres facultatifs : porte-monnaie, période.
// `quotidien` (D61), sans compte choisi : seulement les opérations d'un compte « dans mon quotidien »
// (un transfert entre le quotidien et l'épargne en fait partie).
export function listerOperations(base, { porteMonnaieId = null, debut = null, fin = null, quotidien = false } = {}) {
  const conditions = [];
  const params = [];
  if (porteMonnaieId !== null) {
    conditions.push('(o.porte_monnaie_id = ? OR o.vers_porte_monnaie_id = ?)');
    params.push(porteMonnaieId, porteMonnaieId);
  } else if (quotidien) {
    conditions.push('(p.quotidien = 1 OR vers.quotidien = 1)');
  }
  if (debut) { conditions.push('o.date >= ?'); params.push(debut); }
  if (fin) { conditions.push('o.date <= ?'); params.push(fin); }
  const ou = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return base.lire(`SELECT ${CHAMPS_OPERATION} ${JOINTURES_OPERATION} ${ou} ORDER BY o.date DESC, o.id DESC`, params)
    .map(lireOperation);
}

// Le téléphone contient-il déjà des données saisies ou importées ? (restauration, critère 14.6)
export function contientDonnees(base) {
  const [{ n }] = base.lire(
    `SELECT (SELECT COUNT(*) FROM porte_monnaie) + (SELECT COUNT(*) FROM operation)
          + (SELECT COUNT(*) FROM budget) + (SELECT COUNT(*) FROM recurrente) + (SELECT COUNT(*) FROM pret) AS n`
  );
  return n > 0;
}

// --- Saisie à mémoire (D46) ---

const simple = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Catégorie la plus utilisée pour ce montant exact, si le montant est récurrent (au moins 2 fois).
export function categorieHabituelle(base, type, montant) {
  const [ligne] = base.lire(
    `SELECT categorie_id AS categorieId, COUNT(*) AS n FROM operation
     WHERE type = ? AND montant = ? AND categorie_id IS NOT NULL
     GROUP BY categorie_id ORDER BY n DESC, MAX(id) DESC LIMIT 1`, [type, montant]
  );
  return ligne && ligne.n >= 2 ? ligne.categorieId : null;
}

// Notes déjà utilisées qui correspondent à ce qu'on tape (début de la note d'abord), avec leur catégorie habituelle.
export function suggestionsNotes(base, type, texte, max = 5) {
  const cherche = simple(texte);
  if (cherche.length < 2) return [];
  const lignes = base.lire(
    `SELECT note, categorie_id AS categorieId, COUNT(*) AS n FROM operation
     WHERE type = ? AND note <> '' AND categorie_id IS NOT NULL
     GROUP BY note, categorie_id ORDER BY n DESC`, [type]
  );
  const parNote = new Map();
  for (const l of lignes) {
    const cle = simple(l.note);
    if (!cle.includes(cherche) || cle === cherche) continue;
    const deja = parNote.get(l.note);
    if (!deja) parNote.set(l.note, { note: l.note, categorieId: l.categorieId, n: l.n, debut: cle.startsWith(cherche) });
    else deja.n += l.n;
  }
  return [...parNote.values()].sort((a, b) => Number(b.debut) - Number(a.debut) || b.n - a.n).slice(0, max);
}

// --- Mode démonstration (bloc E0) ---

// Remplit une base neuve, en mémoire, avec des données d'essai datées autour d'aujourd'hui :
// 2 comptes du quotidien et un livret hors quotidien (D61), 3 mois d'opérations, 2 budgets dont un dépassé, 2 récurrentes à valider,
// une dépense datée plus tard et 2 prêts dont un remboursé. Ne touche jamais aux vraies données.
export function remplirDemonstration(base, aujourdhuiJour) {
  const T = aujourdhuiJour;
  const debutMois = T.slice(0, 8) + '01';
  const ceMois = (k) => { const d = decaler(T, -k); return d < debutMois ? debutMois : d; };
  const moisPasse = (m, jour) => decalerMois(debutMois, -m).slice(0, 8) + String(jour).padStart(2, '0');
  const cat = (nom) => base.lire('SELECT id FROM categorie WHERE nom = ?', [nom])[0].id;

  {
    const courant = creerPorteMonnaie(base, { nom: 'Compte courant', soldeDepart: 150000 });
    const epargne = creerPorteMonnaie(base, { nom: 'Épargne', soldeDepart: 200000 });
    const op = (type, montant, categorie, date, note, compte = courant) =>
      creerOperation(base, { type, montant, categorieId: categorie ? cat(categorie) : null, porteMonnaieId: compte, date, note });

    // Deux mois passés : salaire, loyer, courses, sorties.
    for (const m of [2, 1]) {
      op('revenu', 180000, 'Salaire', moisPasse(m, 1), 'Salaire');
      op('depense', 65000, 'Loyer', moisPasse(m, 5), 'Loyer');
      op('depense', 11800, 'Courses', moisPasse(m, 8), 'Carrefour');
      op('depense', 9400, 'Courses', moisPasse(m, 15), 'Lidl');
      op('depense', 12900, 'Courses', moisPasse(m, 22), 'Leclerc');
      op('depense', 5200, 'Restaurant', moisPasse(m, 12), 'Pizzeria');
      op('depense', 6100, 'Carburant', moisPasse(m, 18), 'Total');
      op('depense', 2990, 'Sport', moisPasse(m, 10), 'Salle de sport');
      op('depense', 2400, 'Sorties', moisPasse(m, 20), 'Cinéma');
    }
    creerOperation(base, { type: 'transfert', montant: 20000, porteMonnaieId: courant, versPorteMonnaieId: epargne, date: moisPasse(1, 25), note: 'Épargne du mois' });

    // Ce mois-ci : budget Courses dépassé, budget Loisirs avec du prévu.
    const salaire = creerRecurrente(base, { type: 'revenu', montant: 180000, categorieId: cat('Salaire'), porteMonnaieId: courant, jour: 1, note: 'Salaire' });
    validerRecurrente(base, listerRecurrentes(base).find((r) => r.id === salaire), T.slice(0, 7), debutMois);
    op('depense', 8420, 'Courses', ceMois(0), 'Carrefour');
    op('depense', 14500, 'Courses', ceMois(3), 'Leclerc');
    op('depense', 12800, 'Courses', ceMois(5), 'Lidl');
    op('depense', 6600, 'Courses', ceMois(7), 'Biocoop');
    const cadeau = op('depense', 5000, 'Courses', ceMois(9), 'Repas anniversaire');
    op('depense', 4200, 'Restaurant', ceMois(2), 'Pizzeria');
    op('depense', 6500, 'Carburant', ceMois(4), 'Total');
    op('depense', 1400, 'Sorties', ceMois(1), 'Cinéma');
    op('depense', 3000, 'Jeux', ceMois(6), 'Jeu vidéo');
    creerOperation(base, { type: 'transfert', montant: 15000, porteMonnaieId: courant, versPorteMonnaieId: epargne, date: ceMois(8), note: '' });
    // Une dépense datée plus tard (après-demain).
    const apresDemain = decaler(T, 2);
    op('depense', 3500, 'Sorties', apresDemain, 'Concert');

    // Deux récurrentes à valider ce mois-ci.
    creerRecurrente(base, { type: 'depense', montant: 65000, categorieId: cat('Loyer'), porteMonnaieId: courant, jour: 5, note: 'Loyer' });
    const jourSalle = Math.min(28, Number(T.slice(8)) + 1);
    creerRecurrente(base, { type: 'depense', montant: 2990, categorieId: cat('Sport'), porteMonnaieId: courant, jour: jourSalle, note: 'Salle de sport' });

    // Budgets.
    const courses = creerBudget(base, { nom: 'Courses', maximum: 40000, jourDepart: 1, categorieIds: [cat('Courses')], icone: 'shopping-cart' });
    // Les deux derniers jours du mois, « après-demain » sort du mois : le budget Loisirs repart alors le 15,
    // pour que sa partie « Prévu » reste visible quelle que soit la date de la démonstration.
    const jourLoisirs = moisDe(apresDemain) === moisDe(T) ? 1 : 15;
    creerBudget(base, { nom: 'Loisirs', maximum: 15000, jourDepart: jourLoisirs, categorieIds: [cat('Loisirs')], icone: 'party' });
    exclureDuBudget(base, courses, cadeau, true);

    // Épargne et placements (D61) : un livret hors quotidien, alimenté par un transfert, et sa valeur mise à jour.
    const livret = creerPorteMonnaie(base, { nom: 'Livret A', soldeDepart: 500000, quotidien: false });
    creerOperation(base, { type: 'transfert', montant: 10000, porteMonnaieId: courant, versPorteMonnaieId: livret, date: ceMois(11), note: 'Mise de côté' });
    mettreAJourValeur(base, livret, 512500, ceMois(0));

    // Prêts : un en cours (pour mémoire), un remboursé.
    const julien = creerPret(base, { personne: 'Julien', montant: 20000, date: moisPasse(1, 14), porteMonnaieId: courant, note: 'Billets de train' });
    ajouterRemboursement(base, julien, { montant: 5000, date: ceMois(10), porteMonnaieId: courant });
    const marie = creerPret(base, { personne: 'Marie', montant: 8000, date: moisPasse(2, 20), porteMonnaieId: courant, note: '' });
    ajouterRemboursement(base, marie, { montant: 3000, date: moisPasse(1, 3), porteMonnaieId: courant });
    ajouterRemboursement(base, marie, { montant: 5000, date: ceMois(12), porteMonnaieId: courant });
  }
}
