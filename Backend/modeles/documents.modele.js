const { pool } = require('../configuration/base_de_donnees');

async function listerDocuments({ idUtilisateur = null, idDemande = null, idStage = null, idMouvement = null, idActivite = null, typeDocument = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (idUtilisateur) {
    conditions.push('doc.id_utilisateur = ?');
    valeurs.push(idUtilisateur);
  }
  if (idDemande) {
    conditions.push('doc.id_demande = ?');
    valeurs.push(idDemande);
  }
  if (idStage) {
    conditions.push('doc.id_stage = ?');
    valeurs.push(idStage);
  }
  if (idMouvement) {
    conditions.push('doc.id_mouvement = ?');
    valeurs.push(idMouvement);
  }
  if (idActivite) {
    conditions.push('doc.id_activite = ?');
    valeurs.push(idActivite);
  }
  if (typeDocument) {
    conditions.push('doc.type_document = ?');
    valeurs.push(typeDocument);
  }
  if (recherche) {
    conditions.push('(doc.nom_fichier LIKE ? OR doc.description LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT doc.*, u.nom AS deposant_nom, u.prenom AS deposant_prenom, u.photo AS deposant_photo
     FROM documents doc
     INNER JOIN utilisateurs u ON u.id_utilisateur = doc.id_utilisateur
     ${clauseWhere}
     ORDER BY doc.date_depot DESC, doc.id_document DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idDocument) {
  const [lignes] = await pool.query(
    `SELECT doc.*, u.nom AS deposant_nom, u.prenom AS deposant_prenom, u.photo AS deposant_photo
     FROM documents doc
     INNER JOIN utilisateurs u ON u.id_utilisateur = doc.id_utilisateur
     WHERE doc.id_document = ?
     LIMIT 1`,
    [idDocument]
  );
  return lignes[0] || null;
}

async function creerDocument(donnees) {
  const [resultat] = await pool.query(
    `INSERT INTO documents
     (id_utilisateur, id_demande, id_stage, id_mouvement, id_activite,
      type_document, nom_fichier, chemin_fichier, extension, taille, description, statut)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'depose')`,
    [
      donnees.id_utilisateur,
      donnees.id_demande || null,
      donnees.id_stage || null,
      donnees.id_mouvement || null,
      donnees.id_activite || null,
      donnees.type_document,
      donnees.nom_fichier,
      donnees.chemin_fichier,
      donnees.extension,
      donnees.taille,
      donnees.description || null
    ]
  );
  return trouverParId(resultat.insertId);
}

async function modifierStatutDocument(idDocument, { statut, description = undefined }) {
  if (description !== undefined) {
    await pool.query(
      'UPDATE documents SET statut = ?, description = ? WHERE id_document = ?',
      [statut, description, idDocument]
    );
  } else {
    await pool.query(
      'UPDATE documents SET statut = ? WHERE id_document = ?',
      [statut, idDocument]
    );
  }
  return trouverParId(idDocument);
}

async function supprimerDocument(idDocument) {
  await pool.query('DELETE FROM documents WHERE id_document = ?', [idDocument]);
}

module.exports = {
  listerDocuments,
  trouverParId,
  creerDocument,
  modifierStatutDocument,
  supprimerDocument
};
