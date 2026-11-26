import { createRoot } from 'react-dom/client';
import initSqlJs from 'sql.js';
import urlWasm from 'sql.js/dist/sql-wasm.wasm?url';
import App from './ui/App.jsx';
import { ouvrirBase, ouvrirBaseDemonstration } from './donnees/base.js';
import { remplirDemonstration } from './donnees/depot.js';
import { aujourdhui } from './logique/dates.js';
import { demarrer, signalerModification } from './donnees/sauvegarde.js';
import './style.css';

// Mode démonstration : adresse terminée par ?demo (jamais depuis l'appli installée).
const demonstration = new URLSearchParams(location.search).has('demo');

const ouvrir = demonstration
  ? () => ouvrirBaseDemonstration(initSqlJs, urlWasm, (base) => remplirDemonstration(base, aujourdhui()))
  : async () => {
    const base = await ouvrirBase(initSqlJs, urlWasm, signalerModification);
    demarrer(base);
    return base;
  };

createRoot(document.getElementById('racine')).render(<App ouvrir={ouvrir} />);
