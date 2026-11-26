// F4 (D61) : épargne et placements, case « Compter dans mon quotidien » par compte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase, MIGRATIONS } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { entreesSorties, totauxComptes, titreOperation, totalDuJour } from '../src/logique/argent.js';
import { lireExportMoneyLover, ecrireExportMoneyLover } from '../src/logique/importMoneyLover.js';

const SQL = await initSqlJs();
const JOUR = '2026-11-20';
const MOIS = { debut: '2026-11-01', fin: '2026-11-30' };

// Un compte courant (quotidien) et un livret hors quotidien, chacun avec une dépense de courses.
function preparer() {
  const base = creerBase(new SQL.Database());
  const courant = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 100000 });
  const livret = depot.creerPorteMonnaie(base, { nom: 'Livret A', soldeDepart: 300000, quotidien: false });
  const courses = base.lire("SELECT id FROM categorie WHERE nom = 'Courses'")[0].id;
  const salaire = base.lire("SELECT id FROM categorie WHERE nom = 'Salaire'")[0].id;
  const op = (type, montant, categorieId, porteMonnaieId, date) =>
    depot.creerOperation(base, { type, montant, categorieId, porteMonnaieId, date, note: '' });
  op('depense', 2000, courses, courant, '2026-11-10');
  op('depense', 5000, courses, livret, '2026-11-11');
  op('revenu', 1500, salaire, livret, '2026-11-12'); // intérêts saisis en revenu sur le livret
  const budgetId = depot.creerBudget(base, { nom: 'Courses', maximum: 10000, categorieIds: [courses] });
  depot.creerRecurrente(base, { type: 'depense', montant: 3000, categorieId: courses, porteMonnaieId: livret, jour: 25, note: '' });
  return { base, courant, livret, courses, budgetId };
}

// Tout ce que l'appli additionne pour « tous les comptes ».
function chiffres(base) {
  const budget = depot.listerBudgets(base)[0];
  const s = depot.situationBudget(base, budget, MOIS, JOUR);
  const operations = depot.listerOperations(base, { debut: MOIS.debut, fin: JOUR, quotidien: true });
  return {
    totaux: totauxComptes(depot.listerPorteMonnaie(base, JOUR)),
    courbe: depot.soldeTotalAu(base, JOUR),
    mois: entreesSorties(operations),
    camembert: depot.depensesParCategorie(base, { debut: MOIS.debut, fin: JOUR }).map((c) => c.montant),
    budget: [s.depense, s.prevu],
  };
}

test('D61 critère 1 : le total en grand ne compte que le quotidien, patrimoine = quotidien + épargne', () => {
  const { base } = preparer();
  const { totaux, courbe } = chiffres(base);
  assert.deepEqual(totaux, { quotidien: 98000, epargne: 296500, patrimoine: 394500 });
  assert.equal(courbe, 98000);
});

test('D61 critère 2 : un compte non coché n\'entre ni dans les entrées et sorties, ni dans les budgets, ni dans la courbe', () => {
  const { base, livret } = preparer();
  const c = chiffres(base);
  assert.deepEqual(c.mois, { entrees: 0, sorties: 2000 });
  assert.deepEqual(c.camembert, [2000]);
  assert.deepEqual(c.budget, [2000, 0]); // ni la dépense du livret, ni sa récurrente
  // Choisi seul, le livret montre ses propres opérations et son solde.
  const siennes = depot.listerOperations(base, { porteMonnaieId: livret, quotidien: true });
  assert.equal(siennes.length, 2);
  assert.deepEqual(entreesSorties(siennes), { entrees: 1500, sorties: 5000 });
  assert.equal(depot.listerPorteMonnaie(base, JOUR).find((p) => p.id === livret).solde, 296500);
  // Coché, il compte de nouveau partout.
  const p = depot.listerPorteMonnaie(base).find((x) => x.id === livret);
  depot.modifierPorteMonnaie(base, livret, { nom: p.nom, soldeDepart: p.soldeDepart, quotidien: true });
  const apres = chiffres(base);
  assert.equal(apres.totaux.quotidien, 394500);
  assert.deepEqual(apres.mois, { entrees: 1500, sorties: 7000 });
  assert.deepEqual(apres.budget, [7000, 3000]);
});

