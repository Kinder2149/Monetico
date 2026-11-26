import { useEffect, useState } from 'react';
import { Feuille, Champ, Message, FicheDetail } from './Commun.jsx';
import { ChoixPorteMonnaie } from './Saisie.jsx';
import { formaterEuros, lireMontant, montantPourSaisie } from '../logique/argent.js';
import { aujourdhui, libelleJour } from '../logique/dates.js';
import {
  listerPrets, creerPret, modifierPret, supprimerPret, ajouterRemboursement, supprimerRemboursement,
} from '../donnees/depot.js';

function SansPorteMonnaie({ titre, fermer }) {
  return (
    <Feuille titre={titre} fermer={fermer}>
      <p className="texte-2">Crée d'abord un compte dans l'onglet Comptes.</p>
      <button className="bouton" onClick={fermer}>Compris</button>
    </Feuille>
  );
}

function FormulairePret({ base, porteMonnaie, pret, fermer, rafraichir }) {
  const [personne, setPersonne] = useState(pret?.personne ?? '');
  const [montant, setMontant] = useState(pret ? montantPourSaisie(pret.montant) : '');
  const [date, setDate] = useState(pret?.date ?? aujourdhui());
  const [porteMonnaieId, setPorteMonnaieId] = useState(pret?.porteMonnaieId ?? porteMonnaie[0]?.id ?? null);
  const [note, setNote] = useState(pret?.note ?? '');
  const [compteSolde, setCompteSolde] = useState(pret?.compteSolde ?? false); // D34 : pour mémoire par défaut
  const [message, setMessage] = useState('');

  useEffect(() => setMessage(''), [personne, montant, date]);

  if (porteMonnaie.length === 0) return <SansPorteMonnaie titre="Nouveau prêt" fermer={fermer} />;

  function enregistrer(e) {
    e.preventDefault();
    const centimes = lireMontant(montant);
    if (!personne.trim()) return setMessage('Indique à qui tu as prêté.');
    if (centimes === null || centimes <= 0) return setMessage('Indique un montant, par exemple 50,00.');
    if (pret && centimes < pret.rembourse) {
      return setMessage(`Le montant ne peut pas être inférieur aux remboursements déjà reçus (${formaterEuros(pret.rembourse)}).`);
    }
    if (!date) return setMessage('Choisis une date.');
    const valeurs = { personne: personne.trim(), montant: centimes, date, porteMonnaieId, note: note.trim(), compteSolde };
    if (pret) modifierPret(base, pret.id, valeurs);
    else creerPret(base, valeurs);
    rafraichir();
    fermer();
  }

  return (
    <Feuille titre={pret ? 'Modifier le prêt' : 'Nouveau prêt'} fermer={fermer}>
      <form onSubmit={enregistrer}>
        <Champ libelle="Personne" value={personne} onChange={(e) => setPersonne(e.target.value)}
          placeholder="À qui as-tu prêté ?" autoFocus={!pret} />
        <Champ libelle="Montant prêté (€)" value={montant} onChange={(e) => setMontant(e.target.value)}
          inputMode="decimal" placeholder="0,00" />
        <Champ libelle="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <label className="case case-pret">
          <input type="checkbox" checked={compteSolde} onChange={(e) => setCompteSolde(e.target.checked)} />
          Compter dans mon solde
        </label>
        <p className="texte-2 aide-case">
          {compteSolde
            ? 'Le prêt fait baisser le solde du compte, chaque remboursement le fait remonter.'
            : 'Pour mémoire : ni le prêt ni ses remboursements ne changent tes soldes.'}
        </p>
        {compteSolde && (
          <ChoixPorteMonnaie libelle="L'argent part de" porteMonnaie={porteMonnaie} valeur={porteMonnaieId} choisir={setPorteMonnaieId} />
        )}
        <Champ libelle="Note (facultative)" value={note} onChange={(e) => setNote(e.target.value)} />
        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
      </form>
    </Feuille>
  );
}

