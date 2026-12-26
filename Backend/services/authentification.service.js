const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../configuration/base_de_donnees');
const parametres = require('../configuration/parametres');

function creerErreur(message, statut = 400, code = 'ERREUR_METIER') {
  const err = new Error(message);
  err.statut = statut;
  err.code = code;
  return err;
}

function formaterUtilisateurPublic(ligne) {
  return {
    id_utilisateur: ligne.id_utilisateur,
    nom: ligne.nom,
    prenom: ligne.prenom,
    email: ligne.email,
    telephone: ligne.telephone,
    role: ligne.role,
    photo: ligne.photo,
    adresse: ligne.adresse,
    ville_province: ligne.ville_province,
    sexe: ligne.sexe,
    date_naissance: ligne.date_naissance,
    statut_compte: ligne.statut_compte,
    derniere_connexion: ligne.derniere_connexion,
    date_creation: ligne.date_creation
  };
}

function genererJetonJwt(utilisateur) {
  return jwt.sign(
    {
      id_utilisateur: utilisateur.id_utilisateur,
      role: utilisateur.role
    },
    parametres.jwt.secret,
    { expiresIn: parametres.jwt.expiresIn }
  );
}

async function enregistrerHistorique(connexion, {
  id_utilisateur = null,
  type_action,
  table_concernee = 'utilisateurs',
  id_enregistrement = null,
  description = null,
  anciennes_valeurs = null,
  nouvelles_valeurs = null,
  adresse_ip = null
}) {
  await connexion.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description,
      anciennes_valeurs, nouvelles_valeurs, adresse_ip)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id_utilisateur,
      type_action,
      table_concernee,
      id_enregistrement,
      description,
      anciennes_valeurs ? JSON.stringify(anciennes_valeurs) : null,
      nouvelles_valeurs ? JSON.stringify(nouvelles_valeurs) : null,
      adresse_ip
    ]
  );
}

