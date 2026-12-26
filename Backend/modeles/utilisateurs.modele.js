const { pool } = require('../configuration/base_de_donnees');

const COLONNES_PUBLIQUES = `
  id_utilisateur, nom, prenom, email, telephone, role, photo,
  adresse, ville_province, sexe, date_naissance, statut_compte,
  derniere_connexion, date_creation
`;

async function listerUtilisateurs({ role = null, statut_compte = null, recherche = null } = {}) {
  const conditions = [];
  const valeurs = [];

  if (role) {
    conditions.push('role = ?');
    valeurs.push(role);
  }
  if (statut_compte) {
    conditions.push('statut_compte = ?');
    valeurs.push(statut_compte);
  }
  if (recherche) {
    conditions.push('(nom LIKE ? OR prenom LIKE ? OR email LIKE ? OR telephone LIKE ?)');
    const motif = `%${recherche}%`;
    valeurs.push(motif, motif, motif, motif);
  }

  const clauseWhere = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [lignes] = await pool.query(
    `SELECT ${COLONNES_PUBLIQUES}
     FROM utilisateurs
     ${clauseWhere}
     ORDER BY date_creation DESC, id_utilisateur DESC`,
    valeurs
  );
  return lignes;
}

async function trouverParId(idUtilisateur) {
  const [lignes] = await pool.query(
    `SELECT ${COLONNES_PUBLIQUES}
     FROM utilisateurs
     WHERE id_utilisateur = ?
     LIMIT 1`,
    [idUtilisateur]
  );
  return lignes[0] || null;
}

async function trouverParEmail(email) {
  const [lignes] = await pool.query(
    `SELECT ${COLONNES_PUBLIQUES}
     FROM utilisateurs
     WHERE email = ?
     LIMIT 1`,
    [email]
  );
  return lignes[0] || null;
}

