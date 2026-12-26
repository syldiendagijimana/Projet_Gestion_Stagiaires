/**
 * =====================================================================
 * Fichier : Backend/modeles/services.modele.js
 * Rôle    : Requêtes SQL pour la table services.
 * =====================================================================
 */

const { executer, uneLigne, plusieursLignes } = require('../configuration/base_de_donnees');

async function parId(id) {
  return uneLigne(`SELECT * FROM services WHERE id_service = ?`, [id]);
}

async function parCode(code) {
  return uneLigne(`SELECT * FROM services WHERE code_service = ?`, [code]);
}

async function parNom(nom) {
  return uneLigne(`SELECT * FROM services WHERE nom_service = ?`, [nom]);
}

async function creer(s) {
  const r = await executer(
    `INSERT INTO services (code_service, nom_service, description, localisation, responsable_service, statut)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [s.code_service, s.nom_service, s.description ?? null, s.localisation ?? null, s.responsable_service ?? null, s.statut || 'actif']
  );
  return r.insertId;
}

async function mettreAJour(id, champs) {
  const autorises = ['code_service', 'nom_service', 'description', 'localisation', 'responsable_service', 'statut'];
  const sets = [], params = [];
  for (const c of autorises) {
    if (champs[c] !== undefined) { sets.push(`${c} = ?`); params.push(champs[c]); }
  }
  if (!sets.length) return 0;
  params.push(id);
  const r = await executer(`UPDATE services SET ${sets.join(', ')} WHERE id_service = ?`, params);
  return r.affectedRows;
}

async function changerStatut(id, statut) {
  const r = await executer(`UPDATE services SET statut = ? WHERE id_service = ?`, [statut, id]);
  return r.affectedRows;
}

async function supprimer(id) {
  const r = await executer(`DELETE FROM services WHERE id_service = ?`, [id]);
  return r.affectedRows;
}

async function lister({ statut, recherche, limite, offset, tri }) {
  const cond = [], params = [];
  if (statut) { cond.push('statut = ?'); params.push(statut); }
  if (recherche) {
    cond.push('(nom_service LIKE ? OR code_service LIKE ? OR localisation LIKE ?)');
    const like = `%${recherche}%`;
    params.push(like, like, like);
  }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  params.push(limite, offset);
  return plusieursLignes(
    `SELECT * FROM services ${where} ORDER BY ${tri} LIMIT ? OFFSET ?`,
    params
  );
}

async function compter({ statut, recherche }) {
  const cond = [], params = [];
  if (statut) { cond.push('statut = ?'); params.push(statut); }
  if (recherche) {
    cond.push('(nom_service LIKE ? OR code_service LIKE ?)');
    const like = `%${recherche}%`;
    params.push(like, like);
  }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  const r = await uneLigne(`SELECT COUNT(*) AS total FROM services ${where}`, params);
  return r?.total || 0;
}

/**
 * Compte les stagiaires affectés (via affectations validees).
 */
async function compterStagiaires(id) {
  const r = await uneLigne(
    `SELECT COUNT(DISTINCT id_stagiaire) AS total
       FROM affectations WHERE id_service = ? AND statut = 'validee'`,
    [id]
  );
  return r?.total || 0;
}

/**
 * Liste les encadreurs associés à un service (via affectations validees).
 */
async function encadreursDuService(id) {
  return plusieursLignes(
    `SELECT DISTINCT u.id_utilisateur, u.nom, u.prenom, u.email
       FROM affectations a
       JOIN utilisateurs u ON u.id_utilisateur = a.id_encadreur
      WHERE a.id_service = ? AND a.statut = 'validee'`,
    [id]
  );
}

module.exports = {
  parId, parCode, parNom, creer, mettreAJour, changerStatut,
  supprimer, lister, compter, compterStagiaires, encadreursDuService,
};