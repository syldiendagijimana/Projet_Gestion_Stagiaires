const express = require('express');
const utilisateursControleur = require('../controleurs/utilisateurs.controleur');
const {
  validerIdUtilisateur,
  validerCreationUtilisateur,
  validerModificationUtilisateur,
  validerStatutUtilisateur
} = require('../validateurs/utilisateurs.validateur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');

const routeur = express.Router();

routeur.use(verifierAuthentification);

routeur.get(
  '/',
  autoriserRoles('admin', 'directeur', 'responsable_stage', 'encadreur', 'stagiaire'),
  utilisateursControleur.lister
);

routeur.get(
  '/:id',
  autoriserRoles('admin', 'directeur', 'responsable_stage', 'encadreur'),
  validerIdUtilisateur,
  validerRequete,
  utilisateursControleur.obtenirParId
);

routeur.post(
  '/',
  autoriserRoles('admin', 'responsable_stage'),
  validerCreationUtilisateur,
  validerRequete,
  utilisateursControleur.creer
);

routeur.put(
  '/:id',
  autoriserRoles('admin', 'responsable_stage'),
  validerModificationUtilisateur,
  validerRequete,
  utilisateursControleur.modifier
);

routeur.patch(
  '/:id/statut',
  autoriserRoles('admin', 'responsable_stage'),
  validerStatutUtilisateur,
  validerRequete,
  utilisateursControleur.changerStatut
);

routeur.delete(
  '/:id',
  autoriserRoles('admin'),
  validerIdUtilisateur,
  validerRequete,
  utilisateursControleur.supprimer
);

module.exports = routeur;
