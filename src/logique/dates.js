// Dates au format AAAA-MM-JJ, en heure locale du téléphone.

export function aujourdhui(maintenant = new Date()) {
  const deux = (n) => String(n).padStart(2, '0');
  return `${maintenant.getFullYear()}-${deux(maintenant.getMonth() + 1)}-${deux(maintenant.getDate())}`;
}

function enDate(jour) {
  const [a, m, j] = jour.split('-').map(Number);
  return new Date(a, m - 1, j);
}

export function decaler(jour, nbJours) {
  const d = enDate(jour);
  d.setDate(d.getDate() + nbJours);
  return aujourdhui(d);
}

// Premier et dernier jour du mois contenant `jour`.
export function bornesDuMois(jour) {
  const d = enDate(jour);
  return {
    debut: aujourdhui(new Date(d.getFullYear(), d.getMonth(), 1)),
    fin: aujourdhui(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
  };
}

// Jour `j` du mois (ramené au dernier jour pour les mois plus courts : le 31 devient le 30 en avril).
function jourDuMois(annee, mois, j) {
  return new Date(annee, mois, Math.min(j, new Date(annee, mois + 1, 0).getDate()));
}

// Période en cours d'un budget qui repart chaque mois le `jourDepart` (D9).
export function periodeBudget(jourDepart, jour = aujourdhui()) {
  const d = enDate(jour);
  let debut = jourDuMois(d.getFullYear(), d.getMonth(), jourDepart);
  if (debut > d) debut = jourDuMois(d.getFullYear(), d.getMonth() - 1, jourDepart);
  const fin = jourDuMois(debut.getFullYear(), debut.getMonth() + 1, jourDepart);
  fin.setDate(fin.getDate() - 1);
  return { debut: aujourdhui(debut), fin: aujourdhui(fin) };
}

// Les `nombre` dernières périodes d'un budget, la période en cours d'abord. Chacune est prise la veille du
// début de la suivante : ni doublon ni trou quand le budget démarre le 29, 30 ou 31.
export function periodesDuBudget(jourDepart, jour, nombre) {
  const periodes = [periodeBudget(jourDepart, jour)];
  while (periodes.length < nombre) periodes.push(periodeBudget(jourDepart, decaler(periodes.at(-1).debut, -1)));
  return periodes;
}

// Bornes du mois de `mois`, arrêtées au jour `jour` (D41) ; un mois futur ne contient rien.
export function bornesJusqua(mois, jour = aujourdhui()) {
  const { debut, fin } = bornesDuMois(mois);
  return { debut, fin: fin < jour ? fin : jour };
}

// Date proposée à la validation d'une récurrente : le jour prévu, jamais une date future.
export function dateDeValidation(prevue, jour = aujourdhui()) {
  return prevue < jour ? prevue : jour;
}

// « 1 novembre » → « 1er novembre », dans toutes les dates écrites.
const premier = (texte) => texte.replace(/(^| )1 (?=\p{L})/gu, '$11er ');

// Jours restants d'une période, aujourd'hui compris (D51).
export function joursRestants({ fin }, jour = aujourdhui()) {
  return Math.max(0, Math.round((enDate(fin) - enDate(jour)) / 86400000) + 1);
}

// Sous-titre d'un budget : « Novembre 2026 · 5 jours restants » ; les dates si la période ne démarre pas le 1er.
export function sousTitreBudget(periode, jour = aujourdhui()) {
  const n = joursRestants(periode, jour);
  const nom = periode.debut.endsWith('-01') ? nomDuMois(periode.debut) : libellePeriode(periode);
  return `${nom} · ${n} jour${n > 1 ? 's' : ''} restant${n > 1 ? 's' : ''}`;
}

// Jour prévu d'une récurrente dans le mois de `jour` (le 31 devient le 30 en avril).
export function jourPrevu(jourDuMoisPrevu, jour = aujourdhui()) {
  const d = enDate(jour);
  return aujourdhui(jourDuMois(d.getFullYear(), d.getMonth(), jourDuMoisPrevu));
}

// Dates prévues d'une récurrente qui tombent dans une période (D52). Une période qui ne démarre pas le 1er
// couvre deux mois du calendrier : chaque date garde son mois « AAAA-MM », celui sous lequel on la valide.
export function datesPrevuesDansPeriode(jourDuMoisPrevu, { debut, fin }) {
  return moisEntre(debut, fin)
    .map((mois) => ({ mois, date: jourPrevu(jourDuMoisPrevu, `${mois}-01`) }))
    .filter(({ date }) => date >= debut && date <= fin);
}

// Même jour décalé de `nbMois` mois (le jour est ramené au dernier du mois si besoin).
export function decalerMois(jour, nbMois) {
  const d = enDate(jour);
  return aujourdhui(jourDuMois(d.getFullYear(), d.getMonth() + nbMois, d.getDate()));
}

const FORMAT_MOIS_COURT = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

// « nov. », « déc. »
export function moisCourt(jour) {
  return FORMAT_MOIS_COURT.format(enDate(jour));
}

const FORMAT_COURT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });

