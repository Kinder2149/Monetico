import { useState } from 'react';
import { Feuille, Champ, Message, useAppuiLong, useRetour } from './Commun.jsx';
import { ListeOperations, BarreSelection, useSelection, eurosSignes } from './Operations.jsx';
import { ICONES_CATEGORIES, IconeCategorie, IconePhoto, iconeParNom } from './Icones.jsx';
import {
  listerCategories, creerCategorie, modifierCategorie, supprimerCategorie, categorieUtilisee, listerOperations,
  destinationsDeplacement, apercuDeplacement, deplacerCategorie,
} from '../donnees/depot.js';
import { deLaCategorie, selectionnable, totalDuJour } from '../logique/argent.js';

// Une icône est soit un nom du catalogue (src/ui/Icones.jsx), soit une photo de la galerie (image réduite).
const estPhoto = (icone) => Boolean(icone?.startsWith('data:image/'));

// Dessin en couleur sans fond (D42) ; une photo occupe tout le rond.
export function Pastille({ categorie, petite }) {
  return (
    <span className={'pastille ronde' + (petite ? ' petite' : '')} aria-hidden="true">
      {estPhoto(categorie.icone) ? <img className="photo-icone" src={categorie.icone} alt="" />
        : <IconeCategorie nom={ICONES_CATEGORIES[categorie.icone] ? categorie.icone : iconeParNom(categorie.nom)} taille={petite ? 28 : 38} />}
    </span>
  );
}

// Photo choisie dans la galerie (D6, étape 12), recadrée en carré et réduite pour rester légère dans la base.
async function photoEnIcone(fichier, taille = 96) {
  const image = await createImageBitmap(fichier);
  const cote = Math.min(image.width, image.height);
  const toile = document.createElement('canvas');
  toile.width = taille;
  toile.height = taille;
  toile.getContext('2d').drawImage(image, (image.width - cote) / 2, (image.height - cote) / 2, cote, cote, 0, 0, taille, taille);
  return toile.toDataURL('image/jpeg', 0.85);
}

export function ChoixIcone({ choisie, choisir }) {
  const [erreur, setErreur] = useState('');

  async function choisirPhoto(e) {
    const fichier = e.target.files[0];
    e.target.value = '';
    if (!fichier) return;
    try {
      setErreur('');
      choisir(await photoEnIcone(fichier));
    } catch {
      setErreur("Cette image n'a pas pu être lue. Essaie une autre photo.");
    }
  }

  return (
    <fieldset className="choix-icone">
      <legend>Icône</legend>
      <div className="grille-icones">
        <label className={'pastille photo' + (estPhoto(choisie) ? ' choisie' : '')} aria-label="Choisir une photo de la galerie">
          {estPhoto(choisie) ? <img className="photo-icone" src={choisie} alt="" /> : <IconePhoto />}
          <input type="file" accept="image/*" hidden onChange={choisirPhoto} />
        </label>
        {Object.keys(ICONES_CATEGORIES).map((nom) => (
          <button key={nom} type="button" aria-label={nom} aria-pressed={choisie === nom}
            className={'pastille ronde' + (choisie === nom ? ' choisie' : '')} onClick={() => choisir(nom)}>
            <IconeCategorie nom={nom} taille={38} />
          </button>
        ))}
      </div>
      <Message texte={erreur} />
    </fieldset>
  );
}

// Panneau d'une catégorie ou sous-catégorie : renommer, ajouter une sous-catégorie, supprimer.
// `edition` = { categorie } pour modifier, ou { type, parent } pour créer.
function Formulaire({ base, edition, fermer, rafraichir }) {
  const { categorie, parent } = edition;
  const [nom, setNom] = useState(categorie?.nom ?? '');
  const [icone, setIcone] = useState(categorie?.icone ?? parent?.icone ?? null);
  const [message, setMessage] = useState('');
  const [confirmer, setConfirmer] = useState(false);

  const estSous = categorie ? categorie.parentId !== null : Boolean(parent);
  const genre = estSous ? 'sous-catégorie' : 'catégorie';

  function enregistrer(e) {
    e.preventDefault();
    if (!nom.trim()) return setMessage(`Donne un nom à la ${genre}.`);
    const valeurs = { nom: nom.trim(), icone };
    if (categorie) modifierCategorie(base, categorie.id, valeurs);
    else creerCategorie(base, { ...valeurs, type: edition.type, parentId: parent?.id ?? null });
    rafraichir();
    fermer();
  }

  function demanderSuppression() {
    if (categorieUtilisee(base, categorie.id)) {
      setMessage(`Cette ${genre} est utilisée par des opérations : change-les de catégorie avant de la supprimer.`);
    } else {
      setConfirmer(true);
    }
  }

  function supprimer() {
    supprimerCategorie(base, categorie.id);
    rafraichir();
    fermer();
  }

  if (confirmer) {
    const nbSous = categorie.sous?.length ?? 0;
    return (
      <Feuille titre={`Supprimer cette ${genre} ?`} fermer={fermer}>
        <p className="texte-2">
          « {categorie.nom} » sera supprimée définitivement
          {nbSous > 0 && `, avec ses ${nbSous} sous-catégories`}.
        </p>
        <div className="actions">
          <button className="bouton secondaire" onClick={() => setConfirmer(false)}>Annuler</button>
          <button className="bouton danger" onClick={supprimer}>Supprimer</button>
        </div>
      </Feuille>
    );
  }

  const titre = categorie
    ? `Modifier la ${genre}`
    : estSous ? `Nouvelle sous-catégorie de « ${parent.nom} »` : 'Nouvelle catégorie';

  return (
    <Feuille titre={titre} fermer={fermer}>
      <form onSubmit={enregistrer}>
        <Champ libelle="Nom" value={nom} onChange={(e) => setNom(e.target.value)} autoFocus={!categorie} />
        <ChoixIcone choisie={icone} choisir={setIcone} />
        <Message texte={message} />
        <button className="bouton" type="submit">Enregistrer</button>
        {categorie && (
          <button className="bouton lien-danger" type="button" onClick={demanderSuppression}>
            Supprimer cette {genre}
          </button>
        )}
      </form>
    </Feuille>
  );
}