test('D61 critère 3 : un transfert du quotidien vers l\'épargne baisse le quotidien sans être une dépense', () => {
  const { base, courant, livret } = preparer();
  const avant = chiffres(base);
  depot.creerOperation(base, { type: 'transfert', montant: 20000, porteMonnaieId: courant, versPorteMonnaieId: livret, date: '2026-11-15' });
  const apres = chiffres(base);
  assert.equal(apres.totaux.quotidien, avant.totaux.quotidien - 20000);
  assert.equal(apres.totaux.epargne, avant.totaux.epargne + 20000);
  assert.equal(apres.totaux.patrimoine, avant.totaux.patrimoine);
  assert.equal(apres.courbe, avant.courbe - 20000);
  assert.deepEqual(apres.mois, avant.mois);
  assert.deepEqual(apres.budget, avant.budget);
  // Le transfert reste visible dans « tous les comptes » (il touche le quotidien).
  assert.ok(depot.listerOperations(base, { quotidien: true }).some((o) => o.type === 'transfert'));
});

test('D61 critère 4 : « Mettre à jour la valeur » n\'est ni dépense, ni revenu, ni compté dans les budgets', () => {
  const { base, livret } = preparer();
  const avant = chiffres(base);
  const hausse = depot.mettreAJourValeur(base, livret, 310000, JOUR);
  assert.equal(depot.listerPorteMonnaie(base, JOUR).find((p) => p.id === livret).solde, 310000);
  const apres = chiffres(base);
  assert.equal(apres.totaux.epargne, 310000);
  assert.equal(apres.totaux.quotidien, avant.totaux.quotidien);
  assert.deepEqual(apres.mois, avant.mois);
  assert.deepEqual(apres.budget, avant.budget);
  assert.deepEqual(apres.camembert, avant.camembert);
  // Dans l'historique du compte, sans compter dans ses entrées et sorties.
  const siennes = depot.listerOperations(base, { porteMonnaieId: livret });
  const ligne = siennes.find((o) => o.id === hausse);
  assert.equal(ligne.type, 'hausse');
  assert.equal(ligne.montant, 13500);
  assert.equal(titreOperation(ligne), 'Mise à jour de la valeur');
  assert.equal(totalDuJour([ligne]), 0);
  assert.deepEqual(entreesSorties(siennes), { entrees: 1500, sorties: 5000 });
  // Une baisse, puis aucun écart (rien n'est créé).
  depot.mettreAJourValeur(base, livret, 305000, JOUR);
  assert.equal(depot.listerPorteMonnaie(base, JOUR).find((p) => p.id === livret).solde, 305000);
  assert.equal(depot.mettreAJourValeur(base, livret, 305000, JOUR), null);
  // Supprimée, la valeur revient.
  for (const o of depot.listerOperations(base, { porteMonnaieId: livret }).filter((x) => x.type === 'hausse' || x.type === 'baisse')) {
    depot.supprimerOperation(base, o.id);
  }
  assert.deepEqual(chiffres(base), avant);
});

test('D60, D61 : une mise à jour ou un transfert masqué ne compte toujours pas', () => {
  const { base, courant, livret } = preparer();
  const avant = chiffres(base);
  const t = depot.creerOperation(base, { type: 'transfert', montant: 20000, porteMonnaieId: courant, versPorteMonnaieId: livret, date: '2026-11-15' });
  const m = depot.mettreAJourValeur(base, livret, 400000, JOUR);
  depot.masquerOperation(base, t, true);
  depot.masquerOperation(base, m, true);
  assert.deepEqual(chiffres(base), avant);
});

test('D61 critère 6 (calcul) : la case est décochée par défaut pour livret, assurance vie et pocket', () => {
  for (const nom of ['Livret A', 'LDDS livret', 'Assurance vie', 'Assurance-Vie Linxea', 'Pocket vacances']) {
    assert.equal(depot.quotidienParDefaut(nom), false, nom);
  }
  for (const nom of ['Compte courant', 'Espèces', "Caisse D'épargne", '']) {
    assert.equal(depot.quotidienParDefaut(nom), true, nom);
  }
});

