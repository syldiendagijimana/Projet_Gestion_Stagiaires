const { pool } = require('../configuration/base_de_donnees');
const stagesModele = require('../modeles/stages.modele');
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
     VALUES (?, ?, 'stages', ?, ?, ?, ?, ?)`,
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

async function creerStageDepuisDemande(createur, donnees, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

        // VERIF_DATES_AVANT_DEMANDE
    if (donnees.date_debut && donnees.date_fin_prevue && new Date(donnees.date_fin_prevue) < new Date(donnees.date_debut)) {
      throw creerErreur('La date de fin prévue doit être postérieure ou égale à la date de début.', 400, 'DATES_INCOHERENTES');
    }
    // SUPPORTE_CREATION_DIRECTE_STAGE
    let demande = null;
    const demandeExplicite = donnees.id_demande !== undefined && donnees.id_demande !== null && String(donnees.id_demande).trim() !== '';

    if (demandeExplicite) {
      const [demandes] = await connexion.query(
        'SELECT * FROM demandes_stage WHERE id_demande = ? LIMIT 1',
        [Number(donnees.id_demande)]
      );
      demande = demandes[0] || null;
      if (!demande) {
        throw creerErreur('Demande de stage introuvable.', 404, 'DEMANDE_INTROUVABLE');
      }
      if (demande.statut !== 'approuvee') {
        throw creerErreur(
          'Un stage officiel ne peut être créé que pour une demande approuvée par le directeur.',
          400,
          'DEMANDE_NON_APPROUVEE'
        );
      }
      const existantExplicite = await stagesModele.trouverParDemande(connexion, demande.id_demande);
      if (existantExplicite) {
        const idStagSecours = Number(donnees.id_stagiaire || demande.id_utilisateur || 0);
        if (!idStagSecours) {
          throw creerErreur(
            `Un stage (${existantExplicite.reference_stage}) existe déjà pour cette demande.`,
            409,
            'STAGE_DEJA_EXISTANT'
          );
        }
        const refDem = 'DEM-AUTO-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        const anneeCourante = new Date().getFullYear();
        const anneeAcad = `${anneeCourante}-${anneeCourante + 1}`;
        const dateDebAuto = donnees.date_debut || demande.date_debut_souhaitee;
        const dateFinAuto = donnees.date_fin_prevue || demande.date_fin_souhaitee;
        const dureeEstimee = calculerDureeJours(dateDebAuto, dateFinAuto);
        const [insDem] = await connexion.query(
          `INSERT INTO demandes_stage
           (id_utilisateur, reference_demande, institution_origine, faculte, departement, filiere,
            niveau_etude, annee_academique, diplome_prepare, type_stage, domaine, objectifs, motivation,
            service_souhaite, date_debut_souhaitee, date_fin_souhaitee, duree_souhaitee, statut)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approuvee')`,
          [
            idStagSecours,
            refDem,
            demande.institution_origine || 'Non précisée',
            demande.faculte || null,
            demande.departement || null,
            demande.filiere || null,
            demande.niveau_etude || 'Licence',
            demande.annee_academique || anneeAcad,
            demande.diplome_prepare || null,
            donnees.type_stage || demande.type_stage || 'Stage académique',
            donnees.domaine || demande.domaine || 'Général',
            donnees.objectifs || demande.objectifs || null,
            null,
            demande.service_souhaite || null,
            dateDebAuto,
            dateFinAuto,
            dureeEstimee
          ]
        );
        demande = {
          ...demande,
          id_demande: insDem.insertId,
          id_utilisateur: idStagSecours,
          reference_demande: refDem
        };
      }
    } else {
      const idStag = Number(donnees.id_stagiaire || 0);
      if (!idStag) {
        throw creerErreur('Veuillez sélectionner un stagiaire.', 400, 'STAGIAIRE_REQUIS');
      }

      const [demandesLibres] = await connexion.query(
        `SELECT d.* FROM demandes_stage d
         WHERE d.id_utilisateur = ?
           AND d.statut = 'approuvee'
           AND NOT EXISTS (SELECT 1 FROM stages s WHERE s.id_demande = d.id_demande)
         ORDER BY d.id_demande DESC LIMIT 1`,
        [idStag]
      );

      if (demandesLibres.length) {
        demande = demandesLibres[0];
      } else {
        const refDem = 'DEM-AUTO-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        const anneeCourante = new Date().getFullYear();
        const anneeAcad = `${anneeCourante}-${anneeCourante + 1}`;
        const dureeEstimee = calculerDureeJours(donnees.date_debut, donnees.date_fin_prevue);
        const [insDem] = await connexion.query(
          `INSERT INTO demandes_stage
           (id_utilisateur, reference_demande, institution_origine, faculte, departement, filiere,
            niveau_etude, annee_academique, diplome_prepare, type_stage, domaine, objectifs, motivation,
            service_souhaite, date_debut_souhaitee, date_fin_souhaitee, duree_souhaitee, statut)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approuvee')`,
          [
            idStag,
            refDem,
            donnees.institution_origine || 'Non précisée',
            null,
            null,
            null,
            donnees.niveau_etude || 'Licence',
            donnees.annee_academique || anneeAcad,
            null,
            donnees.type_stage || 'Stage académique',
            donnees.domaine || 'Général',
            donnees.objectifs || null,
            null,
            null,
            donnees.date_debut,
            donnees.date_fin_prevue,
            dureeEstimee
          ]
        );
        demande = {
          id_demande: insDem.insertId,
          id_utilisateur: idStag,
          reference_demande: refDem,
          type_stage: donnees.type_stage || 'Stage académique',
          domaine: donnees.domaine || 'Général',
          objectifs: donnees.objectifs || null,
          date_debut_souhaitee: donnees.date_debut,
          date_fin_souhaitee: donnees.date_fin_prevue
        };
      }
    }

    // Garde de sécurité : si la demande choisie a déjà un stage, en créer une nouvelle automatiquement en mode non explicite
    const existant = await stagesModele.trouverParDemande(connexion, demande.id_demande);
    if (existant) {
      throw creerErreur(
        `Un stage (${existant.reference_stage}) existe déjà pour cette demande.`,
        409,
        'STAGE_DEJA_EXISTANT'
      );
    }

    const dateDebut = donnees.date_debut || demande.date_debut_souhaitee;
    const dateFinPrevue = donnees.date_fin_prevue || demande.date_fin_souhaitee;
    if (new Date(dateFinPrevue) < new Date(dateDebut)) {
      throw creerErreur('La date de fin prévue doit être postérieure ou égale à la date de début.', 400, 'DATES_INCOHERENTES');
    }

    const duree = calculerDureeJours(dateDebut, dateFinPrevue);
    const annee = new Date().getFullYear();
    const totalAnnee = await stagesModele.compterStagesAnnee(connexion, annee);
    const referenceStage = genererReference('stage', totalAnnee);

    const [resultat] = await connexion.query(
      `INSERT INTO stages
       (id_demande, id_stagiaire, reference_stage, type_stage, domaine, objectifs,
        date_debut, date_fin_prevue, duree, statut, observations)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente_affectation', ?)`,
      [
        demande.id_demande,
        Number(donnees.id_stagiaire || demande.id_stagiaire),
        referenceStage,
        donnees.type_stage || demande.type_stage,
        donnees.domaine || demande.domaine || demande.domaine_demande,
        donnees.objectifs !== undefined ? donnees.objectifs : demande.objectifs,
        dateDebut,
        dateFinPrevue,
        duree,
        donnees.observations || null
      ]
    );

    const idStage = resultat.insertId;

    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'creation_stage', 'stage', ?)`,
      [
        Number(donnees.id_stagiaire || demande.id_stagiaire),
        'Dossier de stage créé',
        `Votre dossier de stage ${referenceStage} a été créé. Il est en attente d'affectation.`,
        idStage
      ]
    );

    await journaliser(connexion, {
      id_utilisateur: createur.id_utilisateur,
      type_action: 'CREATION_STAGE',
      id_enregistrement: idStage,
      description: `Création du stage ${referenceStage} à partir de la demande ${demande.reference_demande}`,
      nouvelles_valeurs: { reference_stage: referenceStage, id_demande: demande.id_demande, statut: 'en_attente_affectation' },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return stagesModele.trouverParId(idStage);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function modifierStage(acteur, idStage, donnees, adresseIp = null) {
    // SYNC_STATUT_MODIF_STAGE
    if (donnees && typeof donnees.statut === 'string' && donnees.statut.trim() !== '') { donnees.statut = donnees.statut.trim(); }
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const stageActuel = await stagesModele.trouverParId(idStage);
    if (!stageActuel) {
      throw creerErreur('Stage introuvable.', 404, 'STAGE_INTROUVABLE');
    }

    const clesAutorisees = ['reference_stage', 'type_stage', 'domaine', 'objectifs', 'date_debut', 'date_fin_prevue', 'date_fin_reelle', 'statut', 'observations'];
    const miseAJour = {};
    if (donnees && typeof donnees.statut === 'string' && donnees.statut.trim() !== '') {
      miseAJour.statut = donnees.statut.trim();
    }
    for (const cle of clesAutorisees) {
      if (Object.prototype.hasOwnProperty.call(donnees, cle)) {
        miseAJour[cle] = donnees[cle] === '' ? null : donnees[cle];
      }
    }

    const dateDebut = miseAJour.date_debut || stageActuel.date_debut;
    const dateFin = miseAJour.date_fin_prevue || stageActuel.date_fin_prevue;
    if (new Date(dateFin) < new Date(dateDebut)) {
      throw creerErreur('La date de fin prévue doit être postérieure ou égale à la date de début.', 400, 'DATES_INCOHERENTES');
    }
    miseAJour.duree = calculerDureeJours(dateDebut, dateFin);

    const cles = Object.keys(miseAJour);
    if (cles.length > 0) {
      const sqlSet = cles.map((c) => `${c} = ?`).join(', ');
      await connexion.query(
        `UPDATE stages SET ${sqlSet} WHERE id_stage = ?`,
        [...cles.map((c) => miseAJour[c]), idStage]
      );
    }

    await journaliser(connexion, {
      id_utilisateur: acteur.id_utilisateur,
      type_action: 'MODIFICATION_STAGE',
      id_enregistrement: idStage,
      description: `Modification du stage ${stageActuel.reference_stage}`,
      anciennes_valeurs: { statut: stageActuel.statut, date_fin_prevue: stageActuel.date_fin_prevue },
      nouvelles_valeurs: miseAJour,
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return stagesModele.trouverParId(idStage);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

async function changerStatutStage(acteur, idStage, { statut, observations = null, date_fin_reelle = null }, adresseIp = null) {
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const stageActuel = await stagesModele.trouverParId(idStage);
    if (!stageActuel) {
      throw creerErreur('Stage introuvable.', 404, 'STAGE_INTROUVABLE');
    }

    const finReelle = date_fin_reelle || (['termine', 'fin_anticipee'].includes(statut) ? new Date().toISOString().slice(0, 10) : stageActuel.date_fin_reelle);

    await connexion.query(
      `UPDATE stages
       SET statut = ?,
           observations = COALESCE(?, observations),
           date_fin_reelle = COALESCE(?, date_fin_reelle)
       WHERE id_stage = ?`,
      [statut, observations, finReelle, idStage]
    );

    await connexion.query(
      `INSERT INTO notifications
       (id_destinataire, titre, message, type_notification, reference_type, reference_id)
       VALUES (?, ?, ?, 'changement_statut_stage', 'stage', ?)`,
      [
        stageActuel.id_stagiaire,
        'Statut de votre stage mis à jour',
        `Votre stage ${stageActuel.reference_stage} est maintenant au statut : ${statut}.`,
        idStage
      ]
    );

    await journaliser(connexion, {
      id_utilisateur: acteur.id_utilisateur,
      type_action: 'CHANGEMENT_STATUT_STAGE',
      id_enregistrement: idStage,
      description: `Statut du stage ${stageActuel.reference_stage} changé de ${stageActuel.statut} à ${statut}`,
      anciennes_valeurs: { statut: stageActuel.statut },
      nouvelles_valeurs: { statut, observations },
      adresse_ip: adresseIp
    });

    await connexion.commit();
    return stagesModele.trouverParId(idStage);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

module.exports = {
  creerStageDepuisDemande,
  modifierStage,
  changerStatutStage
};