function FormulaireRemboursement({ base, porteMonnaie, pret, fermer, rafraichir }) {
  const [montant, setMontant] = useState(montantPourSaisie(pret.resteDu));
  const [date, setDate] = useState(aujourdhui());
  const [porteMonnaieId, setPorteMonnaieId] = useState(pret.porteMonnaieId);
  const [message, setMessage] = useState('');

  useEffect(() => setMessage(''), [montant, date]);

  function enregistrer(e) {
    e.preventDefault();
    const centimes = lireMontant(montant);
    if (centimes === null || centimes <= 0) return setMessage('Indique un montant, par exemple 20,00.');
    if (centimes > pret.resteDu) return setMessage(`Le remboursement dépasse le reste dû (${formaterEuros(pret.resteDu)}).`);
    if (!date) return setMessage('Choisis une date.');
    ajouterRemboursement(base, pret.id, { montant: centimes, date, porteMonnaieId });
    rafraichir();
    fermer();
  }

  return (
    <Feuille titre={`Remboursement de ${pret.personne}`} fermer={fermer}>
      <form onSubmit={enregistrer}>
        <Champ libelle="Montant reçu (€)" value={montant} onChange={(e) => setMontant(e.target.value)} inputMode="decimal" />
        <Champ libelle="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        {pret.compteSolde && (
          <ChoixPorteMonnaie libelle="L'argent arrive sur" porteMonnaie={porteMonnaie} valeur={porteMonnaieId} choisir={setPorteMonnaieId} />
        )}
        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
      </form>
    </Feuille>
  );
}

const Initiale = ({ personne }) => <span className="pastille compte" aria-hidden="true">{personne.charAt(0).toUpperCase()}</span>;

// Fiche d'un prêt (D54) : reste dû, mention « pour mémoire » ou « compté dans mon solde », remboursements,
// « Ajouter un remboursement » ; Modifier et Supprimer en bas.
function FichePret({ base, pret: p, retour, rembourser, modifier, rafraichir }) {
  const [aSupprimer, setASupprimer] = useState(null); // 'pret' ou un remboursement

  function supprimer() {
    if (aSupprimer === 'pret') {
      supprimerPret(base, p.id);
      retour();
    } else {
      supprimerRemboursement(base, aSupprimer.id);
    }
    setASupprimer(null);
    rafraichir();
  }

  const infos = [
    { libelle: 'Prêté', valeur: formaterEuros(p.montant) },
    { libelle: 'Remboursé', valeur: formaterEuros(p.rembourse) },
    { libelle: 'Date du prêt', valeur: libelleJour(p.date) },
    { libelle: 'Solde', valeur: p.compteSolde ? `Compté dans mon solde (${p.porteMonnaie})` : 'Pour mémoire (hors solde)' },
  ];
  if (p.note) infos.push({ libelle: 'Note', valeur: p.note });

  return (
    <>
      <FicheDetail retour={retour} dessin={<Initiale personne={p.personne} />} titre={p.personne}
        montant={p.resteDu === 0 ? 'Remboursé' : formaterEuros(p.resteDu)} classeMontant={p.resteDu === 0 ? 'positif' : ''}
        sousTitre={p.resteDu === 0 ? 'Plus rien à recevoir' : 'Reste dû'}
        infos={infos}
        actions={(
          <>
            <button className={'bouton' + (p.resteDu > 0 ? ' secondaire' : '')} onClick={modifier}>Modifier</button>
            <button className="bouton lien-danger" onClick={() => setASupprimer('pret')}>Supprimer</button>
          </>
        )}>
        <h3 className="titre-section">Remboursements reçus</h3>
        {p.remboursements.length === 0 ? (
          <p className="texte-2">Aucun pour l'instant.</p>
        ) : (
          <ul className="carte liste depenses-budget">
            {p.remboursements.map((r) => (
              <li key={r.id}>
                <span className="ligne-nom">
                  {libelleJour(r.date)}
                  {p.compteSolde && <small className="texte-2 detail">Sur {r.porteMonnaie}</small>}
                </span>
                <span className="positif">+ {formaterEuros(r.montant)}</span>
                <button className="bouton-petit lien-danger" onClick={() => setASupprimer(r)}>Supprimer</button>
              </li>
            ))}
          </ul>
        )}
        {p.resteDu > 0 && <button className="bouton espace-haut" onClick={rembourser}>Ajouter un remboursement</button>}
      </FicheDetail>
      {aSupprimer && (
        <Feuille titre={aSupprimer === 'pret' ? 'Supprimer ce prêt ?' : 'Supprimer ce remboursement ?'} fermer={() => setASupprimer(null)}>
          <p className="texte-2">
            {aSupprimer === 'pret'
              ? `Le prêt et ses remboursements seront supprimés${p.compteSolde ? ' ; les soldes reviendront comme avant le prêt' : ''}.`
              : `Le remboursement de ${formaterEuros(aSupprimer.montant)} sera supprimé et le reste dû remontera d'autant.`}
          </p>
          <div className="actions">
            <button className="bouton secondaire" onClick={() => setASupprimer(null)}>Annuler</button>
            <button className="bouton danger" onClick={supprimer}>Supprimer</button>
          </div>
        </Feuille>
      )}
    </>
  );
}

