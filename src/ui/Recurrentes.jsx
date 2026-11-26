import { useEffect, useState } from 'react';
import { Feuille, Champ, Message, FicheDetail } from './Commun.jsx';
import { Pastille } from './Categories.jsx';
import { ChoixCategorie, ChoixPorteMonnaie } from './Saisie.jsx';
import { formaterEuros, lireMontant, montantPourSaisie } from '../logique/argent.js';
import { aujourdhui, jourPrevu, libelleJour, libelleDate, dateDeValidation } from '../logique/dates.js';
import {
  creerRecurrente, modifierRecurrente, supprimerRecurrente,
  recurrentesAValider, recurrentesDuMois, validerRecurrente,
} from '../donnees/depot.js';

const signe = (r) => (r.type === 'revenu' ? '+' : '−');
const couleur = (r) => (r.type === 'revenu' ? 'positif' : 'negatif');
const leJour = (j) => (j === 1 ? 'Le 1er du mois' : `Le ${j} du mois`);

function Formulaire({ base, porteMonnaie, recurrente, fermer, rafraichir }) {
  const [type, setType] = useState(recurrente?.type ?? 'depense');
  const [montant, setMontant] = useState(recurrente ? montantPourSaisie(recurrente.montant) : '');
  const [categorieId, setCategorieId] = useState(recurrente?.categorieId ?? null);
  const [porteMonnaieId, setPorteMonnaieId] = useState(recurrente?.porteMonnaieId ?? porteMonnaie[0]?.id ?? null);
  const [jour, setJour] = useState(recurrente?.jour ?? 1);
  const [note, setNote] = useState(recurrente?.note ?? '');
  const [message, setMessage] = useState('');
  const [confirmer, setConfirmer] = useState(false);

  useEffect(() => setMessage(''), [type, montant, categorieId, porteMonnaieId, jour]);

  if (porteMonnaie.length === 0) {
    return (
      <Feuille titre="Nouvelle récurrente" fermer={fermer}>
        <p className="texte-2">Crée d'abord un compte dans l'onglet Comptes.</p>
        <button className="bouton" onClick={fermer}>Compris</button>
      </Feuille>
    );
  }

  function changerType(nouveau) {
    if (nouveau !== type) setCategorieId(null);
    setType(nouveau);
  }

  function enregistrer(e) {
    e.preventDefault();
    const centimes = lireMontant(montant);
    if (centimes === null || centimes <= 0) return setMessage('Indique un montant, par exemple 12,50.');
    if (!categorieId) return setMessage('Choisis une catégorie.');
    const valeurs = { type, montant: centimes, categorieId, porteMonnaieId, jour, note: note.trim() };
    if (recurrente) modifierRecurrente(base, recurrente.id, valeurs);
    else creerRecurrente(base, valeurs);
    rafraichir();
    fermer();
  }

  function supprimer() {
    supprimerRecurrente(base, recurrente.id);
    rafraichir();
    fermer();
  }

  if (confirmer) {
    return (
      <Feuille titre="Supprimer cette récurrente ?" fermer={fermer}>
        <p className="texte-2">Elle ne sera plus proposée chaque mois. Les opérations déjà validées restent dans la liste.</p>
        <div className="actions">
          <button className="bouton secondaire" onClick={() => setConfirmer(false)}>Annuler</button>
          <button className="bouton danger" onClick={supprimer}>Supprimer</button>
        </div>
      </Feuille>
    );
  }

  return (
    <Feuille titre={recurrente ? 'Modifier la récurrente' : 'Nouvelle récurrente'} fermer={fermer}>
      <form onSubmit={enregistrer}>
        <div className="bascule" role="tablist">
          <button type="button" role="tab" aria-selected={type === 'depense'}
            className={type === 'depense' ? 'actif' : ''} onClick={() => changerType('depense')}>Dépense</button>
          <button type="button" role="tab" aria-selected={type === 'revenu'}
            className={type === 'revenu' ? 'actif' : ''} onClick={() => changerType('revenu')}>Revenu</button>
        </div>
        <Champ libelle="Montant (€)" value={montant} onChange={(e) => setMontant(e.target.value)}
          inputMode="decimal" placeholder="0,00" className="montant-saisie" />
        <ChoixCategorie key={type} base={base} type={type} choisie={categorieId} choisir={setCategorieId} />
        <ChoixPorteMonnaie libelle="Compte" porteMonnaie={porteMonnaie} valeur={porteMonnaieId} choisir={setPorteMonnaieId} />
        <label className="champ">
          <span>Jour prévu chaque mois</span>
          <select value={jour} onChange={(e) => setJour(Number(e.target.value))}>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((j) => (
              <option key={j} value={j}>{j === 1 ? '1er' : `le ${j}`}</option>
            ))}
          </select>
        </label>
        <Champ libelle="Note (facultative)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Loyer, Salaire…" />
        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
        {recurrente && (
          <button className="bouton lien-danger" type="button" onClick={() => setConfirmer(true)}>
            Supprimer cette récurrente
          </button>
        )}
      </form>
    </Feuille>
  );
}

