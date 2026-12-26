/**
 * =====================================================================
 * Fichier : Backend/utilitaires/fonctions_utiles.js
 * Rôle    : Fonctions utilitaires réutilisables partout dans le backend.
 * =====================================================================
 */

/**
 * Parse la pagination depuis query.
 * @param {object} query - req.query
 * @param {number} defautLimite
 * @returns {{limite: number, offset: number, page: number}}
 */
function pagination(query, defautLimite = 20) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limite = Math.min(100, Math.max(1, parseInt(query.limite, 10) || defautLimite));
  const offset = (page - 1) * limite;
  return { page, limite, offset };
}

/**
 * Parse la clause ORDER BY de manière sûre.
 * @param {string} tri - ex: "nom:asc,date_creation:desc"
 * @param {string[]} colonnesAutorisees
 * @param {string} defaut
 * @returns {string}
 */
function triSecurise(tri, colonnesAutorisees, defaut = 'date_creation DESC') {
  if (!tri || typeof tri !== 'string') return defaut;

  const morceaux = tri.split(',').map((m) => m.trim()).filter(Boolean);
  const ordres = [];

  for (const morceau of morceaux) {
    const [colonne, direction] = morceau.split(':').map((s) => s.trim());
    if (!colonnesAutorisees.includes(colonne)) continue;
    const dir = (direction || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    ordres.push(`${colonne} ${dir}`);
  }

  return ordres.length > 0 ? ordres.join(', ') : defaut;
}

/**
 * Nettoie une chaîne (trim + supprime caractères de contrôle).
 * @param {any} valeur
 * @returns {string|null}
 */
function nettoyerChaine(valeur) {
  if (valeur === null || valeur === undefined) return null;
  const s = String(valeur).replace(/[\u0000-\u001F\u007F]/g, '').trim();
  return s.length > 0 ? s : null;
}

/**
 * Valide un email.
 */
function emailValide(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

/**
 * Valide un téléphone (chiffres, +, -, espaces, parenthèses).
 */
function telephoneValide(tel) {
  return typeof tel === 'string' && /^[+]?[\d\s()-]{7,20}$/.test(tel);
}

/**
 * Formate une date en YYYY-MM-DD.
 */
function dateYMD(date) {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

/**
 * Vérifie qu'une date est au format YYYY-MM-DD et valide.
 */
function estDateValide(valeur) {
  if (typeof valeur !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false;
  const d = new Date(valeur + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && dateYMD(d) === valeur;
}

/**
 * Vérifie qu'une heure est au format HH:MM:SS ou HH:MM.
 */
function estHeureValide(valeur) {
  if (typeof valeur !== 'string') return false;
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(valeur);
}

/**
 * Nombre de jours entre deux dates (inclus).
 */
function nombreJours(dateDebut, dateFin) {
  const d1 = new Date(dateDebut);
  const d2 = new Date(dateFin);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;
  const diff = Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff + 1 : null;
}

/**
 * Convertit undefined / '' / null en null SQL.
 */
function nullable(valeur) {
  if (valeur === undefined || valeur === null) return null;
  if (typeof valeur === 'string' && valeur.trim() === '') return null;
  return valeur;
}

/**
 * Vérifie qu'un id est un entier positif.
 */
function estIdValide(valeur) {
  const n = parseInt(valeur, 10);
  return Number.isInteger(n) && n > 0;
}

/**
 * Récupère l'IP cliente depuis la requête.
 */
function ipCliente(req) {
  const xf = req.headers['x-forwarded-for'];
  if (xf) return String(xf).split(',')[0].trim();
  return req.socket?.remoteAddress || req.ip || null;
}

/**
 * Échappe les caractères LIKE (% et _).
 */
function echapperLike(valeur) {
  if (!valeur) return '';
  return String(valeur).replace(/[%_\\]/g, '\\$&');
}

/**
 * Supprime les champs sensibles d'un objet utilisateur.
 */
function utilisateurPublic(u) {
  if (!u) return null;
  const copie = { ...u };
  delete copie.mot_de_passe;
  delete copie.jeton_reinitialisation;
  delete copie.expiration_jeton;
  return copie;
}

module.exports = {
  pagination,
  triSecurise,
  nettoyerChaine,
  emailValide,
  telephoneValide,
  dateYMD,
  estDateValide,
  estHeureValide,
  nombreJours,
  nullable,
  estIdValide,
  ipCliente,
  echapperLike,
  utilisateurPublic,
};