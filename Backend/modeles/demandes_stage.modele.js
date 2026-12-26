const { pool } = require('../configuration/base_de_donnees');

async function listerDemandes({ idUtilisateur = null, statut = null, serviceId = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (idUtilisateur) {
    conditions.push('d.id_utilisateur = ?');
    valeurs.push(idUtilisateur);
  }
  if (statut) {
    conditions.push('d.statut = ?');
    valeurs.push(statut);
  }
  if (serviceId) {
    conditions.push('d.service_souhaite = ?');
    valeurs.push(serviceId);
  }
  if (recherche) {
    conditions.push('(d.reference_demande LIKE ? OR u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ? OR d.domaine LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif, motif, motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT d.*,
            u.nom AS candidat_nom, u.prenom AS candidat_prenom, u.email AS candidat_email, u.telephone AS candidat_telephone,
            s.code_service, s.nom_service AS service_souhaite_nom
     FROM demandes_stage d
     INNER JOIN utilisateurs u ON u.id_utilisateur = d.id_utilisateur
     LEFT JOIN services s ON s.id_service = d.service_souhaite
     ${clauseWhere}
     ORDER BY d.date_creation DESC, d.id_demande DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idDemande) {
  const [lignes] = await pool.query(
    `SELECT d.*,
            u.nom AS candidat_nom, u.prenom AS candidat_prenom, u.email AS candidat_email, u.telephone AS candidat_telephone,
            s.code_service, s.nom_service AS service_souhaite_nom
     FROM demandes_stage d
     INNER JOIN utilisateurs u ON u.id_utilisateur = d.id_utilisateur
     LEFT JOIN services s ON s.id_service = d.service_souhaite
     WHERE d.id_demande = ?
     LIMIT 1`,
    [idDemande]
  );
  return lignes[0] || null;
}

async function compterDemandesAnnee(connexion, annee) {
  const [lignes] = await connexion.query(
    'SELECT COUNT(*) AS total FROM demandes_stage WHERE reference_demande LIKE ?',
    [`DEM-${annee}-%`]
  );
  return lignes[0].total;
}

async function supprimerTableSiExistante(exec, requeteSql, params = []) {
  try {
    await exec.query(requeteSql, params);
  } catch (err) {
    if (err && (err.code === 'ER_NO_SUCH_TABLE' || err.errno === 1146)) {
      return;
    }
    throw err;
  }
}

async function purgerReferencesTable(exec, tableCible, colonneCible, ids, visite = new Set()) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  const cleVisite = tableCible + '.' + colonneCible + ':' + ids.join(',');
  if (visite.has(cleVisite)) return;
  visite.add(cleVisite);

  const [refs] = await exec.query(
    'SELECT DISTINCT TABLE_NAME AS table_enfant, COLUMN_NAME AS colonne_enfant FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND REFERENCED_TABLE_NAME = ? AND REFERENCED_COLUMN_NAME = ?',
    [tableCible, colonneCible]
  );

  const placeholders = ids.map(() => '?').join(', ');
  for (const ref of refs) {
    const tableEnfant = ref.table_enfant;
    const colonneEnfant = ref.colonne_enfant;
    if (!tableEnfant || !colonneEnfant) continue;

    if (tableEnfant === 'affectations' && colonneEnfant === 'id_stage') {
      const [lignesAff] = await exec.query('SELECT id_affectation FROM affectations WHERE id_stage IN (' + placeholders + ')', ids);
      await purgerReferencesTable(exec, 'affectations', 'id_affectation', lignesAff.map((r) => r.id_affectation).filter(Boolean), visite);
    } else if (tableEnfant === 'stages' && colonneEnfant === 'id_demande') {
      const [sousStages] = await exec.query('SELECT id_stage FROM stages WHERE id_demande IN (' + placeholders + ')', ids);
      await purgerReferencesTable(exec, 'stages', 'id_stage', sousStages.map((r) => r.id_stage).filter(Boolean), visite);
    } else if (tableEnfant === 'activites' && colonneEnfant === 'id_stage') {
      const [sousActivites] = await exec.query('SELECT id_activite FROM activites WHERE id_stage IN (' + placeholders + ')', ids);
      await purgerReferencesTable(exec, 'activites', 'id_activite', sousActivites.map((r) => r.id_activite).filter(Boolean), visite);
    } else {
      await purgerReferencesTable(exec, tableEnfant, colonneEnfant, ids, visite);
    }

    await supprimerTableSiExistante(exec, 'DELETE FROM ' + tableEnfant + ' WHERE ' + colonneEnfant + ' IN (' + placeholders + ')', ids);
  }
}

async function supprimerDemande(idDemande, connexionExterne = null) {
  const exec = connexionExterne || pool;

  const [lignesStages] = await exec.query('SELECT id_stage FROM stages WHERE id_demande = ?', [idDemande]);
  const idsStages = lignesStages.map((s) => s.id_stage).filter(Boolean);

  if (idsStages.length > 0) {
    const placeholders = idsStages.map(() => '?').join(', ');
    const [lignesAff] = await exec.query('SELECT id_affectation FROM affectations WHERE id_stage IN (' + placeholders + ')', idsStages);
    const idsAffectations = lignesAff.map((a) => a.id_affectation).filter(Boolean);

    if (idsAffectations.length > 0) {
      const phAff = idsAffectations.map(() => '?').join(', ');
      await supprimerTableSiExistante(exec, 'DELETE FROM mouvements WHERE id_affectation IN (' + phAff + ')', idsAffectations);
      await purgerReferencesTable(exec, 'affectations', 'id_affectation', idsAffectations);
      await supprimerTableSiExistante(exec, 'DELETE FROM affectations WHERE id_affectation IN (' + phAff + ')', idsAffectations);
    }

    await supprimerTableSiExistante(exec, 'DELETE FROM presences_evaluations WHERE id_stage IN (' + placeholders + ')', idsStages);
    await supprimerTableSiExistante(exec, 'DELETE FROM presences WHERE id_stage IN (' + placeholders + ')', idsStages);
    await supprimerTableSiExistante(exec, 'DELETE FROM evaluations WHERE id_stage IN (' + placeholders + ')', idsStages);
    await supprimerTableSiExistante(exec, 'DELETE FROM rapports_stage WHERE id_stage IN (' + placeholders + ')', idsStages);
    await supprimerTableSiExistante(exec, 'DELETE FROM attestations WHERE id_stage IN (' + placeholders + ')', idsStages);
    await supprimerTableSiExistante(exec, 'DELETE FROM documents WHERE id_activite IN (SELECT id_activite FROM activites WHERE id_stage IN (' + placeholders + '))', idsStages);
    await supprimerTableSiExistante(exec, 'DELETE FROM activites WHERE id_stage IN (' + placeholders + ')', idsStages);
    await purgerReferencesTable(exec, 'stages', 'id_stage', idsStages);
  }

  await supprimerTableSiExistante(exec, 'DELETE FROM documents WHERE id_demande = ?', [idDemande]);
  await supprimerTableSiExistante(exec, 'DELETE FROM stages WHERE id_demande = ?', [idDemande]);
  await purgerReferencesTable(exec, 'demandes_stage', 'id_demande', [idDemande]);

  const [res] = await exec.query('DELETE FROM demandes_stage WHERE id_demande = ?', [idDemande]);
  return res.affectedRows > 0;
}

module.exports = {
  listerDemandes,
  trouverParId,
  compterDemandesAnnee,
  supprimerDemande
};