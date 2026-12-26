const { pool } = require('../configuration/base_de_donnees');
const activitesModele = require('../modeles/activites.modele');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

async function lister(req, res, next) {
  try {
    const role = req.utilisateur.role;
    const activites = await activitesModele.listerActivites({
      idStage: req.query.id_stage || null,
      idStagiaire: role === 'stagiaire' ? req.utilisateur.id_utilisateur : (req.query.id_stagiaire || null),
      idEncadreur: role === 'encadreur' ? req.utilisateur.id_utilisateur : (req.query.id_encadreur || null),
      typeActivite: req.query.type_activite || null,
      statut: req.query.statut || null,
      recherche: req.query.recherche || null
    });
    return envoyerSucces(res, { message: 'Liste des activités et rapports récupérée.', donnees: activites });
  } catch (err) {
    return next(err);
  }
}

async function obtenirParId(req, res, next) {
  try {
    const act = await activitesModele.trouverParId(Number(req.params.id));
    if (!act) {
      return envoyerErreur(res, { statut: 404, code: 'ACTIVITE_INTROUVABLE', message: 'Activité introuvable.' });
    }
    if (req.utilisateur.role === 'stagiaire' && act.id_stagiaire !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Accès refusé.' });
    }
    return envoyerSucces(res, { message: 'Activité récupérée.', donnees: act });
  } catch (err) {
    return next(err);
  }
}

async function creer(req, res, next) {
  try {
    const [stages] = await pool.query('SELECT * FROM stages WHERE id_stage = ? LIMIT 1', [req.body.id_stage]);
    const stage = stages[0];
    if (!stage) {
      return envoyerErreur(res, { statut: 404, code: 'STAGE_INTROUVABLE', message: 'Stage introuvable.' });
    }

    const estStagiaire = req.utilisateur.role === 'stagiaire';
    if (estStagiaire && stage.id_stagiaire !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Ce stage ne vous appartient pas.' });
    }

    const [affs] = await pool.query(
      "SELECT id_encadreur FROM affectations WHERE id_stage = ? AND statut = 'validee' ORDER BY id_affectation DESC LIMIT 1",
      [stage.id_stage]
    );
    const idEncadreur = req.body.id_encadreur || (affs[0] ? affs[0].id_encadreur : null);

    const activite = await activitesModele.creerActivite({
      ...req.body,
      id_stagiaire: estStagiaire ? req.utilisateur.id_utilisateur : (req.body.id_stagiaire || stage.id_stagiaire),
      id_encadreur: idEncadreur
    });

    if (idEncadreur && estStagiaire) {
      await pool.query(
        `INSERT INTO notifications
         (id_destinataire, titre, message, type_notification, reference_type, reference_id)
         VALUES (?, ?, ?, ?, 'activite', ?)`,
        [activite.id_stagiaire || req.body.id_stagiaire, 'Nouvelle activité', `Nouvelle activité assignée : ${activite.titre}`, 'activite', activite.id_activite]
      );
    }

    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, id_enregistrement, description, nouvelles_valeurs)
       VALUES (?, 'CREATION_ACTIVITE', 'activites_suivi', ?, ?, ?)`,
      [
        req.utilisateur.id_utilisateur,
        activite.id_activite,
        `Création de l'activité/rapport "${activite.titre}"`,
        JSON.stringify({ titre: activite.titre, type_activite: activite.type_activite })
      ]
    );

    return envoyerSucces(res, { statut: 201, message: 'Activité / rapport enregistré.', donnees: activite });
  } catch (err) {
    return next(err);
  }
}

async function modifier(req, res, next) {
  try {
    const idActivite = Number(req.params.id);
    const existante = await activitesModele.trouverParId(idActivite);
    if (!existante) {
      return envoyerErreur(res, { statut: 404, code: 'ACTIVITE_INTROUVABLE', message: 'Activité introuvable.' });
    }

    const estStagiaire = req.utilisateur.role === 'stagiaire';
    if (estStagiaire && existante.id_stagiaire !== req.utilisateur.id_utilisateur) {
      return envoyerErreur(res, { statut: 403, code: 'ACCES_INTERDIT', message: 'Accès refusé.' });
    }

    const champsPermis = estStagiaire
      ? ['titre', 'description', 'objectifs', 'instructions', 'objectifs', 'instructions', 'date_activite', 'duree_heures', 'progression', 'rapport_contenu', 'statut']
      : ['titre', 'description', 'objectifs', 'instructions', 'objectifs', 'instructions', 'date_activite', 'duree_heures', 'priorite', 'progression', 'rapport_contenu', 'observation_encadreur', 'observation_encadreur', 'commentaire_encadreur', 'statut'];

    const miseAJour = {};
    for (const cle of champsPermis) {
      if (Object.prototype.hasOwnProperty.call(req.body, cle)) {
        miseAJour[cle] = req.body[cle] === '' ? null : req.body[cle];
      }
    }

    const modifiee = await activitesModele.mettreAJourActivite(idActivite, miseAJour);

    if (miseAJour.commentaire_encadreur) {
      await pool.query(
        `INSERT INTO notifications
         (id_destinataire, titre, message, type_notification, reference_type, reference_id)
         VALUES (?, ?, ?, ?, 'activite', ?)`,
        [existante.id_stagiaire, 'Commentaire de votre encadreur', `Votre encadreur a commenté "${existante.titre}" : ${miseAJour.commentaire_encadreur}`, 'commentaire_encadreur', idActivite]
      );
    }

    return envoyerSucces(res, { message: 'Activité mise à jour.', donnees: modifiee });
  } catch (err) {
    return next(err);
  }
}


async function valider(req, res, next) {
  try {
    const idActivite = Number(req.params.id);
    const existante = await activitesModele.trouverParId(idActivite);
    if (!existante) {
      return envoyerErreur(res, { statut: 404, code: 'ACTIVITE_INTROUVABLE', message: 'Activité introuvable.' });
    }
    const modifiee = await activitesModele.mettreAJourActivite(idActivite, { statut: 'validee', progression: 100 });
    return envoyerSucces(res, { message: 'Activité validée.', donnees: modifiee });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const idActivite = Number(req.params.id);
    const existante = await activitesModele.trouverParId(idActivite);
    if (!existante) {
      return envoyerErreur(res, { statut: 404, code: 'ACTIVITE_INTROUVABLE', message: 'Activité introuvable.' });
    }
    await pool.query('DELETE FROM activites WHERE id_activite = ?', [idActivite]);
    return envoyerSucces(res, { message: 'Activité supprimée.', donnees: { id_activite: idActivite } });
  } catch (err) {
    return next(err);
  }
}

module.exports = { lister, obtenirParId, creer, modifier, valider, supprimer };