const { validationResult } = require('express-validator');
const { envoyerErreur } = require('../utilitaires/reponse');

function validerRequete(req, res, next) {
  const resultat = validationResult(req);
  if (resultat.isEmpty()) {
    return next();
  }

  const erreurs = resultat.array().map((err) => ({
    champ: err.path || err.param,
    message: err.msg
  }));

  return envoyerErreur(res, {
    statut: 400,
    code: 'ERREUR_VALIDATION',
    message: 'Certaines données envoyées sont invalides.',
    erreurs
  });
}

module.exports = validerRequete;