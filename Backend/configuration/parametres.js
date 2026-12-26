const path = require('path');
const dotenv = require('dotenv');

// Charge le fichier .env situé à la racine du projet (gestion-stagiaires/.env)
dotenv.config({
  path: path.resolve(__dirname, '../../.env')
});

const extensionsBrutes = process.env.UPLOAD_ALLOWED_EXTENSIONS || 'pdf,epub,mobi,azw,azw3,fb2,djvu,cbz,cbr,doc,docx,txt,rtf,odt,jpg,jpeg,png,webp';
const extensionsAutorisees = extensionsBrutes
  .split(',')
  .map((ext) => ext.trim().toLowerCase().replace(/^\./, ''))
  .filter(Boolean);

const parametres = {
  app: {
    port: Number(process.env.APP_PORT) || 3000,
    env: process.env.NODE_ENV || 'development'
  },
  bdd: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    database: process.env.DB_NAME || 'gestion_stagiaires',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'cle_temporaire_developpement_a_remplacer',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  },
  fichiers: {
    tailleMaxMo: Number(process.env.UPLOAD_MAX_SIZE_MB) || 50,
    tailleMaxOctets: (Number(process.env.UPLOAD_MAX_SIZE_MB) || 50) * 1024 * 1024,
    extensionsAutorisees,
    dossierBase: path.resolve(
      __dirname,
      '../..',
      process.env.UPLOAD_DIR || 'serveur/fichiers_televerses'
    )
  }
};

module.exports = parametres;