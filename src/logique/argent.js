// Montants : stockés en centimes, affichés au format français.

const FORMAT = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', useGrouping: 'always' });

// L'espace fine des milliers (U+202F) est quasi invisible en Manrope : on met une espace insécable.
export function formaterEuros(centimes) {
  return FORMAT.format(centimes / 100).replace(/ /g, ' ');
}

// « 12,5 », « -1 234,56 », « 12.50 € » → centimes ; null si la saisie n'est pas un montant.
export function lireMontant(texte) {
  const propre = String(texte).replace(/[\s  €]/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d{1,2})?$/.test(propre)) return null;
  return Math.round(Number(propre) * 100);
}

// Calculatrice (D58) : un calcul avec + − × ÷ (× et ÷ d'abord) ou un montant seul.
const SIGNES = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', x: '*', X: '*', '/': '/', '÷': '/' };
const ILLISIBLE = 'Indique un montant, par exemple 12,50.';
const INCOMPLET = 'Calcul incomplet : termine-le, par exemple 3+2.';

const nettoyer = (texte) => String(texte).replace(/[\s€]/g, '').replace(/=$/, '');

// Vrai si le texte contient un calcul (un signe ailleurs qu'en tête d'un montant négatif).
export const estUnCalcul = (texte) => /[+\-−–*×xX/÷]/.test(nettoyer(texte).slice(1)) || /^[+*×xX/÷]|=\s*$/.test(String(texte).trim());

// → { centimes } (strictement positif, arrondi au centime) ou { erreur } (message à afficher).
export function calculerMontant(texte) {
  let reste = nettoyer(texte);
  const termes = []; // somme finale ; × et ÷ s'appliquent au dernier terme dès leur lecture.
  let signe = '+';
  if (reste.startsWith('-') || reste.startsWith('−')) { signe = '-'; reste = reste.slice(1); }
  for (;;) {
    const nombre = reste.match(/^\d+([.,]\d{1,2})?/);
    if (!nombre) return { erreur: reste === '' && nettoyer(texte) !== '' ? INCOMPLET : ILLISIBLE };
    const valeur = Number(nombre[0].replace(',', '.'));
    if (signe === '+') termes.push(valeur);
    else if (signe === '-') termes.push(-valeur);
    else if (signe === '*') termes[termes.length - 1] *= valeur;
    else if (valeur === 0) return { erreur: 'Impossible de diviser par zéro.' };
    else termes[termes.length - 1] /= valeur;
    reste = reste.slice(nombre[0].length);
    if (reste === '') break;
    signe = SIGNES[reste[0]];
    if (!signe) return { erreur: ILLISIBLE };
    reste = reste.slice(1);
  }
  // Le passage par toFixed efface les poussières du calcul (1,005 × 100 = 100,4999…).
  const centimes = Math.round(Number((termes.reduce((somme, t) => somme + t, 0) * 100).toFixed(6)));
  if (!Number.isSafeInteger(centimes)) return { erreur: ILLISIBLE };
  if (centimes <= 0) return { erreur: 'Le montant doit être supérieur à zéro.' };
  return { centimes };
}

// Résultat d'un calcul tel qu'il revient dans le champ : « 5 », « 7,50 ».
export function resultatPourSaisie(centimes) {
  return centimes % 100 === 0 ? String(centimes / 100) : montantPourSaisie(centimes);
}

// Centimes → texte modifiable dans un champ (« 1234,5 » → « 1234,50 »).
export function montantPourSaisie(centimes) {
  return (centimes / 100).toFixed(2).replace('.', ',');
}

export function total(porteMonnaie) {
  return porteMonnaie.reduce((somme, p) => somme + p.solde, 0);
}

// Épargne et placements (D61) : le total en grand ne compte que les comptes « dans mon quotidien »,
// le patrimoine additionne le quotidien et l'épargne.
export function totauxComptes(porteMonnaie) {
  const quotidien = total(porteMonnaie.filter((p) => p.quotidien));
  const epargne = total(porteMonnaie.filter((p) => !p.quotidien));
  return { quotidien, epargne, patrimoine: quotidien + epargne };
}

// Mise à jour de la valeur d'un compte (D61) : ni dépense ni revenu.
export const estMiseAJour = (o) => o.type === 'hausse' || o.type === 'baisse';
export const TITRE_MISE_A_JOUR = 'Mise à jour de la valeur';

// Une opération masquée (D60) ou exclue d'un budget (D9) reste affichée mais n'est pas comptée.
export const estComptee = (o) => !o.masquee && !o.exclue;

// Entrées et sorties d'une liste d'opérations (les transferts ne comptent ni dans l'un ni dans l'autre,
// les opérations masquées non plus).
export function entreesSorties(operations) {
  let entrees = 0;
  let sorties = 0;
  for (const o of operations) {
    if (o.masquee) continue;
    if (o.type === 'revenu') entrees += o.montant;
    else if (o.type === 'depense') sorties += o.montant;
  }
  return { entrees, sorties };
}

// Entrées, sorties et variation (entrées − sorties) d'une liste : les trois pastilles du haut de l'onglet Opérations (D50).
export function resumePeriode(operations) {
  const { entrees, sorties } = entreesSorties(operations);
  return { entrees, sorties, variation: entrees - sorties };
}

// État d'un budget : dépensé (dépenses exclues ou masquées non comptées), part du maximum, dépassement.
export function etatBudget(maximum, operations) {
  const depense = operations.reduce((somme, o) => somme + (estComptee(o) ? o.montant : 0), 0);
  return { depense, part: Math.min(depense / maximum, 1), depasse: depense > maximum };
}

