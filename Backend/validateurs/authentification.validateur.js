const { body } = require('express-validator');

const regleMotDePasse = body('mot_de_passe')
  .isString()
  .isLength({ min: 8, max: 128 })
  .withMessage('Le mot de passe doit contenir entre 8 et 128 caractères.');

const validerInscription = [
  body('nom').trim().notEmpty().withMessage('Le nom est obligatoire.').isLength({ max: 100 }),
  body('prenom').trim().notEmpty().withMessage('Le prénom est obligatoire.').isLength({ max: 100 }),
  body('email').trim().notEmpty().withMessage('L\'email est obligatoire.').isEmail().withMessage('Format d\'email invalide.').normalizeEmail(),
  body('telephone').optional({ nullable: true, checkFalsy: true }).trim().isLength({ min: 6, max: 30 }).withMessage('Numéro de téléphone invalide.'),
  body('sexe').optional({ nullable: true, checkFalsy: true }).isIn(['M', 'F']).withMessage('Le sexe doit être M ou F.'),
  body('date_naissance').optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage('Date de naissance invalide (YYYY-MM-DD).'),
  body('adresse').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 255 }),
  body('ville_province').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 100 }),
  regleMotDePasse
];

const validerConnexion = [
  body('email').trim().notEmpty().withMessage('L\'email est obligatoire.').isEmail().withMessage('Format d\'email invalide.').normalizeEmail(),
  body('mot_de_passe').notEmpty().withMessage('Le mot de passe est obligatoire.')
];

const validerMotDePasseOublie = [
  body('email').trim().notEmpty().withMessage('L\'email est obligatoire.').isEmail().withMessage('Format d\'email invalide.').normalizeEmail()
];

const validerReinitialisationMotDePasse = [
  body('email').trim().notEmpty().withMessage('L\'email est obligatoire.').isEmail().withMessage('Format d\'email invalide.').normalizeEmail(),
  body('jeton').trim().notEmpty().withMessage('Le jeton de réinitialisation est obligatoire.'),
  body('nouveau_mot_de_passe')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('Le nouveau mot de passe doit contenir entre 8 et 128 caractères.')
];

const validerChangementMotDePasse = [
  body('ancien_mot_de_passe').notEmpty().withMessage('L\'ancien mot de passe est obligatoire.'),
  body('nouveau_mot_de_passe')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('Le nouveau mot de passe doit contenir entre 8 et 128 caractères.')
];

module.exports = {
  validerInscription,
  validerConnexion,
  validerMotDePasseOublie,
  validerReinitialisationMotDePasse,
  validerChangementMotDePasse
};