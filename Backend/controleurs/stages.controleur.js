// serveur/controleurs/stages.controleur.js
const stagesModele = require('../modeles/stages.modele');
const stagesService = require('../services/stages.service');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

function obtenirIpClient(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

async function lister(req, res, next) {
  try {
    const estStagiaire = req.utilisateur.role === 'stagiaire';
    const stages = await stagesModele.listerStages({
      idStagiaire: estStagiaire ? req.utilisateur.id_utilisateur : (req.query.id_stagiaire || null),
      statut: req.query.statut || null,
      recherche: req.query.recherche || null
    });
    return envoyerSucces(res, {
      message: 'Liste des stages récupérée.',
      donnees: stages
    });
  } catch (err) {
    return next(err);
  }
}

async function obtenirParId(req, res, next) {
  try {
    const stage = await stagesModele.trouverParId(Number(req.params.id));
    if (!stage) {
      return envoyerErreur(res, { statut: 404, code: 'STAGE_INTROUVABLE', message: 'Stage introuvable.' });
    }
    if (req.utilisateur.role === 'stagiaire' && stage.id_stagiaire !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Accès refusé à ce stage.' });
    }
    return envoyerSucces(res, { message: 'Stage récupéré.', donnees: stage });
  } catch (err) {
    return next(err);
  }
}

async function creer(req, res, next) {
  try {
    const stage = await stagesService.creerStageDepuisDemande(req.utilisateur, req.body, obtenirIpClient(req));
    return envoyerSucces(res, { statut: 201, message: 'Stage créé avec succès.', donnees: stage });
  } catch (err) {
    return next(err);
  }
}

async function modifier(req, res, next) {
  try {
    const stage = await stagesService.modifierStage(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Stage mis à jour.', donnees: stage });
  } catch (err) {
    return next(err);
  }
}

async function changerStatut(req, res, next) {
  try {
    const stage = await stagesService.changerStatutStage(req.utilisateur, Number(req.params.id), req.body, obtenirIpClient(req));
    return envoyerSucces(res, { message: 'Statut du stage mis à jour.', donnees: stage });
  } catch (err) {
    return next(err);
  }
}

module.exports = { lister, obtenirParId, creer, modifier, changerStatut };