const jwt = require('jsonwebtoken');
const parametres = require('../configuration/parametres');
const { pool } = require('../configuration/base_de_donnees');
const { envoyerErreur } = require('../utilitaires/reponse');

async function verifierAuthentification(req, res, next) {
  try {
    const enteteAuth = req.headers.authorization || '';
    if (!enteteAuth.startsWith('Bearer ')) {
      return envoyerErreur(res, {
        statut: 401,
        code: 'TOKEN_MANQUANT',
        message: 'Authentification requise. Veuillez fournir un jeton Bearer.'
      });
    }

    const jeton = enteteAuth.slice(7).trim();
    if (!jeton) {
      return envoyerErreur(res, {
        statut: 401,
        code: 'TOKEN_VIDE',
        message: 'Le jeton d\'authentification est vide.'
      });
    }

    let chargeUtile;
    try {
      chargeUtile = jwt.verify(jeton, parametres.jwt.secret);
    } catch (err) {
      const estExpire = err.name === 'TokenExpiredError';
      return envoyerErreur(res, {
        statut: 401,
        code: estExpire ? 'TOKEN_EXPIRE' : 'TOKEN_INVALIDE',
        message: estExpire
          ? 'Votre session a expiré. Veuillez vous reconnecter.'
          : 'Jeton d\'authentification invalide.'
      });
    }

    const [lignes] = await pool.query(
      `SELECT id_utilisateur, nom, prenom, email, telephone, role, photo,
              adresse, ville_province, sexe, date_naissance, statut_compte,
              derniere_connexion, date_creation
       FROM utilisateurs
       WHERE id_utilisateur = ?
       LIMIT 1`,
      [chargeUtile.id_utilisateur]
    );

    if (!lignes || lignes.length === 0) {
      return envoyerErreur(res, {
        statut: 401,
        code: 'UTILISATEUR_INTROUVABLE',
        message: 'Compte utilisateur introuvable.'
      });
    }

    const utilisateur = lignes[0];
    if (utilisateur.statut_compte !== 'actif') {
      return envoyerErreur(res, {
        statut: 403,
        code: 'COMPTE_INACTIF',
        message: 'Votre compte est inactif. Contactez l\'administrateur.'
      });
    }

    req.utilisateur = utilisateur;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = verifierAuthentification;