test('D61 : sauvegarde et restauration gardent la case et les mises à jour de valeur', () => {
  const { base, livret } = preparer();
  depot.mettreAJourValeur(base, livret, 310000, JOUR);
  const restauree = creerBase(new SQL.Database(base.exporter()));
  assert.deepEqual(depot.listerPorteMonnaie(restauree, JOUR).map((p) => [p.nom, p.quotidien, p.solde]),
    [['Courant', true, 98000], ['Livret A', false, 310000]]);
  assert.deepEqual(chiffres(restauree), chiffres(base));
});

test('D40, D61 : l\'export ignore les mises à jour de valeur ; le réimporter n\'ajoute rien', () => {
  const { base, livret } = preparer();
  depot.mettreAJourValeur(base, livret, 310000, JOUR);
  const { texte, operations } = ecrireExportMoneyLover(depot.listerOperations(base));
  assert.equal(operations, 3);
  const resume = depot.importerOperations(base, lireExportMoneyLover(texte, '2026-11-30').operations);
  assert.equal(resume.operations, 0);
  assert.equal(resume.dejaPresentes, 3);
  assert.equal(depot.listerPorteMonnaie(base, JOUR).find((p) => p.id === livret).solde, 310000);
});

// Base telle qu'une version antérieure l'a laissée : `nombre` migrations appliquées, plus `enPlus`.
function ancienneBase(nombre, enPlus = '') {
  const db = new SQL.Database();
  for (const migration of MIGRATIONS.slice(0, nombre)) db.run(migration);
  if (enPlus) db.run(enPlus);
  db.run(`PRAGMA user_version = ${nombre + (enPlus ? 1 : 0)}`);
  db.run(`INSERT INTO porte_monnaie (id, nom, solde_depart) VALUES (1, 'Courant', 5000), (2, 'Livret', 20000);
          INSERT INTO operation (type, montant, porte_monnaie_id, date) VALUES ('depense', 1200, 1, '2026-11-02');
          INSERT INTO operation (type, montant, porte_monnaie_id, vers_porte_monnaie_id, date) VALUES ('transfert', 1000, 1, 2, '2026-11-03')`);
  return db.export();
}

const BLOC_H = `ALTER TABLE recurrente ADD COLUMN depuis TEXT;
  CREATE TABLE recurrente_ignoree (recurrente_id INTEGER NOT NULL REFERENCES recurrente(id) ON DELETE CASCADE,
    mois TEXT NOT NULL, PRIMARY KEY (recurrente_id, mois))`;

for (const [nom, contenu] of [
  ['une ancienne sauvegarde (avant les icônes de budget)', ancienneBase(9)],
  ['une base passée par « bloc-h » (version 11)', ancienneBase(10, BLOC_H)],
  ['la version F3 (masquage, avant l\'épargne)', ancienneBase(12)],
]) {
  test(`D61 critère 5 : migration depuis ${nom}, comptes cochés et soldes inchangés`, () => {
    const db = new SQL.Database(contenu);
    const base = creerBase(db);
    assert.equal(db.exec('PRAGMA user_version')[0].values[0][0], MIGRATIONS.length);
    const comptes = depot.listerPorteMonnaie(base);
    assert.deepEqual(comptes.map((p) => [p.nom, p.quotidien, p.solde]), [['Courant', true, 2800], ['Livret', true, 21000]]);
    assert.deepEqual(totauxComptes(comptes), { quotidien: 23800, epargne: 0, patrimoine: 23800 });
    assert.equal(depot.soldeTotalAu(base, '2026-11-30'), 23800);
  });
}

test('D61 : une base neuve a la case, cochée par défaut pour un compte créé sans précision', () => {
  const base = creerBase(new SQL.Database());
  depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 0 });
  assert.equal(depot.listerPorteMonnaie(base)[0].quotidien, true);
});
