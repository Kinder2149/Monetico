import { useEffect, useRef, useState } from 'react';
import { Pastille } from './Categories.jsx';
import { Feuille, LigneOperation, FicheDetail, DessinOperation, signeOperation } from './Commun.jsx';
import { FenetreCategories } from './Saisie.jsx';
import {
  formaterEuros, parJour, rechercher, entreesSorties, totalDuJour, titreOperation, detailOperation, resumePeriode, estMiseAJour,
} from '../logique/argent.js';
import {
  aujourdhui, bornesDuMois, decalerMois, jourPrevu, libelleJour, libelleOngletMois, moisDe, moisEntre,
} from '../logique/dates.js';
import {
  listerOperations, listerPorteMonnaie, listerCategories, recurrentesAValider, budgetsDeLOperation, exclureDuBudget,
} from '../donnees/depot.js';

// Récurrente pas encore validée : à titre indicatif dans « À venir » ; avec `valider`, un bouton
// (fiche d'un budget, D52).
function LignePrevue({ prevue: r, valider }) {
  const signe = r.type === 'revenu' ? '+' : '−';
  const montant = <span className={r.type === 'revenu' ? 'positif' : 'negatif'}>{signe} {formaterEuros(r.montant)}</span>;
  return (
    <div className={'ligne prevue' + (valider ? ' a-confirmer' : '')}>
      <Pastille categorie={{ nom: r.categorie, icone: r.icone }} />
      <span className="ligne-nom">
        {titreOperation(r)}
        <small className="texte-2 detail">{['À valider', detailOperation(r)].filter(Boolean).join(' · ')}</small>
        {valider && <span className="montant-a-valider">{montant}</span>}
      </span>
      {!valider && montant}
      {valider && <button type="button" className="bouton-petit" onClick={() => valider(r)}>Valider</button>}
    </div>
  );
}

// Appui long sur une opération : modifier, dupliquer (D46), masquer ou réafficher (D60), supprimer (D38).
// Une mise à jour de la valeur (D61) se supprime seulement.
function MenuOperation({ operation: o, agir, fermer }) {
  const titre = o.type === 'transfert' || estMiseAJour(o) ? titreOperation(o) : o.categorie;
  if (estMiseAJour(o)) {
    return (
      <Feuille titre={`${titre} · ${signeOperation(o)}${formaterEuros(o.montant)}`} fermer={fermer}>
        <p className="texte-2">{[libelleJour(o.date), o.porteMonnaie].filter(Boolean).join(' · ')}</p>
        <button className="bouton danger" onClick={() => { fermer(); agir({ ...o, aSupprimer: true }); }}>Supprimer</button>
        <button className="bouton secondaire espace-haut" onClick={fermer}>Annuler</button>
      </Feuille>
    );
  }
  return (
    <Feuille titre={`${titre} · ${formaterEuros(o.montant)}`} fermer={fermer}>
      <p className="texte-2">{[libelleJour(o.date), o.note].filter(Boolean).join(' · ')}</p>
      <button className="bouton" onClick={() => { fermer(); agir(o); }}>Modifier</button>
      <button className="bouton secondaire espace-haut" onClick={() => { fermer(); agir({ ...o, dupliquer: true }); }}>Dupliquer</button>
      <button className="bouton secondaire espace-haut" onClick={() => { fermer(); agir({ ...o, basculerMasque: true }); }}>{o.masquee ? 'Réafficher' : 'Masquer'}</button>
      <button className="bouton danger espace-haut" onClick={() => { fermer(); agir({ ...o, aSupprimer: true }); }}>Supprimer</button>
      <button className="bouton secondaire espace-haut" onClick={fermer}>Annuler</button>
    </Feuille>
  );
}

const eurosSignes = (v) => `${v < 0 ? '− ' : ''}${formaterEuros(Math.abs(v))}`;

