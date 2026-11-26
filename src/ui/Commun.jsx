import { useEffect, useId, useRef, useState } from 'react';
import { Pastille } from './Categories.jsx';
import { IconeTransfert, IconeCalculatrice, IconePorteMonnaie } from './Icones.jsx';
import {
  formaterEuros, titreOperation, detailOperation, calculerMontant, estUnCalcul, resultatPourSaisie, estMiseAJour,
} from '../logique/argent.js';

// Éléments d'interface partagés entre les écrans.

// Bouton retour du téléphone : la partie Android (MainActivity) appelle monetaRetour().
// S'il reste un panneau ou un écran secondaire ouvert, on ferme le dernier ouvert et on
// répond true ; sinon false, et Android quitte l'appli comme d'habitude.
const ouverts = [];

window.monetaRetour = () => {
  const fermer = ouverts[ouverts.length - 1];
  if (!fermer) return false;
  fermer.current();
  return true;
};

export function useRetour(actif, fermer) {
  const refFermer = useRef(fermer);
  refFermer.current = fermer;
  useEffect(() => {
    if (!actif) return undefined;
    ouverts.push(refFermer);
    return () => ouverts.splice(ouverts.indexOf(refFermer), 1);
  }, [actif]);
}

// Panneau qui monte du bas de l'écran (formulaires, confirmations).
export function Feuille({ titre, fermer, children }) {
  useRetour(true, fermer);
  return (
    <div className="voile" onClick={fermer}>
      <div className="feuille" role="dialog" aria-label={titre} onClick={(e) => e.stopPropagation()}>
        <h2 className="titre-feuille">{titre}</h2>
        {children}
      </div>
    </div>
  );
}

export function Champ({ libelle, ...props }) {
  return (
    <label className="champ">
      <span>{libelle}</span>
      <input {...props} />
    </label>
  );
}

export function Message({ texte }) {
  return texte ? <p className="message">{texte}</p> : null;
}

const TOUCHES = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', ',', '0', '=', '+'];

// Clavier de la calculatrice (D58) : « OK » met le résultat dans le champ.
function Calculatrice({ depart, valider, fermer }) {
  useRetour(true, fermer);
  const [calcul, setCalcul] = useState(depart);
  const [erreur, setErreur] = useState('');
  const resultat = calculerMontant(calcul);
  const changer = (texte) => { setCalcul(texte); setErreur(''); };

  function toucher(touche) {
    if (touche !== '=') return changer(calcul + touche);
    if (resultat.erreur) return setErreur(resultat.erreur);
    changer(resultatPourSaisie(resultat.centimes));
  }

  function ok() {
    if (!calcul) return fermer();
    if (resultat.erreur) return setErreur(resultat.erreur);
    valider(resultatPourSaisie(resultat.centimes));
  }

  return (
    <div className="calculatrice" role="group" aria-label="Calculatrice">
      <output className="calcul-ecran">
        <span>{calcul || '0'}</span>
        <strong>{calcul && !resultat.erreur ? `= ${resultatPourSaisie(resultat.centimes)}` : ''}</strong>
      </output>
      <Message texte={erreur} />
      <div className="calcul-touches">
        {TOUCHES.map((t) => <button key={t} type="button" onClick={() => toucher(t)}>{t}</button>)}
        <button type="button" className="large" onClick={() => changer(calcul.slice(0, -1))} aria-label="Effacer">⌫</button>
        <button type="button" className="large valider" onClick={ok}>OK</button>
      </div>
    </div>
  );
}

// Champ montant d'une opération, avec calculatrice (D58). Un calcul tapé dans le champ est remplacé par son
// résultat quand on le quitte ; `signaler` reçoit le message si le calcul est refusé.
export function ChampMontant({ libelle, valeur, changer, signaler, ...props }) {
  const id = useId();
  const [ouverte, setOuverte] = useState(false);

  function quitter() {
    if (!estUnCalcul(valeur)) return;
    const { centimes, erreur } = calculerMontant(valeur);
    if (erreur) signaler(erreur);
    else changer(resultatPourSaisie(centimes));
  }

  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <div className="ligne-montant">
        {/* Clavier « téléphone » : chiffres et signes de calcul. */}
        <input id={id} inputMode="tel" placeholder="0,00" className="montant-saisie" autoComplete="off" {...props}
          value={valeur} onChange={(e) => changer(e.target.value)} onBlur={quitter} />
        <button type="button" className="bouton-calcul" aria-label="Calculatrice" aria-expanded={ouverte}
          onClick={() => setOuverte(!ouverte)}>
          <IconeCalculatrice />
        </button>
      </div>
      {ouverte && (
        <Calculatrice depart={valeur} fermer={() => setOuverte(false)}
          valider={(texte) => { changer(texte); signaler(''); setOuverte(false); }} />
      )}
    </div>
  );
}

const DUREE_APPUI_LONG = 500; // millisecondes

