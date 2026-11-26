// F5 (D63, D74) : packs d'icônes de catégories.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import initSqlJs from 'sql.js';
import { creerBase } from '../src/donnees/base.js';
import * as depot from '../src/donnees/depot.js';
import { DESSINS, TRAITS, PACKS, image3d, lirePack, choisirPack } from '../src/ui/dessins.js';

const SQL = await initSqlJs();

// Le téléphone garde ce réglage ; ici une mémoire le remplace.
const memoire = new Map();
globalThis.localStorage = { getItem: (c) => memoire.get(c) ?? null, setItem: (c, v) => memoire.set(c, String(v)) };

test('D63 : les trois packs couvrent les mêmes clés (images 3D présentes, en PNG)', () => {
  assert.deepEqual(PACKS.map((p) => p.nom), ['Couleur plat', '3D', 'Trait simple']);
  const cles = Object.keys(DESSINS);
  assert.equal(cles.length, 70);
  assert.deepEqual(Object.keys(TRAITS).sort(), [...cles].sort());
  for (const cle of cles) {
    assert.ok(TRAITS[cle], `pictogramme absent : ${cle}`);
    const image = readFileSync(new URL(`../public/${image3d(cle)}`, import.meta.url));
    assert.equal(image.subarray(1, 4).toString(), 'PNG', cle);
  }
});

test('D63 : « Couleur plat » par défaut, et le pack choisi est conservé après réouverture', async () => {
  memoire.clear();
  assert.equal(lirePack(), 'plat');
  choisirPack('3d');
  const reouverte = await import('../src/ui/dessins.js?reouverture');
  assert.equal(reouverte.lirePack(), '3d');
  choisirPack('inconnu');
  assert.equal(lirePack(), '3d');
});

test('D63 : changer de pack n\'écrit rien en base ; icône choisie et photo de la galerie restent telles quelles', () => {
  const base = creerBase(new SQL.Database());
  const photo = 'data:image/jpeg;base64,AAAA';
  depot.creerCategorie(base, { nom: 'Choisie', icone: 'dog', type: 'depense', parentId: null });
  depot.creerCategorie(base, { nom: 'Galerie', icone: photo, type: 'depense', parentId: null });
  const avant = depot.listerCategories(base, 'depense');
  for (const { id } of PACKS) {
    choisirPack(id);
    assert.deepEqual(depot.listerCategories(base, 'depense'), avant);
  }
  assert.equal(avant.find((c) => c.nom === 'Choisie').icone, 'dog');
  assert.equal(avant.find((c) => c.nom === 'Galerie').icone, photo);
});
