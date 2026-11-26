// F3 (D60) : masquer une opération du solde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase, MIGRATIONS } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { entreesSorties, totalDuJour, etatBudget, historiqueBudget } from '../src/logique/argent.js';
import { lireExportMoneyLover, ecrireExportMoneyLover } from '../src/logique/importMoneyLover.js';

const SQL = await initSqlJs();
const JOUR = '2026-11-20';
const MOIS = { debut: '2026-11-01', fin: '2026-11-30' };

function preparer() {
  const base = creerBase(new SQL.Database());
  const courant = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 100000 });
  const livret = depot.creerPorteMonnaie(base, { nom: 'Livret', soldeDepart: 0 });
  const courses = base.lire("SELECT id FROM categorie WHERE nom = 'Courses'")[0].id;
  const op = (montant, date, note = '') => depot.creerOperation(base,
    { type: 'depense', montant, categorieId: courses, porteMonnaieId: courant, date, note });
  const gardee = op(1000, '2026-11-10', 'Lidl');
  const masquable = op(2500, '2026-11-12', 'Leclerc');
  const future = op(700, '2026-11-25', 'Plus tard');
  const budgetId = depot.creerBudget(base, { nom: 'Courses', maximum: 3000, categorieIds: [courses] });
  return { base, courant, livret, courses, gardee, masquable, future, budgetId };
}

// Tout ce que l'appli additionne, à partir d'une base.
function chiffres(base) {
  const budget = depot.listerBudgets(base)[0];
  const s = depot.situationBudget(base, budget, MOIS, JOUR);
  const operations = depot.listerOperations(base, { debut: MOIS.debut, fin: JOUR });
  return {
    soldes: depot.listerPorteMonnaie(base, JOUR).map((p) => p.solde),
    soldesPrevus: depot.listerPorteMonnaie(base).map((p) => p.solde),
    courbe: depot.soldeTotalAu(base, JOUR),
    mois: entreesSorties(operations),
    jours: operations.map((o) => totalDuJour([o])),
    camembert: depot.depensesParCategorie(base, { debut: MOIS.debut, fin: JOUR }).map((c) => c.montant),
    budget: [s.depense, s.prevu, s.depasse, s.resteApres],
    precedents: historiqueBudget(budget.maximum, [{ periode: MOIS, depenses: s.depenses }])[0].depense,
  };
}

const masquees = (base) => depot.listerOperations(base).filter((o) => o.masquee).map((o) => o.id);

test('D60 : masquée, une opération ne compte nulle part ; réaffichée, tout revient', () => {
  const { base, masquable, future, budgetId } = preparer();
  const avant = chiffres(base);
  assert.deepEqual(avant.budget, [3500, 700, true, -1200]);
  depot.masquerOperation(base, masquable, true);
  depot.masquerOperation(base, future, true);
  const apres = chiffres(base);
  assert.deepEqual(apres.soldes, [99000, 0]);
  assert.deepEqual(apres.soldesPrevus, [99000, 0]);
  assert.equal(apres.courbe, 99000);
  assert.deepEqual(apres.mois, { entrees: 0, sorties: 1000 });
  assert.deepEqual(apres.jours, [0, -1000]);
  assert.deepEqual(apres.camembert, [1000]);
  assert.deepEqual(apres.budget, [1000, 0, false, 2000]);
  assert.equal(apres.precedents, 1000);
  // Elle reste dans l'historique et dans la liste du budget, repérée comme masquée.
  assert.equal(depot.listerOperations(base).length, 3);
  assert.deepEqual(depot.depensesDuBudget(base, budgetId, MOIS).map((o) => o.masquee), [true, true, false]);
  assert.equal(etatBudget(3000, depot.depensesDuBudget(base, budgetId, MOIS)).depense, 1000);
  depot.masquerOperation(base, masquable, false);
  depot.masquerOperation(base, future, false);
  assert.deepEqual(chiffres(base), avant);
});

test('D60 : un transfert masqué ne change aucun des deux soldes', () => {
  const { base, courant, livret } = preparer();
  const avant = chiffres(base);
  const t = depot.creerOperation(base,
    { type: 'transfert', montant: 20000, porteMonnaieId: courant, versPorteMonnaieId: livret, date: '2026-11-15' });
  assert.deepEqual(depot.listerPorteMonnaie(base, JOUR).map((p) => p.solde), [76500, 20000]);
  depot.masquerOperation(base, t, true);
  assert.deepEqual(chiffres(base).soldes, avant.soldes);
  assert.equal(chiffres(base).courbe, avant.courbe);
});