async function creerUtilisateur(donnees) {
  const [resultat] = await pool.query(
    `INSERT INTO utilisateurs
     (nom, prenom, email, telephone, mot_de_passe, role, adresse, ville_province, sexe, date_naissance, statut_compte)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      donnees.nom,
      donnees.prenom,
      donnees.email,
      donnees.telephone || null,
      donnees.mot_de_passe_hash,
      donnees.role,
      donnees.adresse || null,
      donnees.ville_province || null,
      donnees.sexe || null,
      donnees.date_naissance || null,
      donnees.statut_compte || 'actif'
    ]
  );
  return trouverParId(resultat.insertId);
}

async function mettreAJourUtilisateur(idUtilisateur, champs) {
  const cles = Object.keys(champs);
  if (cles.length === 0) {
    return trouverParId(idUtilisateur);
  }

  const affectations = cles.map((cle) => `${cle} = ?`).join(', ');
  const valeurs = [...cles.map((cle) => champs[cle]), idUtilisateur];

  await pool.query(
    `UPDATE utilisateurs SET ${affectations} WHERE id_utilisateur = ?`,
    valeurs
  );
  return trouverParId(idUtilisateur);
}

async function supprimerUtilisateur(idUtilisateur) {
  const idNum = Number(idUtilisateur);
  if (!Number.isInteger(idNum) || idNum <= 0) return false;

  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();

    const colonnesCibles = new Set([
      "id_utilisateur",
      "id_stagiaire",
      "id_encadreur",
      "id_demandeur",
      "cree_par",
      "modifie_par"
    ]);

    const [refs] = await connexion.query(
      `SELECT DISTINCT TABLE_NAME, COLUMN_NAME
       FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND REFERENCED_TABLE_NAME = 'utilisateurs'
         AND REFERENCED_COLUMN_NAME = 'id_utilisateur'`
    );

    const [candidatsCols] = await connexion.query(
      `SELECT DISTINCT TABLE_NAME, COLUMN_NAME, IS_NULLABLE
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME <> 'utilisateurs'
         AND COLUMN_NAME IN ('id_utilisateur', 'id_stagiaire', 'id_encadreur', 'id_demandeur', 'cree_par', 'modifie_par')`
    );

    const paires = new Map();
    for (const c of candidatsCols) {
      const t = String(c.TABLE_NAME || "").replace(/[^a-zA-Z0-9_]/g, "");
      const col = String(c.COLUMN_NAME || "").replace(/[^a-zA-Z0-9_]/g, "");
      if (!t || !col || t === "utilisateurs" || !colonnesCibles.has(col)) continue;
      paires.set(`${t}.${col}`, {
        table: t,
        colonne: col,
        estNullable: String(c.IS_NULLABLE).toUpperCase() === "YES"
      });
    }

    for (const ref of refs) {
      const t = String(ref.TABLE_NAME || "").replace(/[^a-zA-Z0-9_]/g, "");
      const col = String(ref.COLUMN_NAME || "").replace(/[^a-zA-Z0-9_]/g, "");
      if (!t || !col || t === "utilisateurs") continue;
      const existante = paires.get(`${t}.${col}`);
      if (!existante) {
        paires.set(`${t}.${col}`, { table: t, colonne: col, estNullable: false });
      }
    }

    const tablesSupprimees = new Set();

    for (let passe = 0; passe < 8; passe++) {
      let progression = false;

      for (const { table, colonne, estNullable } of paires.values()) {
        if (estNullable && !tablesSupprimees.has(table)) {
          try {
            await connexion.query(
              `UPDATE \`${table}\` SET \`${colonne}\` = NULL WHERE \`${colonne}\` = ?`,
              [idNum]
            );
            continue;
          } catch (_) {}
        }

        try {
          const [delRes] = await connexion.query(
            `DELETE FROM \`${table}\` WHERE \`${colonne}\` = ?`,
            [idNum]
          );
          if (delRes.affectedRows > 0) {
            progression = true;
            tablesSupprimees.add(table);
          }
        } catch (err) {
          if (err && (err.code === "ER_ROW_IS_REFERENCED_2" || err.errno === 1451)) {
            // Tenter d'abord de nettoyer les tables referencant cette table parente
            const [enfants] = await connexion.query(
              `SELECT DISTINCT TABLE_NAME, COLUMN_NAME
               FROM information_schema.KEY_COLUMN_USAGE
               WHERE TABLE_SCHEMA = DATABASE()
                 AND REFERENCED_TABLE_NAME = ?`,
              [table]
            );
            for (const enf of enfants) {
              const et = String(enf.TABLE_NAME || "").replace(/[^a-zA-Z0-9_]/g, "");
              const ecol = String(enf.COLUMN_NAME || "").replace(/[^a-zA-Z0-9_]/g, "");
              if (!et || !ecol) continue;
              await connexion.query(
                `DELETE FROM \`${et}\`
                 WHERE \`${ecol}\` IN (SELECT id FROM (SELECT \`${ecol}\` AS id FROM \`${et}\`) AS sub)
                   AND \`${ecol}\` IN (
                     SELECT id_parent FROM (
                       SELECT DISTINCT 1
                     ) AS dummy
                   )`
              ).catch(() => {});
            }
          } else {
            throw err;
          }
        }
      }

      try {
        const [resultat] = await connexion.query(
          "DELETE FROM utilisateurs WHERE id_utilisateur = ?",
          [idNum]
        );
        await connexion.commit();
        return resultat.affectedRows > 0;
      } catch (err) {
        if (err && (err.code === "ER_ROW_IS_REFERENCED_2" || err.errno === 1451) && passe < 7) {
          progression = true;
          continue;
        }
        throw err;
      }

      if (!progression) break;
    }

    const [resultat] = await connexion.query(
      "DELETE FROM utilisateurs WHERE id_utilisateur = ?",
      [idNum]
    );
    await connexion.commit();
    return resultat.affectedRows > 0;
  } catch (err) {
    try {
      await connexion.rollback();
    } catch (_) {}
    throw err;
  } finally {
    connexion.release();
  }
}
module.exports = {
  listerUtilisateurs,
  trouverParId,
  trouverParEmail,
  creerUtilisateur,
  mettreAJourUtilisateur
,
  supprimerUtilisateur
};