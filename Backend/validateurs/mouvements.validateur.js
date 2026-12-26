const { body, param } = require('express-validator');

const TYPES_MOUVEMENTS = [
  'affectation_initiale',
  'changement_service',
  'changement_encadreur',
  'transfert_temporaire',
  'transfert_definitif',
  'deplacement_temporaire',
  'suspension',
  'reprise',
  'prolongation',
  'fin_anticipee',
  'fin_normale',
  'annulation_affectation'
];

const validerIdMouvement = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant de mouvement invalide.')
];

const validerCreationMouvement = [
  body('id_stage').isInt({ min: 1 }).withMessage('Le stage est obligatoire.'),
  body('id_affectation').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
  body('type_mouvement').isIn(TYPES_MOUVEMENTS).withMessage('Type de mouvement invalide.'),
  body('nouveau_service').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
  body('nouvel_encadreur').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
  body('date_mouvement').isISO8601().withMessage('La date du mouvement est invalide (YYYY-MM-DD).'),
  body('date_effet')
    .isISO8601()
    .withMessage("La date d'effet est invalide (YYYY-MM-DD).")
    .custom((valeur, { req }) => {
      if (new Date(valeur) < new Date(req.body.date_mouvement)) {
        throw new Error("La date d'effet doit être postérieure ou égale à la date du mouvement.");
      }
      return true;
    }),
  body('nouvelle_date_fin').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('motif').trim().notEmpty().withMessage('Le motif du mouvement est obligatoire.').isLength({ max: 255 }),
  body('description').optional({ nullable: true, checkFalsy: true }).trim()
];

const validerDecisionMouvement = [
  ...validerIdMouvement,
  body('observation').optional({ nullable: true, checkFalsy: true }).trim()
];

module.exports = {
  TYPES_MOUVEMENTS,
  validerIdMouvement,
  validerCreationMouvement,
  validerDecisionMouvement
};