// E1 (D48) : ligne d'opération unique et total du jour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { titreOperation, detailOperation, totalDuJour, parJour, resumePeriode } from '../src/logique/argent.js';

const SQL = await initSqlJs();

test('D48 : titre = note, sinon la catégorie ; dessous = catégorie, sinon la catégorie parente', () => {
  const avecNote = { type: 'depense', note: 'Carrefour', categorie: 'Courses', categorieParent: 'Alimentation' };
  assert.equal(titreOperation(avecNote), 'Carrefour');
  assert.equal(detailOperation(avecNote), 'Courses');
  const sansNote = { type: 'depense', note: '', categorie: 'Courses', categorieParent: 'Alimentation' };
  assert.equal(titreOperation(sansNote), 'Courses');
  assert.equal(detailOperation(sansNote), 'Alimentation');
  const sansParent = { type: 'revenu', note: '', categorie: 'Salaire', categorieParent: null };
  assert.equal(titreOperation(sansParent), 'Salaire');
  assert.equal(detailOperation(sansParent), '');
});

test('D48 : un transfert a pour titre sa note, sinon « Transfert », et « A → B » dessous', () => {
  const t = { type: 'transfert', note: '', porteMonnaie: 'Courant', versPorteMonnaie: 'Épargne' };
  assert.equal(titreOperation(t), 'Transfert');
  assert.equal(detailOperation(t), 'Courant → Épargne');
  assert.equal(titreOperation({ ...t, note: 'Épargne du mois' }), 'Épargne du mois');
});

test('D48 : le total du jour est égal à la somme de ses opérations (transferts exclus)', () => {
  const base = creerBase(new SQL.Database());
  depot.remplirDemonstration(base, '2026-11-24');
  const operations = depot.listerOperations(base, { debut: '2026-11-01', fin: '2026-11-24' });
  for (const { operations: duJour } of parJour(operations)) {
    const attendu = duJour.reduce((s, o) => s + (o.type === 'revenu' ? o.montant : o.type === 'depense' ? -o.montant : 0), 0);
    assert.equal(totalDuJour(duJour), attendu);
  }
  const carrefour = operations.find((o) => o.note === 'Carrefour');
  assert.equal(titreOperation(carrefour), 'Carrefour');
  assert.equal(detailOperation(carrefour), 'Courses');
});

test('E2 (D51) : la fiche d\'une dépense liste ses budgets ; exclure puis réintégrer change le dépensé', () => {
  const base = creerBase(new SQL.Database());
  depot.remplirDemonstration(base, '2026-11-24');
  const biocoop = depot.listerOperations(base, { debut: '2026-11-01', fin: '2026-11-24' }).find((o) => o.note === 'Biocoop');
  const budgets = depot.budgetsDeLOperation(base, biocoop);
  assert.deepEqual(budgets.map((b) => b.nom), ['Courses']);
  assert.equal(budgets[0].exclue, false);
  const periode = { debut: '2026-11-01', fin: '2026-11-30' };
  const depense = () => depot.depensesDuBudget(base, budgets[0].id, periode).filter((o) => !o.exclue).reduce((s, o) => s + o.montant, 0);
  const avant = depense();
  depot.exclureDuBudget(base, budgets[0].id, biocoop.id, true);
  assert.equal(depot.budgetsDeLOperation(base, biocoop)[0].exclue, true);
  assert.equal(depense(), avant - biocoop.montant);
  depot.exclureDuBudget(base, budgets[0].id, biocoop.id, false);
  assert.equal(depense(), avant);
  const salaire = depot.listerOperations(base, { debut: '2026-11-01', fin: '2026-11-24' }).find((o) => o.type === 'revenu');
  assert.deepEqual(depot.budgetsDeLOperation(base, salaire), []);
});

test('E3 (D50) : les pastilles entrées, sorties et variation donnent les mêmes montants qu\'avant', () => {
  const base = creerBase(new SQL.Database());
  depot.remplirDemonstration(base, '2026-11-24');
  const operations = depot.listerOperations(base, { debut: '2026-11-01', fin: '2026-11-24' });
  const r = resumePeriode(operations);
  assert.equal(r.entrees, 180000);
  assert.equal(r.sorties, 8420 + 14500 + 12800 + 6600 + 5000 + 4200 + 6500 + 1400 + 3000);
  assert.equal(r.variation, r.entrees - r.sorties);
});
