import { createRoot } from 'react-dom/client';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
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

// Barre d'état du téléphone et couleur du navigateur accordées au thème affiché (D62).
window.apparence.abonner((theme) => {
  const fond = getComputedStyle(document.documentElement).getPropertyValue('--fond').trim();
  document.querySelector('meta[name="theme-color"]').content = fond;
  if (Capacitor.isNativePlatform()) {
    SystemBars.setStyle({ style: theme === 'sombre' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
  }
});

createRoot(document.getElementById('racine')).render(<App ouvrir={ouvrir} />);
