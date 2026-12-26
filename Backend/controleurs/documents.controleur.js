const path = require('path');
const fs = require('fs');
const { pool } = require('../configuration/base_de_donnees');
const documentsModele = require('../modeles/documents.modele');
const { supprimerFichierPhysique } = require('../utilitaires/gestion_fichiers');
const { envoyerSucces, envoyerErreur } = require('../utilitaires/reponse');

const TYPES_DOCUMENTS_VALIDES = [
  'livre_numerique', 'cv', 'lettre_demande', 'lettre_recommandation', 'carte_etudiant',
  'attestation_frequentation', 'document_administratif',
  'rapport_quotidien', 'rapport_hebdomadaire', 'rapport_mensuel',
  'rapport_final', 'document_mouvement', 'document_evaluation', 'autre'
];

const STATUTS_DOCUMENTS_VALIDES = ['depose', 'valide', 'refuse', 'remplace'];

async function televerser(req, res, next) {
  try {
    if (!req.file) {
      return envoyerErreur(res, {
        statut: 400,
        code: 'FICHIER_MANQUANT',
        message: 'Veuillez joindre un fichier valide dans le champ "fichier".'
      });
    }

    const typeDocument = req.body.type_document || 'autre';
    if (!TYPES_DOCUMENTS_VALIDES.includes(typeDocument)) {
      supprimerFichierPhysique(`serveur/fichiers_televerses/${req.sousDossierTeleversement}/${req.file.filename}`);
      return envoyerErreur(res, {
        statut: 400,
        code: 'TYPE_DOCUMENT_INVALIDE',
        message: 'Le type de document indiqué est invalide.'
      });
    }

    const extension = path.extname(req.file.originalname).toLowerCase().replace(/^\./, '');
    const sousDossier = req.sousDossierTeleversement || 'autres';
    const cheminRelatif = `serveur/fichiers_televerses/${sousDossier}/${req.file.filename}`;

    const document = await documentsModele.creerDocument({
      id_utilisateur: req.utilisateur.id_utilisateur,
      id_demande: req.body.id_demande ? Number(req.body.id_demande) : null,
      id_stage: req.body.id_stage ? Number(req.body.id_stage) : null,
      id_mouvement: req.body.id_mouvement ? Number(req.body.id_mouvement) : null,
      id_activite: req.body.id_activite ? Number(req.body.id_activite) : null,
      type_document: typeDocument,
      nom_fichier: req.file.originalname,
      chemin_fichier: cheminRelatif,
      extension,
      taille: req.file.size,
      description: req.body.description || null
    });

    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, id_enregistrement, description, nouvelles_valeurs)
       VALUES (?, 'TELEVERSEMENT_DOCUMENT', 'documents', ?, ?, ?)`,
      [
        req.utilisateur.id_utilisateur,
        document.id_document,
        `Téléversement du document ${document.nom_fichier} (${document.type_document})`,
        JSON.stringify({ nom_fichier: document.nom_fichier, type_document: document.type_document })
      ]
    );

    return envoyerSucces(res, {
      statut: 201,
      message: 'Document téléversé avec succès.',
      donnees: document
    });
  } catch (err) {
    if (req.file && req.sousDossierTeleversement) {
      supprimerFichierPhysique(`serveur/fichiers_televerses/${req.sousDossierTeleversement}/${req.file.filename}`);
    }
    return next(err);
  }
}

async function lister(req, res, next) {
  try {
    const estStagiaire = req.utilisateur.role === 'stagiaire';
    const documents = await documentsModele.listerDocuments({
      idUtilisateur: estStagiaire ? req.utilisateur.id_utilisateur : (req.query.id_utilisateur || null),
      idDemande: req.query.id_demande || null,
      idStage: req.query.id_stage || null,
      idMouvement: req.query.id_mouvement || null,
      idActivite: req.query.id_activite || null,
      typeDocument: req.query.type_document || null,
      recherche: req.query.recherche || null
    });

    return envoyerSucces(res, {
      message: 'Liste des documents récupérée.',
      donnees: documents
    });
  } catch (err) {
    return next(err);
  }
}

function resoudreCheminDocument(cheminStocke = '') {
  const propre = String(cheminStocke || '').replace(/^[/\\]+/, '');
  const candidats = [
    path.resolve(__dirname, '../..', propre),
    path.resolve(__dirname, '../..', propre.replace(/^serveur[/\\]/i, '')),
    path.resolve(__dirname, '../..', 'fichiers_televerses', propre.replace(/^(serveur[/\\])?fichiers_televerses[/\\]/i, ''))
  ];
  for (const cand of candidats) {
    if (fs.existsSync(cand)) return cand;
  }
  return candidats[0];
}

async function obtenirOuTelecharger(req, res, next) {
  try {
    const document = await documentsModele.trouverParId(Number(req.params.id));
    if (!document) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'DOCUMENT_INTROUVABLE',
        message: 'Document introuvable.'
      });
    }

    if (req.utilisateur.role === 'stagiaire') {
      const estProprietaire = Number(document.id_utilisateur) === Number(req.utilisateur.id_utilisateur);
      const estLieDossier = Boolean(document.id_demande || document.id_stage || document.id_mouvement);
      if (!estProprietaire && !estLieDossier) {
        return envoyerErreur(res, {
          statut: 403,
          code: 'ACCES_INTERDIT',
          message: 'Vous ne pouvez consulter que vos propres documents.'
        });
      }
    }

    if (req.query.telecharger === '1') {
      const cheminAbsolu = resoudreCheminDocument(document.chemin_fichier);
      if (!fs.existsSync(cheminAbsolu)) {
        return envoyerErreur(res, {
          statut: 404,
          code: 'FICHIER_DISQUE_ABSENT',
          message: 'Le fichier physique est introuvable sur le serveur.'
        });
      }
      if (req.query.inline === '1') {
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(document.nom_fichier || 'document')}"`);
        return res.sendFile(cheminAbsolu);
      }
      return res.download(cheminAbsolu, document.nom_fichier);
    }

    return envoyerSucces(res, {
      message: 'Métadonnées du document récupérées.',
      donnees: document
    });
  } catch (err) {
    return next(err);
  }
}

