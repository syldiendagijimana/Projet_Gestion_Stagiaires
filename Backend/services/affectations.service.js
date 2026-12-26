const { pool } = require('../configuration/base_de_donnees');
const affectationsModele = require('../modeles/affectations.modele');
const { genererReference } = require('../utilitaires/generer_reference');

function creerErreur(message, statut = 400, code = 'ERREUR_METIER') {
  const err = new Error(message);
  err.statut = statut;
  err.code = code;
  return err;
}

async function notifierDirecteurs(connexion, { titre, message, reference_id }) {
  const [directeurs] = await connexion.query(
    "SELECT id_utilisateur FROM utilisateurs WHERE role = 'directeur' AND statut_compte = 'actif'"
  );
  for (const dir of directeurs) {
    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'affectation_proposee', 'affectation', ?)`,
      [dir.id_utilisateur, titre, message, reference_id]
    );
  }
}

async function journaliser(connexion, {
  id_utilisateur,
  type_action,
  id_enregistrement,
  description,
  anciennes_valeurs = null,
  nouvelles_valeurs = null,
  adresse_ip = null
}) {
  await connexion.query(
    `INSERT INTO historique_actions
     (id_utilisateur, type_action, table_concernee, id_enregistrement, description, anciennes_valeurs, nouvelles_valeurs, adresse_ip)
     VALUES (?, ?, 'affectations', ?, ?, ?, ?, ?)`,
    [
      id_utilisateur,
      type_action,
      id_enregistrement,
      description,
      anciennes_valeurs ? JSON.stringify(anciennes_valeurs) : null,
      nouvelles_valeurs ? JSON.stringify(nouvelles_valeurs) : null,
      adresse_ip
    ]
  );
}

async function creerAffectation(responsable, donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const [stages] = await connexion.query(
      'SELECT * FROM stages WHERE id_stage = ? LIMIT 1',
      [donnees.id_stage]
    );
    const stage = stages[0];
    if (!stage) {
      throw creerErreur('Stage introuvable.', 404, 'STAGE_INTROUVABLE');
    }

    const [services] = await connexion.query(
      "SELECT * FROM services WHERE id_service = ? AND statut = 'actif' LIMIT 1",
      [donnees.id_service]
    );
    if (!services[0]) {
      throw creerErreur('Service introuvable ou inactif.', 404, 'SERVICE_INVALIDE');
    }

    const [encadreurs] = await connexion.query(
      "SELECT id_utilisateur, nom, prenom FROM utilisateurs WHERE id_utilisateur = ? AND role = 'encadreur' AND statut_compte = 'actif' LIMIT 1",
      [donnees.id_encadreur]
    );
    if (!encadreurs[0]) {
      throw creerErreur('Encadreur introuvable ou inactif.', 404, 'ENCADREUR_INVALIDE');
    }

    const annee = new Date().getFullYear();
    const totalAnnee = await affectationsModele.compterAffectationsAnnee(connexion, annee);
    const reference = genererReference('affectation', totalAnnee);
    const statutInitial = donnees.soumettre_validation === false ? 'brouillon' : 'en_attente_validation';

    const [resultat] = await connexion.query(
      `INSERT INTO affectations
       (reference_affectation, id_stage, id_stagiaire, id_service, id_encadreur,
        date_debut, date_fin, objectifs, responsabilites, propose_par, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reference,
        stage.id_stage,
        stage.id_stagiaire,
        donnees.id_service,
        donnees.id_encadreur,
        donnees.date_debut,
        donnees.date_fin,
        donnees.objectifs || null,
        donnees.responsabilites || null,
        responsable.id_utilisateur,
        statutInitial
      ]
    );

    const idAffectation = resultat.insertId;

    if (statutInitial === 'en_attente_validation') {
      await notifierDirecteurs(connexion, {
        titre: 'Nouvelle proposition d\'affectation à valider',
        message: `L'affectation ${reference} pour le stage ${stage.reference_stage} est en attente de validation.`,
        reference_id: idAffectation
      });
    }

    await journaliser(connexion, {
      id_utilisateur: responsable.id_utilisateur,
      type_action: 'PROPOSITION_AFFECTATION',
      id_enregistrement: idAffectation,
      description: `Création de l'affectation ${reference} pour le stage ${stage.reference_stage}`,
      nouvelles_valeurs: { reference_affectation: reference, statut: statutInitial, id_service: donnees.id_service, id_encadreur: donnees.id_encadreur },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return affectationsModele.trouverParId(idAffectation);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function validerAffectation(directeur, idAffectation, { observation = null } = {}, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const aff = await affectationsModele.trouverParId(idAffectation);
    if (!aff) {
      throw creerErreur('Affectation introuvable.', 404, 'AFFECTATION_INTROUVABLE');
    }

    // Une affectation refusée ne peut jamais devenir active
    if (aff.statut === 'refusee') {
      throw creerErreur('Une affectation refusée ne peut jamais devenir active.', 400, 'AFFECTATION_REFUSEE_NON_ACTIVABLE');
    }

    if (aff.statut === 'validee') {
      throw creerErreur('Cette affectation est déjà validée.', 400, 'DEJA_VALIDEE');
    }

    // Clôture les affectations précédentes actives du même stage
    await connexion.query(
      "UPDATE affectations SET statut = 'modifiee' WHERE id_stage = ? AND id_affectation <> ? AND statut = 'validee'",
      [aff.id_stage, idAffectation]
    );

    await connexion.query(
      `UPDATE affectations
       SET statut = 'validee',
           valide_par = ?,
           date_validation = NOW(),
           observation = COALESCE(?, observation)
       WHERE id_affectation = ?`,
      [directeur.id_utilisateur, observation, idAffectation]
    );

    await connexion.query(
      "UPDATE stages SET statut = 'en_cours' WHERE id_stage = ? AND statut IN ('en_attente_affectation', 'accepte')",
      [aff.id_stage]
    );

    // Notification au stagiaire
    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'affectation_validee', 'affectation', ?)`,
      [
        aff.id_stagiaire,
        'Affectation validée',
        `Votre affectation ${aff.reference_affectation} au service "${aff.nom_service}" avec ${aff.encadreur_prenom} ${aff.encadreur_nom} est active.`,
        idAffectation
      ]
    );

    // Notification à l'encadreur
    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'affectation_validee', 'affectation', ?)`,
      [
        aff.id_encadreur,
        'Nouveau stagiaire affecté',
        `Le stagiaire ${aff.stagiaire_prenom} ${aff.stagiaire_nom} (${aff.reference_stage}) vous a été affecté (${aff.reference_affectation}).`,
        idAffectation
      ]
    );

    await journaliser(connexion, {
      id_utilisateur: directeur.id_utilisateur,
      type_action: 'VALIDATION_AFFECTATION',
      id_enregistrement: idAffectation,
      description: `Validation de l'affectation ${aff.reference_affectation} par le directeur`,
      anciennes_valeurs: { statut: aff.statut },
      nouvelles_valeurs: { statut: 'validee', observation },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return affectationsModele.trouverParId(idAffectation);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function refuserAffectation(directeur, idAffectation, { observation }, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const aff = await affectationsModele.trouverParId(idAffectation);
    if (!aff) {
      throw creerErreur('Affectation introuvable.', 404, 'AFFECTATION_INTROUVABLE');
    }

    if (aff.statut === 'validee') {
      throw creerErreur('Une affectation déjà validée ne peut pas être refusée ainsi.', 400, 'AFFECTATION_DEJA_VALIDEE');
    }

    await connexion.query(
      `UPDATE affectations
       SET statut = 'refusee',
           valide_par = ?,
           date_validation = NOW(),
           observation = ?
       WHERE id_affectation = ?`,
      [directeur.id_utilisateur, observation, idAffectation]
    );

    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'affectation_refusee', 'affectation', ?)`,
      [
        aff.propose_par,
        'Proposition d\'affectation refusée',
        `La proposition d'affectation ${aff.reference_affectation} a été refusée. Motif : ${observation}`,
        idAffectation
      ]
    );

    await journaliser(connexion, {
      id_utilisateur: directeur.id_utilisateur,
      type_action: 'REFUS_AFFECTATION',
      id_enregistrement: idAffectation,
      description: `Refus de l'affectation ${aff.reference_affectation} : ${observation}`,
      anciennes_valeurs: { statut: aff.statut },
      nouvelles_valeurs: { statut: 'refusee', observation },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return affectationsModele.trouverParId(idAffectation);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}


async function modifierAffectation(utilisateur, idAffectation, donnees = {}, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();
    const aff = await affectationsModele.trouverParId(idAffectation);
    if (!aff) {
      throw creerErreur('Affectation introuvable.', 404, 'AFFECTATION_INTROUVABLE');
    }

    const idService = donnees.id_service !== undefined && donnees.id_service !== '' ? Number(donnees.id_service) : aff.id_service;
    const idEncadreur = donnees.id_encadreur !== undefined && donnees.id_encadreur !== '' ? Number(donnees.id_encadreur) : aff.id_encadreur;
    const dateDebut = donnees.date_debut || String(aff.date_debut || '').slice(0, 10);
    const dateFin = donnees.date_fin || String(aff.date_fin || '').slice(0, 10);
    const objectifs = donnees.objectifs !== undefined ? (donnees.objectifs || null) : aff.objectifs;
    const responsabilites = donnees.responsabilites !== undefined ? (donnees.responsabilites || null) : aff.responsabilites;
    const observation = donnees.observation !== undefined ? (donnees.observation || null) : aff.observation;

    await connexion.query(
      `UPDATE affectations
       SET id_service = ?,
           id_encadreur = ?,
           date_debut = ?,
           date_fin = ?,
           objectifs = ?,
           responsabilites = ?,
           observation = ?
       WHERE id_affectation = ?`,
      [idService, idEncadreur, dateDebut, dateFin, objectifs, responsabilites, observation, idAffectation]
    );

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'MODIFICATION_AFFECTATION',
      id_enregistrement: idAffectation,
      description: `Modification de l'affectation ${aff.reference_affectation}`,
      anciennes_valeurs: {
        id_service: aff.id_service,
        id_encadreur: aff.id_encadreur,
        date_debut: aff.date_debut,
        date_fin: aff.date_fin,
        statut: aff.statut
      },
      nouvelles_valeurs: {
        id_service: idService,
        id_encadreur: idEncadreur,
        date_debut: dateDebut,
        date_fin: dateFin,
        observation
      },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return affectationsModele.trouverParId(idAffectation);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function changerStatutAffectation(utilisateur, idAffectation, { statut, observation = null } = {}, adresseIp = null) {
  const statutsAutorises = ['brouillon', 'en_attente_validation', 'validee', 'refusee', 'modifiee', 'terminee', 'annulee'];
  if (!statutsAutorises.includes(statut)) {
    throw creerErreur("Statut d'affectation invalide.", 400, 'STATUT_INVALIDE');
  }

  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();
    const aff = await affectationsModele.trouverParId(idAffectation);
    if (!aff) {
      throw creerErreur('Affectation introuvable.', 404, 'AFFECTATION_INTROUVABLE');
    }

    if (statut === 'validee') {
      await connexion.query(
        "UPDATE affectations SET statut = 'modifiee' WHERE id_stage = ? AND id_affectation <> ? AND statut = 'validee'",
        [aff.id_stage, idAffectation]
      );
      await connexion.query(
        `UPDATE affectations
         SET statut = 'validee',
             valide_par = ?,
             date_validation = NOW(),
             observation = COALESCE(?, observation)
         WHERE id_affectation = ?`,
        [utilisateur.id_utilisateur, observation, idAffectation]
      );
      await connexion.query(
        "UPDATE stages SET statut = 'en_cours' WHERE id_stage = ? AND statut IN ('en_attente_affectation', 'accepte')",
        [aff.id_stage]
      );
    } else {
      await connexion.query(
        `UPDATE affectations
         SET statut = ?,
             observation = COALESCE(?, observation)
         WHERE id_affectation = ?`,
        [statut, observation, idAffectation]
      );
    }

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'CHANGEMENT_STATUT_AFFECTATION',
      id_enregistrement: idAffectation,
      description: `Changement de statut de ${aff.reference_affectation} : ${aff.statut} -> ${statut}`,
      anciennes_valeurs: { statut: aff.statut },
      nouvelles_valeurs: { statut, observation },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return affectationsModele.trouverParId(idAffectation);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function supprimerAffectation(utilisateur, idAffectation, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();
    const aff = await affectationsModele.trouverParId(idAffectation);
    if (!aff) {
      throw creerErreur('Affectation introuvable.', 404, 'AFFECTATION_INTROUVABLE');
    }

    await connexion.query('DELETE FROM affectations WHERE id_affectation = ?', [idAffectation]);

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'SUPPRESSION_AFFECTATION',
      id_enregistrement: idAffectation,
      description: `Suppression de l'affectation ${aff.reference_affectation}`,
      anciennes_valeurs: aff,
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return { id_affectation: idAffectation, supprimee: true };
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

module.exports = {
  creerAffectation,
  validerAffectation,
  refuserAffectation,
  modifierAffectation,
  changerStatutAffectation,
  supprimerAffectation
};
