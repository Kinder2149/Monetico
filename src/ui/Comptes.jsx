import { useState } from 'react';
import { Feuille, Champ, Message, FicheDetail } from './Commun.jsx';
import { IconePorteMonnaie } from './Icones.jsx';
import { formaterEuros, lireMontant, montantPourSaisie, totauxComptes } from '../logique/argent.js';
import {
  creerPorteMonnaie, modifierPorteMonnaie, supprimerPorteMonnaie, porteMonnaieUtilise, resumesGerer,
  quotidienParDefaut, mettreAJourValeur,
} from '../donnees/depot.js';
import { aujourdhui, moisDe } from '../logique/dates.js';

const REFUS_SUPPRESSION = 'Ce compte contient des opérations : supprime-les ou change-les de compte avant de le supprimer.';

function Formulaire({ base, porteMonnaie, fermer, rafraichir }) {
  const [nom, setNom] = useState(porteMonnaie?.nom ?? '');
  const [solde, setSolde] = useState(porteMonnaie ? montantPourSaisie(porteMonnaie.soldeDepart) : '');
  const [message, setMessage] = useState('');
  const [confirmer, setConfirmer] = useState(false);
  // D61 : un compte existant garde sa case ; pour un nouveau, elle suit le nom tant qu'on n'y a pas touché
  // (décochée pour un livret, une assurance vie ou une pocket).
  const [quotidienChoisi, setQuotidienChoisi] = useState(porteMonnaie ? porteMonnaie.quotidien : null);
  const quotidien = quotidienChoisi ?? quotidienParDefaut(nom);

  function enregistrer(e) {
    e.preventDefault();
    const soldeDepart = solde.trim() === '' ? 0 : lireMontant(solde);
    if (!nom.trim()) return setMessage('Donne un nom au compte.');
    if (soldeDepart === null) return setMessage('Le solde de départ doit être un montant, par exemple 150,00.');
    const valeurs = { nom: nom.trim(), soldeDepart, quotidien };
    if (porteMonnaie) modifierPorteMonnaie(base, porteMonnaie.id, valeurs);
    else creerPorteMonnaie(base, valeurs);
    rafraichir();
    fermer();
  }

  function demanderSuppression() {
    if (porteMonnaieUtilise(base, porteMonnaie.id)) {
      setMessage(REFUS_SUPPRESSION);
    } else {
      setConfirmer(true);
    }
  }

  function supprimer() {
    supprimerPorteMonnaie(base, porteMonnaie.id);
    rafraichir();
    fermer();
  }

  if (confirmer) {
    return (
      <Feuille titre="Supprimer ce compte ?" fermer={fermer}>
        <p className="texte-2">« {porteMonnaie.nom} » sera supprimé définitivement.</p>
        <div className="actions">
          <button className="bouton secondaire" onClick={() => setConfirmer(false)}>Annuler</button>
          <button className="bouton danger" onClick={supprimer}>Supprimer</button>
        </div>
      </Feuille>
    );
  }

  return (
    <Feuille titre={porteMonnaie ? 'Modifier le compte' : 'Nouveau compte'} fermer={fermer}>
      <form onSubmit={enregistrer}>
        <Champ libelle="Nom" value={nom} onChange={(e) => setNom(e.target.value)}
          placeholder="Compte courant, Espèces…" autoFocus={!porteMonnaie} />
        <Champ libelle="Solde de départ (€)" value={solde} onChange={(e) => setSolde(e.target.value)}
          inputMode="decimal" placeholder="0,00" />
        <label className="case case-pret">
          <input type="checkbox" checked={quotidien} onChange={(e) => setQuotidienChoisi(e.target.checked)} />
          Compter dans mon quotidien
        </label>
        <p className="texte-2 aide-case">
          {quotidien
            ? 'Le compte entre dans le solde, les entrées et sorties et les budgets.'
            : 'Épargne ou placement : à part du solde, des entrées et sorties et des budgets.'}
        </p>
        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
        {porteMonnaie && (
          <button className="bouton lien-danger" type="button" onClick={demanderSuppression}>
            Supprimer ce compte
          </button>
        )}
      </form>
    </Feuille>
  );
}

