// Défauts relevés à la vérification du bloc E, corrigés avant la fusion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  periodesDuBudget, bornesJusqua, dateDeValidation, libelleJour, libellePeriode, decaler,
} from '../src/logique/dates.js';

test('mois précédents d\'un budget démarrant le 29, 30 ou 31 : ni doublon ni trou', () => {
  for (const depart of [1, 15, 29, 30, 31]) {
    for (const jour of ['2026-05-30', '2026-03-29', '2026-04-30', '2027-01-01', '2028-02-29']) {
      const periodes = periodesDuBudget(depart, jour, 12);
      assert.equal(periodes.length, 12);
      assert.ok(periodes[0].debut <= jour && periodes[0].fin >= jour);
      for (let i = 1; i < 12; i++) assert.equal(decaler(periodes[i].fin, 1), periodes[i - 1].debut, `${depart} ${jour}`);
    }
  }
  assert.deepEqual(periodesDuBudget(31, '2026-05-30', 2)[1], { debut: '2026-03-31', fin: '2026-04-29' });
});

test('camembert : un mois s\'arrête à aujourd\'hui (comme le solde, D41)', () => {
  assert.deepEqual(bornesJusqua('2026-11-10', '2026-11-26'), { debut: '2026-11-01', fin: '2026-11-26' });
  assert.deepEqual(bornesJusqua('2026-10-10', '2026-11-26'), { debut: '2026-10-01', fin: '2026-10-31' });
  const futur = bornesJusqua('2026-12-10', '2026-11-26');
  assert.ok(futur.fin < futur.debut);
});

test('validation : jamais de date future proposée', () => {
  assert.equal(dateDeValidation('2026-11-27', '2026-11-26'), '2026-11-26');
  assert.equal(dateDeValidation('2026-11-05', '2026-11-26'), '2026-11-05');
});

test('le premier du mois s\'écrit « 1er »', () => {
  assert.equal(libelleJour('2026-11-01', '2026-11-26'), 'Dimanche 1er novembre');
  assert.equal(libellePeriode({ debut: '2026-12-01', fin: '2026-12-31' }), 'du 1er déc. au 31 déc.');
  assert.equal(libelleJour('2026-11-11', '2026-11-26'), 'Mercredi 11 novembre');
});