async function inscrireCandidat(donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const [existants] = await connexion.query(
      'SELECT id_utilisateur FROM utilisateurs WHERE email = ? LIMIT 1',
      [donnees.email]
    );
    if (existants.length > 0) {
      throw creerErreur('Un compte existe déjà avec cette adresse email.', 409, 'EMAIL_DEJA_UTILISE');
    }

    const motDePasseHash = await bcrypt.hash(donnees.mot_de_passe, 10);

    // L'inscription publique crée toujours un compte avec le rôle 'stagiaire'
    const [resultat] = await connexion.query(
      `INSERT INTO utilisateurs
       (nom, prenom, email, telephone, mot_de_passe, role, adresse, ville_province, sexe, date_naissance, statut_compte)
       VALUES (?, ?, ?, ?, ?, 'stagiaire', ?, ?, ?, ?, 'actif')`,
      [
        donnees.nom,
        donnees.prenom,
        donnees.email,
        donnees.telephone || null,
        motDePasseHash,
        donnees.adresse || null,
        donnees.ville_province || null,
        donnees.sexe || null,
        donnees.date_naissance || null
      ]
    );

    const nouvelId = resultat.insertId;
    const [lignes] = await connexion.query(
      `SELECT id_utilisateur, nom, prenom, email, telephone, role, photo,
              adresse, ville_province, sexe, date_naissance, statut_compte,
              derniere_connexion, date_creation
       FROM utilisateurs WHERE id_utilisateur = ? LIMIT 1`,
      [nouvelId]
    );

    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'creation_compte', 'utilisateur', ?)`,
      [
        nouvelId,
        'Bienvenue sur la plateforme de gestion des stages',
        'Votre compte candidat a été créé avec succès. Vous pouvez compléter votre profil et déposer votre demande de stage.',
        nouvelId
      ]
    );

    await enregistrerHistorique(connexion, {
      id_utilisateur: nouvelId,
      type_action: 'INSCRIPTION_COMPTE',
      table_concernee: 'utilisateurs',
      id_enregistrement: nouvelId,
      description: `Inscription publique du candidat ${donnees.email}`,
      nouvelles_valeurs: { email: donnees.email, role: 'stagiaire', statut_compte: 'actif' },
      adresse_ip: adresseIp
    });

    await connexion.commit();

    const utilisateurPublic = formaterUtilisateurPublic(lignes[0]);
    const jeton = genererJetonJwt(utilisateurPublic);

    return {
      utilisateur: utilisateurPublic,
      jeton
    };
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function connecterUtilisateur({ email, mot_de_passe }, adresseIp = null) {
  const [lignes] = await pool.query(
    `SELECT id_utilisateur, nom, prenom, email, telephone, mot_de_passe, role, photo,
            adresse, ville_province, sexe, date_naissance, statut_compte,
            derniere_connexion, date_creation
     FROM utilisateurs
     WHERE email = ?
     LIMIT 1`,
    [email]
  );

  if (!lignes || lignes.length === 0) {
    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, description, nouvelles_valeurs, adresse_ip)
       VALUES (NULL, 'CONNEXION_ECHOUEE', 'utilisateurs', ?, ?, ?)`,
      [
        `Tentative de connexion avec un email inconnu : ${email}`,
        JSON.stringify({ email }),
        adresseIp
      ]
    );
    throw creerErreur('Identifiants invalides.', 401, 'IDENTIFIANTS_INVALIDES');
  }

  const utilisateur = lignes[0];
  const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
  if (!motDePasseValide) {
    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, id_enregistrement, description, adresse_ip)
       VALUES (?, 'CONNEXION_ECHOUEE', 'utilisateurs', ?, ?, ?)`,
      [
        utilisateur.id_utilisateur,
        utilisateur.id_utilisateur,
        `Échec de connexion pour ${utilisateur.email} (mot de passe incorrect)`,
        adresseIp
      ]
    );
    throw creerErreur('Identifiants invalides.', 401, 'IDENTIFIANTS_INVALIDES');
  }

  if (utilisateur.statut_compte !== 'actif') {
    throw creerErreur('Votre compte est désactivé ou inactif.', 403, 'COMPTE_INACTIF');
  }

  await pool.query(
    'UPDATE utilisateurs SET derniere_connexion = NOW() WHERE id_utilisateur = ?',
    [utilisateur.id_utilisateur]
  );

  await pool.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, adresse_ip)
     VALUES (?, 'CONNEXION_REUSSIE', 'utilisateurs', ?, ?, ?)`,
    [
      utilisateur.id_utilisateur,
      utilisateur.id_utilisateur,
      `Connexion de ${utilisateur.email} (rôle: ${utilisateur.role})`,
      adresseIp
    ]
  );

  const utilisateurPublic = formaterUtilisateurPublic({
    ...utilisateur,
    derniere_connexion: new Date()
  });
  const jeton = genererJetonJwt(utilisateurPublic);

  return {
    utilisateur: utilisateurPublic,
    jeton
  };
}

async function deconnecterUtilisateur(utilisateur, adresseIp = null) {
  await pool.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, adresse_ip)
     VALUES (?, 'DECONNEXION', 'utilisateurs', ?, ?, ?)`,
    [
      utilisateur.id_utilisateur,
      utilisateur.id_utilisateur,
      `Déconnexion de ${utilisateur.email}`,
      adresseIp
    ]
  );
}

async function demanderReinitialisationMotDePasse(email, adresseIp = null) {
  const [lignes] = await pool.query(
    'SELECT id_utilisateur, email, statut_compte FROM utilisateurs WHERE email = ? LIMIT 1',
    [email]
  );

  // Réponse générique pour éviter l'énumération d'emails
  if (!lignes || lignes.length === 0 || lignes[0].statut_compte !== 'actif') {
    return { jeton_test: null };
  }

  const utilisateur = lignes[0];
  const jetonBrut = crypto.randomBytes(24).toString('hex');
  const jetonHash = crypto.createHash('sha256').update(jetonBrut).digest('hex');
  const expiration = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

  await pool.query(
    `UPDATE utilisateurs
     SET jeton_reinitialisation = ?, expiration_jeton = ?
     WHERE id_utilisateur = ?`,
    [jetonHash, expiration, utilisateur.id_utilisateur]
  );

  await pool.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, adresse_ip)
     VALUES (?, 'DEMANDE_REINITIALISATION_MDP', 'utilisateurs', ?, ?, ?)`,
    [
      utilisateur.id_utilisateur,
      utilisateur.id_utilisateur,
      `Demande de réinitialisation de mot de passe pour ${utilisateur.email}`,
      adresseIp
    ]
  );

  const baseUrl = (parametres.app && (parametres.app.frontendUrl || parametres.app.url)) || "http://localhost:3000";
  const lienReinit = parametres.app.env !== "production"
    ? `${String(baseUrl).replace(/\/+$/, "")}/pages/login.html?reset_token=${encodeURIComponent(jetonBrut)}&email=${encodeURIComponent(utilisateur.email)}`
    : null;

  return {
    // Exposé uniquement hors production pour faciliter les tests locaux sans serveur mail
    jeton_test: parametres.app.env !== "production" ? jetonBrut : null,
    lien_reinitialisation: lienReinit
  };
}

