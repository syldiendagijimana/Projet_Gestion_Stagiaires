const authentificationService = require('../services/authentification.service');
const { pool } = require('../configuration/base_de_donnees');

const { envoyerSucces } = require('../utilitaires/reponse');

function obtenirIpClient(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

async function emettreNotificationInscription(resultat) {
  try {
    const u = resultat?.utilisateur || resultat;
    const idNouveau = Number(u?.id_utilisateur || u?.id || 0) || null;
    const nomComplet = [u?.prenom, u?.nom].filter(Boolean).join(" ").trim() || u?.email || "Nouveau candidat";
    if (idNouveau) {
      await pool.query(
        `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, reference_id, lu)
         VALUES (?, ?, ?, 'inscription', 'utilisateur', ?, 0)`,
        [idNouveau, "Inscription confirmée", `Bienvenue ${nomComplet}, votre compte a bien été enregistré.`, idNouveau]
      );
    }
    const [admins] = await pool.query(
      "SELECT id_utilisateur FROM utilisateurs WHERE role IN ('admin', 'directeur') AND statut_compte = 'actif'"
    ).catch(() => [[]]);
    for (const adm of (admins || [])) {
      const idAdmin = Number(adm.id_utilisateur);
      if (!idAdmin || idAdmin === idNouveau) continue;
      await pool.query(
        `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, reference_id, lu)
         VALUES (?, ?, ?, 'nouvelle_inscription', 'utilisateur', ?, 0)`,
        [idAdmin, "Nouvelle inscription", `${nomComplet} s'est inscrit sur la plateforme.`, idNouveau]
      );
    }
  } catch (_) {}
}

async function register(req, res, next) {
  try {
    const resultat = await authentificationService.inscrireCandidat(req.body, obtenirIpClient(req));
    await emettreNotificationInscription(resultat);
    return envoyerSucces(res, {
      statut: 201,
      message: 'Compte candidat créé avec succès.',
      donnees: resultat
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const resultat = await authentificationService.connecterUtilisateur(req.body, obtenirIpClient(req));
    return envoyerSucces(res, {
      message: 'Connexion réussie.',
      donnees: resultat
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    await authentificationService.deconnecterUtilisateur(req.utilisateur, obtenirIpClient(req));
    return envoyerSucces(res, {
      message: 'Déconnexion enregistrée.'
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    return envoyerSucces(res, {
      message: 'Profil utilisateur récupéré.',
      donnees: {
        utilisateur: authentificationService.formaterUtilisateurPublic(req.utilisateur)
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const resultat = await authentificationService.demanderReinitialisationMotDePasse(
      req.body.email,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Si un compte actif correspond à cet email, les instructions de réinitialisation ont été générées.',
      donnees: resultat
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    await authentificationService.reinitialiserMotDePasse(req.body, obtenirIpClient(req));
    return envoyerSucces(res, {
      message: 'Mot de passe réinitialisé avec succès.'
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    await authentificationService.changerMotDePasse(
      req.utilisateur.id_utilisateur,
      req.body,
      obtenirIpClient(req)
    );
    return envoyerSucces(res, {
      message: 'Mot de passe modifié avec succès.'
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
  forgotPassword,
  resetPassword,
  changePassword
};