const { pool } = require('../configuration/base_de_donnees');
const demandesModele = require('../modeles/demandes_stage.modele');
const { genererReference } = require('../utilitaires/generer_reference');

function creerErreur(message, statut = 400, code = 'ERREUR_METIER') {
  const err = new Error(message);
  err.statut = statut;
  err.code = code;
  return err;
}

function calculerDureeJours(dateDebut, dateFin) {
  const d1 = new Date(dateDebut);
  const d2 = new Date(dateFin);
  const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
}

async function notifierRole(connexion, role, { titre, message, type_notification, reference_id }) {
  const [destinataires] = await connexion.query(
    "SELECT id_utilisateur FROM utilisateurs WHERE role = ? AND statut_compte = 'actif'",
    [role]
  );
  for (const dest of destinataires) {
    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, ?, 'demande', ?)`,
      [dest.id_utilisateur, titre, message, type_notification, reference_id]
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
     VALUES (?, ?, 'demandes_stage', ?, ?, ?, ?, ?)`,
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

async function creerDemande(utilisateur, donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const annee = new Date().getFullYear();
    const totalAnnee = await demandesModele.compterDemandesAnnee(connexion, annee);
    const reference = genererReference('demande', totalAnnee);
    const duree = calculerDureeJours(donnees.date_debut_souhaitee, donnees.date_fin_souhaitee);

    const [resultat] = await connexion.query(
      `INSERT INTO demandes_stage
       (id_utilisateur, reference_demande, institution_origine, faculte, departement, filiere,
        niveau_etude, annee_academique, diplome_prepare, type_stage, domaine, objectifs, motivation,
        service_souhaite, date_debut_souhaitee, date_fin_souhaitee, duree_souhaitee, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'brouillon')`,
      [
        utilisateur.id_utilisateur,
        reference,
        donnees.institution_origine,
        donnees.faculte || null,
        donnees.departement || null,
        donnees.filiere || null,
        donnees.niveau_etude,
        donnees.annee_academique,
        donnees.diplome_prepare || null,
        donnees.type_stage,
        donnees.domaine,
        donnees.objectifs || null,
        donnees.motivation || null,
        donnees.service_souhaite || null,
        donnees.date_debut_souhaitee,
        donnees.date_fin_souhaitee,
        duree
      ]
    );

    const idDemande = resultat.insertId;

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'CREATION_DEMANDE',
      id_enregistrement: idDemande,
      description: `Création du brouillon de demande ${reference}`,
      nouvelles_valeurs: { reference_demande: reference, statut: 'brouillon' },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return demandesModele.trouverParId(idDemande);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function modifierDemande(utilisateur, idDemande, donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const ancienne = await demandesModele.trouverParId(idDemande);
    if (!ancienne) {
      throw creerErreur('Demande de stage introuvable.', 404, 'DEMANDE_INTROUVABLE');
    }

    if (utilisateur.role === 'stagiaire' && ancienne.id_utilisateur !== utilisateur.id_utilisateur) {
      throw creerErreur('Vous ne pouvez modifier que vos propres demandes.', 403, 'ACCES_INTERDIT');
    }

    const statutsModifiables = ['brouillon', 'incomplete', 'complement_demande'];
    if (utilisateur.role === 'stagiaire' && !statutsModifiables.includes(ancienne.statut)) {
      throw creerErreur('Cette demande ne peut plus être modifiée dans son statut actuel.', 400, 'STATUT_NON_MODIFIABLE');
    }

    const clesAutorisees = [
      'institution_origine', 'faculte', 'departement', 'filiere', 'niveau_etude',
      'annee_academique', 'diplome_prepare', 'type_stage', 'domaine', 'objectifs',
      'motivation', 'service_souhaite', 'date_debut_souhaitee', 'date_fin_souhaitee'
    ];

    const miseAJour = {};
    for (const cle of clesAutorisees) {
      if (Object.prototype.hasOwnProperty.call(donnees, cle)) {
        miseAJour[cle] = donnees[cle] === '' ? null : donnees[cle];
      }
    }

    const dateDebut = miseAJour.date_debut_souhaitee || ancienne.date_debut_souhaitee;
    const dateFin = miseAJour.date_fin_souhaitee || ancienne.date_fin_souhaitee;
    if (new Date(dateFin) < new Date(dateDebut)) {
      throw creerErreur('La date de fin souhaitée doit être postérieure ou égale à la date de début.', 400, 'DATES_INCOHERENTES');
    }
    miseAJour.duree_souhaitee = calculerDureeJours(dateDebut, dateFin);

    const cles = Object.keys(miseAJour);
    if (cles.length > 0) {
      const sqlSet = cles.map((c) => `${c} = ?`).join(', ');
      await connexion.query(
        `UPDATE demandes_stage SET ${sqlSet} WHERE id_demande = ?`,
        [...cles.map((c) => miseAJour[c]), idDemande]
      );
    }

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'MODIFICATION_DEMANDE',
      id_enregistrement: idDemande,
      description: `Modification de la demande ${ancienne.reference_demande}`,
      anciennes_valeurs: { statut: ancienne.statut },
      nouvelles_valeurs: miseAJour,
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return demandesModele.trouverParId(idDemande);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function soumettreDemande(utilisateur, idDemande, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const demande = await demandesModele.trouverParId(idDemande);
    if (!demande) {
      throw creerErreur('Demande de stage introuvable.', 404, 'DEMANDE_INTROUVABLE');
    }
    if (demande.id_utilisateur !== utilisateur.id_utilisateur) {
      throw creerErreur('Vous ne pouvez soumettre que votre propre demande.', 403, 'ACCES_INTERDIT');
    }

    const statutsSoumettables = ['brouillon', 'incomplete', 'complement_demande'];
    if (!statutsSoumettables.includes(demande.statut)) {
      throw creerErreur('Cette demande a déjà été soumise ou traitée.', 400, 'DEJA_SOUMISE');
    }

    await connexion.query(
      `UPDATE demandes_stage
       SET statut = 'soumise', date_soumission = NOW()
       WHERE id_demande = ?`,
      [idDemande]
    );

    await notifierRole(connexion, 'responsable_stage', {
      titre: 'Nouvelle demande de stage soumise',
      message: `La demande ${demande.reference_demande} de ${demande.candidat_prenom} ${demande.candidat_nom} a été soumise pour examen.`,
      type_notification: 'soumission_demande',
      reference_id: idDemande
    });

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'SOUMISSION_DEMANDE',
      id_enregistrement: idDemande,
      description: `Soumission de la demande ${demande.reference_demande}`,
      anciennes_valeurs: { statut: demande.statut },
      nouvelles_valeurs: { statut: 'soumise' },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return demandesModele.trouverParId(idDemande);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function enregistrerAvisResponsable(responsable, idDemande, { statut, avis_responsable = null, observation_responsable = null }, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const demande = await demandesModele.trouverParId(idDemande);
    if (!demande) {
      throw creerErreur('Demande de stage introuvable.', 404, 'DEMANDE_INTROUVABLE');
    }

    if (['approuvee', 'refusee', 'annulee'].includes(demande.statut)) {
      throw creerErreur('Cette demande est déjà clôturée.', 400, 'DEMANDE_CLOTUREE');
    }

    let avisFinal = avis_responsable || null;
    if (statut === 'avis_favorable') avisFinal = 'favorable';
    if (statut === 'avis_defavorable') avisFinal = 'defavorable';

    await connexion.query(
      `UPDATE demandes_stage
       SET statut = ?,
           avis_responsable = ?,
           observation_responsable = ?,
           id_responsable = ?,
           date_avis = NOW()
       WHERE id_demande = ?`,
      [statut, avisFinal, observation_responsable || null, responsable.id_utilisateur, idDemande]
    );

    // Notification au candidat
    const estComplement = ['incomplete', 'complement_demande'].includes(statut);
    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, ?, 'demande', ?)`,
      [
        demande.id_utilisateur,
        estComplement ? 'Compléments demandés sur votre dossier' : 'Mise à jour de votre demande de stage',
        estComplement
          ? `Le responsable des stages demande un complément pour la demande ${demande.reference_demande}. ${observation_responsable || ''}`
          : `Votre demande ${demande.reference_demande} est passée au statut : ${statut}.`,
        estComplement ? 'complements_demandes' : 'avis_responsable',
        idDemande
      ]
    );

    // Si un avis est émis, notifier le directeur pour décision finale
    if (['avis_favorable', 'avis_defavorable'].includes(statut)) {
      await notifierRole(connexion, 'directeur', {
        titre: 'Demande de stage transmise pour décision',
        message: `La demande ${demande.reference_demande} a reçu un ${statut} et attend votre décision.`,
        type_notification: 'avis_responsable',
        reference_id: idDemande
      });
    }

    await journaliser(connexion, {
      id_utilisateur: responsable.id_utilisateur,
      type_action: 'AVIS_RESPONSABLE_DEMANDE',
      id_enregistrement: idDemande,
      description: `Examen/avis (${statut}) sur la demande ${demande.reference_demande}`,
      anciennes_valeurs: { statut: demande.statut },
      nouvelles_valeurs: { statut, avis_responsable: avisFinal, observation_responsable },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return demandesModele.trouverParId(idDemande);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function enregistrerDecisionDirecteur(directeur, idDemande, { decision_directeur, observation = null }, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const demande = await demandesModele.trouverParId(idDemande);
    if (!demande) {
      throw creerErreur('Demande de stage introuvable.', 404, 'DEMANDE_INTROUVABLE');
    }

    if (['brouillon', 'annulee'].includes(demande.statut)) {
      throw creerErreur('Impossible de statuer sur une demande en brouillon ou annulée.', 400, 'STATUT_INVALIDE_POUR_DECISION');
    }

    await connexion.query(
      `UPDATE demandes_stage
       SET statut = ?,
           decision_directeur = ?,
           id_directeur = ?,
           date_decision = NOW(),
           observation = ?
       WHERE id_demande = ?`,
      [decision_directeur, decision_directeur, directeur.id_utilisateur, observation || null, idDemande]
    );

    // Notification au candidat
    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'decision_directeur', 'demande', ?)`,
      [
        demande.id_utilisateur,
        decision_directeur === 'approuvee' ? 'Demande de stage approuvée' : 'Demande de stage refusée',
        decision_directeur === 'approuvee'
          ? `Félicitations ! Votre demande ${demande.reference_demande} a été approuvée par la direction.`
          : `Votre demande ${demande.reference_demande} a été refusée. ${observation || ''}`,
        idDemande
      ]
    );

    // Notification au responsable des stages
    await notifierRole(connexion, 'responsable_stage', {
      titre: `Décision du directeur : ${decision_directeur}`,
      message: `La demande ${demande.reference_demande} a été ${decision_directeur} par le directeur.`,
      type_notification: 'decision_directeur',
      reference_id: idDemande
    });

    await journaliser(connexion, {
      id_utilisateur: directeur.id_utilisateur,
      type_action: 'DECISION_DEMANDE',
      id_enregistrement: idDemande,
      description: `Décision du directeur (${decision_directeur}) sur la demande ${demande.reference_demande}`,
      anciennes_valeurs: { statut: demande.statut },
      nouvelles_valeurs: { statut: decision_directeur, decision_directeur, observation },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return demandesModele.trouverParId(idDemande);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function supprimerDemande(utilisateur, idDemande, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();
    const demande = await demandesModele.trouverParId(idDemande);
    if (!demande) {
      await connexion.commit();
      return { supprime: false, dejaAbsente: true, id_demande: idDemande };
    }

    const role = String(utilisateur?.role || '').toLowerCase();
    const estProprietaire = Number(demande.id_utilisateur) === Number(utilisateur?.id_utilisateur);
    const estAutorise =
      ['admin', 'directeur', 'responsable_stage'].includes(role) ||
      (role === 'stagiaire' && estProprietaire && ['brouillon', 'draft'].includes(String(demande.statut || '').toLowerCase()));

    if (!estAutorise) {
      throw creerErreur("Vous n'êtes pas autorisé à supprimer cette demande.", 403, 'ACCES_INTERDIT');
    }

    await demandesModele.supprimerDemande(idDemande, connexion);

    await journaliser(connexion, {
      id_utilisateur: utilisateur.id_utilisateur,
      type_action: 'SUPPRESSION_DEMANDE',
      id_enregistrement: idDemande,
      description: `Suppression définitive de la demande ${demande.reference_demande || idDemande}`,
      anciennes_valeurs: demande,
      nouvelles_valeurs: null,
      adresse_ip: adresseIp
    }).catch(() => {});

    await connexion.commit();
    return { supprime: true, id_demande: idDemande };
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

module.exports = {
  creerDemande,
  modifierDemande,
  soumettreDemande,
  enregistrerAvisResponsable,
  enregistrerDecisionDirecteur,
  supprimerDemande
};