// Toucher = `toucher` ; appui long (sans bouger le doigt) = `appuiLong` (D38).
export function useAppuiLong(toucher, appuiLong) {
  const minuterie = useRef(null);
  const depart = useRef(null);
  const declenche = useRef(false);
  const arreter = () => { clearTimeout(minuterie.current); minuterie.current = null; };
  useEffect(() => arreter, []);
  if (!appuiLong) return { onClick: toucher };
  return {
    onPointerDown: (e) => {
      declenche.current = false;
      depart.current = [e.clientX, e.clientY];
      arreter();
      minuterie.current = setTimeout(() => { declenche.current = true; appuiLong(); }, DUREE_APPUI_LONG);
    },
    onPointerMove: (e) => {
      if (!depart.current) return;
      const [x, y] = depart.current;
      if (Math.abs(e.clientX - x) > 10 || Math.abs(e.clientY - y) > 10) arreter();
    },
    onPointerUp: arreter,
    onPointerCancel: arreter,
    onPointerLeave: arreter,
    onContextMenu: (e) => e.preventDefault(),
    onClick: () => { if (!declenche.current) toucher(); },
  };
}

// Ligne d'opération unique (D48), la même partout : Opérations, Accueil, fiche d'un budget, détail des graphiques.
// Sans `ouvrir`, la ligne est en lecture seule ; `menu` = appui long. Exclue d'un budget ou masquée (D60) : grisée et barrée.
// Signe affiché devant un montant : revenu et hausse de valeur en +, dépense et baisse de valeur en −.
export const signeOperation = (o) => (o.type === 'revenu' || o.type === 'hausse' ? '+ ' : o.type === 'depense' || o.type === 'baisse' ? '− ' : '');

// Dessin d'une ligne : catégorie, transfert, ou compte pour une mise à jour de la valeur (D61).
export function DessinOperation({ operation: o, grande = false }) {
  if (o.type === 'transfert') return <span className={'pastille transfert' + (grande ? ' grande' : '')} aria-hidden="true"><IconeTransfert /></span>;
  if (estMiseAJour(o)) return <span className={'pastille transfert' + (grande ? ' grande' : '')} aria-hidden="true"><IconePorteMonnaie /></span>;
  return <Pastille categorie={{ nom: o.categorie ?? '?', icone: o.icone }} />;
}

// `coche` (sélection multiple, D69) : vrai ou faux = case à cocher ; null = ne se coche pas ; absent = hors sélection.
export function LigneOperation({ operation: o, ouvrir, menu, coche }) {
  const appui = useAppuiLong(() => ouvrir?.(o), menu && (() => menu(o)));
  // Ni rouge ni vert pour un transfert ou une mise à jour de la valeur : ce n'est ni une dépense ni un revenu.
  const classeMontant = o.type === 'revenu' ? 'positif' : o.type === 'depense' ? 'negatif' : '';
  const contenu = (
    <>
      {coche !== undefined && <span className={'coche-ligne' + (coche ? ' cochee' : coche === null ? ' absente' : '')} aria-hidden="true">{coche ? '✓' : ''}</span>}
      <DessinOperation operation={o} />
      <span className="ligne-nom">
        {titreOperation(o)}
        {detailOperation(o) && <small className="texte-2 detail">{detailOperation(o)}</small>}
      </span>
      <span className={classeMontant}>{signeOperation(o)}{formaterEuros(o.montant)}</span>
    </>
  );
  const classe = 'ligne' + (o.exclue || o.masquee ? ' exclue' : '') + (coche === null ? ' non-cochable' : '');
  return ouvrir
    ? <button className={classe} aria-pressed={coche ?? undefined} {...appui}>{contenu}</button>
    : <div className={classe + ' lecture'}>{contenu}</div>;
}

// Fiche de détail unique (D49) : page pleine, flèche ← unique, carte centrale (dessin, titre, montant en grand,
// type et date), informations une par ligne, actions en bas (Modifier, Dupliquer, Supprimer en lien rouge).
// `infos` : [{ libelle, valeur }] ; `valeur` peut être un élément (bouton) ; `actions` : éléments en bas.
export function FicheDetail({ retour, dessin, titre, montant, classeMontant = '', sousTitre, infos = [], children, actions }) {
  useRetour(true, retour);
  return (
    <div className="fiche" role="dialog" aria-label={titre}>
      <div className="fiche-haut">
        <button className="retour" onClick={retour} aria-label="Retour">←</button>
      </div>
      <div className="fiche-corps">
        <div className="carte fiche-carte">
          {dessin}
          <h1 className="fiche-titre">{titre}</h1>
          <p className={'fiche-montant ' + classeMontant}>{montant}</p>
          {sousTitre && <p className="texte-2">{sousTitre}</p>}
        </div>
        {infos.length > 0 && (
        <ul className="carte liste fiche-infos">
          {infos.map((i) => (
            <li key={i.libelle + (i.cle ?? '')}><span className="texte-2">{i.libelle}</span><span className="fiche-valeur">{i.valeur}</span></li>
          ))}
        </ul>
        )}
        {children}
        <div className="fiche-actions">{actions}</div>
      </div>
    </div>
  );
}
