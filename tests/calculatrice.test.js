// D58 : calculatrice du champ montant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerMontant, estUnCalcul, resultatPourSaisie } from '../src/logique/argent.js';

const resultat = (texte) => resultatPourSaisie(calculerMontant(texte).centimes);

test('D58 : les quatre opérations, arrondies au centime', () => {
  assert.equal(resultat('3+2'), '5');
  assert.equal(resultat('10-2,50'), '7,50');
  assert.equal(resultat('2×3,5'), '7');
  assert.equal(resultat('7÷2'), '3,50');
  assert.equal(resultat('10÷3'), '3,33');
  assert.equal(resultat('20÷3'), '6,67');
  assert.equal(resultat('2,01÷2'), '1,01');
});

test('D58 : × et ÷ avant + et −, signes du clavier acceptés', () => {
  assert.equal(resultat('2+3×4'), '14');
  assert.equal(resultat('10−6÷2'), '7');
  assert.equal(resultat('2*3+4/2='), '8');
  assert.equal(resultat('1 000 + 2.5 €'), '1002,50');
  assert.equal(resultat('12,5'), '12,50');
});

test('D58 : résultat nul, négatif ou calcul incomplet refusé avec un message', () => {
  assert.match(calculerMontant('3-3').erreur, /supérieur à zéro/);
  assert.match(calculerMontant('2-5').erreur, /supérieur à zéro/);
  assert.match(calculerMontant('3+').erreur, /incomplet/);
  assert.match(calculerMontant('3×').erreur, /incomplet/);
  assert.match(calculerMontant('5÷0').erreur, /diviser par zéro/);
  for (const texte of ['', 'abc', '3++2', '+3', '(1+2)', '1,234+1']) {
    assert.ok(calculerMontant(texte).erreur, texte);
    assert.equal(calculerMontant(texte).centimes, undefined, texte);
  }
});

test('D58 : seul un calcul est transformé quand on quitte le champ', () => {
  for (const texte of ['3+2', '3+', '7÷2', '12=']) assert.equal(estUnCalcul(texte), true, texte);
  for (const texte of ['', '5', '12,50', '-5', '1 234,56 €']) assert.equal(estUnCalcul(texte), false, texte);
});
