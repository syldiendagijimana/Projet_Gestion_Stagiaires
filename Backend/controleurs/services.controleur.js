const { pool } = require('../configuration/base_de_donnees');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

async function lister(req, res, next) {
  try {
    const [lignes] = await pool.query(
      'SELECT * FROM services ORDER BY nom_service ASC, id_service ASC'
    );
    return envoyerSucces(res, {
      message: 'Liste des services récupérée.',
      donnees: lignes
    });
  } catch (err) {
    return next(err);
  }
}

async function creer(req, res, next) {
  try {
    const { code_service, nom_service, description, localisation, responsable_service, statut } = req.body;
    const [resultat] = await pool.query(
      `INSERT INTO services (code_service, nom_service, description, localisation, responsable_service, statut)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        code_service,
        nom_service,
        description || null,
        localisation || null,
        responsable_service || null,
        statut || 'actif'
      ]
    );
    const [lignes] = await pool.query('SELECT * FROM services WHERE id_service = ? LIMIT 1', [resultat.insertId]);
    return envoyerSucces(res, {
      statut: 201,
      message: 'Service créé avec succès.',
      donnees: lignes[0] || { id_service: resultat.insertId }
    });
  } catch (err) {
    return next(err);
  }
}

async function modifier(req, res, next) {
  try {
    const id = Number(req.params.id);
    const champs = ['code_service', 'nom_service', 'description', 'localisation', 'responsable_service', 'statut'];
    const sets = [];
    const vals = [];
    for (const c of champs) {
      if (Object.prototype.hasOwnProperty.call(req.body, c)) {
        sets.push(`${c} = ?`);
        vals.push(req.body[c]);
      }
    }
    if (sets.length > 0) {
      vals.push(id);
      await pool.query(`UPDATE services SET ${sets.join(', ')} WHERE id_service = ?`, vals);
    }
    const [lignes] = await pool.query('SELECT * FROM services WHERE id_service = ? LIMIT 1', [id]);
    if (!lignes.length) {
      return envoyerErreur(res, { statut: 404, code: 'SERVICE_INTROUVABLE', message: 'Service introuvable.' });
    }
    return envoyerSucces(res, {
      message: 'Service mis à jour.',
      donnees: lignes[0]
    });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [resSql] = await pool.query('DELETE FROM services WHERE id_service = ?', [id]);
    if (!resSql.affectedRows) {
      return envoyerErreur(res, { statut: 404, code: 'SERVICE_INTROUVABLE', message: 'Service introuvable.' });
    }
    return envoyerSucces(res, {
      message: 'Service supprimé.'
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  lister,
  creer,
  modifier,
  supprimer
};
