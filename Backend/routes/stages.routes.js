// serveur/routes/stages.routes.js
const express = require('express');
const { body, param } = require('express-validator');
const stagesControleur = require('../controleurs/stages.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');

const routeur = express.Router();
const STATUTS_STAGE = ['en_attente_affectation', 'accepte', 'en_cours', 'suspendu', 'termine', 'prolonge', 'annule'];

const validerIdStage = [param('id').isInt({ min: 1 }).withMessage('Identifiant de stage invalide.')];

const validerCreationStage = [
  body('id_demande').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
  body('type_stage').optional().trim().isLength({ max: 80 }),
  body('domaine').optional().trim().isLength({ max: 150 }),
  body('objectifs').optional({ nullable: true, checkFalsy: true }).trim(),
  body('date_debut').optional().isISO8601(),
  body('date_fin_prevue').optional().isISO8601(),
  body('observations').optional({ nullable: true, checkFalsy: true }).trim()
];

const validerModificationStage = [
  ...validerIdStage,
  body('type_stage').optional().trim().isLength({ max: 80 }),
  body('domaine').optional().trim().isLength({ max: 150 }),
  body('objectifs').optional({ nullable: true, checkFalsy: true }).trim(),
  body('date_debut').optional().isISO8601(),
  body('date_fin_prevue').optional().isISO8601(),
  body('date_fin_reelle').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('observations').optional({ nullable: true, checkFalsy: true }).trim()
];

const validerStatutStage = [
  ...validerIdStage,
  body('statut').isIn(STATUTS_STAGE).withMessage('Statut de stage invalide.'),
  body('observations').optional({ nullable: true, checkFalsy: true }).trim(),
  body('date_fin_reelle').optional({ nullable: true, checkFalsy: true }).isISO8601()
];

routeur.use(verifierAuthentification);

routeur.get('/', stagesControleur.lister);
routeur.get('/:id', validerIdStage, validerRequete, stagesControleur.obtenirParId);
routeur.post('/', autoriserRoles('responsable_stage', 'admin'), validerCreationStage, validerRequete, stagesControleur.creer);
routeur.put('/:id', autoriserRoles('responsable_stage', 'admin'), validerModificationStage, validerRequete, stagesControleur.modifier);
routeur.patch('/:id/statut', autoriserRoles('responsable_stage', 'directeur', 'admin'), validerStatutStage, validerRequete, stagesControleur.changerStatut);

module.exports = routeur;