// Ligne d'une catégorie ou sous-catégorie : toucher = modifier ; appui long = le menu (D68, D70).
function LigneCategorie({ className, toucher, appuiLong, children }) {
  const appui = useAppuiLong(toucher, appuiLong);
  return <button className={className} {...appui}>{children}</button>;
}

// « Déplacer » (D71) : choix de la destination (même type, ordre alphabétique), puis message d'annonce avant confirmation.
function Deplacer({ base, categorie, fermer, deplace }) {
  const [apercu, setApercu] = useState(null);
  const [message, setMessage] = useState('');
  const { aucune, categories } = destinationsDeplacement(base, categorie);

  function choisir(versId) {
    const resultat = apercuDeplacement(base, categorie.id, versId);
    setMessage(resultat.erreur ?? '');
    if (!resultat.erreur) setApercu(resultat);
  }

  function confirmer() {
    try {
      deplacerCategorie(base, categorie.id, apercu.vers?.id ?? null);
      fermer();
      deplace(apercu.vers);
    } catch (erreur) {
      setApercu(null);
      setMessage(erreur.message);
    }
  }

  if (apercu) {
    const sous = apercu.deplacees.slice(1).map((c) => `« ${c.nom} »`);
    return (
      <Feuille titre={`Déplacer « ${categorie.nom} » ?`} fermer={fermer}>
        <p className="texte-2">
          {!apercu.vers ? `« ${categorie.nom} » deviendra une grande catégorie.`
            : sous.length === 0 ? `« ${categorie.nom} » sera rangée sous « ${apercu.vers.nom} ».`
              : `Deux niveaux seulement : « ${categorie.nom} » et ses sous-catégories ${sous.join(', ')} seront rangées côte à côte sous « ${apercu.vers.nom} ».`}
        </p>
        <p className="texte-2">
          {apercu.budgets.length === 0 ? "Aucun budget ne change : chacun compte les mêmes dépenses qu'avant."
            : `Budget${apercu.budgets.length > 1 ? 's' : ''} dont le contenu change : ${apercu.budgets.map((n) => `« ${n} »`).join(', ')}.`}
        </p>
        <div className="actions">
          <button className="bouton secondaire" onClick={fermer}>Annuler</button>
          <button className="bouton" onClick={confirmer}>Déplacer</button>
        </div>
      </Feuille>
    );
  }

  return (
    <Feuille titre={`Déplacer « ${categorie.nom} » vers…`} fermer={fermer}>
      <Message texte={message} />
      <ul className="carte liste">
        {aucune && (
          <li><button className="ligne" onClick={() => choisir(null)}>
            <span className="ligne-nom">Aucune<small className="texte-2 detail">devient une grande catégorie</small></span>
          </button></li>
        )}
        {categories.map((c) => (
          <li key={c.id}><button className="ligne" onClick={() => choisir(c.id)}>
            <Pastille categorie={c} />
            <span className="ligne-nom">{c.nom}</span>
          </button></li>
        ))}
      </ul>
      <button className="bouton secondaire espace-haut" onClick={fermer}>Annuler</button>
    </Feuille>
  );
}

function MenuCategorie({ categorie, voir, deplacer, modifier, fermer }) {
  const choisir = (action) => () => { fermer(); action(categorie); };
  return (
    <Feuille titre={categorie.nom} fermer={fermer}>
      <button className="bouton" onClick={choisir(voir)}>Voir ses opérations</button>
      <button className="bouton secondaire espace-haut" onClick={choisir(deplacer)}>Déplacer</button>
      <button className="bouton secondaire espace-haut" onClick={choisir(modifier)}>Modifier</button>
      <button className="bouton secondaire espace-haut" onClick={fermer}>Annuler</button>
    </Feuille>
  );
}