// Écran des prêts (onglet Comptes, D27) : l'argent qu'on me doit, rangé « En cours » / « Remboursés » (D54).
export default function Prets({ base, porteMonnaie, rafraichir }) {
  const [ouvert, setOuvert] = useState(null); // id du prêt affiché
  const [fenetre, setFenetre] = useState(null); // 'nouveau', 'modifier' ou 'rembourser'
  const prets = listerPrets(base);
  const affiche = prets.find((p) => p.id === ouvert);
  const fermerFenetre = () => setFenetre(null);
  const totalDu = prets.reduce((somme, p) => somme + p.resteDu, 0);
  const groupes = [['En cours', prets.filter((p) => p.resteDu > 0)], ['Remboursés', prets.filter((p) => p.resteDu === 0)]];

  return (
    <>
      <div className="comptes-total">
        <span className="texte-2">On me doit</span>
        <strong className="solde-grand">{formaterEuros(totalDu)}</strong>
      </div>

      {prets.length === 0 && <p className="vide">Aucun prêt en cours.</p>}
      {groupes.filter(([, liste]) => liste.length > 0).map(([titre, liste]) => (
        <section key={titre}>
          <h2 className="titre-section">{titre}</h2>
          <ul className="carte liste">
            {liste.map((p) => (
              <li key={p.id}>
                <button className="ligne" onClick={() => setOuvert(p.id)}>
                  <Initiale personne={p.personne} />
                  <span className="ligne-nom">
                    {p.personne}
                    <small className="texte-2 detail">
                      Prêté : {formaterEuros(p.montant)} · {libelleJour(p.date)}{p.compteSolde ? '' : ' · pour mémoire'}
                    </small>
                  </span>
                  {p.resteDu === 0
                    ? <span className="badge-rembourse">Remboursé</span>
                    : <span>{formaterEuros(p.resteDu)}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <button className="bouton espace-haut" onClick={() => setFenetre('nouveau')}>Ajouter un prêt</button>

      {affiche && (
        <FichePret base={base} pret={affiche} rafraichir={rafraichir} retour={() => setOuvert(null)}
          rembourser={() => setFenetre('rembourser')} modifier={() => setFenetre('modifier')} />
      )}
      {fenetre === 'nouveau' && (
        <FormulairePret base={base} porteMonnaie={porteMonnaie} fermer={fermerFenetre} rafraichir={rafraichir} />
      )}
      {fenetre === 'modifier' && affiche && (
        <FormulairePret base={base} porteMonnaie={porteMonnaie} pret={affiche} fermer={fermerFenetre} rafraichir={rafraichir} />
      )}
      {fenetre === 'rembourser' && affiche && (
        <FormulaireRemboursement base={base} porteMonnaie={porteMonnaie} pret={affiche} fermer={fermerFenetre} rafraichir={rafraichir} />
      )}
    </>
  );
}
