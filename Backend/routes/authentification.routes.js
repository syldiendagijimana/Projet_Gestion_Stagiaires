const express = require('express');
const authentificationControleur = require('../controleurs/authentification.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const {
  validerInscription,
  validerConnexion,
  validerMotDePasseOublie,
  validerReinitialisationMotDePasse,
  validerChangementMotDePasse
} = require('../validateurs/authentification.validateur');

const routeur = express.Router();

routeur.post('/register', validerInscription, validerRequete, authentificationControleur.register);
routeur.post('/login', validerConnexion, validerRequete, authentificationControleur.login);
routeur.post('/logout', verifierAuthentification, authentificationControleur.logout);
routeur.get('/me', verifierAuthentification, authentificationControleur.me);
routeur.post('/forgot-password', validerMotDePasseOublie, validerRequete, authentificationControleur.forgotPassword);
routeur.post('/reset-password', validerReinitialisationMotDePasse, validerRequete, authentificationControleur.resetPassword);
routeur.put('/change-password', verifierAuthentification, validerChangementMotDePasse, validerRequete, authentificationControleur.changePassword);

module.exports = routeur;