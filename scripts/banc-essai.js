// Banc d'essai : lance tous les tests et écrit un résumé d'une page dans rapports/banc-essai.md.
// Niveau N1 (R34) : calculs et écrans rendus sans navigateur. Code de sortie 1 si un test échoue.
import { run } from 'node:test';
import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';

const dossier = new URL('../tests/', import.meta.url);
const fichiers = readdirSync(dossier).filter((f) => f.endsWith('.test.js')).map((f) => new URL(f, dossier).pathname.replace(/^\/(\w:)/, '$1'));

const git = (commande) => { try { return execSync(`git ${commande}`, { encoding: 'utf8' }).trim(); } catch { return 'inconnu'; } };
const version = `${git('rev-parse --short HEAD')}${git('status --porcelain') ? ' (+ modifications non enregistrées)' : ''}`;

const resultats = [];
const debut = Date.now();
for await (const evenement of run({ files: fichiers })) {
  if (evenement.type !== 'test:pass' && evenement.type !== 'test:fail') continue;
  if (evenement.data.details?.type === 'suite') continue;
  resultats.push({
    nom: evenement.data.name,
    fichier: String(evenement.data.file ?? '').split(/[\\/]/).pop(),
    ok: evenement.type === 'test:pass',
    ms: Math.round(evenement.data.details?.duration_ms ?? 0),
    erreur: evenement.data.details?.error?.message?.split('\n')[0] ?? '',
  });
}

const echecs = resultats.filter((r) => !r.ok);
const verdict = echecs.length === 0 ? 'VERT' : 'ROUGE';
const lignes = [
  '# Banc d\'essai — Moneto',
  '',
  `- Date : ${new Date().toLocaleString('fr-FR')}`,
  `- Version du code : ${version}`,
  '- Niveau de preuve : N1 (calculs et écrans rendus sans navigateur)',
  `- Verdict : **${verdict}** — ${resultats.length - echecs.length} réussis, ${echecs.length} échoués, ${resultats.length} au total`,
  `- Durée totale : ${((Date.now() - debut) / 1000).toFixed(1)} s`,
  '',
  '| Résultat | Test | Fichier | Durée |',
  '|---|---|---|---|',
  ...resultats.map((r) => `| ${r.ok ? 'vert' : 'ROUGE'} | ${r.nom}${r.erreur ? ` — ${r.erreur}` : ''} | ${r.fichier} | ${r.ms} ms |`),
  '',
];
mkdirSync(new URL('../rapports/', import.meta.url), { recursive: true });
writeFileSync(new URL('../rapports/banc-essai.md', import.meta.url), lignes.join('\n'), 'utf8');
console.log(`Banc d'essai : ${verdict} — ${resultats.length - echecs.length}/${resultats.length} tests réussis (résumé : rapports/banc-essai.md)`);
process.exit(echecs.length ? 1 : 0);
