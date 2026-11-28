// I3 (D70) : les opérations d'une catégorie et leur total.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { deLaCategorie, totalDuJour } from '../src/logique/argent.js';

const SQL = await initSqlJs();

function preparer() {
  const base = creerBase(new SQL.Database(), () => {});
  const courant = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 0 });
  // Un compte d'épargne, hors quotidien : ses opérations sont dans la liste aussi.
  const livret = depot.creerPorteMonnaie(base, { nom: 'Livret', soldeDepart: 0, quotidien: false });
  const parent = depot.creerCategorie(base, { nom: 'Atelier', type: 'depense' });
  const sous = depot.creerCategorie(base, { nom: 'Travaux', type: 'depense', parentId: parent });
  const autre = depot.creerCategorie(base, { nom: 'Autre chose', type: 'depense' });
  const op = (montant, categorieId, date, porteMonnaieId = courant) =>
    depot.creerOperation(base, { type: 'depense', montant, categorieId, porteMonnaieId, date, note: '' });
  const ancienne = op(100, parent, '2019-01-05');
  const dansSous = op(200, sous, '2026-11-10', livret);
  const future = op(400, parent, '2030-03-01');
  const masquee = op(800, sous, '2026-11-11');
  depot.masquerOperation(base, masquee, true);
  op(1600, autre, '2026-11-12');
  const liste = (id) => deLaCategorie(depot.listerOperations(base), id);
  return { base, parent, sous, autre, ancienne, dansSous, future, masquee, liste };
}

const ids = (operations) => operations.map((o) => o.id).sort((a, b) => a - b);
const tries = (...liste) => liste.sort((a, b) => a - b);

test('D70 : la liste d\'une catégorie contient tout l\'historique et les sous-catégories, tous comptes', () => {
  const d = preparer();
  assert.deepEqual(ids(d.liste(d.parent)), tries(d.ancienne, d.dansSous, d.future, d.masquee));
  assert.deepEqual(ids(d.liste(d.sous)), tries(d.dansSous, d.masquee));
});

test('D70 : le total est la somme des lignes comptées (une masquée n\'est pas comptée)', () => {
  const d = preparer();
  assert.equal(totalDuJour(d.liste(d.parent)), -700);
  assert.equal(totalDuJour(d.liste(d.sous)), -200);
});

test('D70 : une opération qui change de catégorie quitte la liste', () => {
  const d = preparer();
  depot.modifierOperations(d.base, [d.ancienne, d.dansSous], { categorieId: d.autre });
  assert.deepEqual(ids(d.liste(d.parent)), tries(d.future, d.masquee));
  assert.equal(totalDuJour(d.liste(d.parent)), -400);
});
