const { body, param } = require('express-validator');

const ROLES_VALIDES = ['admin', 'directeur', 'responsable_stage', 'encadreur', 'stagiaire'];

const validerIdUtilisateur = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant utilisateur invalide.')
];

const validerCreationUtilisateur = [
  body('nom').trim().notEmpty().withMessage('Le nom est obligatoire.').isLength({ max: 100 }),
  body('prenom').trim().notEmpty().withMessage('Le prénom est obligatoire.').isLength({ max: 100 }),
  body('email').trim().notEmpty().withMessage("L'email est obligatoire.").isEmail().withMessage("Format d'email invalide.").normalizeEmail(),
  body('mot_de_passe').isString().isLength({ min: 8, max: 128 }).withMessage('Le mot de passe doit contenir entre 8 et 128 caractères.'),
  body('role').isIn(ROLES_VALIDES).withMessage('Rôle invalide.'),
  body('telephone').optional({ nullable: true, checkFalsy: true }).trim().isLength({ min: 6, max: 30 }),
  body('adresse').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 255 }),
  body('ville_province').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 100 }),
  body('sexe').optional({ nullable: true, checkFalsy: true }).isIn(['M', 'F']),
  body('date_naissance').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('statut_compte').optional().isIn(['actif', 'inactif'])
];

const validerModificationUtilisateur = [
  ...validerIdUtilisateur,
  body('nom').optional().trim().notEmpty().isLength({ max: 100 }),
  body('prenom').optional().trim().notEmpty().isLength({ max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('role').optional().isIn(ROLES_VALIDES),
  body('telephone').optional({ nullable: true, checkFalsy: true }).trim().isLength({ min: 6, max: 30 }),
  body('adresse').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 255 }),
  body('ville_province').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 100 }),
  body('sexe').optional({ nullable: true, checkFalsy: true }).isIn(['M', 'F']),
  body('date_naissance').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('statut_compte').optional().isIn(['actif', 'inactif'])
];

const validerStatutUtilisateur = [
  ...validerIdUtilisateur,
  body('statut_compte').isIn(['actif', 'inactif']).withMessage('Le statut doit être actif ou inactif.')
];

module.exports = {
  validerIdUtilisateur,
  validerCreationUtilisateur,
  validerModificationUtilisateur,
  validerStatutUtilisateur
};