import { useEffect, useRef, useState } from 'react';
import { IconeAccueil, IconeOperations, IconeBudgets, IconeComptes, IconePlus, IconeReglages } from './Icones.jsx';
import Accueil from './Accueil.jsx';
import Operations, { FicheOperation } from './Operations.jsx';
import Comptes from './Comptes.jsx';
import Categories from './Categories.jsx';
import Saisie from './Saisie.jsx';
import Budgets from './Budgets.jsx';
import Recurrentes from './Recurrentes.jsx';
import Prets from './Prets.jsx';
import Graphiques from './Graphiques.jsx';
import Reglages, { ChoixPack } from './Reglages.jsx';
import { useRetour } from './Commun.jsx';
import { listerPorteMonnaie, listerOperations, masquerOperation } from '../donnees/depot.js';
import { aujourdhui } from '../logique/dates.js';

// Écrans secondaires (Graphiques depuis l'accueil, les autres depuis l'onglet Comptes), avec leur titre.
const PAGES = { categories: 'Catégories', recurrentes: 'Opérations récurrentes', prets: 'Prêts', graphiques: 'Graphiques', reglages: 'Réglages', icones: 'Icônes' };
// Écran ouvert depuis un autre écran secondaire : la flèche ← y ramène.
const PARENTS = { icones: 'reglages' };

const ONGLETS = {
  accueil: { titre: 'Accueil', Icone: IconeAccueil },
  operations: { titre: 'Opérations', Icone: IconeOperations },
  budgets: { titre: 'Budgets', Icone: IconeBudgets },
  comptes: { titre: 'Comptes', Icone: IconeComptes },
};

function Onglet({ id, actif, choisir }) {
  const { titre, Icone } = ONGLETS[id];
  return (
    <button className={'onglet' + (actif === id ? ' actif' : '')} onClick={() => choisir(id)}>
      <Icone />
      {titre}
    </button>
  );
}

