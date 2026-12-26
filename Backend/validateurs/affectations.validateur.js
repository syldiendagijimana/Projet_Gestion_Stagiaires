const { body, param } = require('express-validator');

const validerIdAffectation = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant d\'affectation invalide.')
];

const validerCreationAffectation = [
  body('id_stage').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Identifiant de stage invalide.'),
  body('id_stagiaire').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Identifiant de stagiaire invalide.'),
  body('id_service').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Identifiant de service invalide.'),
  body('id_encadreur').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Identifiant d\'encadreur invalide.'),
  body('date_debut').optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage('Date de début invalide.'),
  body('date_fin').optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage('Date de fin invalide.'),
  body('observation').optional({ nullable: true, checkFalsy: true }).trim()
];

const validerValidationAffectation = [
  ...validerIdAffectation,
  body('observation').optional({ nullable: true, checkFalsy: true }).trim()
];

const validerRefusAffectation = [
  ...validerIdAffectation,
  body('observation').optional({ nullable: true, checkFalsy: true }).trim()
];

module.exports = {
  validerIdAffectation,
  validerCreationAffectation,
  validerValidationAffectation,
  validerRefusAffectation
};const STATUTS_VALIDES = ['brouillon', 'en_attente_validation', 'validee', 'refusee', 'modifiee', 'terminee', 'annulee'];

const validerModificationAffectation = [
  body('id_service').optional().isInt({ min: 1 }).withMessage('Service invalide.'),
  body('id_encadreur').optional().isInt({ min: 1 }).withMessage('Encadreur invalide.'),
  body('date_debut').optional().isISO8601().withMessage('Date de début invalide.'),
  body('date_fin').optional().isISO8601().withMessage('Date de fin invalide.'),
  body('objectifs').optional({ nullable: true }).isString(),
  body('responsabilites').optional({ nullable: true }).isString(),
  body('observation').optional({ nullable: true }).isString()
];

const validerChangementStatut = [
  body('statut').isIn(STATUTS_VALIDES).withMessage('Statut invalide.'),
  body('observation').optional({ nullable: true }).isString()
];

module.exports = Object.assign(module.exports || {}, {
  validerModificationAffectation,
  validerChangementStatut
});
