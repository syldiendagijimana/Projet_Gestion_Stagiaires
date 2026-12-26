const express = require('express');
const { param, body } = require('express-validator');
const documentsControleur = require('../controleurs/documents.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const verifierRole = require('../intergiciels/roles.intergiciel');
const { televersementUnique } = require('../intergiciels/televersement.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');

const routeur = express.Router();

const validerIdDocument = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant de document invalide.')
];

const validerStatutDocument = [
  ...validerIdDocument,
  body('statut')
    .isIn(['depose', 'valide', 'refuse', 'remplace'])
    .withMessage('Statut de document invalide.')
];

routeur.use(verifierAuthentification);

routeur.post('/', televersementUnique, documentsControleur.televerser);
routeur.get('/', documentsControleur.lister);
routeur.get('/:id', validerIdDocument, validerRequete, documentsControleur.obtenirOuTelecharger);
routeur.patch(
  '/:id/statut',
  verifierRole('admin', 'responsable_stage'),
  validerStatutDocument,
  validerRequete,
  documentsControleur.modifierStatut
);
routeur.delete('/:id', validerIdDocument, validerRequete, documentsControleur.supprimer);

module.exports = routeur;
