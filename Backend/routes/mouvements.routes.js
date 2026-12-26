// serveur/routes/mouvements.routes.js
const express = require('express');
const mouvementsControleur = require('../controleurs/mouvements.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const {
  validerIdMouvement,
  validerCreationMouvement,
  validerDecisionMouvement
} = require('../validateurs/mouvements.validateur');

const routeur = express.Router();
routeur.use(verifierAuthentification);

routeur.get('/', mouvementsControleur.lister);
routeur.get('/:id', validerIdMouvement, validerRequete, mouvementsControleur.obtenirParId);
routeur.post('/', autoriserRoles('responsable_stage', 'admin'), validerCreationMouvement, validerRequete, mouvementsControleur.creer);
routeur.post('/:id/valider', autoriserRoles('directeur', 'admin'), validerDecisionMouvement, validerRequete, mouvementsControleur.valider);
routeur.post('/:id/refuser', autoriserRoles('directeur', 'admin'), validerDecisionMouvement, validerRequete, mouvementsControleur.refuser);

routeur.put('/:id', autoriserRoles('responsable_stage', 'admin'), validerIdMouvement, validerRequete, mouvementsControleur.modifier);
routeur.patch('/:id', autoriserRoles('responsable_stage', 'admin'), validerIdMouvement, validerRequete, mouvementsControleur.modifier);
routeur.delete('/:id', autoriserRoles('responsable_stage', 'admin'), validerIdMouvement, validerRequete, mouvementsControleur.supprimer);

module.exports = routeur;