// Ce qu'une carte de budget met en avant (D51) : le reste à dépenser, ou le dépassement.
export function resteBudget(maximum, depense) {
  const reste = maximum - depense;
  return { reste, depasse: reste < 0, texte: reste < 0 ? `Dépassé de ${formaterEuros(-reste)}` : `${formaterEuros(reste)} restants` };
}

// Sépare les dépenses d'une période (D52) : jusqu'à `jour` compris elles sont dépensées (comme le solde, D41),
// après elles sont seulement prévues.
export function partagerDepenses(operations, jour) {
  return {
    passees: operations.filter((o) => o.date <= jour),
    aVenir: operations.filter((o) => o.date > jour),
  };
}

// Le prévu d'un budget (D52) : son total (dépenses exclues ou masquées non comptées), ce qui restera ensuite,
// et les deux parts de la barre (dépensé, puis prévu dans la place qui reste).
export function etatPrevu(maximum, depense, elements) {
  const prevu = elements.reduce((somme, o) => somme + (estComptee(o) ? o.montant : 0), 0);
  const reste = maximum - depense - prevu;
  const partDepense = Math.min(depense / maximum, 1);
  return {
    prevu,
    resteApres: reste,
    depasseApres: reste < 0,
    texteApres: reste < 0
      ? `Après le prévu : dépassé de ${formaterEuros(-reste)}`
      : `Après le prévu : ${formaterEuros(reste)} restants`,
    partDepense,
    partPrevu: Math.min(prevu / maximum, 1 - partDepense),
  };
}

// Parts du camembert : les `nb` plus grosses catégories, le reste regroupé dans « Autres catégories ».
export function partsCamembert(categories, nb = 6) {
  const total = categories.reduce((somme, c) => somme + c.montant, 0);
  const gardees = categories.length > nb + 1 ? categories.slice(0, nb) : categories;
  const reste = categories.slice(gardees.length).reduce((somme, c) => somme + c.montant, 0);
  const parts = reste > 0 ? [...gardees, { id: 'autres', nom: 'Autres catégories', icone: null, montant: reste }] : gardees;
  return { total, parts: parts.map((p) => ({ ...p, part: total ? p.montant / total : 0 })) };
}

// Ligne d'opération unique (D48). Titre = note, sinon la catégorie ; dessous = la catégorie
// (ou, sans note, la catégorie parente). Transfert : titre = note, sinon « Transfert » ; dessous = « A → B ».
export function titreOperation(o) {
  if (o.type === 'transfert') return o.note || 'Transfert';
  if (estMiseAJour(o)) return o.note || TITRE_MISE_A_JOUR;
  return o.note || o.categorie || '?';
}

export function detailOperation(o) {
  if (o.type === 'transfert') return `${o.porteMonnaie} → ${o.versPorteMonnaie}`;
  if (estMiseAJour(o)) return o.porteMonnaie;
  return (o.note ? o.categorie : o.categorieParent) ?? '';
}

// Total du jour affiché dans le titre du jour : entrées − sorties ; les transferts ne comptent pas (D48).
export function totalDuJour(operations) {
  const { entrees, sorties } = entreesSorties(operations.filter(estComptee));
  return entrees - sorties;
}

// Regroupe des opérations déjà triées par date en [{ jour, operations }].
export function parJour(operations) {
  const groupes = [];
  for (const o of operations) {
    const dernier = groupes.at(-1);
    if (dernier?.jour === o.date) dernier.operations.push(o);
    else groupes.push({ jour: o.date, operations: [o] });
  }
  return groupes;
}

// Recherche insensible aux majuscules et aux accents, dans la note et la catégorie.
export function rechercher(operations, texte) {
  const simplifier = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const cherche = simplifier(texte.trim());
  if (!cherche) return operations;
  return operations.filter((o) =>
    [o.note, o.categorie, o.categorieParent].some((champ) => simplifier(champ).includes(cherche))
  );
}

// Historique d'un budget (D46) : une ligne par mois, du plus récent au plus ancien, avec l'écart
// au maximum et à la ligne du mois précédent. `mois` = [{ periode, depenses }], plus récent d'abord.
export function historiqueBudget(maximum, mois) {
  return mois.map((m, i) => {
    const { depense } = etatBudget(maximum, m.depenses);
    const avant = mois[i + 1] ? etatBudget(maximum, mois[i + 1].depenses).depense : null;
    return { periode: m.periode, depenses: m.depenses, depense, reste: maximum - depense,
      depasse: depense > maximum, variation: avant === null ? null : depense - avant };
  });
}

// Argent disponible pour répartir les budgets (D46) : solde de départ + salaire + autres lignes.
export function argentDisponible(solde, lignes) {
  const total = lignes.reduce((somme, l) => somme + (l.montant > 0 ? l.montant : 0), solde);
  return total;
}

// Répartition : total des budgets, argent libre restant, et dépassement éventuel.
export function repartitionBudgets(disponible, maximums) {
  const total = maximums.reduce((a, b) => a + b, 0);
  return { total, libre: disponible - total, depasse: total > 0 && total > disponible };
}

// Sélection multiple (D69) : dépenses et revenus se cochent ; ni transfert, ni mise à jour de valeur,
// ni récurrente à valider.
export const selectionnable = (o) => !o.prevue && (o.type === 'depense' || o.type === 'revenu');

// Type commun aux opérations cochées ('depense' ou 'revenu'), null si elles sont mélangées : la catégorie
// ne se change que sur des dépenses seules ou des revenus seuls.
export function typeCommun(operations) {
  const types = new Set(operations.map((o) => o.type));
  return types.size === 1 ? operations[0].type : null;
}

// Opérations d'une catégorie, sous-catégories comprises (D70).
export const deLaCategorie = (operations, id) =>
  operations.filter((o) => o.categorieId === id || o.categorieParentId === id);