async function reinitialiserMotDePasse({ email, jeton, nouveau_mot_de_passe }, adresseIp = null) {
  const jetonHash = crypto.createHash('sha256').update(jeton).digest('hex');

  const [lignes] = await pool.query(
    `SELECT id_utilisateur, email, expiration_jeton, statut_compte
     FROM utilisateurs
     WHERE email = ? AND jeton_reinitialisation = ?
     LIMIT 1`,
    [email, jetonHash]
  );

  if (!lignes || lignes.length === 0) {
    throw creerErreur('Jeton de réinitialisation invalide ou email incorrect.', 400, 'JETON_INVALIDE');
  }

  const utilisateur = lignes[0];
  if (utilisateur.statut_compte !== 'actif') {
    throw creerErreur('Compte inactif.', 403, 'COMPTE_INACTIF');
  }

  if (!utilisateur.expiration_jeton || new Date(utilisateur.expiration_jeton) < new Date()) {
    throw creerErreur('Le jeton de réinitialisation a expiré.', 400, 'JETON_EXPIRE');
  }

  const nouveauHash = await bcrypt.hash(nouveau_mot_de_passe, 10);

  await pool.query(
    `UPDATE utilisateurs
     SET mot_de_passe = ?, jeton_reinitialisation = NULL, expiration_jeton = NULL
     WHERE id_utilisateur = ?`,
    [nouveauHash, utilisateur.id_utilisateur]
  );

  await pool.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, adresse_ip)
     VALUES (?, 'REINITIALISATION_MDP', 'utilisateurs', ?, ?, ?)`,
    [
      utilisateur.id_utilisateur,
      utilisateur.id_utilisateur,
      `Mot de passe réinitialisé pour ${utilisateur.email}`,
      adresseIp
    ]
  );
}

async function changerMotDePasse(idUtilisateur, { ancien_mot_de_passe, nouveau_mot_de_passe }, adresseIp = null) {
  const [lignes] = await pool.query(
    'SELECT id_utilisateur, email, mot_de_passe FROM utilisateurs WHERE id_utilisateur = ? LIMIT 1',
    [idUtilisateur]
  );

  if (!lignes || lignes.length === 0) {
    throw creerErreur('Utilisateur introuvable.', 404, 'UTILISATEUR_INTROUVABLE');
  }

  const utilisateur = lignes[0];
  const correspond = await bcrypt.compare(ancien_mot_de_passe, utilisateur.mot_de_passe);
  if (!correspond) {
    throw creerErreur('L\'ancien mot de passe est incorrect.', 400, 'ANCIEN_MDP_INCORRECT');
  }

  const nouveauHash = await bcrypt.hash(nouveau_mot_de_passe, 10);

  await pool.query(
    'UPDATE utilisateurs SET mot_de_passe = ? WHERE id_utilisateur = ?',
    [nouveauHash, idUtilisateur]
  );

  await pool.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, adresse_ip)
     VALUES (?, 'CHANGEMENT_MDP', 'utilisateurs', ?, ?, ?)`,
    [
      idUtilisateur,
      idUtilisateur,
      `Modification du mot de passe pour ${utilisateur.email}`,
      adresseIp
    ]
  );
}

module.exports = {
  inscrireCandidat,
  connecterUtilisateur,
  deconnecterUtilisateur,
  demanderReinitialisationMotDePasse,
  reinitialiserMotDePasse,
  changerMotDePasse,
  formaterUtilisateurPublic
};