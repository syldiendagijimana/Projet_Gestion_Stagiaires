const { pool } = require('../configuration/base_de_donnees');

async function listerMouvements({ idStagiaire = null, idStage = null, typeMouvement = null, statut = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (idStagiaire) {
    conditions.push('m.id_stagiaire = ?');
    valeurs.push(idStagiaire);
  }
  if (idStage) {
    conditions.push('m.id_stage = ?');
    valeurs.push(idStage);
  }
  if (typeMouvement) {
    conditions.push('m.type_mouvement = ?');
    valeurs.push(typeMouvement);
  }
  if (statut) {
    conditions.push('m.statut = ?');
    valeurs.push(statut);
  }
  if (recherche) {
    conditions.push('(m.reference_mouvement LIKE ? OR m.motif LIKE ? OR st.reference_stage LIKE ? OR stag.nom LIKE ? OR stag.prenom LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif, motif, motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT m.*,
            st.reference_stage,
            stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
            sa.nom_service AS ancien_service_nom,
            sn.nom_service AS nouveau_service_nom,
            ea.nom AS ancien_encadreur_nom, ea.prenom AS ancien_encadreur_prenom,
            en.nom AS nouvel_encadreur_nom, en.prenom AS nouvel_encadreur_prenom
     FROM mouvements m
     INNER JOIN stages st ON st.id_stage = m.id_stage
     INNER JOIN utilisateurs stag ON stag.id_utilisateur = m.id_stagiaire
     LEFT JOIN services sa ON sa.id_service = m.ancien_service
     LEFT JOIN services sn ON sn.id_service = m.nouveau_service
     LEFT JOIN utilisateurs ea ON ea.id_utilisateur = m.ancien_encadreur
     LEFT JOIN utilisateurs en ON en.id_utilisateur = m.nouvel_encadreur
     ${clauseWhere}
     ORDER BY m.date_creation DESC, m.id_mouvement DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idMouvement) {
  const [lignes] = await pool.query(
    `SELECT m.*,
            st.reference_stage,
            stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
            sa.nom_service AS ancien_service_nom,
            sn.nom_service AS nouveau_service_nom,
            ea.nom AS ancien_encadreur_nom, ea.prenom AS ancien_encadreur_prenom,
            en.nom AS nouvel_encadreur_nom, en.prenom AS nouvel_encadreur_prenom
     FROM mouvements m
     INNER JOIN stages st ON st.id_stage = m.id_stage
     INNER JOIN utilisateurs stag ON stag.id_utilisateur = m.id_stagiaire
     LEFT JOIN services sa ON sa.id_service = m.ancien_service
     LEFT JOIN services sn ON sn.id_service = m.nouveau_service
     LEFT JOIN utilisateurs ea ON ea.id_utilisateur = m.ancien_encadreur
     LEFT JOIN utilisateurs en ON en.id_utilisateur = m.nouvel_encadreur
     WHERE m.id_mouvement = ?
     LIMIT 1`,
    [idMouvement]
  );
  return lignes[0] || null;
}

async function compterMouvementsAnnee(connexion, annee) {
  const [lignes] = await connexion.query(
    'SELECT COUNT(*) AS total FROM mouvements WHERE reference_mouvement LIKE ?',
    [`MVT-${annee}-%`]
  );
  return lignes[0].total;
}

module.exports = {
  listerMouvements,
  trouverParId,
  compterMouvementsAnnee
};