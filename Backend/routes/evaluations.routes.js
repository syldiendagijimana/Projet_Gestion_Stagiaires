const express = require('express');
const { body, param } = require('express-validator');
const { pool } = require('../configuration/base_de_donnees');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

const routeur = express.Router();
routeur.use(verifierAuthentification);

function normaliserTypeEval(typeEval) {
  return typeEval === 'finale' ? 'finale' : 'periodique';
}

routeur.get('/', async (req, res, next) => {
  try {
    const conditions = ["pe.type_enregistrement = 'evaluation'"];
    const valeurs = [];

    if (req.utilisateur.role === 'stagiaire') {
      conditions.push('pe.id_stagiaire = ?');
      valeurs.push(req.utilisateur.id_utilisateur);
    } else if (req.query.id_stagiaire) {
      conditions.push('pe.id_stagiaire = ?');
      valeurs.push(req.query.id_stagiaire);
    }

    if (req.query.id_stage) {
      conditions.push('pe.id_stage = ?');
      valeurs.push(req.query.id_stage);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [lignes] = await pool.query(
      `SELECT pe.*,
              pe.id_suivi AS id_evaluation,
              pe.date_suivi AS date_evaluation,
              pe.points_amelioration AS points_ameliorer,
              pe.appreciation AS appreciation_generale,
              CASE WHEN pe.publie = 1 THEN 'validee' ELSE 'soumise' END AS statut,
              st.reference_stage,
              stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
              COALESCE(ev.nom, '') AS evaluateur_nom, COALESCE(ev.prenom, '') AS evaluateur_prenom
       FROM presences_evaluations pe
       INNER JOIN stages st ON st.id_stage = pe.id_stage
       INNER JOIN utilisateurs stag ON stag.id_utilisateur = pe.id_stagiaire
       LEFT JOIN utilisateurs ev ON ev.id_utilisateur = COALESCE(pe.id_encadreur, pe.enregistre_par)
       ${where}
       ORDER BY pe.date_suivi DESC, pe.id_suivi DESC`,
      valeurs
    );
    return envoyerSucces(res, { message: 'Liste des évaluations récupérée.', donnees: lignes });
  } catch (err) {
    return next(err);
  }
});

routeur.post(
  '/',
  autoriserRoles('encadreur', 'responsable_stage', 'admin'),
  [
    body('id_stage').isInt({ min: 1 }),
    body('id_stagiaire').isInt({ min: 1 }),
    body('type_evaluation').isIn(['mi_parcours', 'finale', 'hebdomadaire', 'ponctuelle', 'periodique']),
    body('note_assiduite').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0, max: 20 }),
    body('note_competences').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0, max: 20 }),
    body('note_comportement').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0, max: 20 }),
    body('note_globale').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0, max: 20 }),
    body('points_forts').optional({ nullable: true, checkFalsy: true }).trim(),
    body('points_ameliorer').optional({ nullable: true, checkFalsy: true }).trim(),
    body('appreciation_generale').optional({ nullable: true, checkFalsy: true }).trim(),
    body('recommandation').optional().isIn(['favorable', 'reserve', 'defavorable'])
  ],
  validerRequete,
  async (req, res, next) => {
    try {
      const notes = [req.body.note_assiduite, req.body.note_competences, req.body.note_comportement]
        .filter((n) => n !== undefined && n !== null && n !== '')
        .map(Number);

      const noteGlobale = req.body.note_globale !== undefined && req.body.note_globale !== null && req.body.note_globale !== ''
        ? Number(req.body.note_globale)
        : (notes.length > 0 ? Number((notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(2)) : null);

      const idEncadreur = req.utilisateur.role === 'encadreur' ? req.utilisateur.id_utilisateur : null;
      const typeEvalDb = normaliserTypeEval(req.body.type_evaluation);
      const dateSuivi = new Date().toISOString().slice(0, 10);

      const [resultat] = await pool.query(
        `INSERT INTO presences_evaluations
         (id_stage, id_stagiaire, id_encadreur, type_enregistrement, date_suivi,
          type_evaluation, assiduite, competences_techniques, note_globale,
          points_forts, points_amelioration, appreciation, recommandations, publie, enregistre_par)
         VALUES (?, ?, ?, 'evaluation', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
        [
          req.body.id_stage,
          req.body.id_stagiaire,
          idEncadreur,
          dateSuivi,
          typeEvalDb,
          req.body.note_assiduite ?? null,
          req.body.note_competences ?? null,
          noteGlobale,
          req.body.points_forts || null,
          req.body.points_ameliorer || null,
          req.body.appreciation_generale || null,
          req.body.recommandation || null,
          req.utilisateur.id_utilisateur
        ]
      );

      await pool.query(
        `INSERT INTO notifications
         (id_destinataire, titre, message, type_notification, reference_type, reference_id)
         VALUES (?, ?, ?, 'evaluation_disponible', 'evaluation', ?)`,
        [
          req.body.id_stagiaire,
          'Nouvelle évaluation de stage',
          `Une évaluation (${req.body.type_evaluation}) a été enregistrée pour votre stage.`,
          resultat.insertId
        ]
      );

      const [lignes] = await pool.query(
        `SELECT *, id_suivi AS id_evaluation, date_suivi AS date_evaluation,
                CASE WHEN publie = 1 THEN 'validee' ELSE 'soumise' END AS statut
         FROM presences_evaluations WHERE id_suivi = ?`,
        [resultat.insertId]
      );
      return envoyerSucces(res, { statut: 201, message: 'Évaluation enregistrée.', donnees: lignes[0] });
    } catch (err) {
      return next(err);
    }
  }
);

routeur.patch(
  ['/:id/valider', '/:id/publier'],
  autoriserRoles('encadreur', 'responsable_stage', 'directeur', 'admin'),
  [param('id').isInt({ min: 1 })],
  validerRequete,
  async (req, res, next) => {
    try {
      const idEval = Number(req.params.id);
      const [existantes] = await pool.query(
        "SELECT * FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'evaluation'",
        [idEval]
      );
      if (!existantes[0]) {
        return envoyerErreur(res, { statut: 404, code: 'EVALUATION_INTROUVABLE', message: 'Évaluation introuvable.' });
      }
      await pool.query(
        "UPDATE presences_evaluations SET publie = 1, date_publication = NOW() WHERE id_suivi = ? AND type_enregistrement = 'evaluation'",
        [idEval]
      );
      const [lignes] = await pool.query(
        `SELECT *, id_suivi AS id_evaluation, date_suivi AS date_evaluation,
                CASE WHEN publie = 1 THEN 'validee' ELSE 'soumise' END AS statut
         FROM presences_evaluations WHERE id_suivi = ?`,
        [idEval]
      );
      return envoyerSucces(res, { message: 'Évaluation validée.', donnees: lignes[0] });
    } catch (err) {
      return next(err);
    }
  }
);


routeur.get(
  '/:id',
  [param('id').isInt({ min: 1 })],
  validerRequete,
  async (req, res, next) => {
    try {
      const idEval = Number(req.params.id);
      const [lignes] = await pool.query(
        `SELECT pe.*, pe.id_suivi AS id_evaluation, pe.date_suivi AS date_evaluation,
                CASE WHEN pe.publie = 1 THEN 'validee' ELSE 'soumise' END AS statut
         FROM presences_evaluations pe
         WHERE pe.id_suivi = ? AND pe.type_enregistrement = 'evaluation'`,
        [idEval]
      );
      if (!lignes[0]) {
        return envoyerErreur(res, { statut: 404, code: 'EVALUATION_INTROUVABLE', message: 'Évaluation introuvable.' });
      }
      if (req.utilisateur.role === 'stagiaire') {
        if (Number(lignes[0].id_stagiaire) !== Number(req.utilisateur.id_utilisateur) || Number(lignes[0].publie) !== 1) {
          return envoyerErreur(res, { statut: 403, code: 'ACCES_REFUSE', message: 'Accès refusé.' });
        }
      }
      return envoyerSucces(res, { donnees: lignes[0] });
    } catch (err) {
      return next(err);
    }
  }
);

async function mettreAJourEvaluation(req, res, next) {
  try {
    const idEval = Number(req.params.id);
    const [existantes] = await pool.query(
      "SELECT * FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'evaluation'",
      [idEval]
    );
    if (!existantes[0]) {
      return envoyerErreur(res, { statut: 404, code: 'EVALUATION_INTROUVABLE', message: 'Évaluation introuvable.' });
    }
    const exist = existantes[0];
    const criteres = [
      'ponctualite', 'assiduite', 'discipline', 'adaptation', 'qualite_travail',
      'participation', 'competences_techniques', 'communication', 'esprit_equipe',
      'autonomie', 'respect_consignes'
    ];
    const valeursMaj = {};
    const notes = [];
    for (const c of criteres) {
      const val = req.body[c] !== undefined && req.body[c] !== '' && req.body[c] !== null
        ? Number(req.body[c])
        : (exist[c] !== null && exist[c] !== undefined ? Number(exist[c]) : null);
      valeursMaj[c] = val;
      if (val !== null && !Number.isNaN(val)) notes.push(val);
    }
    const noteGlobale = notes.length
      ? Number((notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(2))
      : (req.body.note_globale !== undefined ? Number(req.body.note_globale) : exist.note_globale);

    const typeEval = req.body.type_evaluation ? normaliserTypeEval(req.body.type_evaluation) : exist.type_evaluation;
    const pointsForts = req.body.points_forts !== undefined ? req.body.points_forts : exist.points_forts;
    const pointsAmelioration = req.body.points_amelioration !== undefined ? req.body.points_amelioration : exist.points_amelioration;
    const appreciation = req.body.appreciation !== undefined ? req.body.appreciation : exist.appreciation;
    const recommandations = req.body.recommandations !== undefined ? req.body.recommandations : exist.recommandations;
    const observation = req.body.observation !== undefined ? req.body.observation : exist.observation;

    await pool.query(
      `UPDATE presences_evaluations
       SET type_evaluation = ?,
           ponctualite = ?, assiduite = ?, discipline = ?, adaptation = ?,
           qualite_travail = ?, participation = ?, competences_techniques = ?,
           communication = ?, esprit_equipe = ?, autonomie = ?, respect_consignes = ?,
           note_globale = ?, appreciation = ?, points_forts = ?,
           points_amelioration = ?, recommandations = ?, observation = ?
       WHERE id_suivi = ? AND type_enregistrement = 'evaluation'`,
      [
        typeEval,
        valeursMaj.ponctualite, valeursMaj.assiduite, valeursMaj.discipline, valeursMaj.adaptation,
        valeursMaj.qualite_travail, valeursMaj.participation, valeursMaj.competences_techniques,
        valeursMaj.communication, valeursMaj.esprit_equipe, valeursMaj.autonomie, valeursMaj.respect_consignes,
        noteGlobale, appreciation, pointsForts, pointsAmelioration, recommandations, observation,
        idEval
      ]
    );

    const [lignes] = await pool.query(
      `SELECT *, id_suivi AS id_evaluation, date_suivi AS date_evaluation,
              CASE WHEN publie = 1 THEN 'validee' ELSE 'soumise' END AS statut
       FROM presences_evaluations WHERE id_suivi = ?`,
      [idEval]
    );
    return envoyerSucces(res, { message: 'Évaluation mise à jour.', donnees: lignes[0] });
  } catch (err) {
    return next(err);
  }
}

routeur.put('/:id', autoriserRoles('encadreur', 'responsable_stage', 'directeur', 'admin'), [param('id').isInt({ min: 1 })], validerRequete, mettreAJourEvaluation);
routeur.patch('/:id', autoriserRoles('encadreur', 'responsable_stage', 'directeur', 'admin'), [param('id').isInt({ min: 1 })], validerRequete, mettreAJourEvaluation);

routeur.delete(
  '/:id',
  autoriserRoles('encadreur', 'responsable_stage', 'directeur', 'admin'),
  [param('id').isInt({ min: 1 })],
  validerRequete,
  async (req, res, next) => {
    try {
      const idEval = Number(req.params.id);
      const [existantes] = await pool.query(
        "SELECT id_suivi FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'evaluation'",
        [idEval]
      );
      if (!existantes[0]) {
        return envoyerErreur(res, { statut: 404, code: 'EVALUATION_INTROUVABLE', message: 'Évaluation introuvable.' });
      }
      await pool.query(
        "DELETE FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'evaluation'",
        [idEval]
      );
      return envoyerSucces(res, { message: 'Évaluation supprimée.', donnees: { id_suivi: idEval } });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = routeur;
