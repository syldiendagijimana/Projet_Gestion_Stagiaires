const bcrypt = require('bcryptjs');
const { pool } = require('../configuration/base_de_donnees');
const utilisateursModele = require('../modeles/utilisateurs.modele');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

function obtenirIpClient(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

async function journaliser(req, { type_action, id_enregistrement, description, anciennes_valeurs = null, nouvelles_valeurs = null }) {
  await pool.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, anciennes_valeurs, nouvelles_valeurs, adresse_ip)
     VALUES (?, ?, 'utilisateurs', ?, ?, ?, ?, ?)`,
    [
      req.utilisateur.id_utilisateur,
      type_action,
      id_enregistrement,
      description,
      anciennes_valeurs ? JSON.stringify(anciennes_valeurs) : null,
      nouvelles_valeurs ? JSON.stringify(nouvelles_valeurs) : null,
      obtenirIpClient(req)
    ]
  );
}

async function lister(req, res, next) {
  try {
    const { role, statut_compte, recherche } = req.query;

    // Seuls admin, directeur et responsable_stage peuvent lister les utilisateurs
    // Le responsable_stage consulte uniquement encadreurs et stagiaires (ou son propre compte)
    let filtreRole = role || null;
    if (req.utilisateur.role === 'responsable_stage') {
      if (filtreRole && !['encadreur', 'stagiaire'].includes(filtreRole)) {
        return envoyerErreur(res, {
          statut: 403,
          code: 'ACCES_INTERDIT',
          message: 'Vous ne pouvez consulter que les encadreurs et les stagiaires.'
        });
      }
    }

    let utilisateurs = await utilisateursModele.listerUtilisateurs({
      role: filtreRole,
      statut_compte: statut_compte || null,
      recherche: recherche || null
    });

    if (req.utilisateur.role === 'responsable_stage') {
      utilisateurs = utilisateurs.filter((u) => ['encadreur', 'stagiaire'].includes(u.role));
    }
    if (req.utilisateur.role === 'stagiaire') {
      // Restriction stagiaire : uniquement les encadreurs
      utilisateurs = utilisateurs.filter((u) => ['encadreur', 'stagiaire'].includes(String(u.role || '').toLowerCase()));
    }

    return envoyerSucces(res, {
      message: 'Liste des utilisateurs récupérée.',
      donnees: utilisateurs
    });
  } catch (err) {
    return next(err);
  }
}

async function obtenirParId(req, res, next) {
  try {
    const idCible = Number(req.params.id);
    const estProprietaire = req.utilisateur.id_utilisateur === idCible;
    const estAdminOuDirection = ['admin', 'directeur', 'encadreur'].includes(req.utilisateur.role);

    if (!estProprietaire && !estAdminOuDirection) {
      return envoyerErreur(res, {
        statut: 403,
        code: 'ACCES_INTERDIT',
        message: 'Vous ne pouvez consulter que votre propre profil.'
      });
    }

    const utilisateur = await utilisateursModele.trouverParId(idCible);
    if (!utilisateur) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'UTILISATEUR_INTROUVABLE',
        message: 'Utilisateur introuvable.'
      });
    }

    return envoyerSucces(res, {
      message: 'Utilisateur récupéré.',
      donnees: utilisateur
    });
  } catch (err) {
    return next(err);
  }
}

async function emettreNotificationCreationUtilisateur(nouvelUtilisateur) {
  try {
    if (!nouvelUtilisateur) return;
    const nomComplet = [nouvelUtilisateur.prenom, nouvelUtilisateur.nom].filter(Boolean).join(" ").trim() || nouvelUtilisateur.email || "Nouvel utilisateur";
    const idNouveau = Number(nouvelUtilisateur.id_utilisateur || nouvelUtilisateur.id || 0) || null;

    if (idNouveau) {
      await pool.query(
        `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, reference_id, lu)
         VALUES (?, ?, ?, 'compte_cree', 'utilisateur', ?, 0)`,
        [
          idNouveau,
          "Bienvenue sur la plateforme",
          `Votre compte (${nomComplet}) a été créé avec succès.`,
          idNouveau
        ]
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
         VALUES (?, ?, ?, 'nouvel_utilisateur', 'utilisateur', ?, 0)`,
        [
          idAdmin,
          "Nouveau compte utilisateur créé",
          `Le compte de ${nomComplet} (${nouvelUtilisateur.role || "utilisateur"}) a été créé.`,
          idNouveau
        ]
      );
    }
  } catch (_) {
    // Ne jamais bloquer la création d'utilisateur si la notification échoue
  }
}

async function creer(req, res, next) {
  try {
    const existant = await utilisateursModele.trouverParEmail(req.body.email);
    if (existant) {
      return envoyerErreur(res, {
        statut: 409,
        code: 'EMAIL_DEJA_UTILISE',
        message: 'Cette adresse email est déjà utilisée.'
      });
    }

    const mot_de_passe_hash = await bcrypt.hash(req.body.mot_de_passe, 10);
    const nouvelUtilisateur = await utilisateursModele.creerUtilisateur({
      ...req.body,
      mot_de_passe_hash
    });

    await journaliser(req, {
      type_action: 'CREATION_UTILISATEUR',
      id_enregistrement: nouvelUtilisateur.id_utilisateur,
      description: `Création du compte ${nouvelUtilisateur.email} (rôle: ${nouvelUtilisateur.role})`,
      nouvelles_valeurs: nouvelUtilisateur
    });

    return envoyerSucces(res, {
      statut: 201,
      message: 'Utilisateur créé avec succès.',
      donnees: nouvelUtilisateur
    });
  } catch (err) {
    return next(err);
  }
}