// Fiche d'une récurrente (D54) : Valider si elle est à valider ce mois-ci, sinon « Validée le … » ;
// Modifier et Supprimer en bas.
function FicheRecurrente({ base, recurrente: r, mois, retour, modifier, rafraichir }) {
  const [validation, setValidation] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  const aValider = r.valideeLe === null;
  const etat = aValider ? 'À valider ce mois-ci' : `Validée le ${libelleDate(r.valideeLe)}`;

  function supprimer() {
    supprimerRecurrente(base, r.id);
    retour();
    rafraichir();
  }

  return (
    <>
      <FicheDetail retour={retour}
        dessin={<Pastille categorie={{ nom: r.categorie, icone: r.icone }} />}
        titre={r.note || r.categorie}
        montant={`${signe(r)} ${formaterEuros(r.montant)}`}
        classeMontant={couleur(r)}
        sousTitre={`${r.type === 'revenu' ? 'Revenu' : 'Dépense'} récurrent${r.type === 'revenu' ? '' : 'e'}`}
        infos={[
          { libelle: 'Ce mois-ci', valeur: etat },
          { libelle: 'Jour prévu', valeur: leJour(r.jour) },
          { libelle: 'Catégorie', valeur: [r.categorieParent, r.categorie].filter(Boolean).join(' › ') },
          { libelle: 'Compte', valeur: r.porteMonnaie },
        ]}
        actions={(
          <>
            {aValider && <button className="bouton" onClick={() => setValidation(true)}>Valider</button>}
            <button className={'bouton' + (aValider ? ' secondaire espace-haut' : '')} onClick={() => modifier(r)}>Modifier</button>
            <button className="bouton lien-danger" onClick={() => setConfirmer(true)}>Supprimer</button>
          </>
        )} />
      {validation && (
        <Validation base={base} recurrente={r} mois={mois} fermer={() => setValidation(false)} rafraichir={rafraichir} />
      )}
      {confirmer && (
        <Feuille titre="Supprimer cette récurrente ?" fermer={() => setConfirmer(false)}>
          <p className="texte-2">Elle ne sera plus proposée chaque mois. Les opérations déjà validées restent dans la liste.</p>
          <div className="actions">
            <button className="bouton secondaire" onClick={() => setConfirmer(false)}>Annuler</button>
            <button className="bouton danger" onClick={supprimer}>Supprimer</button>
          </div>
        </Feuille>
      )}
    </>
  );
}

