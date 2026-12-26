const express = require('express');
const { param } = require('express-validator');
const { pool } = require('../configuration/base_de_donnees');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const { envoyerSucces } = require('../utilitaires/reponse');

const routeur = express.Router();
routeur.use(verifierAuthentification);

let aColonneDateLecture = null;

async function verifierDateLecture() {
  if (aColonneDateLecture !== null) return aColonneDateLecture;
  try {
    const [cols] = await pool.query("SHOW COLUMNS FROM notifications LIKE 'date_lecture'");
    aColonneDateLecture = Array.isArray(cols) && cols.length > 0;
  } catch (_) {
    aColonneDateLecture = false;
  }
  return aColonneDateLecture;
}

routeur.get('/', async (req, res, next) => {
  try {
    const [lignes] = await pool.query(
      `SELECT * FROM notifications
       WHERE id_destinataire = ?
       ORDER BY lu ASC, date_creation DESC, id_notification DESC`,
      [req.utilisateur.id_utilisateur]
    );
    const nonLues = lignes.filter((n) => !n.lu).length;
    return envoyerSucces(res, {
      message: 'Notifications récupérées.',
      donnees: { non_lues: nonLues, notifications: lignes }
    });
  } catch (err) {
    return next(err);
  }
});

routeur.patch('/tout-lire', async (req, res, next) => {
  try {
    const avecDate = await verifierDateLecture();
    const sql = avecDate
      ? 'UPDATE notifications SET lu = 1, date_lecture = NOW() WHERE id_destinataire = ? AND lu = 0'
      : 'UPDATE notifications SET lu = 1 WHERE id_destinataire = ? AND lu = 0';
    await pool.query(sql, [req.utilisateur.id_utilisateur]);
    return envoyerSucces(res, { message: 'Toutes les notifications ont été marquées comme lues.' });
  } catch (err) {
    return next(err);
  }
});

routeur.patch('/:id/lire', [param('id').isInt({ min: 1 })], validerRequete, async (req, res, next) => {
  try {
    const avecDate = await verifierDateLecture();
    const sql = avecDate
      ? 'UPDATE notifications SET lu = 1, date_lecture = NOW() WHERE id_notification = ? AND id_destinataire = ?'
      : 'UPDATE notifications SET lu = 1 WHERE id_notification = ? AND id_destinataire = ?';
    await pool.query(sql, [Number(req.params.id), req.utilisateur.id_utilisateur]);
    return envoyerSucces(res, { message: 'Notification marquée comme lue.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = routeur;