async function modifier(req, res, next) {
  try {
    const idCible = Number(req.params.id);
    const estAdmin = req.utilisateur.role === 'admin';
    const estProprietaire = req.utilisateur.id_utilisateur === idCible;

    if (!estAdmin && !estProprietaire) {
      return envoyerErreur(res, {
        statut: 403,
        code: 'ACCES_INTERDIT',
        message: 'Vous ne pouvez modifier que votre propre profil.'
      });
    }

    const ancien = await utilisateursModele.trouverParId(idCible);
    if (!ancien) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'UTILISATEUR_INTROUVABLE',
        message: 'Utilisateur introuvable.'
      });
    }

    // Champs autorisés selon que l'acteur est admin ou utilisateur ordinaire
    const champsAutorises = estAdmin
      ? ['nom', 'prenom', 'email', 'telephone', 'role', 'adresse', 'ville_province', 'sexe', 'date_naissance', 'statut_compte']
      : ['nom', 'prenom', 'telephone', 'adresse', 'ville_province', 'sexe', 'date_naissance'];

    const miseAJour = {};
    for (const cle of champsAutorises) {
      if (Object.prototype.hasOwnProperty.call(req.body, cle)) {
        miseAJour[cle] = req.body[cle] === '' ? null : req.body[cle];
      }
    }

    if (miseAJour.email && miseAJour.email !== ancien.email) {
      const doublon = await utilisateursModele.trouverParEmail(miseAJour.email);
      if (doublon) {
        return envoyerErreur(res, {
          statut: 409,
          code: 'EMAIL_DEJA_UTILISE',
          message: 'Cette adresse email est déjà utilisée par un autre compte.'
        });
      }
    }

    const modifie = await utilisateursModele.mettreAJourUtilisateur(idCible, miseAJour);

    await journaliser(req, {
      type_action: 'MODIFICATION_UTILISATEUR',
      id_enregistrement: idCible,
      description: `Modification du profil utilisateur #${idCible}`,
      anciennes_valeurs: ancien,
      nouvelles_valeurs: modifie
    });

    return envoyerSucces(res, {
      message: 'Utilisateur mis à jour avec succès.',
      donnees: modifie
    });
  } catch (err) {
    return next(err);
  }
}

async function changerStatut(req, res, next) {
  try {
    const idCible = Number(req.params.id);
    if (req.utilisateur.id_utilisateur === idCible && req.body.statut_compte === 'inactif') {
      return envoyerErreur(res, {
        statut: 400,
        code: 'AUTO_DESACTIVATION_INTERDITE',
        message: 'Vous ne pouvez pas désactiver votre propre compte administrateur.'
      });
    }

    const ancien = await utilisateursModele.trouverParId(idCible);
    if (!ancien) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'UTILISATEUR_INTROUVABLE',
        message: 'Utilisateur introuvable.'
      });
    }

    const modifie = await utilisateursModele.mettreAJourUtilisateur(idCible, {
      statut_compte: req.body.statut_compte
    });

    await journaliser(req, {
      type_action: req.body.statut_compte === 'inactif' ? 'DESACTIVATION_COMPTE' : 'ACTIVATION_COMPTE',
      id_enregistrement: idCible,
      description: `Changement du statut du compte #${idCible} vers ${req.body.statut_compte}`,
      anciennes_valeurs: { statut_compte: ancien.statut_compte },
      nouvelles_valeurs: { statut_compte: modifie.statut_compte }
    });

    return envoyerSucces(res, {
      message: 'Statut du compte mis à jour.',
      donnees: modifie
    });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const idCible = Number(req.params.id);
    if (req.utilisateur && req.utilisateur.id_utilisateur === idCible) {
      return envoyerErreur(res, {
        statut: 400,
        code: 'AUTO_SUPPRESSION_INTERDITE',
        message: 'Vous ne pouvez pas supprimer votre propre compte connecté.'
      });
    }

    const ancien = await utilisateursModele.trouverParId(idCible);
    if (!ancien) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'UTILISATEUR_INTROUVABLE',
        message: 'Utilisateur introuvable.'
      });
    }

    const supprime = await utilisateursModele.supprimerUtilisateur(idCible);
    if (!supprime) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'UTILISATEUR_INTROUVABLE',
        message: 'Utilisateur introuvable.'
      });
    }

    await journaliser(req, {
      type_action: 'SUPPRESSION_UTILISATEUR',
      id_enregistrement: idCible,
      description: `Suppression définitive de l'utilisateur #${idCible} (${ancien.email})`,
      anciennes_valeurs: ancien,
      nouvelles_valeurs: null
    });

    return envoyerSucces(res, {
      message: 'Utilisateur supprimé définitivement avec succès.',
      donnees: { id_utilisateur: idCible }
    });
  } catch (err) {
    if (err && (err.code === 'ER_ROW_IS_REFERENCED_2' || err.errno === 1451)) {
      return envoyerErreur(res, {
        statut: 409,
        code: 'UTILISATEUR_LIE_A_DES_DONNEES',
        message: 'Impossible de supprimer définitivement cet utilisateur car des enregistrements y sont rattachés.'
      });
    }
    return next(err);
  }
}

module.exports = {
  lister,
  obtenirParId,
  creer,
  modifier,
  changerStatut
,
  supprimer
};