const express = require('express');
const { pool } = require('../configuration/base_de_donnees');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const { envoyerSucces } = require('../utilitaires/reponse');

const routeur = express.Router();
routeur.use(verifierAuthentification, autoriserRoles('admin', 'directeur', 'responsable_stage', 'encadreur'));

function versCsv(lignes, colonnes) {
  const echapper = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };
  const entete = colonnes.map((c) => echapper(c)).join(';');
  const corps = lignes.map((ligne) => colonnes.map((c) => echapper(ligne[c])).join(';'));
  return [entete, ...corps].join('\r\n');
}

routeur.get('/resume', async (req, res, next) => {
  try {
    const [[demandesTotal]] = await pool.query('SELECT COUNT(*) AS total FROM demandes_stage');
    const [[demandesApprouvees]] = await pool.query("SELECT COUNT(*) AS total FROM demandes_stage WHERE statut = 'approuvee'");
    const [[stagesTotal]] = await pool.query('SELECT COUNT(*) AS total FROM stages');
    const [[stagesEnCours]] = await pool.query("SELECT COUNT(*) AS total FROM stages WHERE statut IN ('en_cours', 'prolonge')");
    const [[affectationsValidees]] = await pool.query("SELECT COUNT(*) AS total FROM affectations WHERE statut = 'validee'");
    const [[mouvementsTotal]] = await pool.query('SELECT COUNT(*) AS total FROM mouvements');
    const [[mouvementsValides]] = await pool.query("SELECT COUNT(*) AS total FROM mouvements WHERE statut = 'valide'");
    const [[utilisateursActifs]] = await pool.query("SELECT COUNT(*) AS total FROM utilisateurs WHERE statut_compte = 'actif'");

    const [parService] = await pool.query(
      `SELECT s.id_service, s.code_service, s.nom_service,
              COUNT(CASE WHEN af.statut = 'validee' THEN 1 END) AS stagiaires_actifs
       FROM services s
       LEFT JOIN affectations af ON af.id_service = s.id_service
       GROUP BY s.id_service, s.code_service, s.nom_service
       ORDER BY s.nom_service ASC`
    );

    const [parMouvement] = await pool.query(
      `SELECT type_mouvement, COUNT(*) AS total
       FROM mouvements
       GROUP BY type_mouvement
       ORDER BY total DESC`
    );

    return envoyerSucces(res, {
      message: 'Indicateurs statistiques récupérés.',
      donnees: {
        demandes_total: demandesTotal.total,
        demandes_approuvees: demandesApprouvees.total,
        stages_total: stagesTotal.total,
        stages_en_cours: stagesEnCours.total,
        affectations_validees: affectationsValidees.total,
        mouvements_total: mouvementsTotal.total,
        mouvements_valides: mouvementsValides.total,
        utilisateurs_actifs: utilisateursActifs.total,
        repartition_par_service: parService,
        repartition_par_mouvement: parMouvement
      }
    });
  } catch (err) {
    return next(err);
  }
});

routeur.get('/export', async (req, res, next) => {
  try {
    const type = req.query.type || 'mouvements';
    let lignes = [];
    let colonnes = [];

    if (type === 'stages') {
      [lignes] = await pool.query(
        `SELECT st.reference_stage, u.nom AS stagiaire_nom, u.prenom AS stagiaire_prenom,
                st.type_stage, st.domaine, st.date_debut, st.date_fin_prevue, st.statut
         FROM stages st
         INNER JOIN utilisateurs u ON u.id_utilisateur = st.id_stagiaire
         ORDER BY st.id_stage DESC`
      );
      colonnes = ['reference_stage', 'stagiaire_nom', 'stagiaire_prenom', 'type_stage', 'domaine', 'date_debut', 'date_fin_prevue', 'statut'];
    } else if (type === 'affectations') {
      [lignes] = await pool.query(
        `SELECT af.reference_affectation, st.reference_stage, s.nom_service,
                stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
                enc.nom AS encadreur_nom, enc.prenom AS encadreur_prenom,
                af.date_debut, af.date_fin, af.statut
         FROM affectations af
         INNER JOIN stages st ON st.id_stage = af.id_stage
         INNER JOIN services s ON s.id_service = af.id_service
         INNER JOIN utilisateurs stag ON stag.id_utilisateur = af.id_stagiaire
         INNER JOIN utilisateurs enc ON enc.id_utilisateur = af.id_encadreur
         ORDER BY af.id_affectation DESC`
      );
      colonnes = ['reference_affectation', 'reference_stage', 'nom_service', 'stagiaire_nom', 'stagiaire_prenom', 'encadreur_nom', 'encadreur_prenom', 'date_debut', 'date_fin', 'statut'];
    } else {
      [lignes] = await pool.query(
        `SELECT m.reference_mouvement, st.reference_stage,
                stag.nom AS stagiaire_nom, stag.prenom AS stagiaire_prenom,
                m.type_mouvement, sa.nom_service AS ancien_service, sn.nom_service AS nouveau_service,
                m.date_mouvement, m.date_effet, m.motif, m.statut
         FROM mouvements m
         INNER JOIN stages st ON st.id_stage = m.id_stage
         INNER JOIN utilisateurs stag ON stag.id_utilisateur = m.id_stagiaire
         LEFT JOIN services sa ON sa.id_service = m.ancien_service
         LEFT JOIN services sn ON sn.id_service = m.nouveau_service
         ORDER BY m.id_mouvement DESC`
      );
      colonnes = ['reference_mouvement', 'reference_stage', 'stagiaire_nom', 'stagiaire_prenom', 'type_mouvement', 'ancien_service', 'nouveau_service', 'date_mouvement', 'date_effet', 'motif', 'statut'];
    }

    const csv = '\uFEFF' + versCsv(lignes, colonnes);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="export_${type}.csv"`);
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
});

module.exports = routeur;