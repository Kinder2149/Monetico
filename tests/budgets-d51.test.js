// E4 (D51) : reste à dépenser, sous-titre, dépense exclue visible mais non comptée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { resteBudget, etatBudget, totalDuJour, formaterEuros } from '../src/logique/argent.js';
import { joursRestants, sousTitreBudget, periodeBudget } from '../src/logique/dates.js';

const SQL = await initSqlJs();

test('D51 : reste = maximum − dépensé ; « Dépassé de X € » en cas de dépassement', () => {
  assert.deepEqual(resteBudget(15000, 7900), { reste: 7100, depasse: false, texte: `${formaterEuros(7100)} restants` });
  assert.deepEqual(resteBudget(40000, 42320), { reste: -2320, depasse: true, texte: `Dépassé de ${formaterEuros(2320)}` });
  assert.equal(resteBudget(100, 100).depasse, false);
});

test('D51 : sous-titre avec le mois (ou les dates) et les jours restants', () => {
  assert.equal(joursRestants({ fin: '2026-11-30' }, '2026-11-26'), 5);
  assert.equal(joursRestants({ fin: '2026-11-30' }, '2026-11-30'), 1);
  assert.equal(sousTitreBudget(periodeBudget(1, '2026-11-30'), '2026-11-30'), 'Novembre 2026 · 1 jour restant');
  assert.match(sousTitreBudget(periodeBudget(15, '2026-11-26'), '2026-11-26'), /15 nov.*14 déc.* · 19 jours restants/);
});

test('D51 : une dépense exclue reste dans la liste, marquée, et n\'est pas comptée', () => {
  const base = creerBase(new SQL.Database());
  depot.remplirDemonstration(base, '2026-11-24');
  const courses = depot.listerBudgets(base).find((b) => b.nom === 'Courses');
  const depenses = depot.depensesDuBudget(base, courses.id, { debut: '2026-11-01', fin: '2026-11-30' });
  const exclue = depenses.find((o) => o.note === 'Repas anniversaire');
  assert.equal(exclue.exclue, true);
  assert.equal(etatBudget(courses.maximum, depenses).depense, 8420 + 14500 + 12800 + 6600);
  assert.equal(totalDuJour([exclue]), 0);
});