// Écran des récurrentes (onglet Comptes) : Dépenses et Revenus avec total par mois et état du mois (D54).
export default function Recurrentes({ base, porteMonnaie, rafraichir }) {
  const [ouverte, setOuverte] = useState(null); // identifiant de la récurrente dont la fiche est ouverte
  const [edition, setEdition] = useState(null); // null, 'nouvelle' ou une récurrente
  const mois = aujourdhui().slice(0, 7);
  const { depenses, revenus } = recurrentesDuMois(base, mois);
  const toutes = [...depenses.liste, ...revenus.liste];
  const affichee = toutes.find((r) => r.id === ouverte);

  return (
    <>
      {toutes.length === 0 && <p className="vide">Aucune opération récurrente. Ajoute par exemple ton loyer ou ton salaire.</p>}
      {[['Dépenses', depenses], ['Revenus', revenus]].filter(([, g]) => g.liste.length > 0).map(([titre, g]) => (
        <section key={titre}>
          <h2 className="titre-section titre-jour"><span>{titre}</span><span>{formaterEuros(g.total)} par mois</span></h2>
          <ul className="carte liste">
            {g.liste.map((r) => (
              <li key={r.id}>
                <button className="ligne" onClick={() => setOuverte(r.id)}>
                  <Pastille categorie={{ nom: r.categorie, icone: r.icone }} />
                  <span className="ligne-nom">
                    {r.note || r.categorie}
                    <small className="texte-2 detail">
                      {leJour(r.jour)} · <span className={r.valideeLe ? 'etat-validee' : 'etat-a-valider'}>{r.valideeLe ? 'validée' : 'à valider'}</span>
                    </small>
                  </span>
                  <span className={couleur(r)}>{signe(r)} {formaterEuros(r.montant)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <button className="bouton espace-haut" onClick={() => setEdition('nouvelle')}>Ajouter une récurrente</button>
      {affichee && (
        <FicheRecurrente base={base} recurrente={affichee} mois={mois} retour={() => setOuverte(null)}
          modifier={setEdition} rafraichir={rafraichir} />
      )}
      {edition && (
        <Formulaire base={base} porteMonnaie={porteMonnaie} recurrente={edition === 'nouvelle' ? null : edition}
          fermer={() => setEdition(null)} rafraichir={rafraichir} />
      )}
    </>
  );
}

// Validation avec la date réelle d'encaissement (jour prévu proposé).
// `mois` : le mois validé ; la fiche d'un budget passe aussi sa date prévue, qui peut être d'un autre mois (D52).
export function Validation({ base, recurrente: r, mois, dateProposee = jourPrevu(r.jour), fermer, rafraichir }) {
  const [date, setDate] = useState(dateDeValidation(dateProposee));
  const [message, setMessage] = useState('');

  function valider(e) {
    e.preventDefault();
    if (!date) return setMessage('Choisis une date.');
    validerRecurrente(base, r, mois, date);
    rafraichir();
    fermer();
  }

  return (
    <Feuille titre={`Valider : ${r.categorie}`} fermer={fermer}>
      <form onSubmit={valider}>
        <p className="texte-2">
          {r.type === 'revenu' ? 'Revenu' : 'Dépense'} de {formaterEuros(r.montant)} sur {r.porteMonnaie}.
          Le solde change une fois validé.
        </p>
        <Champ libelle="Date réelle d'encaissement" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Message texte={message} />
        <button className="bouton" type="submit">Valider</button>
      </form>
    </Feuille>
  );
}

// Carte « À valider · N » de l'accueil (D53) : récurrentes du mois en cours pas encore validées.
export function AValider({ base, rafraichir }) {
  const [enValidation, setEnValidation] = useState(null);
  const mois = aujourdhui().slice(0, 7);
  const aValider = recurrentesAValider(base, mois);
  if (aValider.length === 0) return null;

  return (
    <>
      <div className="carte a-valider">
        <p className="titre-carte">À valider · {aValider.length}</p>
        <ul className="lignes-a-valider">
          {aValider.map((r) => (
            <li key={r.id}>
              <Pastille categorie={{ nom: r.categorie, icone: r.icone }} />
              <span className="ligne-nom">
                {r.note || r.categorie}
                <small className="texte-2 detail">Prévu {libelleJour(jourPrevu(r.jour)).toLowerCase()}</small>
                <span className={'montant-a-valider ' + couleur(r)}>{signe(r)} {formaterEuros(r.montant)}</span>
              </span>
              <button className="bouton-petit" onClick={() => setEnValidation(r)}
                aria-label={`Valider ${r.note || r.categorie}`}>Valider</button>
            </li>
          ))}
        </ul>
      </div>
      {enValidation && (
        <Validation base={base} recurrente={enValidation} mois={mois}
          fermer={() => setEnValidation(null)} rafraichir={rafraichir} />
      )}
    </>
  );
}