test('D60 : modifier garde le masquage, dupliquer crée une opération comptée', () => {
  const { base, masquable } = preparer();
  depot.masquerOperation(base, masquable, true);
  const o = depot.listerOperations(base).find((x) => x.id === masquable);
  depot.modifierOperation(base, masquable, { ...o, montant: 2600 });
  assert.deepEqual(masquees(base), [masquable]);
  const copie = depot.creerOperation(base, { ...o, dupliquer: true });
  assert.equal(depot.listerOperations(base).find((x) => x.id === copie).masquee, false);
});

test('D22 : un compte ou une catégorie qui ne contient que des opérations masquées reste protégé', () => {
  const { base, courant, courses, gardee, masquable, future } = preparer();
  for (const id of [gardee, masquable, future]) depot.masquerOperation(base, id, true);
  assert.equal(depot.porteMonnaieUtilise(base, courant), true);
  assert.equal(depot.categorieUtilisee(base, courses), true);
});

test('D60 : sauvegarde et restauration gardent le masquage', () => {
  const { base, masquable } = preparer();
  depot.masquerOperation(base, masquable, true);
  const restauree = creerBase(new SQL.Database(base.exporter()));
  assert.deepEqual(masquees(restauree), [masquable]);
  assert.deepEqual(chiffres(restauree), chiffres(base));
});

test('D40, D60 : l\'export garde l\'opération masquée ; la réimporter n\'ajoute rien', () => {
  const { base, masquable } = preparer();
  depot.masquerOperation(base, masquable, true);
  const { texte, operations } = ecrireExportMoneyLover(depot.listerOperations(base));
  assert.equal(operations, 3);
  assert.match(texte, /Leclerc/);
  const resume = depot.importerOperations(base, lireExportMoneyLover(texte, '2026-11-30').operations);
  assert.equal(resume.operations, 0);
  assert.equal(resume.dejaPresentes, 3);
  assert.deepEqual(masquees(base), [masquable]);
});

// Base telle qu'une version antérieure l'a laissée : `nombre` migrations appliquées, plus `enPlus`.
function ancienneBase(nombre, enPlus = '') {
  const db = new SQL.Database();
  for (const migration of MIGRATIONS.slice(0, nombre)) db.run(migration);
  db.run(enPlus);
  db.run(`PRAGMA user_version = ${nombre + (enPlus ? 1 : 0)}`);
  db.run(`INSERT INTO porte_monnaie (id, nom, solde_depart) VALUES (1, 'Courant', 5000);
          INSERT INTO operation (type, montant, porte_monnaie_id, date) VALUES ('depense', 1200, 1, '2026-11-02')`);
  return db.export();
}

// La 11e migration de la branche « bloc-h » (D66), jamais fusionnée.
const BLOC_H = `ALTER TABLE recurrente ADD COLUMN depuis TEXT;
  CREATE TABLE recurrente_ignoree (recurrente_id INTEGER NOT NULL REFERENCES recurrente(id) ON DELETE CASCADE,
    mois TEXT NOT NULL, PRIMARY KEY (recurrente_id, mois))`;

for (const [nom, contenu] of [
  ['une ancienne sauvegarde (avant les icônes de budget)', ancienneBase(9)],
  ['la version actuelle sans masquage', ancienneBase(10)],
  ['une base passée par « bloc-h » (déjà à la version 11)', ancienneBase(10, BLOC_H)],
]) {
  test(`D60 : migration sans perte depuis ${nom}`, () => {
    const db = new SQL.Database(contenu);
    const base = creerBase(db);
    assert.equal(db.exec('PRAGMA user_version')[0].values[0][0], MIGRATIONS.length);
    assert.equal(depot.listerPorteMonnaie(base)[0].solde, 3800);
    const [o] = depot.listerOperations(base);
    assert.equal(o.masquee, false);
    depot.masquerOperation(base, o.id, true);
    assert.equal(depot.listerPorteMonnaie(base)[0].solde, 5000);
  });
}
