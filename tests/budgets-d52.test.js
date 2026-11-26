// E5 (D52) : le dépensé s'arrête à aujourd'hui ; le prévu = dépenses datées plus tard + récurrentes à valider.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { etatPrevu, formaterEuros } from '../src/logique/argent.js';
import { periodeBudget, datesPrevuesDansPeriode } from '../src/logique/dates.js';

const SQL = await initSqlJs();

// Une base avec un compte, un budget sur « Loisirs » (catégorie parente) et de quoi écrire vite.
function preparer({ jourDepart = 1, maximum = 20000 } = {}) {
  const base = creerBase(new SQL.Database());
  const compte = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 100000 });
  const cat = (nom) => base.lire('SELECT id FROM categorie WHERE nom = ?', [nom])[0].id;
  const id = depot.creerBudget(base, { nom: 'Loisirs', maximum, jourDepart, categorieIds: [cat('Loisirs')] });
  const budget = depot.listerBudgets(base)[0];
  return {
    base, id, budget,
    op: (montant, date, categorie = 'Sorties') =>
      depot.creerOperation(base, { type: 'depense', montant, categorieId: cat(categorie), porteMonnaieId: compte, date }),
    rec: (montant, jour, categorie = 'Sport', type = 'depense') =>
      depot.creerRecurrente(base, { type, montant, categorieId: cat(categorie), porteMonnaieId: compte, jour, note: `R${jour}` }),
    voir: (jour, periode = periodeBudget(jourDepart, jour)) => depot.situationBudget(base, budget, periode, jour),
  };
}

const dates = (liste) => liste.map((r) => [r.date, r.mois]);

test('D52 : le dépensé ne compte que les dépenses datées jusqu\'à aujourd\'hui ; demain est prévu', () => {
  const { op, voir } = preparer();
  op(1000, '2026-11-25');
  op(2000, '2026-11-26');
  op(4000, '2026-11-27');
  op(8000, '2026-12-01'); // période suivante : ni dépensé, ni prévu
  const s = voir('2026-11-26');
  assert.equal(s.depense, 3000);
  assert.equal(s.prevu, 4000);
  assert.deepEqual(s.depenses.map((o) => o.date), ['2026-11-26', '2026-11-25']);
  assert.deepEqual(s.aVenir.map((o) => o.date), ['2026-11-27']);
  assert.equal(s.resteApres, 20000 - 3000 - 4000);
  assert.equal(s.texteApres, `Après le prévu : ${formaterEuros(13000)} restants`);
  // Le lendemain, la dépense est passée dans le dépensé.
  assert.deepEqual([voir('2026-11-27').depense, voir('2026-11-27').prevu], [7000, 0]);
});

test('D52 : récurrentes des catégories du budget seulement, dépense future exclue non comptée', () => {
  const { base, id, op, rec, voir } = preparer();
  rec(3000, 28);                        // Sport, sous-catégorie de Loisirs : comptée
  rec(500, 29, 'Loisirs');              // la catégorie cochée elle-même : comptée
  rec(9000, 27, 'Loyer');               // autre catégorie
  rec(7000, 27, 'Salaire', 'revenu');   // revenu
  const future = op(1500, '2026-11-30');
  assert.equal(voir('2026-11-26').prevu, 5000);
  depot.exclureDuBudget(base, id, future, true);
  const s = voir('2026-11-26');
  assert.equal(s.prevu, 3500);
  assert.equal(s.aVenir[0].exclue, true); // elle reste visible
});

test('D52 : budget qui démarre le 15 — deux mois du calendrier, chacun validé sous son mois', () => {
  const { base, rec, voir } = preparer({ jourDepart: 15 });
  rec(2000, 20); // 20 novembre
  rec(3000, 5);  // 5 décembre
  rec(100, 15);  // 15 novembre (premier jour), pas le 15 décembre
  rec(200, 14);  // 14 décembre (dernier jour), pas le 14 novembre
  let s = voir('2026-11-26');
  assert.deepEqual(s.periode, { debut: '2026-11-15', fin: '2026-12-14' });
  assert.deepEqual(dates(s.recurrentes), [
    ['2026-11-15', '2026-11'], ['2026-11-20', '2026-11'], ['2026-12-05', '2026-12'], ['2026-12-14', '2026-12'],
  ]);
  assert.equal(s.prevu, 5300);
  assert.equal(s.depense, 0);

  // Valider celle du 5 décembre, sous décembre, avec une date réelle de novembre : comptée une seule fois.
  const cinq = s.recurrentes.find((r) => r.date === '2026-12-05');
  depot.validerRecurrente(base, cinq, cinq.mois, '2026-11-26');
  s = voir('2026-11-26');
  assert.deepEqual([s.depense, s.prevu], [3000, 2300]);
  assert.equal(s.recurrentes.some((r) => r.id === cinq.id), false);
  assert.equal(s.resteApres, 20000 - 5300);
  // Novembre reste à valider pour elle (5 novembre, période précédente), décembre ne l'est plus.
  assert.equal(depot.recurrentesAValider(base, '2026-11').some((r) => r.id === cinq.id), true);
  assert.equal(depot.recurrentesAValider(base, '2026-12').some((r) => r.id === cinq.id), false);

  // Valider celle du 20 novembre la retire de « À valider » de novembre (Accueil).
  const vingt = s.recurrentes.find((r) => r.date === '2026-11-20');
  depot.validerRecurrente(base, vingt, vingt.mois, '2026-11-20');
  assert.equal(depot.recurrentesAValider(base, '2026-11').some((r) => r.id === vingt.id), false);
  assert.deepEqual([voir('2026-11-26').depense, voir('2026-11-26').prevu], [5000, 300]);
});

