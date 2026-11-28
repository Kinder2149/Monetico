// I4 (D71) : déplacer une catégorie, avec ses sous-catégories, sans perdre d'opération ni fausser un budget.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { lireExportMoneyLover, ecrireExportMoneyLover } from '../src/logique/importMoneyLover.js';

const SQL = await initSqlJs();
const PERIODE = { debut: '2026-11-01', fin: '2026-11-30' };

function preparer() {
  const base = creerBase(new SQL.Database(), () => {});
  const cat = (nom, type = 'depense') => base.lire('SELECT id FROM categorie WHERE nom = ? AND type = ?', [nom, type])[0].id;
  const compte = depot.creerPorteMonnaie(base, { nom: 'Courant', soldeDepart: 0 });
  const op = (montant, categorieId, date = '2026-11-10') =>
    depot.creerOperation(base, { type: 'depense', montant, categorieId, porteMonnaieId: compte, date, note: '' });
  // Modèle de départ : Alimentation (Courses, Restaurant…), Loisirs (Sorties, Jeux…), Shopping (… Maison …).
  const ops = [op(1000, cat('Courses')), op(2000, cat('Restaurant')), op(400, cat('Alimentation')),
    op(3000, cat('Sorties')), op(5000, cat('Jeux'), '2026-10-05'), op(700, cat('Loisirs'))];
  const recurrente = depot.creerRecurrente(base, { type: 'depense', montant: 900, categorieId: cat('Sorties'), porteMonnaieId: compte, jour: 28 });
  return { base, cat, compte, ops, recurrente };
}

const ligne = (base, id) => base.lire('SELECT nom, parent_id AS parentId FROM categorie WHERE id = ?', [id])[0];
const totalBudget = (base, budgetId, periode = PERIODE) =>
  depot.depensesDuBudget(base, budgetId, periode).reduce((s, o) => s + o.montant, 0);
const comptage = (base) => ({
  operations: base.lire('SELECT COUNT(*) AS n FROM operation')[0].n,
  recurrentes: base.lire('SELECT COUNT(*) AS n FROM recurrente')[0].n,
  exclusions: base.lire('SELECT COUNT(*) AS n FROM budget_exclusion')[0].n,
});
const structure = (base) => base.lire("SELECT name, sql FROM sqlite_master ORDER BY name");

test('D71 critère 1 : une sous-catégorie change de grande catégorie, ses opérations et récurrentes la gardent', () => {
  const d = preparer();
  const sorties = d.cat('Sorties');
  depot.deplacerCategorie(d.base, sorties, d.cat('Alimentation'));
  assert.equal(ligne(d.base, sorties).parentId, d.cat('Alimentation'));
  const operation = depot.listerOperations(d.base).find((o) => o.id === d.ops[3]);
  assert.equal(operation.categorieId, sorties);
  assert.equal(operation.categorieParent, 'Alimentation');
  assert.equal(depot.listerRecurrentes(d.base)[0].categorieId, sorties);
  // Les graphiques suivent le nouveau rangement, mois passés compris.
  const parCat = Object.fromEntries(depot.depensesParCategorie(d.base, PERIODE).map((c) => [c.nom, c.montant]));
  assert.equal(parCat.Alimentation, 1000 + 2000 + 400 + 3000);
  assert.equal(parCat.Loisirs, 700);
});

test('D71 critère 1 : une sous-catégorie devient grande catégorie', () => {
  const d = preparer();
  const jeux = d.cat('Jeux');
  const avant = depot.apercuDeplacement(d.base, jeux, null);
  assert.equal(avant.erreur, undefined);
  depot.deplacerCategorie(d.base, jeux, null);
  assert.equal(ligne(d.base, jeux).parentId, null);
  assert.ok(depot.listerCategories(d.base, 'depense').some((c) => c.id === jeux));
  // Octobre (mois passé) : Jeux apparaît seule dans les graphiques.
  const octobre = depot.depensesParCategorie(d.base, { debut: '2026-10-01', fin: '2026-10-31' });
  assert.deepEqual(octobre.map((c) => [c.nom, c.montant]), [['Jeux', 5000]]);
});