// Liste d'opérations regroupées par jour, réutilisée par l'accueil.
// `prevues` : récurrentes à valider, mêlées aux opérations (onglet « À venir ») ; `croissant` : plus proches d'abord.
export function ListeOperations({ operations, ouvrir, agir, vide, prevues = [], croissant = false, valider }) {
  const [menu, setMenu] = useState(null);
  const elements = [
    ...operations,
    ...prevues.map((r) => ({ ...r, prevue: true })),
  ].sort((a, b) => (croissant ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
  if (elements.length === 0) return <p className="vide">{vide}</p>;
  return (
    <>
      {parJour(elements).map(({ jour, operations: duJour }) => (
        <section key={jour}>
          <h2 className="titre-section titre-jour">
            <span>{libelleJour(jour)}</span>
            <span>{eurosSignes(totalDuJour(duJour))}</span>
          </h2>
          <ul className="carte liste">
            {duJour.map((o) => (
              <li key={o.prevue ? `prevue-${o.id}-${o.date}` : o.id}>
                {o.prevue ? <LignePrevue prevue={o} valider={valider} /> :<LigneOperation operation={o} ouvrir={ouvrir} menu={setMenu} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {menu && <MenuOperation operation={menu} agir={agir} fermer={() => setMenu(null)} />}
    </>
  );
}

// Résumé de la période (D44) : le solde du compte en grand au centre, puis entrées, sorties et variation.
// `solde` : solde du compte à la fin de la période ; `legende` : d'où il vient.
function ResumePeriode({ elements, titre, solde, legende, libelleVariation }) {
  const { entrees, sorties, variation } = resumePeriode(elements);
  return (
    <div className="resume-periode">
      {solde !== null && (
        <div className="solde-hero">
          <span className="texte-2">{titre}</span>
          <strong className={'solde-grand' + (solde < 0 ? ' negatif' : '')}>{eurosSignes(solde)}</strong>
          {legende && <small className="texte-2">{legende}</small>}
        </div>
      )}
      <div className="pastilles-resume">
        <span className="pastille-resume"><small className="texte-2">Entrées</small><strong className="positif">+ {formaterEuros(entrees)}</strong></span>
        <span className="pastille-resume"><small className="texte-2">Sorties</small><strong className="negatif">− {formaterEuros(sorties)}</strong></span>
        <span className="pastille-resume"><small className="texte-2">{libelleVariation}</small><strong className={variation < 0 ? 'negatif' : ''}>{eurosSignes(variation)}</strong></span>
      </div>
    </div>
  );
}

// Solde des porte-monnaie affichés au soir du jour donné ; « tous les comptes » = le quotidien (D61).
const soldeAu = (base, porteMonnaieId, date) =>
  listerPorteMonnaie(base, date).filter((p) => (porteMonnaieId === null ? p.quotidien : p.id === porteMonnaieId))
    .reduce((somme, p) => somme + p.solde, 0);

// Glisser le doigt à l'horizontale change de période (D44), en carrousel (D46) : le contenu suit le doigt,
// puis sort d'un côté pendant que le suivant arrive de l'autre. Vers la gauche = plus tard, vers la droite = plus tôt.
function useGlisser(peutPlusTard, peutPlusTot, versPlusTard, versPlusTot) {
  const zone = useRef(null);
  const depart = useRef(null);
  const horizontal = useRef(false);
  const occupe = useRef(false);

  const poser = (x, animer) => {
    const el = zone.current;
    if (!el) return;
    el.style.transition = animer ? 'transform .2s ease-out, opacity .2s ease-out' : 'none';
    el.style.transform = x ? `translateX(${x}px)` : '';
    el.style.opacity = x ? String(Math.max(0.3, 1 - Math.abs(x) / (el.offsetWidth * 1.3))) : '';
  };
  const permis = (dx) => (dx < 0 ? peutPlusTard : peutPlusTot);

  return {
    ref: zone,
    onTouchStart: (e) => {
      if (occupe.current) return;
      depart.current = [e.touches[0].clientX, e.touches[0].clientY];
      horizontal.current = false;
    },
    onTouchMove: (e) => {
      if (!depart.current) return;
      const dx = e.touches[0].clientX - depart.current[0];
      const dy = e.touches[0].clientY - depart.current[1];
      if (!horizontal.current) {
        if (Math.abs(dx) > 12 && Math.abs(dx) > 1.4 * Math.abs(dy)) horizontal.current = true;
        else return;
      }
      poser(permis(dx) ? dx : dx * 0.25, false);
    },
    onTouchEnd: (e) => {
      if (!depart.current) return;
      const dx = e.changedTouches[0].clientX - depart.current[0];
      const etaitHorizontal = horizontal.current;
      depart.current = null;
      horizontal.current = false;
      if (!etaitHorizontal) return;
      const largeur = zone.current?.offsetWidth ?? 360;
      if (Math.abs(dx) < 80 || !permis(dx)) return poser(0, true);
      occupe.current = true;
      poser(dx < 0 ? -largeur : largeur, true);
      setTimeout(() => {
        (dx < 0 ? versPlusTard : versPlusTot)();
        poser(dx < 0 ? largeur : -largeur, false);
        zone.current?.offsetWidth; // fixe la position de départ avant l'arrivée
        poser(0, true);
        occupe.current = false;
      }, 190);
    },
    onTouchCancel: () => { depart.current = null; horizontal.current = false; poser(0, true); },
  };
}

// Récurrentes pas encore validées, ce mois-ci et le mois prochain, à leur date prévue (même passée).
function recurrentesPrevues(base, compteId, jour) {
  return [jour, decalerMois(`${moisDe(jour)}-01`, 1)].flatMap((dansLeMois) =>
    recurrentesAValider(base, moisDe(dansLeMois))
      .filter((r) => (compteId === null ? r.quotidien : r.porteMonnaieId === compteId))
      .map((r) => ({ ...r, date: jourPrevu(r.jour, dansLeMois) })));
}

const A_VENIR = 'avenir';

// Onglet Opérations (D37) : un onglet par mois, du plus ancien à « Ce mois-ci », puis « À venir ».
export default function Operations({ base, porteMonnaieId, ouvrir, agir, rechercheInitiale = false, compteInitial = null }) {
  const jour = aujourdhui();
  const [recherche, setRecherche] = useState('');
  const [rechercheOuverte, setRechercheOuverte] = useState(rechercheInitiale);
  const [periode, setPeriode] = useState(moisDe(jour));
  const ongletActif = useRef(null);

  const [filtre, setFiltre] = useState({ compte: compteInitial, categorie: null }); // D46
  const [fenetre, setFenetre] = useState(null); // 'compte' ou 'categorie'
  const comptes = listerPorteMonnaie(base);
  const compteId = filtre.compte ?? porteMonnaieId;
  const categories = [...listerCategories(base, 'depense'), ...listerCategories(base, 'revenu')];
  const categorieFiltree = categories.flatMap((c) => [c, ...c.sous]).find((c) => c.id === filtre.categorie);
  const toutes = listerOperations(base, { porteMonnaieId: compteId, quotidien: true })
    .filter((o) => !filtre.categorie || o.categorieId === filtre.categorie || o.categorieParentId === filtre.categorie);
  const plusAncienne = toutes.at(-1)?.date ?? jour;
  const mois = moisEntre(plusAncienne < jour ? plusAncienne : jour, jour);

  useEffect(() => {
    ongletActif.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [periode]);

  const periodes = [...mois, A_VENIR];
  const position = periodes.indexOf(periode);
  const glisser = useGlisser(
    position < periodes.length - 1, position > 0,
    () => setPeriode(periodes[position + 1]),
    () => setPeriode(periodes[position - 1]),
  );

  let contenu;
  if (recherche.trim()) {
    contenu = (
      <ListeOperations operations={rechercher(toutes, recherche)} ouvrir={ouvrir} agir={agir} vide="Aucune opération ne correspond." />
    );
  } else if (periode === A_VENIR) {
    const operations = toutes.filter((o) => o.date > jour);
    const prevues = recurrentesPrevues(base, compteId, jour);
    // Solde prévu = solde d'aujourd'hui + opérations datées plus tard + récurrentes encore à valider.
    const actuel = soldeAu(base, compteId, jour);
    const { entrees, sorties } = entreesSorties([...operations, ...prevues]);
    const soldePrevu = soldeAu(base, compteId, '9999-12-31') + entreesSorties(prevues).entrees - entreesSorties(prevues).sorties;
    const legende = !operations.some((o) => !o.masquee) && prevues.length === 0
      ? "Rien de prévu : le solde prévu est le solde d'aujourd'hui."
      : `Aujourd'hui ${eurosSignes(actuel)} ${entrees - sorties < 0 ? '−' : '+'} à venir ${formaterEuros(Math.abs(entrees - sorties))}`;
    contenu = (
      <>
        <ResumePeriode elements={[...operations, ...prevues]} titre="Solde prévu" solde={filtre.categorie ? null : soldePrevu}
          legende={legende} libelleVariation="À venir" />
        <ListeOperations operations={operations} prevues={prevues} croissant ouvrir={ouvrir} agir={agir}
          vide="Rien de prévu : ni opération datée après aujourd'hui, ni récurrente à valider." />
      </>
    );
  } else {
    const { debut, fin } = bornesDuMois(`${periode}-01`);
    const operations = toutes.filter((o) => o.date >= debut && o.date <= (fin < jour ? fin : jour));
    const soldeFin = soldeAu(base, compteId, fin < jour ? fin : jour);
    contenu = (
      <>
        <ResumePeriode elements={operations} titre={fin >= jour ? "Solde aujourd'hui" : 'Solde en fin de mois'} solde={filtre.categorie ? null : soldeFin}
          legende="Solde du compte, tout l'historique compris" libelleVariation="Variation" />
        <ListeOperations operations={operations} ouvrir={ouvrir} agir={agir}
          vide={toutes.length ? 'Aucune opération ce mois-là.' : 'Aucune opération pour le moment. Touche « + » pour en ajouter une.'} />
      </>
    );
  }

  const IconeLoupe = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
  );
  const IconeFiltres = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h16M7 12h10M10 18h4" /></svg>
  );

  return (
    <>
      <div className="entete entete-operations">
        <h1 className="titre-ecran">Opérations</h1>
        <div className="icones-entete">
          <button className={'bouton-rond' + (rechercheOuverte ? ' active' : '')} aria-label="Rechercher une opération"
            onClick={() => { if (rechercheOuverte) setRecherche(''); setRechercheOuverte(!rechercheOuverte); }}>
            <IconeLoupe />
          </button>
          <button className={'bouton-rond' + (filtre.compte || filtre.categorie ? ' active' : '')} aria-label="Filtres"
            onClick={() => setFenetre('filtres')}>
            <IconeFiltres />
          </button>
        </div>
      </div>
      {rechercheOuverte && (
        <label className="champ recherche">
          <span className="sr">Rechercher</span>
          <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher une note ou une catégorie" autoFocus />
        </label>
      )}
      {(filtre.compte || filtre.categorie) && (
        <div className="filtres">
          {filtre.compte && (
            <button className="puce active" onClick={() => setFiltre({ ...filtre, compte: null })}>
              {comptes.find((p) => p.id === filtre.compte)?.nom} ×
            </button>
          )}
          {filtre.categorie && (
            <button className="puce active" onClick={() => setFiltre({ ...filtre, categorie: null })}>
              {categorieFiltree?.nom} ×
            </button>
          )}
        </div>
      )}
      {fenetre === 'filtres' && (
        <Feuille titre="Filtres" fermer={() => setFenetre(null)}>
          <button className="bouton secondaire espace-haut" onClick={() => setFenetre('compte')}>
            Compte : {filtre.compte ? comptes.find((p) => p.id === filtre.compte)?.nom : 'tous'} ›
          </button>
          <button className="bouton secondaire espace-haut" onClick={() => setFenetre('categorie')}>
            Catégorie : {categorieFiltree ? categorieFiltree.nom : 'toutes'} ›
          </button>
          <button className="bouton espace-haut" onClick={() => setFenetre(null)}>Terminé</button>
        </Feuille>
      )}
      {fenetre === 'compte' && (
        <Feuille titre="Filtrer par compte" fermer={() => setFenetre(null)}>
          <button className="bouton secondaire espace-haut" onClick={() => { setFiltre({ ...filtre, compte: null }); setFenetre(null); }}>Tous les comptes</button>
          {comptes.map((p) => (
            <button key={p.id} className="bouton secondaire espace-haut"
              onClick={() => { setFiltre({ ...filtre, compte: p.id }); setFenetre(null); }}>{p.nom}</button>
          ))}
        </Feuille>
      )}
      {fenetre === 'categorie' && (
        <FenetreCategories categories={categories} choisie={filtre.categorie}
          prendre={(id) => { setFiltre({ ...filtre, categorie: id }); setFenetre(null); }} fermer={() => setFenetre(null)} />
      )}
      {!recherche.trim() && (
        <div className="onglets-mois" role="tablist">
          {periodes.map((m) => (
            <button key={m} role="tab" aria-selected={periode === m} ref={periode === m ? ongletActif : null}
              className={periode === m ? 'actif' : ''} onClick={() => setPeriode(m)}>
              {m === A_VENIR ? 'À venir' : libelleOngletMois(m, jour)}
            </button>
          ))}
        </div>
      )}
      <div className="cadre-glisser">
        <div className="zone-glisser" {...(recherche.trim() ? {} : glisser)}>{contenu}</div>
      </div>
    </>
  );
}

// Fiche d'une opération (D47, D49) : toucher une ligne l'ouvre ; les actions sont en bas.
// Pour une dépense, la ligne « Budget » permet de l'exclure d'un budget ou de l'y remettre (D51).
export function FicheOperation({ base, operation: o, retour, agir, rafraichir }) {
  const transfert = o.type === 'transfert';
  const miseAJour = estMiseAJour(o);
  const budgets = budgetsDeLOperation(base, o);
  const type = transfert ? 'Transfert' : miseAJour ? 'Ni dépense ni revenu' : o.type === 'revenu' ? 'Revenu' : 'Dépense';
  const infos = transfert
    ? [{ libelle: 'De', valeur: o.porteMonnaie }, { libelle: 'Vers', valeur: o.versPorteMonnaie }]
    : miseAJour ? [{ libelle: 'Compte', valeur: o.porteMonnaie }]
    : [
      { libelle: 'Catégorie', valeur: [o.categorieParent, o.categorie].filter(Boolean).join(' › ') },
      { libelle: 'Compte', valeur: o.porteMonnaie },
    ];
  if (o.note && titreOperation(o) !== o.note) infos.push({ libelle: 'Note', valeur: o.note });
  for (const b of budgets) {
    infos.push({
      libelle: 'Budget',
      cle: b.id,
      valeur: (
        <>
          {b.nom}{b.exclue ? ' (exclue)' : ''}{' '}
          <button className="bouton-petit" onClick={() => { exclureDuBudget(base, b.id, o.id, !b.exclue); rafraichir(); }}>
            {b.exclue ? 'Réintégrer' : 'Exclure'}
          </button>
        </>
      ),
    });
  }
  return (
    <FicheDetail retour={retour}
      dessin={<DessinOperation operation={o} grande />}
      titre={titreOperation(o)}
      montant={`${signeOperation(o)}${formaterEuros(o.montant)}`}
      classeMontant={o.type === 'revenu' ? 'positif' : o.type === 'depense' ? 'negatif' : ''}
      sousTitre={`${type} · ${libelleJour(o.date)}${o.masquee ? ' · Masquée, non comptée' : ''}`}
      infos={infos}
      actions={miseAJour ? (
        <button className="bouton lien-danger" onClick={() => agir({ ...o, aSupprimer: true })}>Supprimer</button>
      ) : (
        <>
          <button className="bouton" onClick={() => agir(o)}>Modifier</button>
          <button className="bouton secondaire espace-haut" onClick={() => agir({ ...o, dupliquer: true })}>Dupliquer</button>
          <button className="bouton secondaire espace-haut" onClick={() => agir({ ...o, basculerMasque: true })}>{o.masquee ? 'Réafficher' : 'Masquer'}</button>
          <button className="bouton lien-danger" onClick={() => agir({ ...o, aSupprimer: true })}>Supprimer</button>
        </>
      )} />
  );
}
