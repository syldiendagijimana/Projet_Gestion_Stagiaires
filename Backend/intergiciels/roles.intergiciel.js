const { envoyerErreur } = require('../utilitaires/reponse');

function autoriserRoles(...rolesAutorises) {
  const autorisesNormalises = rolesAutorises.map((r) => String(r || '').trim().toLowerCase());

  return (req, res, next) => {
    if (!req.utilisateur) {
      return envoyerErreur(res, {
        statut: 401,
        code: 'AUTH_REQUISE',
        message: 'Authentification requise.'
      });
    }

    const roleActuel = String(req.utilisateur.role || '').trim().toLowerCase();
    if (!autorisesNormalises.includes(roleActuel)) {
      return envoyerErreur(res, {
        statut: 403,
        code: 'ACCES_INTERDIT',
        message: "Vous n'avez pas les permissions nécessaires pour effectuer cette action."
      });
    }

    return next();
  };
}

module.exports = autoriserRoles;
