// E7 (D54) : résumés du bloc « Gérer » et vocabulaire « compte » partout. La suppression refusée d'un
// compte utilisé (D22) est déjà couverte par bloc-a.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';

const SQL = await initSqlJs();

test('D54 : résumés du bloc « Gérer » (récurrentes à valider, « On me doit »)', () => {
  const base = creerBase(new SQL.Database());
  depot.remplirDemonstration(base, '2026-11-24');
  const r = depot.resumesGerer(base, '2026-11');
  assert.equal(r.recurrentes, 3);
  assert.equal(r.aValider, 2);
  assert.equal(r.onMeDoit, 15000);
});

test('D54 : le mot « porte-monnaie » n\'apparaît plus dans aucun texte de l\'appli', () => {
  for (const dossier of ['../src/ui/', '../src/logique/', '../src/donnees/']) {
    const url = new URL(dossier, import.meta.url);
    for (const fichier of readdirSync(url)) {
      // Les commentaires et les noms internes (porteMonnaie) ne sont pas des textes affichés.
      const code = readFileSync(new URL(fichier, url), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|\s)\/\/.*$/gm, '');
      assert.doesNotMatch(code, /porte-monnaie/i, fichier);
    }
  }
});