// Même dessin de porte-monnaie pour tous les comptes (D54).
const DessinCompte = () => <span className="pastille compte" aria-hidden="true"><IconePorteMonnaie /></span>;

// « Mettre à jour la valeur » d'un compte d'épargne ou de placement (D61) : l'écart avec le solde
// devient une ligne de son historique, ni dépense ni revenu.
function MiseAJourValeur({ base, compte, fermer, rafraichir }) {
  const [valeur, setValeur] = useState(montantPourSaisie(compte.solde));
  const [message, setMessage] = useState('');

  function enregistrer(e) {
    e.preventDefault();
    const centimes = lireMontant(valeur);
    if (centimes === null) return setMessage('Indique un montant, par exemple 1 250,00.');
    mettreAJourValeur(base, compte.id, centimes, aujourdhui());
    rafraichir();
    fermer();
  }

  return (
    <Feuille titre="Mettre à jour la valeur" fermer={fermer}>
      <form onSubmit={enregistrer}>
        <p className="texte-2">Valeur actuelle : {formaterEuros(compte.solde)}. L'écart ne compte ni comme dépense ni comme revenu.</p>
        <Champ libelle="Nouvelle valeur (€)" value={valeur} onChange={(e) => { setValeur(e.target.value); setMessage(''); }}
          inputMode="decimal" autoFocus />
        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
      </form>
    </Feuille>
  );
}

// Fiche d'un compte (D54) : solde, solde de départ, « Voir ses opérations », Modifier, Supprimer.
// Hors quotidien (D61) : « Mettre à jour la valeur ».
function FicheCompte({ base, compte: p, retour, modifier, voirOperations, rafraichir }) {
  const [suppression, setSuppression] = useState(null); // null, 'confirmer' ou 'refus'
  const [miseAJour, setMiseAJour] = useState(false);

  function supprimer() {
    supprimerPorteMonnaie(base, p.id);
    retour();
    rafraichir();
  }

  return (
    <>
      <FicheDetail retour={retour} dessin={<DessinCompte />} titre={p.nom}
        montant={formaterEuros(p.solde)} classeMontant={p.solde < 0 ? 'negatif' : ''} sousTitre="Solde aujourd'hui"
        infos={[
          { libelle: 'Solde de départ', valeur: formaterEuros(p.soldeDepart) },
          { libelle: 'Dans mon quotidien', valeur: p.quotidien ? 'Oui' : 'Non, épargne et placements' },
        ]}
        actions={(
          <>
            {!p.quotidien && (
              <button className="bouton" onClick={() => setMiseAJour(true)}>Mettre à jour la valeur</button>
            )}
            <button className={'bouton' + (p.quotidien ? '' : ' secondaire espace-haut')} onClick={() => modifier(p)}>Modifier</button>
            <button className="bouton lien-danger"
              onClick={() => setSuppression(porteMonnaieUtilise(base, p.id) ? 'refus' : 'confirmer')}>Supprimer</button>
          </>
        )}>
        <button className="carte ligne lien fiche-lien" onClick={() => voirOperations(p.id)}>
          <span className="ligne-nom">Voir ses opérations</span>
          <span aria-hidden="true">›</span>
        </button>
      </FicheDetail>
      {miseAJour && <MiseAJourValeur base={base} compte={p} fermer={() => setMiseAJour(false)} rafraichir={rafraichir} />}
      {suppression === 'refus' && (
        <Feuille titre="Suppression impossible" fermer={() => setSuppression(null)}>
          <p className="texte-2">{REFUS_SUPPRESSION}</p>
          <button className="bouton" onClick={() => setSuppression(null)}>Compris</button>
        </Feuille>
      )}
      {suppression === 'confirmer' && (
        <Feuille titre="Supprimer ce compte ?" fermer={() => setSuppression(null)}>
          <p className="texte-2">« {p.nom} » sera supprimé définitivement.</p>
          <div className="actions">
            <button className="bouton secondaire" onClick={() => setSuppression(null)}>Annuler</button>
            <button className="bouton danger" onClick={supprimer}>Supprimer</button>
          </div>
        </Feuille>
      )}
    </>
  );
}

