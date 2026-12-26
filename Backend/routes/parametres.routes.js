const express = require('express');
const { body, param } = require('express-validator');
const { pool } = require('../configuration/base_de_donnees');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const autoriserRoles = require('../intergiciels/roles.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

const routeur = express.Router();
routeur.use(verifierAuthentification);

async function journaliserHistorique(idUtilisateur, typeAction, description, anciennesValeurs, nouvellesValeurs, idEnregistrement = null) {
  try {
    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, id_enregistrement, description, anciennes_valeurs, nouvelles_valeurs)
       VALUES (?, ?, 'parametres', ?, ?, ?, ?)`,
      [
        idUtilisateur || null,
        typeAction,
        idEnregistrement,
        description,
        anciennesValeurs ? JSON.stringify(anciennesValeurs) : null,
        nouvellesValeurs ? JSON.stringify(nouvellesValeurs) : null
      ]
    );
  } catch (_) {}
}

routeur.get('/', async (req, res, next) => {
  try {
    const idUser = req.utilisateur && req.utilisateur.id_utilisateur ? Number(req.utilisateur.id_utilisateur) : null;
    const { categorie, portee, recherche } = req.query || {};

    const conditions = ['(p.id_utilisateur IS NULL' + (idUser ? ' OR p.id_utilisateur = ?' : '') + ')'];
    const params = idUser ? [idUser] : [];

    if (categorie && String(categorie).trim() && String(categorie).toLowerCase() !== 'toutes') {
      conditions.push('LOWER(p.categorie) = LOWER(?)');
      params.push(String(categorie).trim());
    }

    if (portee === 'global' || portee === '0') {
      conditions.push('p.portee = 0');
    } else if (portee === 'utilisateur' || portee === 'user') {
      conditions.push('p.portee > 0');
    }

    if (recherche && String(recherche).trim()) {
      const motif = '%' + String(recherche).trim() + '%';
      conditions.push('(p.cle_parametre LIKE ? OR p.valeur_parametre LIKE ? OR p.description LIKE ? OR p.categorie LIKE ?)');
      params.push(motif, motif, motif, motif);
    }

    const sql = `
      SELECT p.id_parametre, p.id_utilisateur, p.categorie, p.cle_parametre,
             p.valeur_parametre, p.description, p.date_modification, p.portee
      FROM parametres p
      WHERE ${conditions.join(' AND ')}
      ORDER BY p.categorie ASC, p.cle_parametre ASC, p.id_parametre DESC
    `;

    const [lignes] = await pool.query(sql, params);
    return envoyerSucces(res, { message: 'Paramètres récupérés.', donnees: lignes });
  } catch (err) {
    console.error("[ERREUR /api/parametres]", err && err.message ? err.message : err);
      return envoyerErreur(res, { statut: 500, code: "ERREUR_PARAMETRES", message: "Erreur interne lors du traitement des paramètres." });
  }
});

routeur.post(
  '/',
  [
    body('categorie').trim().notEmpty().withMessage('La catégorie est obligatoire.'),
    body('cle_parametre').trim().notEmpty().withMessage('La clé du paramètre est obligatoire.'),
    body('valeur_parametre').optional({ nullable: true })
  ],
  validerRequete,
  async (req, res, next) => {
    try {
      const idUserCourant = req.utilisateur && req.utilisateur.id_utilisateur ? Number(req.utilisateur.id_utilisateur) : null;
      const estGlobal = req.body.portee === 'global' || req.body.portee === 0 || req.body.portee === '0' || req.body.id_utilisateur === null;
      const cibleUtilisateur = estGlobal ? null : (req.body.id_utilisateur ? Number(req.body.id_utilisateur) : idUserCourant);

      if (estGlobal && req.utilisateur && String(req.utilisateur.role || '').toLowerCase() !== 'admin') {
        return envoyerErreur(res, { statut: 403, code: 'ACCES_REFUSE', message: 'Seul un administrateur peut créer un paramètre global.' });
      }

      const categorie = String(req.body.categorie).trim();
      const cleParametre = String(req.body.cle_parametre).trim();
      const valeurParametre = req.body.valeur_parametre === undefined || req.body.valeur_parametre === null
        ? ''
        : String(req.body.valeur_parametre);
      const description = req.body.description ? String(req.body.description).trim() : null;

      const [resultat] = await pool.query(
        `INSERT INTO parametres (id_utilisateur, categorie, cle_parametre, valeur_parametre, description)
         VALUES (?, ?, ?, ?, ?)`,
        [cibleUtilisateur, categorie, cleParametre, valeurParametre, description]
      );

      const nouvelId = resultat.insertId;
      await journaliserHistorique(
        idUserCourant,
        'CREATION_PARAMETRE',
        `Création du paramètre ${cleParametre} (${categorie})`,
        null,
        { id_parametre: nouvelId, categorie, cle_parametre: cleParametre, valeur_parametre: valeurParametre, portee: cibleUtilisateur ? cibleUtilisateur : 0 },
        nouvelId
      );

      const [lignes] = await pool.query('SELECT * FROM parametres WHERE id_parametre = ? LIMIT 1', [nouvelId]);
      return envoyerSucces(res, { message: 'Paramètre créé.', donnees: lignes[0] }, 201);
    } catch (err) {
      console.error("[ERREUR /api/parametres]", err && err.message ? err.message : err);
      return envoyerErreur(res, { statut: 500, code: "ERREUR_PARAMETRES", message: "Erreur interne lors du traitement des paramètres." });
    }
  }
);

routeur.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('Identifiant de paramètre invalide.'),
    body('cle_parametre').optional().trim().notEmpty(),
    body('categorie').optional().trim().notEmpty(),
    body('valeur_parametre').optional({ nullable: true })
  ],
  validerRequete,
  async (req, res, next) => {
    try {
      const idParam = Number(req.params.id);
      const idUserCourant = req.utilisateur && req.utilisateur.id_utilisateur ? Number(req.utilisateur.id_utilisateur) : null;
      const [existantes] = await pool.query('SELECT * FROM parametres WHERE id_parametre = ? LIMIT 1', [idParam]);
      const courante = existantes[0];

      if (!courante) {
        return envoyerErreur(res, { statut: 404, code: 'PARAMETRE_INTROUVABLE', message: 'Paramètre introuvable.' });
      }

      if (courante.id_utilisateur === null && req.utilisateur && String(req.utilisateur.role || '').toLowerCase() !== 'admin') {
        return envoyerErreur(res, { statut: 403, code: 'ACCES_REFUSE', message: 'Seul un administrateur peut modifier un paramètre global.' });
      }

      const categorie = req.body.categorie !== undefined ? String(req.body.categorie).trim() : courante.categorie;
      const cleParametre = req.body.cle_parametre !== undefined ? String(req.body.cle_parametre).trim() : courante.cle_parametre;
      const valeurParametre = req.body.valeur_parametre !== undefined
        ? (req.body.valeur_parametre === null ? '' : String(req.body.valeur_parametre))
        : (req.body.valeur !== undefined ? String(req.body.valeur) : courante.valeur_parametre);
      const description = req.body.description !== undefined
        ? (req.body.description === null ? null : String(req.body.description).trim())
        : courante.description;

      await pool.query(
        `UPDATE parametres
         SET categorie = ?, cle_parametre = ?, valeur_parametre = ?, description = ?
         WHERE id_parametre = ?`,
        [categorie, cleParametre, valeurParametre, description, idParam]
      );

      await journaliserHistorique(
        idUserCourant,
        'MODIFICATION_PARAMETRE',
        `Modification du paramètre ${cleParametre}`,
        {
          categorie: courante.categorie,
          cle_parametre: courante.cle_parametre,
          valeur_parametre: courante.valeur_parametre,
          description: courante.description
        },
        {
          categorie,
          cle_parametre: cleParametre,
          valeur_parametre: valeurParametre,
          description
        },
        idParam
      );

      const [lignes] = await pool.query('SELECT * FROM parametres WHERE id_parametre = ? LIMIT 1', [idParam]);
      return envoyerSucces(res, { message: 'Paramètre mis à jour.', donnees: lignes[0] });
    } catch (err) {
      console.error("[ERREUR /api/parametres]", err && err.message ? err.message : err);
      return envoyerErreur(res, { statut: 500, code: "ERREUR_PARAMETRES", message: "Erreur interne lors du traitement des paramètres." });
    }
  }
);

routeur.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Identifiant de paramètre invalide.')],
  validerRequete,
  async (req, res, next) => {
    try {
      const idParam = Number(req.params.id);
      const idUserCourant = req.utilisateur && req.utilisateur.id_utilisateur ? Number(req.utilisateur.id_utilisateur) : null;
      const [existantes] = await pool.query('SELECT * FROM parametres WHERE id_parametre = ? LIMIT 1', [idParam]);
      const courante = existantes[0];

      if (!courante) {
        return envoyerErreur(res, { statut: 404, code: 'PARAMETRE_INTROUVABLE', message: 'Paramètre introuvable.' });
      }

      if (courante.id_utilisateur === null && req.utilisateur && String(req.utilisateur.role || '').toLowerCase() !== 'admin') {
        return envoyerErreur(res, { statut: 403, code: 'ACCES_REFUSE', message: 'Seul un administrateur peut supprimer un paramètre global.' });
      }

      await pool.query('DELETE FROM parametres WHERE id_parametre = ?', [idParam]);

      await journaliserHistorique(
        idUserCourant,
        'SUPPRESSION_PARAMETRE',
        `Suppression du paramètre ${courante.cle_parametre}`,
        {
          id_parametre: courante.id_parametre,
          categorie: courante.categorie,
          cle_parametre: courante.cle_parametre,
          valeur_parametre: courante.valeur_parametre
        },
        null,
        idParam
      );

      return envoyerSucces(res, { message: 'Paramètre supprimé.', donnees: { id_parametre: idParam } });
    } catch (err) {
      console.error("[ERREUR /api/parametres]", err && err.message ? err.message : err);
      return envoyerErreur(res, { statut: 500, code: "ERREUR_PARAMETRES", message: "Erreur interne lors du traitement des paramètres." });
    }
  }
);

module.exports = routeur;
