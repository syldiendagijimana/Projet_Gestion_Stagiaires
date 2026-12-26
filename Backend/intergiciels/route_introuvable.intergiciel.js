const { envoyerErreur } = require('../utilitaires/reponse');

function routeIntrouvable(req, res) {
  return envoyerErreur(res, {
    statut: 404,
    code: 'ROUTE_INTROUVABLE',
    message: `La route demandée (${req.method} ${req.originalUrl}) est introuvable.`
  });
}

module.exports = routeIntrouvable;