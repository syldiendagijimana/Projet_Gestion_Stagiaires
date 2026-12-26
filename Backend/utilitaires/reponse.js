/**
 * Formate une réponse JSON de succès.
 */
function envoyerSucces(res, { statut = 200, message = 'Opération réussie', donnees = null, meta = null } = {}) {
  const corps = {
    succes: true,
    message,
    donnees
  };

  if (meta !== null) {
    corps.meta = meta;
  }

  return res.status(statut).json(corps);
}

/**
 * Formate une réponse JSON d'erreur.
 */
function envoyerErreur(res, { statut = 500, message = 'Erreur interne du serveur', erreurs = null, code = null } = {}) {
  const corps = {
    succes: false,
    message
  };

  if (code !== null) {
    corps.code = code;
  }

  if (erreurs !== null) {
    corps.erreurs = erreurs;
  }

  return res.status(statut).json(corps);
}

module.exports = {
  envoyerSucces,
  envoyerErreur
};