test('D71 critère 2 : une catégorie avec sous-catégories va côte à côte avec elles, son budget compte les mêmes dépenses', () => {
  const d = preparer();
  const loisirs = d.cat('Loisirs');
  const budget = depot.creerBudget(d.base, { nom: 'Sorties et jeux', maximum: 50000, categorieIds: [loisirs] });
  depot.exclureDuBudget(d.base, budget, d.ops[3], true);
  const sousAvant = depot.listerCategories(d.base, 'depense').find((c) => c.id === loisirs).sous.map((s) => s.id);
  const avant = { novembre: totalBudget(d.base, budget), octobre: totalBudget(d.base, budget, { debut: '2026-10-01', fin: '2026-10-31' }),
    exclues: depot.depensesDuBudget(d.base, budget, PERIODE).filter((o) => o.exclue).length,
    recurrentes: depot.recurrentesDuBudget(d.base, depot.listerBudgets(d.base)[0], PERIODE).length };

  depot.deplacerCategorie(d.base, loisirs, d.cat('Shopping'));

  const shopping = depot.listerCategories(d.base, 'depense').find((c) => c.nom === 'Shopping');
  for (const id of [loisirs, ...sousAvant]) assert.ok(shopping.sous.some((s) => s.id === id), `${ligne(d.base, id).nom} sous Shopping`);
  assert.ok(!depot.listerCategories(d.base, 'depense').some((c) => c.id === loisirs));
  assert.equal(totalBudget(d.base, budget), avant.novembre);
  assert.equal(totalBudget(d.base, budget, { debut: '2026-10-01', fin: '2026-10-31' }), avant.octobre);
  assert.equal(depot.depensesDuBudget(d.base, budget, PERIODE).filter((o) => o.exclue).length, avant.exclues);
  assert.equal(depot.recurrentesDuBudget(d.base, depot.listerBudgets(d.base)[0], PERIODE).length, avant.recurrentes);
  // Fiche d'une opération : le budget la suit toujours.
  const sortie = depot.listerOperations(d.base).find((o) => o.id === d.ops[3]);
  assert.deepEqual(depot.budgetsDeLOperation(d.base, sortie).map((b) => b.nom), ['Sorties et jeux']);
});

test('D71 critère 3 : seules les destinations du même type sont proposées, par ordre alphabétique', () => {
  const d = preparer();
  const courses = depot.listerCategories(d.base, 'depense').flatMap((c) => c.sous).find((s) => s.nom === 'Courses');
  const { aucune, categories } = depot.destinationsDeplacement(d.base, courses);
  assert.equal(aucune, true);
  assert.ok(categories.every((c) => c.type === 'depense' && c.parentId === null));
  assert.ok(!categories.some((c) => c.nom === 'Alimentation'), 'le parent actuel n\'est pas proposé');
  const noms = categories.map((c) => c.nom);
  assert.deepEqual(noms, [...noms].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })));
  const loisirs = depot.listerCategories(d.base, 'depense').find((c) => c.nom === 'Loisirs');
  assert.equal(depot.destinationsDeplacement(d.base, loisirs).aucune, false);
  // Vers un revenu : refusé, rien ne change.
  assert.ok(depot.apercuDeplacement(d.base, courses.id, d.cat('Salaire', 'revenu')).erreur);
  assert.throws(() => depot.deplacerCategorie(d.base, courses.id, d.cat('Salaire', 'revenu')));
  assert.equal(ligne(d.base, courses.id).parentId, d.cat('Alimentation'));
});

test('D71 critère 3 : la destination a déjà une sous-catégorie du même nom, refus avec message', () => {
  const d = preparer();
  // Shopping a une sous-catégorie « Maison » ; on en crée une autre sous Logement.
  const maison = depot.creerCategorie(d.base, { nom: 'maison', type: 'depense', parentId: d.cat('Logement') });
  const { erreur } = depot.apercuDeplacement(d.base, maison, d.cat('Shopping'));
  assert.match(erreur, /Shopping.*déjà une sous-catégorie « Maison »/);
  assert.throws(() => depot.deplacerCategorie(d.base, maison, d.cat('Shopping')), /déjà une sous-catégorie/);
  assert.equal(ligne(d.base, maison).parentId, d.cat('Logement'));
  // Même règle pour une sous-catégorie de la catégorie déplacée : Loisirs a « Vacances ».
  depot.creerCategorie(d.base, { nom: 'Vacances', type: 'depense', parentId: d.cat('Transports') });
  assert.match(depot.apercuDeplacement(d.base, d.cat('Loisirs'), d.cat('Transports')).erreur, /Vacances/);
  // « Aucune » : une grande catégorie du même nom existe déjà.
  const sante = depot.creerCategorie(d.base, { nom: 'Santé', type: 'depense', parentId: d.cat('Divers') });
  assert.match(depot.apercuDeplacement(d.base, sante, null).erreur, /grande catégorie « Santé »/);
});

