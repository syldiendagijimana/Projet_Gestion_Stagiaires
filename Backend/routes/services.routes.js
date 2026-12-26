const express = require('express');
const { body, param } = require('express-validator');
const servicesControleur = require('../controleurs/services.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');

const routeur = express.Router();

const validerIdService = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant de service invalide.')
];

const validerCreationService = [
  body('code_service').trim().notEmpty().withMessage('Le code du service est obligatoire.').isLength({ max: 30 }),
  body('nom_service').trim().notEmpty().withMessage('Le nom du service est obligatoire.').isLength({ max: 150 }),
  body('description').optional({ nullable: true, checkFalsy: true }).trim(),
  body('localisation').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('responsable_service').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('statut').optional().isIn(['actif', 'inactif'])
];

const validerModificationService = [
  ...validerIdService,
  body('code_service').optional().trim().notEmpty().isLength({ max: 30 }),
  body('nom_service').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional({ nullable: true, checkFalsy: true }).trim(),
  body('localisation').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('responsable_service').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('statut').optional().isIn(['actif', 'inactif'])
];

routeur.use(verifierAuthentification);

routeur.get('/', servicesControleur.lister);
routeur.post('/', autoriserRoles('admin'), validerCreationService, validerRequete, servicesControleur.creer);
routeur.put('/:id', autoriserRoles('admin'), validerModificationService, validerRequete, servicesControleur.modifier);
routeur.delete('/:id', autoriserRoles('admin'), validerIdService, validerRequete, servicesControleur.supprimer);

module.exports = routeur;