// E1 (D48) : ligne d'opération unique et total du jour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { titreOperation, detailOperation, totalDuJour, parJour } from '../src/logique/argent.js';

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