// « Voir ses opérations » (D70) : page pleine, tous les comptes, tout l'historique (passé et à venir),
// sous-catégories comprises. Le total ne compte pas les opérations masquées (D60).
function OperationsCategorie({ base, categorie, retour, ouvrir, agir, rafraichir }) {
  useRetour(true, retour);
  const selection = useSelection();
  const operations = deLaCategorie(listerOperations(base), categorie.id);
  const total = totalDuJour(operations);
  return (
    <div className="fiche" role="dialog" aria-label={`Opérations de ${categorie.nom}`}>
      <div className="fiche-haut entete">
        <button className="retour" onClick={retour} aria-label="Retour">←</button>
        <h1 className="titre-ecran">{categorie.nom}</h1>
      </div>
      <div className="fiche-corps">
        <div className="resume-periode">
          <div className="solde-hero">
            <span className="texte-2">Total · {operations.length} opération{operations.length > 1 ? 's' : ''}</span>
            <strong className={'solde-grand' + (total < 0 ? ' negatif' : '')}>{eurosSignes(total)}</strong>
          </div>
        </div>
        {operations.length > 0 && (
          <button className="bouton secondaire"
            onClick={() => selection.cocher(operations.filter(selectionnable).map((o) => o.id))}>Tout sélectionner</button>
        )}
        <ListeOperations operations={operations} ouvrir={ouvrir} agir={agir} selection={selection}
          vide="Aucune opération dans cette catégorie." />
        <BarreSelection base={base} operations={operations} selection={selection} rafraichir={rafraichir} />
      </div>
    </div>
  );
}

export default function Categories({ base, ouvrir, agir, rafraichir: rafraichirAppli }) {
  const [type, setType] = useState('depense');
  const [menu, setMenu] = useState(null); // catégorie dont le menu de l'appui long est ouvert
  const [deplacee, setDeplacee] = useState(null); // catégorie en cours de déplacement (D71)
  const [vue, setVue] = useState(null); // identifiant de la catégorie dont on voit les opérations
  const [, setVersion] = useState(0);
  const [edition, setEdition] = useState(null);
  const [deplies, setDeplies] = useState([]); // parents dépliés (D46) : tout est replié à l'ouverture
  const rafraichir = () => setVersion((v) => v + 1);
  const categories = listerCategories(base, type);
  const vueCategorie = categories.flatMap((c) => [c, ...c.sous]).find((c) => c.id === vue);
  const modifier = (categorie) => setEdition({ categorie });

  return (
    <>
      <div className="bascule" role="tablist">
        <button role="tab" aria-selected={type === 'depense'} className={type === 'depense' ? 'actif' : ''}
          onClick={() => setType('depense')}>Dépenses</button>
        <button role="tab" aria-selected={type === 'revenu'} className={type === 'revenu' ? 'actif' : ''}
          onClick={() => setType('revenu')}>Revenus</button>
      </div>

      <ul className="carte liste">
        {categories.map((c) => {
          const deplie = deplies.includes(c.id);
          return (
            <li key={c.id}>
              <div className="ligne-parent">
                <LigneCategorie className="ligne" toucher={() => modifier(c)} appuiLong={() => setMenu(c)}>
                  <Pastille categorie={c} />
                  <span className="ligne-nom">
                    {c.nom}
                    {c.sous.length > 0 && <small className="texte-2 detail">{c.sous.length} sous-catégorie{c.sous.length > 1 ? 's' : ''}</small>}
                  </span>
                </LigneCategorie>
                <button className={'deplier' + (deplie ? ' ouvert' : '')} aria-expanded={deplie}
                  aria-label={`${deplie ? 'Replier' : 'Déplier'} ${c.nom}`}
                  onClick={() => setDeplies(deplie ? deplies.filter((id) => id !== c.id) : [...deplies, c.id])}>
                  ›
                </button>
              </div>
              {deplie && (
                <>
                  {c.sous.map((s) => (
                    <LigneCategorie key={s.id} className="ligne sous" toucher={() => modifier(s)} appuiLong={() => setMenu(s)}>
                      <Pastille categorie={s} petite />
                      <span className="ligne-nom">{s.nom}</span>
                    </LigneCategorie>
                  ))}
                  <button className="ligne sous ajout" onClick={() => setEdition({ type, parent: c })}>
                    + Sous-catégorie
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <button className="bouton" onClick={() => setEdition({ type })}>Ajouter une catégorie</button>

      {menu && (
        <MenuCategorie categorie={menu} voir={(c) => setVue(c.id)} deplacer={setDeplacee} modifier={modifier}
          fermer={() => setMenu(null)} />
      )}
      {deplacee && (
        <Deplacer base={base} categorie={deplacee} fermer={() => setDeplacee(null)}
          deplace={(vers) => {
            // La destination est dépliée pour montrer le nouveau rangement.
            if (vers && !deplies.includes(vers.id)) setDeplies([...deplies, vers.id]);
            rafraichir();
            rafraichirAppli?.();
          }} />
      )}
      {vueCategorie && (
        <OperationsCategorie base={base} categorie={vueCategorie} retour={() => setVue(null)}
          ouvrir={ouvrir} agir={agir} rafraichir={rafraichirAppli} />
      )}
      {edition && (
        <Formulaire base={base} edition={edition} fermer={() => setEdition(null)} rafraichir={rafraichir} />
      )}
    </>
  );
}
