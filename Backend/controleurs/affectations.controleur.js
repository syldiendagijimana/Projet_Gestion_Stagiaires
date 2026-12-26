// serveur/controleurs/affectations.controleur.js
const affectationsModele = require('../modeles/affectations.modele');
const affectationsService = require('../services/affectations.service');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

function obtenirIpClient(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

async function lister(req, res, next) {
  try {
    const role = req.utilisateur.role;
    const affectations = await affectationsModele.listerAffectations({
      idStagiaire: role === 'stagiaire' ? req.utilisateur.id_utilisateur : (req.query.id_stagiaire || null),
      idEncadreur: role === 'encadreur' ? req.utilisateur.id_utilisateur : (req.query.id_encadreur || null),
      idService: req.query.id_service || null,
      statut: req.query.statut || null,
      recherche: req.query.recherche || null
    });
    return envoyerSucces(res, { message: 'Liste des affectations récupérée.', donnees: affectations });
  } catch (err) {
    return next(err);
  }
}

async function obtenirParId(req, res, next) {
  try {
    const aff = await affectationsModele.trouverParId(Number(req.params.id));
    if (!aff) {
      return envoyerErreur(res, { statut: 404, code: 'AFFECTATION_INTROUVABLE', message: 'Affectation introuvable.' });
    }
    if (req.utilisateur.role === 'stagiaire' && aff.id_stagiaire !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Accès interdit.' });
    }
    if (req.utilisateur.role === 'encadreur' && aff.id_encadreur !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Accès interdit.' });
    }
    return envoyerSucces(res, { message: 'Affectation récupérée.', donnees: aff });
  } catch (err) {
    return next(err);
  }
}

async function creer(req, res, next) {
  try {
    const aff = await affectationsService.creerAffectation(req.utilisateur, req.body, obtenirIpClient(req));
    return envoyerSucces(res, { statut: 201, message: 'Affectation proposée avec succès.', donnees: aff });
  } catch (err) {
    return next(err);
  }
}

async function valider(req, res, next) {
  try {
    const aff = await affectationsService.validerAffectation(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Affectation validée et activée.', donnees: aff });
  } catch (err) {
    return next(err);
  }
}

async function refuser(req, res, next) {
  try {
    const aff = await affectationsService.refuserAffectation(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Affectation refusée.', donnees: aff });
  } catch (err) {
    return next(err);
  }
}


async function modifier(req, res, next) {
  try {
    const aff = await affectationsService.modifierAffectation(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Affectation modifiée avec succès.', donnees: aff });
  } catch (err) {
    return next(err);
  }
}

async function changerStatut(req, res, next) {
  try {
    const aff = await affectationsService.changerStatutAffectation(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: "Statut de l'affectation mis à jour.", donnees: aff });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const resSuppr = await affectationsService.supprimerAffectation(req.utilisateur, Number(req.params.id), obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Affectation supprimée avec succès.', donnees: resSuppr });
  } catch (err) {
    return next(err);
  }
}

module.exports = { lister, obtenirParId, creer, valider, refuser, modifier, changerStatut, supprimer };
