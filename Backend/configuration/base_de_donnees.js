const mysql = require('mysql2/promise');
const parametres = require('./parametres');

const pool = mysql.createPool({
  host: parametres.bdd.host,
  port: parametres.bdd.port,
  user: parametres.bdd.user,
  password: parametres.bdd.password,
  database: parametres.bdd.database,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true
});

/**
 * Teste la connexion à MySQL et force l'encodage utf8mb4 sur la session.
 */
async function testerConnexion() {
  const connexion = await pool.getConnection();
  try {
    await connexion.query('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci');
    const [lignes] = await connexion.query('SELECT DATABASE() AS base_active, 1 AS ok');
    return lignes[0];
  } finally {
    connexion.release();
  }
}

module.exports = {
  pool,
  testerConnexion
};