export default function App({ ouvrir }) {
  const [base, setBase] = useState(null);
  const [erreur, setErreur] = useState('');
  const [actif, setActif] = useState('accueil');
  const [page, setPage] = useState(null); // écran secondaire ouvert depuis un onglet
  const [choix, setChoix] = useState('tous');
  const [saisie, setSaisie] = useState(null); // null, 'nouvelle' ou l'opération à modifier
  const [fiche, setFiche] = useState(null); // identifiant de l'opération dont la fiche est ouverte (D47)
  const [recherche, setRecherche] = useState(false);
  const [compteFiltre, setCompteFiltre] = useState(null); // « Voir ses opérations » depuis la fiche d'un compte
  const [, setVersion] = useState(0);

  const reculer = () => setPage(PARENTS[page] ?? null);
  useRetour(page !== null, reculer);

  // Chaque écran s'ouvre en haut : le défilement de l'écran précédent n'est pas conservé.
  const ecran = useRef(null);
  useEffect(() => { ecran.current?.scrollTo(0, 0); }, [actif, page]);

  // Chaque écran relit la base à l'affichage ; on redessine après chaque modification.
  const rafraichir = () => setVersion((v) => v + 1);

  // Actions sur une opération (appui long ou fiche) : « Masquer » / « Réafficher » agit tout de suite (D60),
  // les autres ouvrent le formulaire.
  function agir(operation) {
    if (!operation.basculerMasque) return setSaisie(operation);
    masquerOperation(base, operation.id, !operation.masquee);
    rafraichir();
  }

  useEffect(() => {
    ouvrir().then(setBase).catch(() => setErreur("Impossible d'ouvrir les données de l'appli."));
  }, [ouvrir]);

  // Soldes à aujourd'hui : une opération datée dans le futur ne compte qu'à sa date (D41).
  const porteMonnaie = base ? listerPorteMonnaie(base, aujourdhui()) : [];
  // Si le porte-monnaie affiché a été supprimé, on revient à « Tous les comptes ».
  const choixValide = choix === 'tous' || porteMonnaie.some((p) => p.id === choix) ? choix : 'tous';
  const porteMonnaieId = choixValide === 'tous' ? null : choixValide;

  // La fiche relit l'opération à chaque affichage : modifiée, elle se met à jour ; supprimée, elle disparaît.
  const operationFiche = base && fiche !== null ? listerOperations(base).find((o) => o.id === fiche) : null;

  function changerOnglet(id) {
    setActif(id);
    setFiche(null);
    setPage(null);
    setRecherche(false);
    setCompteFiltre(null);
  }

  let contenu;
  if (erreur) contenu = <p className="vide">{erreur}</p>;
  else if (!base) contenu = null;
  else if (page === 'categories') contenu = <Categories base={base} ouvrir={(o) => setFiche(o.id)} agir={agir} rafraichir={rafraichir} />;
  else if (page === 'reglages') contenu = <Reglages base={base} rafraichir={rafraichir} ouvrirIcones={() => setPage('icones')} />;
  else if (page === 'icones') contenu = <ChoixPack />;
  else if (page === 'graphiques') contenu = <Graphiques base={base} ouvrir={(o) => setFiche(o.id)} agir={agir} />;
  else if (page === 'prets') contenu = <Prets base={base} porteMonnaie={porteMonnaie} rafraichir={rafraichir} />;
  else if (page === 'recurrentes') contenu = <Recurrentes base={base} porteMonnaie={porteMonnaie} rafraichir={rafraichir} />;
  else if (actif === 'accueil') contenu = (
    <Accueil base={base} porteMonnaie={porteMonnaie} choix={choixValide} choisir={setChoix}
      ouvrir={(o) => setFiche(o.id)} agir={agir} chercher={() => { setActif('operations'); setRecherche(true); }}
      voirBudgets={() => changerOnglet('budgets')} voirOperations={() => changerOnglet('operations')} voirGraphiques={() => setPage('graphiques')}
      rafraichir={rafraichir} />
  );
  else if (actif === 'operations') contenu = (
    <Operations base={base} porteMonnaieId={porteMonnaieId} ouvrir={(o) => setFiche(o.id)} agir={agir} rafraichir={rafraichir} rechercheInitiale={recherche} compteInitial={compteFiltre} />
  );
  else if (actif === 'comptes') contenu = (
    <Comptes base={base} porteMonnaie={porteMonnaie} rafraichir={rafraichir}
      ouvrirCategories={() => setPage('categories')} ouvrirRecurrentes={() => setPage('recurrentes')}
      ouvrirPrets={() => setPage('prets')}
      voirOperations={(id) => { changerOnglet('operations'); setCompteFiltre(id); }} />
  );
  else contenu = <Budgets base={base} ouvrir={(o) => setFiche(o.id)} agir={agir} rafraichir={rafraichir} />;

  return (
    <div className="appli">
      <main className="ecran" ref={ecran}>
        {page ? (
          <div className="entete">
            <button className="retour" onClick={reculer} aria-label="Retour">←</button>
            <h1 className="titre-ecran">{PAGES[page]}</h1>
          </div>
        ) : actif === 'operations' || actif === 'accueil' ? null : (
          <div className="entete">
            <h1 className="titre-ecran">{ONGLETS[actif].titre}</h1>
            {actif === 'comptes' && (
              <button className="bouton-rond reglages" onClick={() => setPage('reglages')} aria-label="Réglages">
                <IconeReglages />
              </button>
            )}
          </div>
        )}
        {contenu}
      </main>
      <nav className="barre">
        <Onglet id="accueil" actif={actif} choisir={changerOnglet} />
        <Onglet id="operations" actif={actif} choisir={changerOnglet} />
        <button className="plus" aria-label="Ajouter une opération" onClick={() => base && setSaisie('nouvelle')}>
          <IconePlus />
        </button>
        <Onglet id="budgets" actif={actif} choisir={changerOnglet} />
        <Onglet id="comptes" actif={actif} choisir={changerOnglet} />
      </nav>
      {operationFiche && (
        <FicheOperation base={base} operation={operationFiche} retour={() => setFiche(null)} agir={agir} rafraichir={rafraichir} />
      )}
      {saisie && (
        <Saisie base={base} porteMonnaie={porteMonnaie} rafraichir={rafraichir}
          operation={saisie === 'nouvelle' ? null : saisie} porteMonnaieParDefaut={porteMonnaieId}
          fermer={() => setSaisie(null)} />
      )}
    </div>
  );
}