async function modifierStatut(req, res, next) {
  try {
    const id = Number(req.params.id);
    const statut = String(req.body?.statut || '').trim();
    if (!STATUTS_DOCUMENTS_VALIDES.includes(statut)) {
      return envoyerErreur(res, {
        statut: 400,
        code: 'STATUT_INVALIDE',
        message: 'Le statut du document est invalide.'
      });
    }

    const existant = await documentsModele.trouverParId(id);
    if (!existant) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'DOCUMENT_INTROUVABLE',
        message: 'Document introuvable.'
      });
    }

    const description = typeof req.body?.description === 'string' && req.body.description.trim()
      ? req.body.description.trim().slice(0, 255)
      : undefined;

    const misAJour = await documentsModele.modifierStatutDocument(id, { statut, description });

    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, id_enregistrement, description, anciennes_valeurs, nouvelles_valeurs)
       VALUES (?, 'STATUT_DOCUMENT', 'documents', ?, ?, ?, ?)`,
      [
        req.utilisateur.id_utilisateur,
        id,
        `Mise à jour du statut du document ${existant.nom_fichier} -> ${statut}`,
        JSON.stringify({ statut: existant.statut }),
        JSON.stringify({ statut })
      ]
    );

    return envoyerSucces(res, {
      message: 'Statut du document mis à jour.',
      donnees: misAJour
    });
  } catch (err) {
    return next(err);
  }
}

async function supprimer(req, res, next) {
  try {
    const document = await documentsModele.trouverParId(Number(req.params.id));
    if (!document) {
      return envoyerErreur(res, {
        statut: 404,
        code: 'DOCUMENT_INTROUVABLE',
        message: 'Document introuvable.'
      });
    }

    const estProprietaire = document.id_utilisateur === req.utilisateur.id_utilisateur;
    const estGestionnaire = ['admin', 'responsable_stage'].includes(req.utilisateur.role);

    if (!estProprietaire && !estGestionnaire) {
      return envoyerErreur(res, {
        statut: 403,
        code: 'ACCES_INTERDIT',
        message: 'Vous ne pouvez pas supprimer ce document.'
      });
    }

    await documentsModele.supprimerDocument(document.id_document);
    supprimerFichierPhysique(document.chemin_fichier);

    await pool.query(
      `INSERT INTO historique_actions
       (id_utilisateur, type_action, table_concernee, id_enregistrement, description, anciennes_valeurs)
       VALUES (?, 'SUPPRESSION_DOCUMENT', 'documents', ?, ?, ?)`,
      [
        req.utilisateur.id_utilisateur,
        document.id_document,
        `Suppression du document ${document.nom_fichier}`,
        JSON.stringify({ nom_fichier: document.nom_fichier, type_document: document.type_document })
      ]
    );

    return envoyerSucces(res, {
      message: 'Document supprimé avec succès.'
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  televerser,
  lister,
  obtenirOuTelecharger,
  modifierStatut,
  supprimer
};
