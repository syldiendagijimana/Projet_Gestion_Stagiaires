const { pool } = require('../configuration/base_de_donnees');
const mouvementsModele = require('../modeles/mouvements.modele');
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
       VALUES (?, ?, ?, 'mouvement', 'mouvement', ?)`,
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
     VALUES (?, ?, 'mouvements', ?, ?, ?, ?, ?)`,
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

async function creerMouvement(responsable, donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const [stages] = await connexion.query('SELECT * FROM stages WHERE id_stage = ? LIMIT 1', [donnees.id_stage]);
    const stage = stages[0];
    if (!stage) {
      throw creerErreur('Stage introuvable.', 404, 'STAGE_INTROUVABLE');
    }

    let affectation = null;
    if (donnees.id_affectation) {
      const [affs] = await connexion.query('SELECT * FROM affectations WHERE id_affectation = ? LIMIT 1', [donnees.id_affectation]);
      affectation = affs[0];
      if (!affectation) {
        throw creerErreur('Affectation référencée introuvable.', 404, 'AFFECTATION_INTROUVABLE');
      }
    } else {
      const [affsActives] = await connexion.query(
        "SELECT * FROM affectations WHERE id_stage = ? AND statut = 'validee' ORDER BY id_affectation DESC LIMIT 1",
        [stage.id_stage]
      );
      affectation = affsActives[0] || null;
    }

    const ancienService = donnees.ancien_service || (affectation ? affectation.id_service : null);
    const ancienEncadreur = donnees.ancien_encadreur || (affectation ? affectation.id_encadreur : null);

    const annee = new Date().getFullYear();
    const totalAnnee = await mouvementsModele.compterMouvementsAnnee(connexion, annee);
    const reference = genererReference('mouvement', totalAnnee);

    const [resultat] = await connexion.query(
      `INSERT INTO mouvements
       (reference_mouvement, id_stage, id_stagiaire, id_affectation, type_mouvement,
        ancien_service, nouveau_service, ancien_encadreur, nouvel_encadreur,
        date_mouvement, date_effet, nouvelle_date_fin, motif, description,
        demande_par, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente_validation')`,
      [
        reference,
        stage.id_stage,
        stage.id_stagiaire,
        affectation ? affectation.id_affectation : null,
        donnees.type_mouvement,
        ancienService,
        donnees.nouveau_service || null,
        ancienEncadreur,
        donnees.nouvel_encadreur || null,
        donnees.date_mouvement,
        donnees.date_effet,
        donnees.nouvelle_date_fin || null,
        donnees.motif,
        donnees.description || null,
        responsable.id_utilisateur
      ]
    );

    const idMouvement = resultat.insertId;

    await notifierDirecteurs(connexion, {
      titre: 'Nouveau mouvement à valider',
      message: `Le mouvement ${reference} (${donnees.type_mouvement}) pour le stage ${stage.reference_stage} nécessite votre validation.`,
      reference_id: idMouvement
    });

    await journaliser(connexion, {
      id_utilisateur: responsable.id_utilisateur,
      type_action: 'PROPOSITION_MOUVEMENT',
      id_enregistrement: idMouvement,
      description: `Proposition du mouvement ${reference} (${donnees.type_mouvement})`,
      nouvelles_valeurs: { reference_mouvement: reference, type_mouvement: donnees.type_mouvement, statut: 'en_attente_validation' },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return mouvementsModele.trouverParId(idMouvement);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function appliquerEffetMouvement(connexion, mvt) {
  switch (mvt.type_mouvement) {
    case 'changement_service':
    case 'transfert_definitif':
      if (mvt.id_affectation && mvt.nouveau_service) {
        await connexion.query('UPDATE affectations SET id_service = ? WHERE id_affectation = ?', [mvt.nouveau_service, mvt.id_affectation]);
      }
      break;
    case 'changement_encadreur':
      if (mvt.id_affectation && mvt.nouvel_encadreur) {
        await connexion.query('UPDATE affectations SET id_encadreur = ? WHERE id_affectation = ?', [mvt.nouvel_encadreur, mvt.id_affectation]);
      }
      break;
    case 'suspension':
      await connexion.query("UPDATE stages SET statut = 'suspendu' WHERE id_stage = ?", [mvt.id_stage]);
      break;
    case 'reprise':
      await connexion.query("UPDATE stages SET statut = 'en_cours' WHERE id_stage = ?", [mvt.id_stage]);
      break;
    case 'prolongation':
      if (mvt.nouvelle_date_fin) {
        await connexion.query(
          "UPDATE stages SET date_fin_prevue = ?, statut = 'prolonge' WHERE id_stage = ?",
          [mvt.nouvelle_date_fin, mvt.id_stage]
        );
        if (mvt.id_affectation) {
          await connexion.query('UPDATE affectations SET date_fin = ? WHERE id_affectation = ?', [mvt.nouvelle_date_fin, mvt.id_affectation]);
        }
      }
      break;
    case 'fin_anticipee':
    case 'fin_normale':
      await connexion.query(
        "UPDATE stages SET statut = 'termine', date_fin_reelle = ? WHERE id_stage = ?",
        [mvt.date_effet, mvt.id_stage]
      );
      if (mvt.id_affectation) {
        await connexion.query("UPDATE affectations SET statut = 'terminee' WHERE id_affectation = ?", [mvt.id_affectation]);
      }
      break;
    case 'annulation_affectation':
      if (mvt.id_affectation) {
        await connexion.query("UPDATE affectations SET statut = 'annulee' WHERE id_affectation = ?", [mvt.id_affectation]);
      }
      await connexion.query("UPDATE stages SET statut = 'en_attente_affectation' WHERE id_stage = ?", [mvt.id_stage]);
      break;
    default:
      break;
  }
}

async function validerMouvement(directeur, idMouvement, { observation = null } = {}, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const mvt = await mouvementsModele.trouverParId(idMouvement);
    if (!mvt) {
      throw creerErreur('Mouvement introuvable.', 404, 'MOUVEMENT_INTROUVABLE');
    }

    if (mvt.statut === 'valide') {
      throw creerErreur('Ce mouvement est déjà validé.', 400, 'MOUVEMENT_DEJA_VALIDE');
    }

    await connexion.query(
      `UPDATE mouvements
       SET statut = 'valide',
           valide_par = ?,
           date_validation = NOW(),
           observation = COALESCE(?, observation)
       WHERE id_mouvement = ?`,
      [directeur.id_utilisateur, observation, idMouvement]
    );

    await appliquerEffetMouvement(connexion, mvt);

    // Notifie le stagiaire et l'auteur de la proposition
    const destinataires = new Set([mvt.id_stagiaire, mvt.demande_par]);
    if (mvt.ancien_encadreur) destinataires.add(mvt.ancien_encadreur);
    if (mvt.nouvel_encadreur) destinataires.add(mvt.nouvel_encadreur);

    for (const idDest of destinataires) {
      await connexion.query(
        `INSERT INTO notifications
         (id_destinataire, titre, message, type_notification, reference_type, reference_id)
         VALUES (?, ?, ?, 'mouvement', 'mouvement', ?)`,
        [
          idDest,
          'Mouvement validé',
          `Le mouvement ${mvt.reference_mouvement} (${mvt.type_mouvement}) a été validé avec effet le ${mvt.date_effet}.`,
          idMouvement
        ]
      );
    }

    await journaliser(connexion, {
      id_utilisateur: directeur.id_utilisateur,
      type_action: 'VALIDATION_MOUVEMENT',
      id_enregistrement: idMouvement,
      description: `Validation du mouvement ${mvt.reference_mouvement} (${mvt.type_mouvement})`,
      anciennes_valeurs: { statut: mvt.statut },
      nouvelles_valeurs: { statut: 'valide', observation },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return mouvementsModele.trouverParId(idMouvement);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function refuserMouvement(directeur, idMouvement, { observation = null } = {}, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const mvt = await mouvementsModele.trouverParId(idMouvement);
    if (!mvt) {
      throw creerErreur('Mouvement introuvable.', 404, 'MOUVEMENT_INTROUVABLE');
    }

    if (mvt.statut === 'valide') {
      throw creerErreur('Un mouvement déjà validé ne peut pas être refusé.', 400, 'MOUVEMENT_DEJA_VALIDE');
    }

    await connexion.query(
      `UPDATE mouvements
       SET statut = 'refuse',
           valide_par = ?,
           date_validation = NOW(),
           observation = COALESCE(?, observation)
       WHERE id_mouvement = ?`,
      [directeur.id_utilisateur, observation, idMouvement]
    );

    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'mouvement', 'mouvement', ?)`,
      [
        mvt.demande_par,
        'Mouvement refusé',
        `La proposition de mouvement ${mvt.reference_mouvement} a été refusée par le directeur.`,
        idMouvement
      ]
    );

    await journaliser(connexion, {
      id_utilisateur: directeur.id_utilisateur,
      type_action: 'REFUS_MOUVEMENT',
      id_enregistrement: idMouvement,
      description: `Refus du mouvement ${mvt.reference_mouvement}`,
      anciennes_valeurs: { statut: mvt.statut },
      nouvelles_valeurs: { statut: 'refuse', observation },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return mouvementsModele.trouverParId(idMouvement);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}


async function modifierMouvement(utilisateur, idMouvement, donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const mvt = await mouvementsModele.trouverParId(idMouvement);
    if (!mvt) {
      throw creerErreur('Mouvement introuvable.', 404, 'MOUVEMENT_INTROUVABLE');
    }
    if (mvt.statut === 'valide') {
      throw creerErreur('Un mouvement déjà validé ne peut pas être modifié.', 400, 'MOUVEMENT_DEJA_VALIDE');
    }

    const typeMouvement = donnees.type_mouvement || mvt.type_mouvement;
    const ancienService = donnees.ancien_service !== undefined ? (donnees.ancien_service || null) : mvt.ancien_service;
    const nouveauService = donnees.nouveau_service !== undefined ? (donnees.nouveau_service || null) : mvt.nouveau_service;
    const ancienEncadreur = donnees.ancien_encadreur !== undefined ? (donnees.ancien_encadreur || null) : mvt.ancien_encadreur;
    const nouvelEncadreur = donnees.nouvel_encadreur !== undefined ? (donnees.nouvel_encadreur || null) : mvt.nouvel_encadreur;
    const dateMouvement = donnees.date_mouvement || mvt.date_mouvement;
    const dateEffet = donnees.date_effet || mvt.date_effet;
    const nouvelleDateFin = donnees.nouvelle_date_fin !== undefined ? (donnees.nouvelle_date_fin || null) : mvt.nouvelle_date_fin;
    const motif = donnees.motif !== undefined ? donnees.motif : mvt.motif;
    const description = donnees.description !== undefined ? (donnees.description || null) : mvt.description;
      const statutsAutorises = ["propose", "en_attente_validation", "valide", "refuse", "annule"];
      const nouveauStatut = (donnees.statut && statutsAutorises.includes(String(donnees.statut).trim()))
        ? String(donnees.statut).trim()
        : mvt.statut;

    await connexion.query(
      `UPDATE mouvements
       SET type_mouvement = ?,
           ancien_service = ?,
           nouveau_service = ?,
           ancien_encadreur = ?,
           nouvel_encadreur = ?,
           date_mouvement = ?,
           date_effet = ?,
           nouvelle_date_fin = ?,
           motif = ?,
           description = ?,
             statut = ?
       WHERE id_mouvement = ?`,
      [
        typeMouvement,
        ancienService,
        nouveauService,
        ancienEncadreur,
        nouvelEncadreur,
        dateMouvement,
        dateEffet,
        nouvelleDateFin,
        motif,
        description,
        nouveauStatut,
          idMouvement
      ]
    );

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'MODIFICATION_MOUVEMENT',
      id_enregistrement: idMouvement,
      description: `Modification du mouvement ${mvt.reference_mouvement}`,
      anciennes_valeurs: {
        type_mouvement: mvt.type_mouvement,
        nouveau_service: mvt.nouveau_service,
        nouvel_encadreur: mvt.nouvel_encadreur,
        motif: mvt.motif
      },
      nouvelles_valeurs: {
        type_mouvement: typeMouvement,
        nouveau_service: nouveauService,
        nouvel_encadreur: nouvelEncadreur,
        motif
      },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return mouvementsModele.trouverParId(idMouvement);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function supprimerMouvement(utilisateur, idMouvement, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const mvt = await mouvementsModele.trouverParId(idMouvement);
    if (!mvt) {
      throw creerErreur('Mouvement introuvable.', 404, 'MOUVEMENT_INTROUVABLE');
    }
    

    await connexion.query('DELETE FROM mouvements WHERE id_mouvement = ?', [idMouvement]);

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'SUPPRESSION_MOUVEMENT',
      id_enregistrement: idMouvement,
      description: `Suppression du mouvement ${mvt.reference_mouvement}`,
      anciennes_valeurs: {
        reference_mouvement: mvt.reference_mouvement,
        type_mouvement: mvt.type_mouvement,
        statut: mvt.statut
      },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return { id_mouvement: Number(idMouvement), reference_mouvement: mvt.reference_mouvement };
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

module.exports = {
  creerMouvement,
  validerMouvement,
  refuserMouvement,
  modifierMouvement,
  supprimerMouvement
};
