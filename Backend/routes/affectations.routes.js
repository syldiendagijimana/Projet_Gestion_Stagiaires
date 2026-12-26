// serveur/routes/affectations.routes.js
const express = require('express');
const affectationsControleur = require('../controleurs/affectations.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const {
  validerIdAffectation,
  validerCreationAffectation,
  validerValidationAffectation,
  validerRefusAffectation,
  validerModificationAffectation,
  validerChangementStatut
} = require('../validateurs/affectations.validateur');

const routeur = express.Router();
routeur.use(verifierAuthentification);

routeur.get('/', affectationsControleur.lister);
routeur.get('/:id', validerIdAffectation, validerRequete, affectationsControleur.obtenirParId);
routeur.post('/', autoriserRoles('responsable_stage', 'responsable', 'admin'), validerCreationAffectation, validerRequete, affectationsControleur.creer);
routeur.put('/:id', autoriserRoles('responsable_stage', 'responsable', 'directeur', 'admin'), validerIdAffectation, validerModificationAffectation, validerRequete, affectationsControleur.modifier);
routeur.patch('/:id/statut', autoriserRoles('responsable_stage', 'responsable', 'directeur', 'admin'), validerIdAffectation, validerChangementStatut, validerRequete, affectationsControleur.changerStatut);
routeur.delete('/:id', autoriserRoles('responsable_stage', 'responsable', 'directeur', 'admin'), validerIdAffectation, validerRequete, affectationsControleur.supprimer);
routeur.post('/:id/valider', autoriserRoles('directeur', 'admin'), validerValidationAffectation, validerRequete, affectationsControleur.valider);
routeur.post('/:id/refuser', autoriserRoles('directeur', 'admin'), validerRefusAffectation, validerRequete, affectationsControleur.refuser);

module.exports = routeur;
