// D38, E2.5 : l'appui long doit agir partout. Toute liste d'opérations transmet l'ouverture et les actions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

test('appui long : chaque liste d\'opérations reçoit ses actions', () => {
  const dossier = new URL('../src/ui/', import.meta.url);
  let listes = 0;
  for (const fichier of readdirSync(dossier).filter((f) => f.endsWith('.jsx'))) {
    const source = readFileSync(new URL(fichier, dossier), 'utf8');
    for (const [balise] of source.matchAll(/<ListeOperations\b[\s\S]*?\/>/g)) {
      listes += 1;
      assert.match(balise, /\bouvrir=\{/, `${fichier} : ${balise}`);
      assert.match(balise, /\bagir=\{/, `${fichier} : ${balise}`);
    }
  }
  assert.ok(listes >= 6);
});
