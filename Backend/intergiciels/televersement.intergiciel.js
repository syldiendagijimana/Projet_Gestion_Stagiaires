const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const parametres = require('../configuration/parametres');
const {
  assurerDossiersTeleversement,
  determinerSousDossier,
  verifierFichierAutorise
} = require('../utilitaires/gestion_fichiers');

assurerDossiersTeleversement();

const stockage = multer.diskStorage({
  destination(req, file, cb) {
    const sousDossier = determinerSousDossier(req.body?.type_document);
    req.sousDossierTeleversement = sousDossier;
    cb(null, path.join(parametres.fichiers.dossierBase, sousDossier));
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const identifiantUnique = `${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    cb(null, `${identifiantUnique}${ext}`);
  }
});

function filtreFichier(req, file, cb) {
  const verification = verifierFichierAutorise(file.originalname, file.mimetype);
  if (!verification.valide) {
    const err = new Error(verification.raison);
    err.statut = 400;
    err.code = 'FICHIER_NON_AUTORISE';
    return cb(err, false);
  }
  return cb(null, true);
}

const televersementUnique = multer({
  storage: stockage,
  limits: {
    fileSize: parametres.fichiers.tailleMaxOctets,
    files: 1
  },
  fileFilter: filtreFichier
}).single('fichier');

module.exports = {
  televersementUnique
};