import { useEffect, useState } from 'react';
import { Feuille, Champ, ChampMontant, Message, useRetour } from './Commun.jsx';
import { Pastille } from './Categories.jsx';
import { lireMontant, montantPourSaisie, calculerMontant, estUnCalcul } from '../logique/argent.js';
import { aujourdhui } from '../logique/dates.js';
import {
  listerCategories, creerOperation, modifierOperation, supprimerOperation, categorieHabituelle, suggestionsNotes,
} from '../donnees/depot.js';

// Dernière date saisie (D46) : proposée à la prochaine saisie, comme le fait de saisir une série de la même journée.
const CLE_DATE = 'moneta-derniere-date';
const derniereDate = () => { try { return localStorage.getItem(CLE_DATE) || aujourdhui(); } catch { return aujourdhui(); } };
const retenirDate = (d) => { try { localStorage.setItem(CLE_DATE, d); } catch { /* sans effet */ } };

// Recherche et liste des catégories, communes aux fenêtres de choix. Les grandes catégories sont repliées
// à l'ouverture, sauf celles qui portent la sélection (D59) ; la recherche déplie ce qu'elle trouve.
// `bouton(categorie, parent, nom)` dessine la ligne qui choisit.
export function ListeCategories({ categories, choisies, bouton }) {
  const [recherche, setRecherche] = useState('');
  const [depliees, setDepliees] = useState(() => categories
    .filter((c) => [c, ...c.sous].some((x) => choisies.includes(x.id)))
    .map((c) => c.id));
  const basculer = (id) => setDepliees(depliees.includes(id) ? depliees.filter((d) => d !== id) : [...depliees, id]);
  const mot = recherche.trim().toLowerCase();
  const filtrees = categories
    .map((c) => (!mot || c.nom.toLowerCase().includes(mot)
      ? c
      : { ...c, sous: c.sous.filter((x) => x.nom.toLowerCase().includes(mot)), masquee: true }))
    .filter((c) => !c.masquee || c.sous.length > 0);
  return (
    <>
      <label className="champ recherche">
        <span className="sr">Rechercher une catégorie</span>
        <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher" />
      </label>
      <ul className="liste-categories">
        {filtrees.map((c) => {
          const ouverte = mot !== '' || depliees.includes(c.id);
          return (
            <li key={c.id}>
              {!c.masquee && (
                <div className="option-categorie">
                  {bouton(c, null, c.nom)}
                  {!mot && c.sous.length > 0 && (
                    <button type="button" className={'deplier' + (ouverte ? ' ouvert' : '')} aria-expanded={ouverte}
                      aria-label={`${ouverte ? 'Replier' : 'Déplier'} ${c.nom}`} onClick={() => basculer(c.id)}>
                      ›
                    </button>
                  )}
                </div>
              )}
              {ouverte && c.sous.map((x) => bouton(x, c, c.masquee ? `${c.nom} › ${x.nom}` : x.nom))}
            </li>
          );
        })}
        {filtrees.length === 0 && <li className="vide">Aucune catégorie ne correspond.</li>}
      </ul>
    </>
  );
}

// Choix de la catégorie en fenêtre (D44) : le champ du formulaire montre la catégorie choisie ;
// toucher le champ ouvre une fenêtre pleine page, avec recherche, catégories et sous-catégories.
export function FenetreCategories({ categories, choisie, prendre, fermer }) {
  useRetour(true, fermer);
  return (
    <div className="fenetre-plein" role="dialog" aria-label="Choisir une catégorie">
      <div className="entete-plein">
        <button type="button" className="retour" aria-label="Fermer" onClick={fermer}>←</button>
        <h2>Choisir une catégorie</h2>
      </div>
      <ListeCategories categories={categories} choisies={[choisie]} bouton={(c, parent, nom) => (
        <button key={c.id} type="button" className={'option' + (parent ? ' sous' : '') + (c.id === choisie ? ' choisie' : '')}
          onClick={() => prendre(c.id)}>
          <Pastille categorie={c} petite={Boolean(parent)} />
          <span className="ligne-nom">{nom}</span>
        </button>
      )} />
    </div>
  );
}

