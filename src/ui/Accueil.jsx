import { ListeOperations } from './Operations.jsx';
import { budgetsEnCours } from './Budgets.jsx';
import { Pastille } from './Categories.jsx';
import { SigneMoneto } from './Icones.jsx';
import { AValider } from './Recurrentes.jsx';
import { Camembert, CourbeSolde } from './Graphiques.jsx';
import { formaterEuros, total, entreesSorties, resteBudget } from '../logique/argent.js';
import { aujourdhui, bornesDuMois, nomDuMois } from '../logique/dates.js';
import { listerOperations } from '../donnees/depot.js';

// Écran d'accueil (D53), de haut en bas : compte, solde, carte du mois en pastilles, « À valider · N »,
// budgets avec leur reste, opérations du jour, graphiques (D39).
export default function Accueil({ base, porteMonnaie, choix, choisir, chercher, ouvrir, agir, voirBudgets, voirOperations, voirGraphiques, rafraichir }) {
  const porteMonnaieId = choix === 'tous' ? null : choix;
  // « Tous les comptes » = le quotidien : l'épargne et les placements n'entrent pas dans le solde en grand (D61).
  const affiches = choix === 'tous' ? porteMonnaie.filter((p) => p.quotidien) : porteMonnaie.filter((p) => p.id === choix);
  const jour = aujourdhui();
  // Comme l'onglet « Ce mois-ci » des opérations (D37) : du 1er à aujourd'hui, l'avenir est à part.
  const { debut } = bornesDuMois(jour);
  const { entrees, sorties } = entreesSorties(listerOperations(base, { porteMonnaieId, debut, fin: jour, quotidien: true }));
  const duJour = listerOperations(base, { porteMonnaieId, debut: jour, fin: jour, quotidien: true });
  const budgets = budgetsEnCours(base);

  return (
    <>
      <header className="bandeau">
        <div className="marque">
          <SigneMoneto />
          <h1 className="titre-ecran">Accueil</h1>
        </div>

        <div className="haut-accueil">
          <label className="selecteur">
            <span className="sr">Compte affiché</span>
            <select value={choix} onChange={(e) => choisir(e.target.value === 'tous' ? 'tous' : Number(e.target.value))}>
              <option value="tous">Tous les comptes</option>
              {porteMonnaie.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
            </select>
          </label>
          <button className="bouton-rond" onClick={chercher} aria-label="Rechercher une opération">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </button>
        </div>

        <p className="libelle-solde">Solde</p>
        <p className="solde">{formaterEuros(total(affiches))}</p>
      </header>

      <button className="carte mois" onClick={voirGraphiques} aria-label={`${nomDuMois(jour)} : voir les graphiques`}>
        <p className="titre-carte">{nomDuMois(jour)}<span className="texte-2 lien-graphiques">Graphiques ›</span></p>
        <div className="pastilles-resume">
          <span className="pastille-resume"><small className="texte-2">Entrées</small><strong className="positif">+ {formaterEuros(entrees)}</strong></span>
          <span className="pastille-resume"><small className="texte-2">Sorties</small><strong className="negatif">− {formaterEuros(sorties)}</strong></span>
        </div>
      </button>

      <AValider base={base} rafraichir={rafraichir} />

      {budgets.length > 0 && (
        <button className="carte budget" onClick={voirBudgets}>
          <p className="titre-carte titre-lien">Budgets<span className="lien-graphiques">Tout voir ›</span></p>
          {budgets.map((b) => {
            const { texte, depasse } = resteBudget(b.maximum, b.depense);
            return (
              <div key={b.id} className="budget-accueil">
                <div className="ligne-budget">
                  {b.icone && <Pastille categorie={{ icone: b.icone, nom: b.nom }} petite />}
                  <span className="ligne-nom">{b.nom}</span>
                  <strong className={depasse ? 'negatif' : 'positif'}>{texte}</strong>
                </div>
                <div className="piste" role="progressbar" aria-label={b.nom}
                  aria-valuemin={0} aria-valuemax={b.maximum} aria-valuenow={b.depense}>
                  <div className={'remplissage' + (depasse ? ' depasse' : '')} style={{ width: `${b.part * 100}%` }} />
                </div>
              </div>
            );
          })}
        </button>
      )}

      <div className="titre-lien section-accueil">
        <h2 className="titre-section">Opérations du jour</h2>
        <button className="lien-tout" onClick={voirOperations}>Tout voir ›</button>
      </div>
      <ListeOperations operations={duJour} ouvrir={ouvrir} agir={agir} vide="Aucune opération aujourd'hui." />

      <h2 className="titre-section">Graphiques</h2>
      <Camembert base={base} ouvrir={ouvrir} agir={agir} />
      <CourbeSolde base={base} ouvrir={ouvrir} agir={agir} />
    </>
  );
}
