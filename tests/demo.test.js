// E0 : le mode démonstration contient les données d'essai promises, jamais dans les vraies données.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { periodeBudget } from '../src/logique/dates.js';

const SQL = await initSqlJs();

// Plusieurs « aujourd'hui » : début, milieu et fin de mois.
for (const jour of ['2026-11-03', '2026-11-24', '2026-12-31']) {
  test(`E0 : données de démonstration complètes (aujourd'hui = ${jour})`, () => {
    const base = creerBase(new SQL.Database());
    depot.remplirDemonstration(base, jour);

    assert.equal(depot.listerPorteMonnaie(base, jour).length, 3); // dont le Livret A hors quotidien (D61)
    assert.deepEqual(depot.listerPorteMonnaie(base, jour).filter((p) => !p.quotidien).map((p) => p.nom), ['Livret A']);

    const mois = new Set(base.lire('SELECT DISTINCT substr(date, 1, 7) AS m FROM operation').map((r) => r.m));
    assert.ok(mois.size >= 3, 'trois mois d\'opérations');

    const budgets = depot.listerBudgets(base);
    assert.equal(budgets.length, 2);
    const depasses = budgets.filter((b) => {
      const total = depot.depensesDuBudget(base, b.id, periodeBudget(b.jourDepart, jour))
        .filter((o) => !o.exclue && o.date <= jour).reduce((s, o) => s + o.montant, 0);
      return total > b.maximum;
    });
    assert.equal(depasses.length, 1, 'un budget dépassé exactement');

    assert.equal(depot.recurrentesAValider(base, jour.slice(0, 7)).length, 2);
    assert.ok(base.lire('SELECT 1 FROM operation WHERE date > ?', [jour]).length >= 1, 'une dépense datée plus tard');

    const prets = depot.listerPrets(base);
    assert.equal(prets.length, 2);
    assert.equal(prets.filter((p) => p.resteDu === 0).length, 1, 'un prêt remboursé');
  });
}