export function ChoixCategorie({ base, type, choisie, choisir }) {
  const categories = listerCategories(base, type);
  const actuelle = categories.flatMap((c) => [c, ...c.sous]).find((c) => c.id === choisie);
  const parent = categories.find((c) => c.sous.some((s) => s.id === choisie));
  const [ouvert, setOuvert] = useState(false);

  function prendre(id) {
    choisir(id);
    setOuvert(false);
  }

  return (
    <div className="champ">
      <span>Catégorie</span>
      <button type="button" className="ligne choix-actuel" aria-haspopup="dialog" onClick={() => setOuvert(true)}>
        {actuelle ? <Pastille categorie={actuelle} petite /> : null}
        <span className="ligne-nom">
          {actuelle ? (parent ? `${parent.nom} › ${actuelle.nom}` : actuelle.nom) : 'Choisir une catégorie'}
        </span>
        <span className="fleche" aria-hidden="true">›</span>
      </button>
      {ouvert && <FenetreCategories categories={categories} choisie={choisie} prendre={prendre} fermer={() => setOuvert(false)} />}
    </div>
  );
}

export function ChoixPorteMonnaie({ libelle, porteMonnaie, valeur, choisir }) {
  return (
    <label className="champ">
      <span>{libelle}</span>
      <select value={valeur ?? ''} onChange={(e) => choisir(Number(e.target.value))}>
        {porteMonnaie.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
      </select>
    </label>
  );
}

// Saisie ou modification d'une dépense, d'un revenu ou d'un transfert.
export default function Saisie({ base, porteMonnaie, operation: recue, porteMonnaieParDefaut, fermer, rafraichir }) {
  // « Dupliquer » (D46) : même contenu qu'une opération existante, enregistré comme une nouvelle.
  const duplication = Boolean(recue?.dupliquer);
  const operation = duplication ? null : recue;
  const modele = recue;
  const [type, setType] = useState(modele?.type ?? 'depense');
  const [montant, setMontant] = useState(modele ? montantPourSaisie(modele.montant) : '');
  const [categorieId, setCategorieId] = useState(modele?.categorieId ?? null);
  const [porteMonnaieId, setPorteMonnaieId] = useState(
    modele?.porteMonnaieId ?? porteMonnaieParDefaut ?? porteMonnaie[0]?.id ?? null
  );
  const [versId, setVersId] = useState(
    modele?.versPorteMonnaieId ?? porteMonnaie.find((p) => p.id !== porteMonnaieId)?.id ?? null
  );
  const [date, setDate] = useState(operation?.date ?? (duplication ? aujourdhui() : derniereDate()));
  const [note, setNote] = useState(modele?.note ?? '');
  const [message, setMessage] = useState('');
  // Venu de l'appui long « Supprimer » (D38) : on ouvre directement la confirmation.
  const [confirmer, setConfirmer] = useState(Boolean(operation?.aSupprimer));
  const [noteActive, setNoteActive] = useState(false);

  // Mémoire (D46) : un montant déjà saisi plusieurs fois propose sa catégorie habituelle.
  useEffect(() => {
    if (operation || categorieId || type === 'transfert') return;
    const centimes = lireMontant(montant);
    if (centimes === null || centimes <= 0) return;
    const habituelle = categorieHabituelle(base, type, centimes);
    if (habituelle) setCategorieId(habituelle);
  }, [montant, type]); // eslint-disable-line react-hooks/exhaustive-deps
  const suggestions = noteActive && type !== 'transfert' ? suggestionsNotes(base, type, note) : [];

  // Le message d'erreur disparaît dès que l'utilisateur corrige le formulaire.
  useEffect(() => setMessage(''), [type, montant, categorieId, porteMonnaieId, versId, date]);

  if (porteMonnaie.length === 0) {
    return (
      <Feuille titre="Nouvelle opération" fermer={fermer}>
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
    // Un calcul resté dans le champ est effectué à l'enregistrement (D58).
    const { centimes, erreur } = calculerMontant(montant);
    const transfert = type === 'transfert';
    if (erreur) return setMessage(estUnCalcul(montant) ? erreur : 'Indique un montant, par exemple 12,50.');
    if (!transfert && !categorieId) return setMessage('Choisis une catégorie.');
    if (transfert && (!versId || versId === porteMonnaieId)) return setMessage('Choisis deux comptes différents.');
    if (!date) return setMessage('Choisis une date.');
    const valeurs = { type, montant: centimes, categorieId, porteMonnaieId, versPorteMonnaieId: versId, date, note: note.trim() };
    if (operation) modifierOperation(base, operation.id, valeurs);
    else {
      creerOperation(base, valeurs);
      retenirDate(date);
    }
    rafraichir();
    fermer();
  }

  function supprimer() {
    supprimerOperation(base, operation.id);
    rafraichir();
    fermer();
  }

  if (confirmer) {
    return (
      <Feuille titre="Supprimer cette opération ?" fermer={fermer}>
        <p className="texte-2">Elle sera supprimée définitivement et les soldes seront recalculés.</p>
        <div className="actions">
          <button className="bouton secondaire" onClick={() => (operation.aSupprimer ? fermer() : setConfirmer(false))}>Annuler</button>
          <button className="bouton danger" onClick={supprimer}>Supprimer</button>
        </div>
      </Feuille>
    );
  }

  return (
    <Feuille titre={operation ? "Modifier l'opération" : 'Nouvelle opération'} fermer={fermer}>
      <form onSubmit={enregistrer}>
        <div className="bascule" role="tablist">
          <button type="button" role="tab" aria-selected={type === 'depense'}
            className={type === 'depense' ? 'actif' : ''} onClick={() => changerType('depense')}>Dépense</button>
          <button type="button" role="tab" aria-selected={type === 'revenu'}
            className={type === 'revenu' ? 'actif' : ''} onClick={() => changerType('revenu')}>Revenu</button>
          <button type="button" role="tab" aria-selected={type === 'transfert'}
            className={type === 'transfert' ? 'actif' : ''} onClick={() => changerType('transfert')}>Transfert</button>
        </div>

        <ChampMontant libelle="Montant (€)" valeur={montant} changer={setMontant} signaler={setMessage}
          autoFocus={!operation && !duplication} />

        {type === 'transfert' ? (
          <>
            <ChoixPorteMonnaie libelle="Depuis" porteMonnaie={porteMonnaie} valeur={porteMonnaieId} choisir={setPorteMonnaieId} />
            <ChoixPorteMonnaie libelle="Vers" porteMonnaie={porteMonnaie} valeur={versId} choisir={setVersId} />
          </>
        ) : (
          <>
            <ChoixCategorie key={type} base={base} type={type} choisie={categorieId} choisir={setCategorieId} />
            <ChoixPorteMonnaie libelle="Compte" porteMonnaie={porteMonnaie} valeur={porteMonnaieId} choisir={setPorteMonnaieId} />
          </>
        )}

        <Champ libelle="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        {suggestions.length > 0 && (
          <ul className="suggestions" aria-label="Notes déjà utilisées">
            {suggestions.map((s) => (
              <li key={s.note}>
                <button type="button" onPointerDown={(e) => e.preventDefault()}
                  onClick={() => { setNote(s.note); if (!categorieId) setCategorieId(s.categorieId); setNoteActive(false); }}>
                  {s.note}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Champ libelle="Note (facultative)" value={note} onChange={(e) => setNote(e.target.value)}
          onFocus={() => setNoteActive(true)} onBlur={() => setTimeout(() => setNoteActive(false), 150)} autoComplete="off" />

        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
        {operation && (
          <button className="bouton lien-danger" type="button" onClick={() => setConfirmer(true)}>
            Supprimer cette opération
          </button>
        )}
      </form>
    </Feuille>
  );
}
