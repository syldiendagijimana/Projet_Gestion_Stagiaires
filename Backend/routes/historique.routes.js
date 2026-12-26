const express = require('express');
const { pool } = require('../configuration/base_de_donnees');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const { envoyerSucces } = require('../utilitaires/reponse');

const routeur = express.Router();
routeur.use(verifierAuthentification, autoriserRoles('admin', 'directeur', 'encadreur'));

routeur.get('/', async (req, res, next) => {
  try {
    const conditions = [];
    const valeurs = [];

    if (req.query.table_concernee) {
      conditions.push('h.table_concernee = ?');
      valeurs.push(req.query.table_concernee);
    }
    if (req.query.id_utilisateur) {
      conditions.push('h.id_utilisateur = ?');
      valeurs.push(req.query.id_utilisateur);
    }
    if (req.query.type_action) {
      conditions.push('h.type_action = ?');
      valeurs.push(req.query.type_action);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limite = Math.min(Number(req.query.limite) || 100, 500);

    const [lignes] = await pool.query(
      `SELECT h.*, u.nom, u.prenom, u.email, u.role
       FROM historique_actions h
       LEFT JOIN utilisateurs u ON u.id_utilisateur = h.id_utilisateur
       ${where}
       ORDER BY h.date_action DESC, h.id_historique DESC
       LIMIT ?`,
      [...valeurs, limite]
    );

    return envoyerSucces(res, { message: "Journal d'audit récupéré.", donnees: lignes });
  } catch (err) {
    return next(err);
  }
});


routeur.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ succes: false, message: "Identifiant d'historique invalide." });
    }
    const [resultat] = await pool.query(
      'DELETE FROM historique_actions WHERE id_historique = ?',
      [id]
    );
    if (!resultat || resultat.affectedRows === 0) {
      return res.status(404).json({ succes: false, message: "Entrée d'historique introuvable." });
    }
    return envoyerSucces(res, { message: "Entrée d'historique supprimée.", donnees: { id_historique: id } });
  } catch (err) {
    return next(err);
  }
});

module.exports = routeur;