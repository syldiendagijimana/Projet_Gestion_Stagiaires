const express = require('express');
const demandesControleur = require('../controleurs/demandes_stage.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const {
  validerIdDemande,
  validerCreationDemande,
  validerModificationDemande,
  validerAvisResponsable,
  validerDecisionDirecteur
} = require('../validateurs/demandes_stage.validateur');

const routeur = express.Router();

routeur.use(verifierAuthentification);

routeur.get('/', autoriserRoles('admin', 'directeur', 'responsable_stage', 'stagiaire', 'encadreur'), demandesControleur.lister);
routeur.post('/', autoriserRoles('stagiaire', 'admin', 'responsable_stage'), validerCreationDemande, validerRequete, demandesControleur.creer);
routeur.get('/:id', autoriserRoles('admin', 'directeur', 'responsable_stage', 'stagiaire', 'encadreur'), validerIdDemande, validerRequete, demandesControleur.obtenirParId);
routeur.put('/:id', autoriserRoles('stagiaire', 'responsable_stage'), validerModificationDemande, validerRequete, demandesControleur.modifier);
routeur.post('/:id/soumettre', autoriserRoles('stagiaire', 'admin', 'responsable_stage'), validerIdDemande, validerRequete, demandesControleur.soumettre);
routeur.post('/:id/complement', autoriserRoles('responsable_stage', 'admin'), validerIdDemande, validerRequete, demandesControleur.complement);
routeur.post('/:id/avis', autoriserRoles('responsable_stage', 'admin'), validerAvisResponsable, validerRequete, demandesControleur.donnerAvis);
routeur.post('/:id/decision', autoriserRoles('directeur', 'admin', 'responsable_stage'), validerDecisionDirecteur, validerRequete, demandesControleur.decider);
routeur.delete('/:id', autoriserRoles('admin', 'directeur', 'responsable_stage', 'stagiaire'), validerIdDemande, validerRequete, demandesControleur.supprimer);

module.exports = routeur;