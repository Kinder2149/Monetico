// I2 (D69) : actions groupées sur les opérations cochées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { entreesSorties, selectionnable, typeCommun } from '../src/logique/argent.js';

const SQL = await initSqlJs();
const JOUR = '2026-11-20';
const MOIS = { debut: '2026-11-01', fin: '2026-11-30' };

function preparer() {
  let enregistrements = 0;
  const base = creerBase(new SQL.Database(), () => { enregistrements += 1; });
  const courant = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 100000 });
  const autre = depot.creerPorteMonnaie(base, { nom: 'Joint', soldeDepart: 0 });
  const cat = (nom) => base.lire('SELECT id FROM categorie WHERE nom = ?', [nom])[0].id;
  const courses = cat('Courses');
  const restaurant = cat('Restaurant');
  const salaire = cat('Salaire');
  const op = (type, montant, categorieId, date, note) =>
    depot.creerOperation(base, { type, montant, categorieId, porteMonnaieId: courant, date, note });
  const a = op('depense', 1000, courses, '2026-11-10', 'Lidl');
  const b = op('depense', 2500, courses, '2026-11-12', 'Leclerc');
  const temoin = op('depense', 700, courses, '2026-11-15', 'Biocoop');
  const revenu = op('revenu', 5000, salaire, '2026-11-02', 'Paie');
  const budget = depot.creerBudget(base, { nom: 'Courses', maximum: 10000, categorieIds: [courses] });
  depot.exclureDuBudget(base, budget, b, true);
  const compter = () => enregistrements;
  return { base, courant, autre, courses, restaurant, salaire, a, b, temoin, revenu, compter };
}

const lire = (base, id) => depot.listerOperations(base).find((o) => o.id === id);
const soldes = (base) => Object.fromEntries(depot.listerPorteMonnaie(base, JOUR).map((p) => [p.nom, p.solde]));
const budgetDepense = (base) => depot.situationBudget(base, depot.listerBudgets(base)[0], MOIS, JOUR).depense;
const totaux = (base) => entreesSorties(depot.listerOperations(base, { debut: MOIS.debut, fin: JOUR }));
const exclusions = (base) => base.lire('SELECT operation_id AS id FROM budget_exclusion').map((e) => e.id);

for (const [nom, valeurs, champ] of [
  ['catégorie', (d) => ({ categorieId: d.restaurant }), 'categorieId'],
  ['compte', (d) => ({ porteMonnaieId: d.autre }), 'porteMonnaieId'],
  ['date', () => ({ date: '2026-10-05' }), 'date'],
]) {
  test(`D69 : changer ${nom} modifie les opérations cochées et elles seules, en un enregistrement`, () => {
    const d = preparer();
    const avant = depot.listerOperations(d.base);
    const demande = valeurs(d);
    const n = d.compter();
    depot.modifierOperations(d.base, [d.a, d.b], demande);
    assert.equal(d.compter(), n + 1);
    for (const o of avant) {
      const apres = lire(d.base, o.id);
      const cochee = o.id === d.a || o.id === d.b;
      for (const c of ['type', 'montant', 'note', 'masquee', 'categorieId', 'porteMonnaieId', 'date']) {
        assert.equal(apres[c], cochee && c === champ ? demande[c] : o[c], `${o.note} ${c}`);
      }
    }
    assert.deepEqual(exclusions(d.base), [d.b]);
  });
}

test('D69 : soldes, budgets et totaux justes après changements', () => {
  const d = preparer();
  assert.deepEqual(soldes(d.base), { Courant: 100800, Joint: 0 });
  assert.equal(budgetDepense(d.base), 1700); // b est exclue

  depot.modifierOperations(d.base, [d.a, d.b], { porteMonnaieId: d.autre });
  assert.deepEqual(soldes(d.base), { Courant: 104300, Joint: -3500 });
  assert.equal(budgetDepense(d.base), 1700);

  depot.modifierOperations(d.base, [d.a], { categorieId: d.restaurant });
  assert.equal(budgetDepense(d.base), 700);

  depot.modifierOperations(d.base, [d.temoin], { date: '2026-10-31' });
  assert.equal(budgetDepense(d.base), 0);
  assert.deepEqual(totaux(d.base), { entrees: 5000, sorties: 3500 });
});

test('D69 : supprimer retire les cochées et elles seules, en un enregistrement', () => {
  const d = preparer();
  depot.creerRecurrente(d.base, { type: 'depense', montant: 900, categorieId: d.courses, porteMonnaieId: d.courant, jour: 5 });
  const validee = depot.validerRecurrente(d.base, depot.listerRecurrentes(d.base)[0], '2026-11', '2026-11-05');
  const n = d.compter();
  depot.supprimerOperations(d.base, [d.a, d.b, d.revenu, validee]);
  assert.equal(d.compter(), n + 1);
  assert.deepEqual(depot.listerOperations(d.base).map((o) => o.id), [d.temoin]);
  assert.deepEqual(soldes(d.base), { Courant: 99300, Joint: 0 });
  assert.equal(budgetDepense(d.base), 700);
  assert.deepEqual(totaux(d.base), { entrees: 0, sorties: 700 });
  assert.deepEqual(exclusions(d.base), []);
  assert.equal(depot.recurrentesAValider(d.base, '2026-11').length, 1);
});

test('D69 : dépenses et revenus mélangés, la catégorie ne change pour aucune', () => {
  const d = preparer();
  assert.equal(typeCommun([lire(d.base, d.a), lire(d.base, d.revenu)]), null);
  assert.equal(typeCommun([lire(d.base, d.a), lire(d.base, d.b)]), 'depense');
  assert.equal(typeCommun([lire(d.base, d.revenu)]), 'revenu');
  assert.throws(() => depot.modifierOperations(d.base, [d.a, d.revenu], { categorieId: d.restaurant }));
  assert.equal(lire(d.base, d.a).categorieId, d.courses);
  assert.equal(lire(d.base, d.revenu).categorieId, d.salaire);
});

test('D69 : transferts, mises à jour de valeur et récurrentes à valider ne se cochent ni ne bougent', () => {
  const d = preparer();
  const transfert = depot.creerOperation(d.base, { type: 'transfert', montant: 100, porteMonnaieId: d.courant, versPorteMonnaieId: d.autre, date: JOUR });
  const maj = depot.mettreAJourValeur(d.base, d.autre, 5000, JOUR);
  assert.equal(selectionnable(lire(d.base, d.a)), true);
  assert.equal(selectionnable(lire(d.base, transfert)), false);
  assert.equal(selectionnable(lire(d.base, maj)), false);
  assert.equal(selectionnable({ type: 'depense', prevue: true }), false);
  depot.modifierOperations(d.base, [transfert, maj], { date: '2026-10-01' });
  depot.supprimerOperations(d.base, [transfert, maj]);
  assert.equal(lire(d.base, transfert).date, JOUR);
  assert.equal(lire(d.base, maj).date, JOUR);
});
