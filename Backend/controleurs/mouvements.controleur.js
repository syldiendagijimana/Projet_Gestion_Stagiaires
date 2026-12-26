// serveur/controleurs/mouvements.controleur.js
const mouvementsModele = require('../modeles/mouvements.modele');
const mouvementsService = require('../services/mouvements.service');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

function obtenirIpClient(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

async function lister(req, res, next) {
  try {
    const role = req.utilisateur.role;
    const mouvements = await mouvementsModele.listerMouvements({
      idStagiaire: role === 'stagiaire' ? req.utilisateur.id_utilisateur : (req.query.id_stagiaire || null),
      idStage: req.query.id_stage || null,
      typeMouvement: req.query.type_mouvement || null,
      statut: req.query.statut || null,
      recherche: req.query.recherche || null
    });
    return envoyerSucces(res, { message: 'Liste des mouvements récupérée.', donnees: mouvements });
  } catch (err) {
    return next(err);
  }
}

async function obtenirParId(req, res, next) {
  try {
    const mvt = await mouvementsModele.trouverParId(Number(req.params.id));
    if (!mvt) {
      return envoyerErreur(res, { statut: 404, code: 'MOUVEMENT_INTROUVABLE', message: 'Mouvement introuvable.' });
    }
    if (req.utilisateur.role === 'stagiaire' && mvt.id_stagiaire !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Accès interdit.' });
    }
    return envoyerSucces(res, { message: 'Mouvement récupéré.', donnees: mvt });
  } catch (err) {
    return next(err);
  }
}

async function creer(req, res, next) {
  try {
    const mvt = await mouvementsService.creerMouvement(req.utilisateur, req.body, obtenirIpClient(req));
    return envoyerSucces(res, { statut: 201, message: 'Mouvement proposé avec succès.', donnees: mvt });
  } catch (err) {
    return next(err);
  }
}

async function valider(req, res, next) {
  try {
    const mvt = await mouvementsService.validerMouvement(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Mouvement validé et appliqué.', donnees: mvt });
  } catch (err) {
    return next(err);
  }
}

async function refuser(req, res, next) {
  try {
    const mvt = await mouvementsService.refuserMouvement(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Mouvement refusé.', donnees: mvt });
  } catch (err) {
    return next(err);
  }
}


async function modifier(req, res, next) {
  try {
    const mvt = await mouvementsService.modifierMouvement(
      req.utilisateur,
      Number(req.params.id),
      req.body,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, { message: 'Mouvement modifié avec succès.', donnees: mvt });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const resultat = await mouvementsService.supprimerMouvement(
      req.utilisateur,
      Number(req.params.id),
      obtenirIpClient(req)
    );
    return envoyerSucces(res, { message: 'Mouvement supprimé avec succès.', donnees: resultat });
  } catch (err) {
    return next(err);
  }
}

module.exports = { lister, obtenirParId, creer, valider, refuser, modifier, supprimer };
