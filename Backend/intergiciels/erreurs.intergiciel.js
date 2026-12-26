function extraireChampDoublon(err) {
  const texte = String((err && (err.sqlMessage || err.message)) || "");
  if (/code_service/i.test(texte)) return "code_service";
  if (/nom_service/i.test(texte)) return "nom_service";
  if (/email/i.test(texte)) return "email";
  const m = texte.match(/for key ['"]?([^'"\s)]+)['"]?/i);
  return m ? m[1] : null;
}

const multer = require('multer');
const { envoyerErreur } = require('../utilitaires/reponse');
const parametres = require('../configuration/parametres');

// eslint-disable-next-line no-unused-vars
function gestionErreurs(err, req, res, next) {
  let statut = err.statut || err.statusCode || 500;
  let message = err.message || 'Une erreur inattendue est survenue.';
  let code = err.code || 'ERREUR_SERVEUR';
  let erreurs = err.erreurs || null;

  if (err instanceof multer.MulterError) {
    statut = 400;
    code = `MULTER_${err.code}`;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = `Le fichier dépasse la taille maximale autorisée (${parametres.fichiers.tailleMaxMo} Mo).`;
    } else {
      message = `Erreur lors du téléversement du fichier : ${err.message}`;
    }
  }

  if (err.code === 'ER_DUP_ENTRY') {
    statut = 409;
    code = 'CONFLIT_DOUBLON';
    const champ = extraireChampDoublon(err);
    message = champ
      ? `Un enregistrement existe déjà avec cette valeur pour "${champ}".`
      : 'Un enregistrement avec cette valeur existe déjà.';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    statut = 400;
    code = 'REFERENCE_INVALIDE';
    message = "L'élément référencé n'existe pas dans la base de données.";
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    statut = 409;
    code = 'SUPPRESSION_BLOQUEE';
    message = "Cet élément ne peut pas être supprimé car il est lié à d'autres enregistrements.";
  } else if (err.code === 'ER_BAD_FIELD_ERROR' || err.code === 'ER_PARSE_ERROR') {
    statut = 400;
    code = 'ERREUR_REQUETE_SQL';
    message = parametres.app.env === 'production'
      ? 'Requête invalide.'
      : `Erreur SQL : ${err.message}`;
  }

  if (statut >= 500 && parametres.app.env === 'production') {
    message = 'Erreur interne du serveur.';
  }

  if (parametres.app.env !== 'test') {
    console.error(`[Erreur ${statut}] ${req.method} ${req.originalUrl} ->`, err);
  }

  return envoyerErreur(res, {
    statut,
    code,
    message,
    erreurs
  });
}

module.exports = gestionErreurs;