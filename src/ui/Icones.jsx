// Pictogrammes au trait : barre du bas dessinée pour Moneta, catégories issues de Lucide.

import { useSyncExternalStore } from 'react';
import { ArrowLeftRight, Calculator, ImagePlus, Settings, Wallet } from 'lucide-react';
import { DESSINS, TRAITS, image3d, lirePack, abonnerPack } from './dessins.js';

function Trait({ children, taille = 24 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

// Logo « Moneto » (D75) : un « m » en deux arches et une pièce en point de mire. Tout est en tracés,
// aucune police n'est nécessaire. L'icône et le lancement Android reprennent les mêmes dessins.
export const SigneMoneto = ({ taille = 30 }) => (
  <svg width={taille} height={taille} viewBox="0 0 512 512" aria-hidden="true">
    <rect width="512" height="512" rx="120" fill="var(--logo-fond)" />
    <path d="M112 384V260a72 72 0 0 1 144 0V384M256 260a72 72 0 0 1 144 0V384" fill="none" stroke="var(--logo-trait)"
      strokeWidth="56" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="400" cy="112" r="42" fill="var(--logo-point)" />
  </svg>
);

export const LogoMoneto = () => (
  <div className="logo-moneto" role="img" aria-label="Moneto">
    <SigneMoneto taille={52} />
    <svg width="139" height="31" viewBox="0 6 217 48" fill="none" stroke="currentColor" strokeWidth="10"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 47V25M5 34a9 9 0 0 1 18 0V47M23 34a9 9 0 0 1 18 0V47" />
      <circle cx="67" cy="36" r="11" />
      <path d="M93 47V25M93 35a10 10 0 0 1 20 0V47" />
      <path d="M128 36H150A11 11 0 1 0 146.8 43.8" />
      <path d="M167 14V40q0 7 8 7h1M161 25H176" />
      <circle cx="201" cy="36" r="11" />
    </svg>
  </div>
);

export const IconeAccueil = () => (
  <Trait><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M10 20v-5h4v5" /></Trait>
);

export const IconeOperations = () => (
  <Trait><path d="M8 6h12" /><path d="M8 12h12" /><path d="M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></Trait>
);

export const IconeBudgets = () => (
  <Trait><path d="M12 3a9 9 0 1 0 9 9h-9z" /><path d="M15 3.5A9 9 0 0 1 20.5 9H15z" /></Trait>
);

export const IconeComptes = () => (
  <Trait><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><path d="M16 15h2" /></Trait>
);

// Dessin des comptes, le même pour tous (D54).
export const IconePorteMonnaie = () => <Wallet size={22} strokeWidth={2} aria-hidden="true" />;

export const IconeReglages = () => <Settings size={22} strokeWidth={2} aria-hidden="true" />;

export const IconePhoto = () => <ImagePlus size={20} strokeWidth={2} aria-hidden="true" />;

export const IconeTransfert = () => <ArrowLeftRight size={20} strokeWidth={2} aria-hidden="true" />;
export const IconeCalculatrice = () => <Calculator size={22} strokeWidth={2} aria-hidden="true" />;

export const IconePlus = () => (
  <Trait taille={28}><path d="M12 5v14" /><path d="M5 12h14" /></Trait>
);

// --- Icônes de catégories : trois packs (D63), « Fluent Emoji Flat » par défaut (D42) ---
// Seules les clés listées dans dessins.js sont proposées ; la clé est ce qui est enregistré en base.

export const ICONES_CATEGORIES = DESSINS;

// Catégorie sans icône choisie (créée par l'import) : dessin deviné d'après son nom, sinon un colis.
const MOTS = [
  ['bread', ['boulang', 'pain', 'pâtiss', 'patiss']], ['coffee', ['café', 'cafe', 'bar', 'thé']],
  ['sandwich', ['fast', 'snack']], ['utensils', ['resto', 'aliment', 'repas', 'cantine', 'nourri']],
  ['shopping-cart', ['course', 'supermarch', 'épicerie', 'epicerie']], ['house', ['loyer', 'logement', 'maison', 'habitat']],
  ['zap', ['électr', 'electr', 'énergie', 'energie']], ['droplet', ['eau']], ['flame', ['gaz', 'chauff']],
  ['smartphone', ['téléph', 'teleph', 'mobile', 'forfait']], ['wifi', ['internet', 'box']],
  ['car', ['voiture', 'auto', 'transport', 'péage', 'peage']], ['fuel', ['carbur', 'essence']], ['bus', ['bus', 'métro', 'metro', 'tram']],
  ['train', ['train', 'sncf']], ['plane', ['vacances', 'voyage', 'avion', 'hôtel', 'hotel']],
  ['heart-pulse', ['santé', 'sante', 'médec', 'medec', 'dentiste', 'mutuelle']], ['pill', ['pharma']],
  ['shirt', ['vêtement', 'vetement', 'habit']], ['shopping-bag', ['shopping', 'achat']], ['sofa', ['meuble', 'déco', 'deco']],
  ['gamepad', ['jeu', 'jeux']], ['film', ['cinéma', 'cinema', 'film']], ['music', ['musique', 'concert']],
  ['ticket', ['sortie', 'spectacle']], ['dumbbell', ['sport', 'salle']], ['gift', ['cadeau', 'don']],
  ['shield', ['assurance']], ['landmark', ['banque', 'bancaire', 'frais', 'impôt', 'impot', 'taxe']],
  ['repeat', ['abonnement']], ['book', ['livre', 'éducation', 'education', 'formation']], ['school', ['école', 'ecole', 'scolaire']],
  ['baby', ['enfant', 'bébé', 'bebe', 'crèche', 'creche']], ['dog', ['animaux', 'chien', 'véto', 'veto']],
  ['scissors', ['coiffeur', 'beauté', 'beaute']], ['sparkles', ['hygiène', 'hygiene']], ['wrench', ['entretien', 'répar', 'repar']],
  ['briefcase', ['salaire', 'travail', 'paie', 'revenu']], ['trophy', ['prime', 'bonus']], ['tag', ['vente']],
  ['rotate-ccw', ['rembours']], ['money-bag', ['épargne', 'epargne', 'solde', 'intérêt', 'interet']], ['cigarette', ['tabac', 'cigar']],
  ['beer', ['alcool', 'bière', 'biere']], ['hand-heart', ['aide', 'allocation']],
];

export function iconeParNom(nom = '') {
  const t = nom.toLowerCase();
  for (const [cle, mots] of MOTS) if (mots.some((m) => t.includes(m))) return cle;
  return 'ellipsis';
}

// `pack` force un pack (aperçu des Réglages) ; sinon c'est le pack choisi.
export function IconeCategorie({ nom, taille = 20, pack }) {
  const actif = useSyncExternalStore(abonnerPack, lirePack, lirePack);
  const choisi = pack ?? actif;
  const dessin = DESSINS[nom];
  if (!dessin) return null;
  if (choisi === '3d') return <img src={image3d(nom)} width={taille} height={taille} alt="" />;
  if (choisi === 'trait') {
    const Pictogramme = TRAITS[nom];
    // Un trait paraît plus grand qu'un dessin plein : un peu réduit.
    return <Pictogramme size={Math.round(taille * 0.75)} strokeWidth={1.75} aria-hidden="true" />;
  }
  return <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: dessin }} />;
}
