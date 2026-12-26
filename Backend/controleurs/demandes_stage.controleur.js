const demandesModele = require('../modeles/demandes_stage.modele');
const demandesService = require('../services/demandes_stage.service');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

function obtenirIpClient(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

async function lister(req, res, next) {
  try {
    const demandes = await demandesModele.listerDemandes({
      idUtilisateur: req.query.id_utilisateur || null,
      statut: req.query.statut || null,
      serviceId: req.query.service_souhaite || null,
      recherche: req.query.recherche || null
    });

    return envoyerSucces(res, {
      message: 'Liste des demandes de stage récupérée.',
      donnees: demandes
    });
  } catch (err) {
    return next(err);
  }
}

async function obtenirParId(req, res, next) {
  try {
    const demande = await demandesModele.trouverParId(Number(req.params.id));
    if (!demande) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'DEMANDE_INTROUVABLE',
        message: 'Demande de stage introuvable.'
      });
    }

    if (req.utilisateur.role === 'stagiaire' && demande.id_utilisateur !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, {
        statut: 403,
        code: 'ACCES_INTERDIT',
        message: 'Vous ne pouvez consulter que vos propres demandes.'
      });
    }

    return envoyerSucces(res, {
      message: 'Demande de stage récupérée.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function creer(req, res, next) {
  try {
    const demande = await demandesService.creerDemande(req.utilisateur, req.body, obtenirIpClient(req));
    return envoyerSucces(res, {
      statut: 201,
      message: 'Demande de stage enregistrée.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function modifier(req, res, next) {
  try {
    const demande = await demandesService.modifierDemande(
      req.utilisateur,
      Number(req.params.id),
      req.body,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Demande de stage mise à jour.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function soumettre(req, res, next) {
  try {
    const demande = await demandesService.soumettreDemande(
      req.utilisateur,
      Number(req.params.id),
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Demande de stage soumise avec succès.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function donnerAvis(req, res, next) {
  try {
    const demande = await demandesService.enregistrerAvisResponsable(
      req.utilisateur,
      Number(req.params.id),
      req.body,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Avis du responsable enregistré.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function complement(req, res, next) {
  try {
    const corps = {
      statut: req.body.statut || 'complement_demande',
      avis_responsable: null,
      observation_responsable: req.body.observation_responsable || req.body.observation || req.body.motif || null
    };
    const demande = await demandesService.enregistrerAvisResponsable(
      req.utilisateur,
      Number(req.params.id),
      corps,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Demande de complément enregistrée.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function decider(req, res, next) {
  try {
    const demande = await demandesService.enregistrerDecisionDirecteur(
      req.utilisateur,
      Number(req.params.id),
      req.body,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Décision du directeur enregistrée.',
      donnees: demande
    });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const resultat = await demandesService.supprimerDemande(
      req.utilisateur,
      Number(req.params.id),
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Demande de stage supprimée définitivement.',
      donnees: resultat
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  lister,
  obtenirParId,
  creer,
  modifier,
  soumettre,
  donnerAvis,
  decider,
  supprimer
,
  complement
};