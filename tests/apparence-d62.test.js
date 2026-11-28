// D62 : couleurs définies à un seul endroit, contrastes lisibles en clair et en sombre, réglage Apparence conservé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const lire = (chemin) => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
const css = lire('src/style.css');
const BLOCS = { clair: /^:root \{\s*color-scheme: light;[^}]*\}/m, sombre: /^:root\[data-theme='sombre'\] \{[^}]*\}/m };

const couleurs = (theme) => Object.fromEntries([...css.match(BLOCS[theme])[0].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

function luminance(hex) {
  assert.match(hex, /^#[0-9A-Fa-f]{6}$/);
  const [r, v, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}
const contraste = (a, b) => {
  const [haut, bas] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (haut + 0.05) / (bas + 0.05);
};

// [texte, fond] : les associations employées par l'appli.
const PAIRES = [
  ...['texte', 'texte-2', 'principal', 'positif', 'negatif'].flatMap((t) => ['fond', 'carte', 'doux'].map((f) => [t, f])),
  ['texte', 'piste'], ['texte-2', 'piste'],
  ['sur-principal', 'principal'], ['sur-principal', 'principal-appui'], ['sur-negatif', 'negatif'],
  ['sur-bandeau', 'bandeau'],
];

for (const theme of ['clair', 'sombre']) {
  test(`apparence : contrastes du texte de 4,5:1 minimum en ${theme}`, () => {
    const c = couleurs(theme);
    for (const [texte, fond] of PAIRES) {
      const rapport = contraste(c[texte], c[fond]);
      assert.ok(rapport >= 4.5, `${texte} sur ${fond} : ${rapport.toFixed(2)}`);
    }
  });
}

test('apparence : le sombre redéfinit toutes les couleurs du clair', () => {
  assert.deepEqual(Object.keys(couleurs('sombre')), Object.keys(couleurs('clair')));
});

test('apparence : aucune couleur écrite en dur hors des deux blocs de style.css', () => {
  const sources = readdirSync(new URL('../src/', import.meta.url), { recursive: true })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => /\.(jsx?|css)$/.test(f) && f !== 'ui/dessins.js') // dessins.js : illustrations en couleur (D42)
    .map((f) => [`src/${f}`, f === 'style.css' ? css.replace(BLOCS.clair, '').replace(BLOCS.sombre, '') : lire(`src/${f}`)]);
  for (const [nom, texte] of [...sources, ['index.html', lire('index.html')]]) {
    assert.doesNotMatch(texte, /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?)\(|(color|background|fill|stroke)\s*[:=]\s*["']?(white|black)\b/, nom);
  }
});

// Le script d'index.html, joué sans navigateur avec un faux téléphone.
function ouvrir({ memoire = new Map(), sombre = false } = {}) {
  const [, script] = lire('index.html').match(/<script id="apparence">([\s\S]*?)<\/script>/);
  let prevenir;
  const telephone = { matches: sombre, addEventListener: (_, f) => { prevenir = f; } };
  const document = { documentElement: { dataset: {} } };
  const window = { matchMedia: () => telephone };
  const localStorage = { getItem: (c) => memoire.get(c) ?? null, setItem: (c, v) => memoire.set(c, v) };
  vm.runInNewContext(script, { window, document, localStorage });
  return {
    apparence: window.apparence,
    theme: () => document.documentElement.dataset.theme,
    telephoneSombre: (oui) => { telephone.matches = oui; prevenir(); },
  };
}

test("apparence : « Automatique » par défaut, suit le téléphone à l'ouverture et en cours d'usage", () => {
  assert.equal(ouvrir({ sombre: true }).theme(), 'sombre');
  const appli = ouvrir();
  assert.equal(appli.apparence.lire(), 'auto');
  assert.equal(appli.theme(), 'clair');
  const vus = [];
  appli.apparence.abonner((t) => vus.push(t));
  appli.telephoneSombre(true);
  assert.equal(appli.theme(), 'sombre');
  assert.deepEqual(vus, ['clair', 'sombre']);
});

test('apparence : le choix est gardé après réouverture et ne suit plus le téléphone', () => {
  const memoire = new Map();
  const premiere = ouvrir({ memoire });
  premiere.apparence.choisir('sombre');
  assert.equal(premiere.theme(), 'sombre');
  const seconde = ouvrir({ memoire });
  assert.equal(seconde.apparence.lire(), 'sombre');
  assert.equal(seconde.theme(), 'sombre');
  seconde.apparence.choisir('clair');
  seconde.telephoneSombre(true);
  assert.equal(seconde.theme(), 'clair');
  seconde.apparence.choisir('auto');
  assert.equal(ouvrir({ memoire, sombre: true }).theme(), 'sombre');
});