test('D71 critère 4 : l\'annonce nomme les budgets dont le contenu change, et seulement eux ; l\'aperçu ne change rien', () => {
  const d = preparer();
  depot.creerBudget(d.base, { nom: 'Loisirs', maximum: 10000, categorieIds: [d.cat('Loisirs')] });
  depot.creerBudget(d.base, { nom: 'Manger', maximum: 10000, categorieIds: [d.cat('Alimentation')] });
  depot.creerBudget(d.base, { nom: 'Sorties seules', maximum: 10000, categorieIds: [d.cat('Sorties')] });
  depot.creerBudget(d.base, { nom: 'Tout', maximum: 10000, categorieIds: [d.cat('Loisirs'), d.cat('Alimentation')] });
  depot.creerBudget(d.base, { nom: 'Logement', maximum: 10000, categorieIds: [d.cat('Logement')] });
  const avant = depot.listerCategories(d.base, 'depense');
  const apercu = depot.apercuDeplacement(d.base, d.cat('Sorties'), d.cat('Alimentation'));
  assert.deepEqual(apercu.budgets, ['Loisirs', 'Manger']);
  assert.deepEqual(depot.listerCategories(d.base, 'depense'), avant);
  // Une catégorie avec sous-catégories : son propre budget ne change pas, celui de la destination si.
  assert.deepEqual(depot.apercuDeplacement(d.base, d.cat('Loisirs'), d.cat('Alimentation')).budgets, ['Manger']);
  assert.deepEqual(depot.apercuDeplacement(d.base, d.cat('Jeux'), null).budgets, ['Loisirs', 'Tout']);
});

test('D71 critère 5 : aucune opération, récurrente ou exclusion perdue ; la structure de la base ne change pas', () => {
  const d = preparer();
  const budget = depot.creerBudget(d.base, { nom: 'Loisirs', maximum: 10000, categorieIds: [d.cat('Loisirs')] });
  depot.exclureDuBudget(d.base, budget, d.ops[4], true);
  const avant = { ...comptage(d.base), structure: structure(d.base) };
  depot.deplacerCategorie(d.base, d.cat('Loisirs'), d.cat('Alimentation'));
  depot.deplacerCategorie(d.base, d.cat('Jeux'), null);
  depot.deplacerCategorie(d.base, d.cat('Courses'), d.cat('Jeux'));
  assert.deepEqual({ ...comptage(d.base), structure: structure(d.base) }, avant);
  assert.deepEqual(depot.listerOperations(d.base).map((o) => o.id).sort((a, b) => a - b), [...d.ops].sort((a, b) => a - b));
  // Toujours deux niveaux.
  const profondeur = d.base.lire('SELECT COUNT(*) AS n FROM categorie c JOIN categorie p ON p.id = c.parent_id WHERE p.parent_id IS NOT NULL')[0].n;
  assert.equal(profondeur, 0);
});

test('D71 : réimporter après un déplacement ne crée ni opération ni catégorie en double (import et export)', () => {
  const base = creerBase(new SQL.Database(), () => {});
  const fichier = 'ID,Note,Amount,Category,Account,Currency,Date,Event,Exclude Report\n'
    + '1,Lidl,-12.50,Courses,Compte,EUR,02/11/2026,,False\n'
    + '2,,-30,Soirée,Compte,EUR,03/11/2026,,False\n';
  const { operations } = lireExportMoneyLover(fichier, '2026-11-17');
  depot.importerOperations(base, operations);
  const id = (nom) => base.lire('SELECT id FROM categorie WHERE nom = ?', [nom])[0].id;
  depot.deplacerCategorie(base, id('Courses'), id('Shopping'));
  depot.deplacerCategorie(base, id('Soirée'), null);
  const categories = base.lire('SELECT COUNT(*) AS n FROM categorie')[0].n;
  const resume = depot.importerOperations(base, operations);
  assert.equal(resume.operations, 0);
  assert.equal(resume.categoriesCreees, 0);
  assert.equal(base.lire('SELECT COUNT(*) AS n FROM categorie')[0].n, categories);
  // L'export garde les mêmes noms ; le réimporter n'ajoute rien non plus.
  const { texte } = ecrireExportMoneyLover(depot.listerOperations(base));
  assert.match(texte, /Courses/);
  const relu = lireExportMoneyLover(texte, '2026-11-17').operations;
  assert.equal(depot.importerOperations(base, relu).operations, 0);
  // Colonne Parent (D45) : même chose.
  const prepare = 'ID,Note,Amount,Category,Account,Currency,Date,Event,Exclude Report,Parent,Icon\n'
    + '1,Lidl,-12.50,Courses,Compte,EUR,02/11/2026,,False,Alimentation,shopping-cart\n';
  assert.equal(depot.importerOperations(base, lireExportMoneyLover(prepare, '2026-11-17').operations).operations, 0);
  assert.equal(base.lire('SELECT COUNT(*) AS n FROM categorie')[0].n, categories);
});