test('D52 : validée avec une date réelle plus tard, elle est prévue une seule fois, comme dépense', () => {
  const { base, rec, voir } = preparer();
  rec(3000, 28);
  const [r] = voir('2026-11-26').recurrentes;
  depot.validerRecurrente(base, r, r.mois, '2026-11-29');
  const s = voir('2026-11-26');
  assert.deepEqual([s.depense, s.prevu, s.recurrentes.length, s.aVenir.length], [0, 3000, 0, 1]);
});

test('D52 : validée avec une date réelle hors de la période, elle compte dans la période de cette date', () => {
  const { base, rec, voir } = preparer({ jourDepart: 15 });
  rec(3000, 16);
  const [r] = voir('2026-11-17').recurrentes;
  depot.validerRecurrente(base, r, r.mois, '2026-11-13');
  assert.deepEqual([voir('2026-11-17').depense, voir('2026-11-17').prevu], [0, 0]);
  assert.equal(voir('2026-11-17', periodeBudget(15, '2026-11-13')).depense, 3000);
});

test('D52 : une récurrente dont le jour est passé et pas validée reste prévue, à sa date prévue', () => {
  const { rec, voir } = preparer();
  rec(3000, 5);
  assert.deepEqual(dates(voir('2026-11-26').recurrentes), [['2026-11-05', '2026-11']]);
});

test('D52 : fin de mois — le 31 devient le dernier jour ; une période peut contenir deux dates', () => {
  assert.deepEqual(datesPrevuesDansPeriode(31, periodeBudget(1, '2026-11-26')), [{ mois: '2026-11', date: '2026-11-30' }]);
  assert.deepEqual(datesPrevuesDansPeriode(31, periodeBudget(1, '2028-02-10')), [{ mois: '2028-02', date: '2028-02-29' }]);
  // Période du 28 février au 30 mars : le 28 tombe deux fois (février et mars).
  assert.deepEqual(datesPrevuesDansPeriode(28, periodeBudget(31, '2026-03-02')).map((d) => d.date), ['2026-02-28', '2026-03-28']);
});

test('D52 : passage d\'année, budget qui démarre le 15', () => {
  const { base, op, rec, voir } = preparer({ jourDepart: 15 });
  rec(3000, 10);
  op(1000, '2026-12-31');
  op(2000, '2027-01-02');
  const s = voir('2026-12-31');
  assert.deepEqual(s.periode, { debut: '2026-12-15', fin: '2027-01-14' });
  assert.deepEqual(dates(s.recurrentes), [['2027-01-10', '2027-01']]);
  assert.deepEqual([s.depense, s.prevu], [1000, 5000]);
  depot.validerRecurrente(base, s.recurrentes[0], s.recurrentes[0].mois, '2026-12-31');
  assert.deepEqual([voir('2026-12-31').depense, voir('2026-12-31').prevu], [4000, 2000]);
});

test('D52 : barre en deux teintes et dépassement après le prévu', () => {
  assert.deepEqual(etatPrevu(10000, 6000, [{ montant: 1000 }, { montant: 500, exclue: true }]), {
    prevu: 1000, resteApres: 3000, depasseApres: false,
    texteApres: `Après le prévu : ${formaterEuros(3000)} restants`, partDepense: 0.6, partPrevu: 0.1,
  });
  const depasse = etatPrevu(10000, 8000, [{ montant: 5000 }]);
  assert.equal(depasse.texteApres, `Après le prévu : dépassé de ${formaterEuros(3000)}`);
  assert.equal(depasse.depasseApres, true);
  assert.ok(Math.abs(depasse.partPrevu - 0.2) < 1e-9); // la barre ne déborde pas
});

// La démonstration montre toujours un « Prévu » sur Loisirs, y compris en fin de mois et d'année.
for (const jour of ['2026-11-01', '2026-11-26', '2026-11-29', '2026-11-30', '2026-12-31', '2027-02-27', '2027-02-28']) {
  test(`D52 : démonstration, Loisirs a du prévu (aujourd'hui = ${jour})`, () => {
    const base = creerBase(new SQL.Database());
    depot.remplirDemonstration(base, jour);
    const loisirs = depot.listerBudgets(base).find((b) => b.nom === 'Loisirs');
    const s = depot.situationBudget(base, loisirs, periodeBudget(loisirs.jourDepart, jour), jour);
    assert.ok(s.aVenir.some((o) => o.note === 'Concert'), 'Concert dans le prévu');
    assert.ok(s.recurrentes.some((r) => r.note === 'Salle de sport'), 'Salle de sport à valider');
    assert.equal(s.depasse, false);
  });
}
