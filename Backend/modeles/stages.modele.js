const { pool } = require('../configuration/base_de_donnees');

async function listerStages({ idStagiaire = null, statut = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (idStagiaire) {
    conditions.push('st.id_stagiaire = ?');
    valeurs.push(idStagiaire);
  }
  if (statut) {
    conditions.push('st.statut = ?');
    valeurs.push(statut);
  }
  if (recherche) {
    conditions.push('(st.reference_stage LIKE ? OR st.domaine LIKE ? OR u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif, motif, motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT st.*,
            u.*, u.nom AS stagiaire_nom, u.prenom AS stagiaire_prenom, u.email AS stagiaire_email, u.role AS stagiaire_role,
            d.reference_demande, d.institution_origine
     FROM stages st
     LEFT JOIN utilisateurs u ON u.id_utilisateur = st.id_stagiaire
     LEFT JOIN demandes_stage d ON d.id_demande = st.id_demande
     ${clauseWhere}
     ORDER BY st.date_creation DESC, st.id_stage DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idStage) {
  const [lignes] = await pool.query(
    `SELECT st.*,
            u.*, u.nom AS stagiaire_nom, u.prenom AS stagiaire_prenom, u.email AS stagiaire_email, u.role AS stagiaire_role,
            d.reference_demande, d.institution_origine
     FROM stages st
     LEFT JOIN utilisateurs u ON u.id_utilisateur = st.id_stagiaire
     LEFT JOIN demandes_stage d ON d.id_demande = st.id_demande
     WHERE st.id_stage = ?
     LIMIT 1`,
    [idStage]
  );
  return lignes[0] || null;
}

async function trouverParDemande(connexion, idDemande) {
  const [lignes] = await connexion.query(
    'SELECT * FROM stages WHERE id_demande = ? LIMIT 1',
    [idDemande]
  );
  return lignes[0] || null;
}

async function compterStagesAnnee(connexion, annee) {
  const [lignes] = await connexion.query(
    'SELECT COUNT(*) AS total FROM stages WHERE reference_stage LIKE ?',
    [`STG-${annee}-%`]
  );
  return lignes[0].total;
}

module.exports = {
  listerStages,
  trouverParId,
  trouverParDemande,
  compterStagesAnnee
};