function LigneGerer({ titre, resume, toucher }) {
  return (
    <li>
      <button className="ligne" onClick={toucher}>
        <span className="ligne-nom">{titre}<small className="texte-2 detail">{resume}</small></span>
        <span aria-hidden="true">›</span>
      </button>
    </li>
  );
}

export default function Comptes({ base, porteMonnaie, rafraichir, ouvrirCategories, ouvrirRecurrentes, ouvrirPrets, voirOperations }) {
  const [ouvert, setOuvert] = useState(null); // identifiant du compte dont la fiche est ouverte
  const [edition, setEdition] = useState(null); // null, 'nouveau' ou un compte
  const affiche = porteMonnaie.find((p) => p.id === ouvert);
  const resumes = resumesGerer(base, moisDe(aujourdhui()));
  // D61 : le total en grand ne compte que le quotidien ; l'épargne a son bloc et son total ; patrimoine = les deux.
  const { quotidien, epargne, patrimoine } = totauxComptes(porteMonnaie);
  const duQuotidien = porteMonnaie.filter((p) => p.quotidien);
  const enEpargne = porteMonnaie.filter((p) => !p.quotidien);
  const liste = (comptes) => (
    <ul className="carte liste">
      {comptes.map((p) => (
        <li key={p.id}>
          <button className="ligne" onClick={() => setOuvert(p.id)}>
            <DessinCompte />
            <span className="ligne-nom">{p.nom}</span>
            <span className={p.solde < 0 ? 'negatif' : ''}>{formaterEuros(p.solde)}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="comptes-total">
        <span className="texte-2">Mon quotidien</span>
        <strong className={'solde-grand' + (quotidien < 0 ? ' negatif' : '')}>{formaterEuros(quotidien)}</strong>
        {enEpargne.length > 0 && <small className="texte-2">Patrimoine (quotidien + épargne) : {formaterEuros(patrimoine)}</small>}
      </div>

      {porteMonnaie.length === 0 ? (
        <p className="vide">Aucun compte. Crée le premier ci-dessous.</p>
      ) : duQuotidien.length > 0 && liste(duQuotidien)}

      {enEpargne.length > 0 && (
        <>
          <h2 className="titre-section titre-jour"><span>Épargne et placements</span><span>{formaterEuros(epargne)}</span></h2>
          {liste(enEpargne)}
        </>
      )}

      <button className="bouton" onClick={() => setEdition('nouveau')}>Ajouter un compte</button>

      <h2 className="titre-section">Gérer</h2>
      <ul className="carte liste">
        <LigneGerer titre="Catégories" toucher={ouvrirCategories} resume={`${resumes.categories} catégories et sous-catégories`} />
        <LigneGerer titre="Récurrentes" toucher={ouvrirRecurrentes}
          resume={resumes.aValider > 0 ? `${resumes.aValider} à valider ce mois-ci`
            : resumes.recurrentes > 0 ? 'Rien à valider ce mois-ci' : 'Aucune pour le moment'} />
        <LigneGerer titre="Prêts" toucher={ouvrirPrets} resume={`On me doit ${formaterEuros(resumes.onMeDoit)}`} />
      </ul>

      {affiche && (
        <FicheCompte base={base} compte={affiche} retour={() => setOuvert(null)} modifier={setEdition}
          voirOperations={voirOperations} rafraichir={rafraichir} />
      )}
      {edition && (
        <Formulaire base={base} porteMonnaie={edition === 'nouveau' ? null : edition}
          fermer={() => setEdition(null)} rafraichir={rafraichir} />
      )}
    </>
  );
}
