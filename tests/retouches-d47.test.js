// Récurrentes à la date (D47) : critères 5 à 9 du bloc H2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { aujourdhui, decalerMois, moisDe } from '../src/logique/dates.js';

const SQL = await initSqlJs();

// Un porte-monnaie à 1 000 €, un budget « Courses » de 400 €, et un loyer prévu le 20 (créé en `depuis`).
function jeu(depuis = '2026-11') {
  const base = creerBase(new SQL.Database());
  const pm = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 100000 });
  const courses = depot.creerCategorie(base, { nom: 'Courses', type: 'depense' });
  const budget = depot.creerBudget(base, { nom: 'Courses', maximum: 40000, categorieIds: [courses] });
  const id = depot.creerRecurrente(base, { type: 'depense', montant: 15000, categorieId: courses, porteMonnaieId: pm, jour: 20, note: 'Abonnement' });
  base.ecrire('UPDATE recurrente SET depuis = ?', [depuis]);
  return { base, pm, budget, id, solde: () => depot.soldeTotalAu(base, '2026-12-31') };
}

test('D47 (5) : une récurrente prévue le 20 n\'est pas à valider avant le 20, elle l\'est le 20', () => {
  const { base } = jeu();
  assert.equal(depot.recurrentesDues(base, '2026-11-01').length, 0);
  assert.equal(depot.recurrentesDues(base, '2026-11-19').length, 0);
  const dues = depot.recurrentesDues(base, '2026-11-20');
  assert.equal(dues.length, 1);
  assert.equal(dues[0].date, '2026-11-20');
  assert.equal(dues[0].mois, '2026-11');
});

test('D47 (6) : valider propose le jour prévu ; le solde et le budget bougent du montant', () => {
  const { base, budget, id, solde } = jeu();
  const [due] = depot.recurrentesDues(base, '2026-11-22');
  assert.equal(due.date, '2026-11-20'); // date proposée = jour prévu
  assert.equal(solde(), 100000);
  depot.validerRecurrente(base, due, due.mois, '2026-11-21'); // date réelle différente, modifiable
  assert.equal(solde(), 85000);
  const periode = { debut: '2026-11-01', fin: '2026-11-30' };
  assert.equal(depot.depensesDuBudget(base, budget, periode).reduce((s, o) => s + o.montant, 0), 15000);
  assert.equal(depot.recurrentesDues(base, '2026-11-22').length, 0);
  assert.equal(id, due.id);
});

test('D47 (7) : non validée, aucun solde ne change et elle reste à valider, y compris le mois d\'après', () => {
  const { base, solde } = jeu('2026-11');
  assert.equal(depot.recurrentesDues(base, '2026-11-20').length, 1);
  assert.equal(depot.recurrentesDues(base, '2026-11-28').length, 1);
  assert.equal(solde(), 100000);
  // Le mois d'après, novembre n'ayant pas été traité, elle réclame novembre et décembre.
  const dues = depot.recurrentesDues(base, '2026-12-20');
  assert.deepEqual(dues.map((d) => d.mois), ['2026-11', '2026-12']);
  assert.equal(solde(), 100000);
});

test('D47 (8) : « Ignorer ce mois » la retire pour ce mois sans créer d\'opération', () => {
  const { base, id, solde } = jeu();
  depot.ignorerRecurrente(base, id, '2026-11');
  assert.equal(depot.recurrentesDues(base, '2026-11-25').length, 0);
  assert.equal(depot.recurrentesAValider(base, '2026-11').length, 0);
  assert.equal(depot.listerOperations(base).length, 0);
  assert.equal(solde(), 100000);
});

test('D47 (9) : ignorée un mois, elle revient le mois suivant à son jour prévu', () => {
  const { base, id } = jeu();
  depot.ignorerRecurrente(base, id, '2026-11');
  assert.equal(depot.recurrentesDues(base, '2026-12-19').length, 0);
  const dues = depot.recurrentesDues(base, '2026-12-20');
  assert.deepEqual(dues.map((d) => [d.mois, d.date]), [['2026-12', '2026-12-20']]);
});

test('D47 : une récurrente créée aujourd\'hui ne réclame pas les mois d\'avant sa création', () => {
  const base = creerBase(new SQL.Database());
  const pm = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 0 });
  const cat = depot.creerCategorie(base, { nom: 'Loyer', type: 'depense' });
  depot.creerRecurrente(base, { type: 'depense', montant: 50000, categorieId: cat, porteMonnaieId: pm, jour: 1 });
  // Vue d'il y a deux mois (avant la création) : rien à réclamer.
  assert.equal(depot.recurrentesDues(base, decalerMois(aujourdhui(), -2)).length, 0);
  assert.ok(depot.recurrentesDues(base, aujourdhui()).every((d) => d.mois === moisDe(aujourdhui())));
});