// « du 1 nov. au 30 nov. »
export function libellePeriode({ debut, fin }) {
  return premier(`du ${FORMAT_COURT.format(enDate(debut))} au ${FORMAT_COURT.format(enDate(fin))}`);
}

const FORMAT_JOUR = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const FORMAT_JOUR_ANNEE = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// « Aujourd'hui », « Hier », « lundi 2 novembre » (l'année n'apparaît que si elle diffère).
export function libelleJour(jour, reference = aujourdhui()) {
  if (jour === reference) return "Aujourd'hui";
  if (jour === decaler(reference, -1)) return 'Hier';
  const format = jour.slice(0, 4) === reference.slice(0, 4) ? FORMAT_JOUR : FORMAT_JOUR_ANNEE;
  const texte = premier(format.format(enDate(jour)));
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// « 5 novembre », « 1er novembre » (pour « Validée le … »).
export function libelleDate(jour) {
  return premier(new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(enDate(jour)));
}

export function nomDuMois(jour) {
  const texte = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(enDate(jour));
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

const FORMAT_HEURE = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

// Moment de la dernière sauvegarde (date et heure complètes, en millisecondes) :
// « à l'instant », « il y a 5 min », « aujourd'hui à 14:03 », « hier à 09:12 », « le 3 nov. à 18:40 ».
export function libelleSauvegarde(moment, maintenant = Date.now()) {
  const ecart = maintenant - moment;
  if (ecart < 60_000) return "à l'instant";
  if (ecart < 3_600_000) return `il y a ${Math.floor(ecart / 60_000)} min`;
  const jour = aujourdhui(new Date(moment));
  const reference = aujourdhui(new Date(maintenant));
  const heure = FORMAT_HEURE.format(new Date(moment));
  if (jour === reference) return `aujourd'hui à ${heure}`;
  if (jour === decaler(reference, -1)) return `hier à ${heure}`;
  return premier(`le ${FORMAT_COURT.format(enDate(jour))} à ${heure}`);
}

// « 3 novembre 2026 à 14:03 » (date d'une sauvegarde du Drive à restaurer).
export function libelleDateHeure(moment) {
  const date = new Date(moment);
  const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  return `${premier(jour)} à ${FORMAT_HEURE.format(date)}`;
}

// « AAAA-MM » du mois contenant `jour`.
export const moisDe = (jour) => jour.slice(0, 7);

// Mois de `debut` à `fin` (jours quelconques de ces mois), du plus ancien au plus récent, en « AAAA-MM ».
export function moisEntre(debut, fin) {
  const liste = [];
  for (let m = `${moisDe(debut)}-01`; moisDe(m) <= moisDe(fin); m = decalerMois(m, 1)) liste.push(moisDe(m));
  return liste;
}

// Titre de l'onglet d'un mois (« AAAA-MM ») de la liste des opérations (D37) :
// « Ce mois-ci », « Mois dernier », sinon « Octobre 2026 ».
export function libelleOngletMois(mois, reference = aujourdhui()) {
  if (mois === moisDe(reference)) return 'Ce mois-ci';
  if (mois === moisDe(decalerMois(`${moisDe(reference)}-01`, -1))) return 'Mois dernier';
  return nomDuMois(`${mois}-01`);
}
