const { pool } = require('../configuration/base_de_donnees');

async function listerActivites({ idStage = null, idStagiaire = null, idEncadreur = null, typeActivite = null, statut = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (idStage) {
    conditions.push('a.id_stage = ?');
    valeurs.push(idStage);
  }
  if (idStagiaire) {
    conditions.push('a.id_stagiaire = ?');
    valeurs.push(idStagiaire);
  }
  if (idEncadreur) {
    conditions.push('a.id_encadreur = ?');
    valeurs.push(idEncadreur);
  }
  if (typeActivite) {
    conditions.push('a.type_enregistrement = ?');
    valeurs.push(typeActivite);
  }
  if (statut) {
    conditions.push('a.statut = ?');
    valeurs.push(statut);
  }
  if (recherche) {
    conditions.push('(a.titre LIKE ? OR a.description LIKE ? OR st.reference_stage LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT a.*,
            st.reference_stage,
            stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
            enc.nom AS encadreur_nom, enc.prenom AS encadreur_prenom
     FROM activites a
     INNER JOIN stages st ON st.id_stage = a.id_stage
     INNER JOIN utilisateurs stag ON stag.id_utilisateur = a.id_stagiaire
     LEFT JOIN utilisateurs enc ON enc.id_utilisateur = a.id_encadreur
     ${clauseWhere}
     ORDER BY COALESCE(a.date_realisation, a.date_debut, DATE(a.date_creation)) DESC, a.id_activite DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idActivite) {
  const [lignes] = await pool.query(
    `SELECT a.*,
            st.reference_stage,
            stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
            enc.nom AS encadreur_nom, enc.prenom AS encadreur_prenom
     FROM activites a
     INNER JOIN stages st ON st.id_stage = a.id_stage
     INNER JOIN utilisateurs stag ON stag.id_utilisateur = a.id_stagiaire
     LEFT JOIN utilisateurs enc ON enc.id_utilisateur = a.id_encadreur
     WHERE a.id_activite = ?
     LIMIT 1`,
    [idActivite]
  );
  return lignes[0] || null;
}

async function creerActivite(donnees) {
  const typeVal = ['tache', 'activite', 'rapport'].includes(donnees.type_enregistrement)
    ? donnees.type_enregistrement
    : (['tache', 'activite', 'rapport'].includes(donnees.type_activite) ? donnees.type_activite : 'activite');
  const prioVal = ['basse', 'moyenne', 'haute', 'urgente'].includes(donnees.priorite)
    ? donnees.priorite
    : 'moyenne';
  const statutsValides = ['a_faire', 'en_cours', 'en_attente', 'soumise', 'terminee', 'a_corriger', 'validee', 'annulee'];
  const statutVal = statutsValides.includes(donnees.statut) ? donnees.statut : 'en_cours';
  const obsVal = donnees.observation_encadreur ?? donnees.commentaire_encadreur ?? null;

  const [resultat] = await pool.query(
    `INSERT INTO activites
     (id_stage, id_stagiaire, id_encadreur, type_enregistrement, titre, description,
      objectifs, instructions, priorite, avancement, date_debut, date_limite,
      date_realisation, periode, resultats, difficultes, competences_acquises,
      observation_encadreur, statut)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      donnees.id_stage,
      donnees.id_stagiaire,
      donnees.id_encadreur || null,
      typeVal,
      donnees.titre,
      donnees.description || null,
      donnees.objectifs || null,
      donnees.instructions || null,
      prioVal,
      Number(donnees.avancement ?? donnees.progression ?? 0) || 0,
      donnees.date_debut || null,
      donnees.date_limite || null,
      donnees.date_realisation || donnees.date_activite || null,
      donnees.periode || null,
      donnees.resultats || donnees.rapport_contenu || null,
      donnees.difficultes || null,
      donnees.competences_acquises || null,
      obsVal,
      statutVal
    ]
  );
  return trouverParId(resultat.insertId);
}

async function mettreAJourActivite(idActivite, champs) {
  const source = champs && typeof champs === "object" ? champs : {};
  const normalises = { ...source };

  if (normalises.progression !== undefined && normalises.avancement === undefined) {
    normalises.avancement = normalises.progression;
  }
  if (normalises.date_activite !== undefined && normalises.date_realisation === undefined) {
    normalises.date_realisation = normalises.date_activite;
  }
  if (normalises.rapport_contenu !== undefined && normalises.resultats === undefined) {
    normalises.resultats = normalises.rapport_contenu;
  }
  if (normalises.commentaire_encadreur !== undefined && normalises.observation_encadreur === undefined) {
    normalises.observation_encadreur = normalises.commentaire_encadreur;
  }

  const colonnesPermises = [
    "titre",
    "description",
    "objectifs",
    "instructions",
    "priorite",
    "avancement",
    "date_debut",
    "date_limite",
    "date_realisation",
    "periode",
    "resultats",
    "difficultes",
    "competences_acquises",
    "observation_encadreur",
    "statut"
  ];

  const cles = Object.keys(normalises).filter(
    (c) => colonnesPermises.includes(c) && normalises[c] !== undefined
  );
  if (cles.length === 0) return trouverParId(idActivite);

  const affectations = cles.map((c) => `${c} = ?`).join(", ");
  const valeurs = [...cles.map((c) => normalises[c]), idActivite];
  await pool.query(`UPDATE activites SET ${affectations} WHERE id_activite = ?`, valeurs);
  return trouverParId(idActivite);
}

module.exports = {
  listerActivites,
  trouverParId,
  creerActivite,
  mettreAJourActivite
};
