const express = require('express');
const { body, param } = require('express-validator');
const { pool } = require('../configuration/base_de_donnees');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

const routeur = express.Router();
routeur.use(verifierAuthentification);

function normaliserStatutPresence(val) {
  const s = String(val || '').toLowerCase();
  if (s === 'conge' || s === 'mission') return 'absence_justifiee';
  if (['present', 'absent', 'retard', 'absence_justifiee'].includes(s)) return s;
  return 'present';
}

routeur.get('/', async (req, res, next) => {
  try {
    const conditions = ["pe.type_enregistrement = 'presence'"];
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
    if (req.query.statut) {
      conditions.push('pe.statut_presence = ?');
      valeurs.push(normaliserStatutPresence(req.query.statut));
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [lignes] = await pool.query(
      `SELECT pe.*,
              pe.id_suivi AS id_presence,
              pe.date_suivi AS date_presence,
              pe.statut_presence AS statut,
              pe.motif_absence AS justification,
              pe.observation AS remarque,
              st.reference_stage,
              u.nom AS stagiaire_nom, u.prenom AS stagiaire_prenom
       FROM presences_evaluations pe
       INNER JOIN stages st ON st.id_stage = pe.id_stage
       INNER JOIN utilisateurs u ON u.id_utilisateur = pe.id_stagiaire
       ${where}
       ORDER BY pe.date_suivi DESC, pe.id_suivi DESC`,
      valeurs
    );
    return envoyerSucces(res, { message: 'Liste des présences récupérée.', donnees: lignes });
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
    body('date_presence').isISO8601(),
    body('heure_arrivee').optional({ nullable: true, checkFalsy: true }).trim(),
    body('heure_depart').optional({ nullable: true, checkFalsy: true }).trim(),
    body('statut').isIn(['present', 'absent', 'retard', 'absence_justifiee', 'conge', 'mission']),
    body('justification').optional({ nullable: true, checkFalsy: true }).trim(),
    body('remarque').optional({ nullable: true, checkFalsy: true }).trim()
  ],
  validerRequete,
  async (req, res, next) => {
    try {
      const statutPresence = normaliserStatutPresence(req.body.statut);
      const idEncadreur = ['encadreur'].includes(req.utilisateur.role) ? req.utilisateur.id_utilisateur : null;
      const [resultat] = await pool.query(
        `INSERT INTO presences_evaluations
         (id_stage, id_stagiaire, id_encadreur, type_enregistrement, date_suivi,
          heure_arrivee, heure_depart, statut_presence, motif_absence, observation, enregistre_par)
         VALUES (?, ?, ?, 'presence', ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.body.id_stage,
          req.body.id_stagiaire,
          idEncadreur,
          req.body.date_presence,
          req.body.heure_arrivee || null,
          req.body.heure_depart || null,
          statutPresence,
          req.body.justification || null,
          req.body.remarque || null,
          req.utilisateur.id_utilisateur
        ]
      );
      const [lignes] = await pool.query(
        `SELECT *, id_suivi AS id_presence, date_suivi AS date_presence, statut_presence AS statut
         FROM presences_evaluations WHERE id_suivi = ?`,
        [resultat.insertId]
      );
      return envoyerSucces(res, { statut: 201, message: 'Présence enregistrée.', donnees: lignes[0] });
    } catch (err) {
      return next(err);
    }
  }
);

routeur.put(
  '/:id',
  autoriserRoles('encadreur', 'responsable_stage', 'admin'),
  [param('id').isInt({ min: 1 })],
  validerRequete,
  async (req, res, next) => {
    try {
      const idPresence = Number(req.params.id);
      const [existantes] = await pool.query(
        "SELECT * FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'presence'",
        [idPresence]
      );
      if (!existantes[0]) {
        return envoyerErreur(res, { statut: 404, code: 'PRESENCE_INTROUVABLE', message: 'Présence introuvable.' });
      }
      const statutMaj = req.body.statut ? normaliserStatutPresence(req.body.statut) : null;
      await pool.query(
        `UPDATE presences_evaluations
         SET statut_presence = COALESCE(?, statut_presence),
             heure_arrivee = COALESCE(?, heure_arrivee),
             heure_depart = COALESCE(?, heure_depart),
             motif_absence = COALESCE(?, motif_absence),
             observation = COALESCE(?, observation)
         WHERE id_suivi = ? AND type_enregistrement = 'presence'`,
        [
          statutMaj,
          req.body.heure_arrivee || null,
          req.body.heure_depart || null,
          req.body.justification || null,
          req.body.remarque || null,
          idPresence
        ]
      );
      const [lignes] = await pool.query(
        `SELECT *, id_suivi AS id_presence, date_suivi AS date_presence, statut_presence AS statut
         FROM presences_evaluations WHERE id_suivi = ?`,
        [idPresence]
      );
      return envoyerSucces(res, { message: 'Présence mise à jour.', donnees: lignes[0] });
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
      const idPresence = Number(req.params.id);
      const [lignes] = await pool.query(
        `SELECT pe.*, pe.id_suivi AS id_presence, pe.date_suivi AS date_presence, pe.statut_presence AS statut
         FROM presences_evaluations pe
         WHERE pe.id_suivi = ? AND pe.type_enregistrement = 'presence'`,
        [idPresence]
      );
      if (!lignes[0]) {
        return envoyerErreur(res, { statut: 404, code: 'PRESENCE_INTROUVABLE', message: 'Présence introuvable.' });
      }
      if (req.utilisateur.role === 'stagiaire' && Number(lignes[0].id_stagiaire) !== Number(req.utilisateur.id_utilisateur)) {
        return envoyerErreur(res, { statut: 403, code: 'ACCES_REFUSE', message: 'Accès refusé.' });
      }
      return envoyerSucces(res, { donnees: lignes[0] });
    } catch (err) {
      return next(err);
    }
  }
);

routeur.delete(
  '/:id',
  autoriserRoles('encadreur', 'responsable_stage', 'admin'),
  [param('id').isInt({ min: 1 })],
  validerRequete,
  async (req, res, next) => {
    try {
      const idPresence = Number(req.params.id);
      const [existantes] = await pool.query(
        "SELECT id_suivi FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'presence'",
        [idPresence]
      );
      if (!existantes[0]) {
        return envoyerErreur(res, { statut: 404, code: 'PRESENCE_INTROUVABLE', message: 'Présence introuvable.' });
      }
      await pool.query(
        "DELETE FROM presences_evaluations WHERE id_suivi = ? AND type_enregistrement = 'presence'",
        [idPresence]
      );
      return envoyerSucces(res, { message: 'Présence supprimée.', donnees: { id_suivi: idPresence } });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = routeur;
