// E8 (D54) : récurrentes rangées en dépenses et revenus, totaux et état du mois.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { libelleDate } from '../src/logique/dates.js';

const SQL = await initSqlJs();

test('D54 : dépenses et revenus avec total par mois, « à valider » ou « validée le … »', () => {
  const base = creerBase(new SQL.Database());
  depot.remplirDemonstration(base, '2026-11-24');
  const { depenses, revenus } = depot.recurrentesDuMois(base, '2026-11');
  assert.equal(depenses.total, 65000 + 2990);
  assert.equal(revenus.total, 180000);
  assert.ok(depenses.liste.every((r) => r.valideeLe === null));
  assert.equal(revenus.liste[0].valideeLe, '2026-11-01');
  assert.equal(libelleDate(revenus.liste[0].valideeLe), '1er novembre');
  // Le mois suivant, rien n'est encore validé.
  assert.equal(depot.recurrentesDuMois(base, '2026-12').revenus.liste[0].valideeLe, null);
});
