const fs = require('fs');
const path = require('path');
const parametres = require('../configuration/parametres');

const SOUS_DOSSIERS_AUTORISES = ['demandes', 'stagiaires', 'rapports', 'autres'];

const CORRESPONDANCES_MIME = {
  pdf: ['application/pdf'],
  epub: ['application/epub+zip', 'application/octet-stream'],
  mobi: ['application/x-mobipocket-ebook', 'application/octet-stream'],
  azw: ['application/vnd.amazon.ebook', 'application/octet-stream'],
  azw3: ['application/vnd.amazon.ebook', 'application/x-mobi8-ebook', 'application/octet-stream'],
  fb2: ['application/x-fictionbook+xml', 'application/xml', 'text/xml', 'application/octet-stream'],
  djvu: ['image/vnd.djvu', 'application/octet-stream'],
  cbz: ['application/vnd.comicbook+zip', 'application/zip', 'application/x-cbz', 'application/octet-stream'],
  cbr: ['application/vnd.comicbook-rar', 'application/x-rar-compressed', 'application/x-cbr', 'application/octet-stream'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/octet-stream'],
  txt: ['text/plain'],
  rtf: ['application/rtf', 'text/rtf'],
  odt: ['application/vnd.oasis.opendocument.text', 'application/octet-stream'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  png: ['image/png'],
  webp: ['image/webp']
};

function assurerDossiersTeleversement() {
  for (const sousDossier of SOUS_DOSSIERS_AUTORISES) {
    const cheminComplet = path.join(parametres.fichiers.dossierBase, sousDossier);
    fs.mkdirSync(cheminComplet, { recursive: true });
  }
}

function determinerSousDossier(typeDocument = '') {
  if (['cv', 'lettre_demande', 'lettre_recommandation', 'carte_etudiant', 'attestation_frequentation'].includes(typeDocument)) {
    return 'demandes';
  }
  if (['rapport_quotidien', 'rapport_hebdomadaire', 'rapport_mensuel', 'rapport_final'].includes(typeDocument)) {
    return 'rapports';
  }
  if (['document_administratif', 'document_mouvement', 'document_evaluation'].includes(typeDocument)) {
    return 'stagiaires';
  }
  return 'autres';
}

function verifierFichierAutorise(nomOriginal, typeMime) {
  const extension = path.extname(nomOriginal || '').toLowerCase().replace(/^\./, '');
  if (!extension || !parametres.fichiers.extensionsAutorisees.includes(extension)) {
    return {
      valide: false,
      raison: `Extension de fichier non autorisée (.${extension || 'inconnue'}). Extensions permises : ${parametres.fichiers.extensionsAutorisees.join(', ')}.`
    };
  }

  const mimesPermis = CORRESPONDANCES_MIME[extension];
  if (mimesPermis && !mimesPermis.includes(typeMime)) {
    return {
      valide: false,
      raison: `Le type MIME (${typeMime}) ne correspond pas à l'extension .${extension}.`
    };
  }

  return { valide: true, extension };
}

function supprimerFichierPhysique(cheminRelatif) {
  if (!cheminRelatif) return;
  const propre = String(cheminRelatif).replace(/^[/\\]+/, '');
  const candidats = [
    path.resolve(__dirname, '../..', propre),
    path.resolve(__dirname, '../..', propre.replace(/^serveur[/\\]/i, ''))
  ];
  for (const cheminAbsolu of candidats) {
    if (fs.existsSync(cheminAbsolu)) {
      fs.unlinkSync(cheminAbsolu);
      break;
    }
  }
}

module.exports = {
  SOUS_DOSSIERS_AUTORISES,
  assurerDossiersTeleversement,
  determinerSousDossier,
  verifierFichierAutorise,
  supprimerFichierPhysique
};