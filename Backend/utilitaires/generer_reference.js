const crypto = require('crypto');

const PREFIXES_AUTORISES = {
  demande: 'DEM',
  stage: 'STG',
  affectation: 'AFF',
  mouvement: 'MVT',
  document: 'DOC'
};

/**
 * Génère une référence unique structurée : PREFIXE-ANNEE-NUMERO
 * Exemple : DEM-2026-0003
 */
function genererReference(type, dernierNumero = 0) {
  const cle = String(type || '').toLowerCase();
  const prefixe = PREFIXES_AUTORISES[cle] || 'REF';
  const annee = new Date().getFullYear();
  const suivant = Number(dernierNumero) + 1;

  if (Number.isFinite(suivant) && suivant > 0) {
    const compteur = String(suivant).padStart(4, '0');
    return `${prefixe}-${annee}-${compteur}`;
  }

  const aleatoire = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefixe}-${annee}-${aleatoire}`;
}

module.exports = {
  genererReference,
  PREFIXES_AUTORISES
};