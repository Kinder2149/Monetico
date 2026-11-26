import { useState } from 'react';
import { Feuille, Champ, Message } from './Commun.jsx';
import { ICONES_CATEGORIES, IconeCategorie, IconePhoto, iconeParNom } from './Icones.jsx';
import { listerCategories, creerCategorie, modifierCategorie, supprimerCategorie, categorieUtilisee } from '../donnees/depot.js';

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

export default function Categories({ base }) {
  const [type, setType] = useState('depense');
  const [, setVersion] = useState(0);
  const [edition, setEdition] = useState(null);
  const [deplies, setDeplies] = useState([]); // parents dépliés (D46) : tout est replié à l'ouverture
  const rafraichir = () => setVersion((v) => v + 1);
  const categories = listerCategories(base, type);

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
                <button className="ligne" onClick={() => setEdition({ categorie: c })}>
                  <Pastille categorie={c} />
                  <span className="ligne-nom">
                    {c.nom}
                    {c.sous.length > 0 && <small className="texte-2 detail">{c.sous.length} sous-catégorie{c.sous.length > 1 ? 's' : ''}</small>}
                  </span>
                </button>
                <button className={'deplier' + (deplie ? ' ouvert' : '')} aria-expanded={deplie}
                  aria-label={`${deplie ? 'Replier' : 'Déplier'} ${c.nom}`}
                  onClick={() => setDeplies(deplie ? deplies.filter((id) => id !== c.id) : [...deplies, c.id])}>
                  ›
                </button>
              </div>
              {deplie && (
                <>
                  {c.sous.map((s) => (
                    <button key={s.id} className="ligne sous" onClick={() => setEdition({ categorie: s })}>
                      <Pastille categorie={s} petite />
                      <span className="ligne-nom">{s.nom}</span>
                    </button>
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

      {edition && (
        <Formulaire base={base} edition={edition} fermer={() => setEdition(null)} rafraichir={rafraichir} />
      )}
    </>
  );
}
