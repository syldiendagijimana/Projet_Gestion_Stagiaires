const { pool } = require('../configuration/base_de_donnees');

async function listerAffectations({ idStagiaire = null, idEncadreur = null, idService = null, statut = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (idStagiaire) {
    conditions.push('af.id_stagiaire = ?');
    valeurs.push(idStagiaire);
  }
  if (idEncadreur) {
    conditions.push('af.id_encadreur = ?');
    valeurs.push(idEncadreur);
  }
  if (idService) {
    conditions.push('af.id_service = ?');
    valeurs.push(idService);
  }
  if (statut) {
    conditions.push('af.statut = ?');
    valeurs.push(statut);
  }
  if (recherche) {
    conditions.push('(af.reference_affectation LIKE ? OR st.reference_stage LIKE ? OR s.nom_service LIKE ? OR stag.nom LIKE ? OR stag.prenom LIKE ? OR enc.nom LIKE ? OR enc.prenom LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif, motif, motif, motif, motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT af.*,
            st.reference_stage, st.statut AS statut_stage,
            s.code_service, s.nom_service,
            stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom, stag.email AS stagiaire_email, stag.photo AS stagiaire_photo,
            enc.nom AS encadreur_nom, enc.prenom AS encadreur_prenom, enc.email AS encadreur_email, enc.photo AS encadreur_photo,
              aut.nom AS affecte_par_nom, aut.prenom AS affecte_par_prenom, aut.photo AS affecte_par_photo
     FROM affectations af
     LEFT JOIN stages st ON st.id_stage = af.id_stage
     LEFT JOIN services s ON s.id_service = af.id_service
     LEFT JOIN utilisateurs stag ON stag.id_utilisateur = af.id_stagiaire
     LEFT JOIN utilisateurs enc ON enc.id_utilisateur = af.id_encadreur
       LEFT JOIN utilisateurs aut ON aut.id_utilisateur = COALESCE(af.propose_par, af.valide_par)
     ${clauseWhere}
     ORDER BY af.date_creation DESC, af.id_affectation DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idAffectation) {
  const [lignes] = await pool.query(
    `SELECT af.*,
            st.reference_stage, st.statut AS statut_stage,
            s.code_service, s.nom_service,
            stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom, stag.email AS stagiaire_email, stag.photo AS stagiaire_photo,
            enc.nom AS encadreur_nom, enc.prenom AS encadreur_prenom, enc.email AS encadreur_email, enc.photo AS encadreur_photo,
              aut.nom AS affecte_par_nom, aut.prenom AS affecte_par_prenom, aut.photo AS affecte_par_photo
     FROM affectations af
     LEFT JOIN stages st ON st.id_stage = af.id_stage
     LEFT JOIN services s ON s.id_service = af.id_service
     LEFT JOIN utilisateurs stag ON stag.id_utilisateur = af.id_stagiaire
     LEFT JOIN utilisateurs enc ON enc.id_utilisateur = af.id_encadreur
       LEFT JOIN utilisateurs aut ON aut.id_utilisateur = COALESCE(af.propose_par, af.valide_par)
     WHERE af.id_affectation = ?
     LIMIT 1`,
    [idAffectation]
  );
  return lignes[0] || null;
}

async function compterAffectationsAnnee(connexion, annee) {
  const [lignes] = await connexion.query(
    'SELECT COUNT(*) AS total FROM affectations WHERE reference_affectation LIKE ?',
    [`AFF-${annee}-%`]
  );
  return lignes[0].total;
}

module.exports = {
  listerAffectations,
  trouverParId,
  compterAffectationsAnnee
};