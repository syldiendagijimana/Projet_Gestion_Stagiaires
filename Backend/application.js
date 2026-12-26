const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const parametres = require('./configuration/parametres');
const { testerConnexion } = require('./configuration/base_de_donnees');
const { envoyerSucces, envoyerErreur } = require('./utilitaires/reponse');
const authentificationRoutes = require('./routes/authentification.routes');
const utilisateursRoutes = require('./routes/utilisateurs.routes');
const servicesRoutes = require('./routes/services.routes');
const demandesStageRoutes = require('./routes/demandes_stage.routes');
const documentsRoutes = require('./routes/documents.routes');
const stagesRoutes = require('./routes/stages.routes');
const affectationsRoutes = require('./routes/affectations.routes');
const mouvementsRoutes = require('./routes/mouvements.routes');
const activitesRoutes = require('./routes/activites.routes');
const presencesRoutes = require('./routes/presences.routes');
const evaluationsRoutes = require('./routes/evaluations.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const historiqueRoutes = require('./routes/historique.routes');
const parametresRoutes = require('./routes/parametres.routes');
const statistiquesRoutes = require('./routes/statistiques.routes');
const routeIntrouvable = require('./intergiciels/route_introuvable.intergiciel');
const gestionErreurs = require('./intergiciels/erreurs.intergiciel');

const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use(express.static(path.join(__dirname, '..', 'client')));

app.get('/api/sante', async (req, res) => {
  try {
    const infoBdd = await testerConnexion();
    return envoyerSucces(res, {
      message: 'API opérationnelle et connectée à MySQL.',
      donnees: {
        application: 'Gestion des mouvements et du suivi des stagiaires',
        environnement: parametres.app.env,
        baseDeDonnees: infoBdd.base_active
      }
    });
  } catch (err) {
    return envoyerErreur(res, {
      statut: 503,
      code: 'BDD_INDISPONIBLE',
      message: 'Connexion à la base de données MySQL impossible.'
    });
  }
});

app.use('/api/auth', authentificationRoutes);
app.use('/api/utilisateurs', utilisateursRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/demandes', demandesStageRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/stages', stagesRoutes);
app.use('/api/affectations', affectationsRoutes);
app.use('/api/mouvements', mouvementsRoutes);
app.use('/api/activites', activitesRoutes);
app.use('/api/presences', presencesRoutes);
app.use('/api/evaluations', evaluationsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/historique', historiqueRoutes);
app.use('/api/parametres', parametresRoutes);
app.use('/api/statistiques', statistiquesRoutes);

app.use('/api', routeIntrouvable);

// Branchement global des notifications sur toutes les mutations (toutes pages / routes)
app.use((req, res, next) => {
  const methode = String(req.method || "").toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(methode)) return next();

  const urlOriginal = String(req.originalUrl || req.url || "");
  if (urlOriginal.includes("/notifications") || urlOriginal.includes("/authentification")) {
    return next();
  }

  res.on("finish", async () => {
    try {
      if (res.statusCode < 200 || res.statusCode >= 300) return;
      const { pool } = require("./configuration/base_de_donnees");
      const auteur = req.utilisateur || {};
      const idAuteur = auteur.id_utilisateur ? Number(auteur.id_utilisateur) : null;
      const roleAuteur = String(auteur.role || "").toLowerCase();
      const nomAuteur = [auteur.prenom, auteur.nom].filter(Boolean).join(" ").trim() || auteur.email || "Un utilisateur";

      let titre = "Mise à jour enregistrée";
      let message = `Action (${methode}) effectuée sur ${urlOriginal.split("?")[0]}`;
      let typeNotif = "info";
      let refType = null;

      if (urlOriginal.includes("/utilisateurs")) {
        refType = "utilisateur";
        typeNotif = "utilisateur";
        const cibleNom = [req.body && req.body.prenom, req.body && req.body.nom].filter(Boolean).join(" ").trim()
          || (req.body && (req.body.email || req.body.nom_utilisateur))
          || "";
        const cibleRole = req.body && req.body.role ? ` (rôle : ${req.body.role})` : "";
        if (methode === "POST") {
          titre = "Nouvel utilisateur créé";
          message = roleAuteur === "admin" || roleAuteur === "administrateur"
            ? `Un administrateur (${nomAuteur}) a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`
            : `${nomAuteur} a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`;
        } else if (methode === "PUT" || methode === "PATCH") {
          titre = "Utilisateur modifié";
          message = `${nomAuteur} a mis à jour les informations de l'utilisateur ${cibleNom || ""}.`;
        } else if (methode === "DELETE") {
          titre = "Utilisateur supprimé";
          message = `${nomAuteur} a supprimé un utilisateur.`;
        }
      } else if (urlOriginal.includes("/demandes")) {
        refType = "demande_stage";
        typeNotif = "demande";
        titre = "Demande de stage mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une demande de stage.`;
      } else if (urlOriginal.includes("/affectations")) {
        refType = "affectation";
        typeNotif = "affectation";
        titre = "Affectation mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une affectation.`;
      } else if (urlOriginal.includes("/mouvements")) {
        refType = "mouvement";
        typeNotif = "mouvement";
        titre = "Mouvement enregistré";
        message = `${nomAuteur} a effectué une action (${methode}) sur un mouvement.`;
      } else if (urlOriginal.includes("/activites")) {
        refType = "activite";
        typeNotif = "activite";
        titre = "Activité / rapport mis à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une activité ou un rapport.`;
      } else if (urlOriginal.includes("/presences")) {
        refType = "presence";
        typeNotif = "presence";
        titre = "Présence enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur les présences.`;
      } else if (urlOriginal.includes("/evaluations")) {
        refType = "evaluation";
        typeNotif = "evaluation";
        titre = "Évaluation enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur une évaluation.`;
      } else if (urlOriginal.includes("/parametres")) {
        refType = "parametre";
        typeNotif = "parametre";
        titre = "Paramètre modifié";
        message = `${nomAuteur} a modifié un paramètre (${methode}).`;
      }

      const [destinataires] = await pool.query(
        `SELECT id_utilisateur FROM utilisateurs
         WHERE (actif = 1 OR actif IS NULL)
           AND (LOWER(role) IN ('admin', 'administrateur', 'encadreur', 'coordinateur')
                OR (? IS NOT NULL AND id_utilisateur = ?))`,
        [idAuteur, idAuteur]
      );

      const ids = Array.from(new Set(
        (destinataires || []).map((u) => Number(u.id_utilisateur)).filter((n) => Number.isInteger(n) && n > 0)
      ));

      for (const idDest of ids) {
        await pool.query(
          `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, lu)
           VALUES (?, ?, ?, ?, ?, 0)`,
          [idDest, titre.slice(0, 200), message, typeNotif.slice(0, 50), refType]
        );
      }
    } catch (_) {}
  });

  return next();
});


// Branchement global des notifications sur toutes les mutations (toutes pages / routes)
app.use((req, res, next) => {
  const methode = String(req.method || "").toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(methode)) return next();

  const urlOriginal = String(req.originalUrl || req.url || "");
  if (urlOriginal.includes("/notifications") || urlOriginal.includes("/authentification")) {
    return next();
  }

  res.on("finish", async () => {
    try {
      if (res.statusCode < 200 || res.statusCode >= 300) return;
      const { pool } = require("./configuration/base_de_donnees");
      const auteur = req.utilisateur || {};
      const idAuteur = auteur.id_utilisateur ? Number(auteur.id_utilisateur) : null;
      const roleAuteur = String(auteur.role || "").toLowerCase();
      const nomAuteur = [auteur.prenom, auteur.nom].filter(Boolean).join(" ").trim() || auteur.email || "Un utilisateur";

      let titre = "Mise à jour enregistrée";
      let message = `Action (${methode}) effectuée sur ${urlOriginal.split("?")[0]}`;
      let typeNotif = "info";
      let refType = null;

      if (urlOriginal.includes("/utilisateurs")) {
        refType = "utilisateur";
        typeNotif = "utilisateur";
        const cibleNom = [req.body && req.body.prenom, req.body && req.body.nom].filter(Boolean).join(" ").trim()
          || (req.body && (req.body.email || req.body.nom_utilisateur))
          || "";
        const cibleRole = req.body && req.body.role ? ` (rôle : ${req.body.role})` : "";
        if (methode === "POST") {
          titre = "Nouvel utilisateur créé";
          message = roleAuteur === "admin" || roleAuteur === "administrateur"
            ? `Un administrateur (${nomAuteur}) a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`
            : `${nomAuteur} a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`;
        } else if (methode === "PUT" || methode === "PATCH") {
          titre = "Utilisateur modifié";
          message = `${nomAuteur} a mis à jour les informations de l'utilisateur ${cibleNom || ""}.`;
        } else if (methode === "DELETE") {
          titre = "Utilisateur supprimé";
          message = `${nomAuteur} a supprimé un utilisateur.`;
        }
      } else if (urlOriginal.includes("/demandes")) {
        refType = "demande_stage";
        typeNotif = "demande";
        titre = "Demande de stage mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une demande de stage.`;
      } else if (urlOriginal.includes("/affectations")) {
        refType = "affectation";
        typeNotif = "affectation";
        titre = "Affectation mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une affectation.`;
      } else if (urlOriginal.includes("/mouvements")) {
        refType = "mouvement";
        typeNotif = "mouvement";
        titre = "Mouvement enregistré";
        message = `${nomAuteur} a effectué une action (${methode}) sur un mouvement.`;
      } else if (urlOriginal.includes("/activites")) {
        refType = "activite";
        typeNotif = "activite";
        titre = "Activité / rapport mis à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une activité ou un rapport.`;
      } else if (urlOriginal.includes("/presences")) {
        refType = "presence";
        typeNotif = "presence";
        titre = "Présence enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur les présences.`;
      } else if (urlOriginal.includes("/evaluations")) {
        refType = "evaluation";
        typeNotif = "evaluation";
        titre = "Évaluation enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur une évaluation.`;
      } else if (urlOriginal.includes("/parametres")) {
        refType = "parametre";
        typeNotif = "parametre";
        titre = "Paramètre modifié";
        message = `${nomAuteur} a modifié un paramètre (${methode}).`;
      }

      const [destinataires] = await pool.query(
        `SELECT id_utilisateur FROM utilisateurs
         WHERE (actif = 1 OR actif IS NULL)
           AND (LOWER(role) IN ('admin', 'administrateur', 'encadreur', 'coordinateur')
                OR (? IS NOT NULL AND id_utilisateur = ?))`,
        [idAuteur, idAuteur]
      );

      const ids = Array.from(new Set(
        (destinataires || []).map((u) => Number(u.id_utilisateur)).filter((n) => Number.isInteger(n) && n > 0)
      ));

      for (const idDest of ids) {
        await pool.query(
          `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, lu)
           VALUES (?, ?, ?, ?, ?, 0)`,
          [idDest, titre.slice(0, 200), message, typeNotif.slice(0, 50), refType]
        );
      }
    } catch (_) {}
  });

  return next();
});


// Branchement global des notifications sur toutes les mutations (toutes pages / routes)
app.use((req, res, next) => {
  const methode = String(req.method || "").toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(methode)) return next();

  const urlOriginal = String(req.originalUrl || req.url || "");
  if (urlOriginal.includes("/notifications") || urlOriginal.includes("/authentification")) {
    return next();
  }

  res.on("finish", async () => {
    try {
      if (res.statusCode < 200 || res.statusCode >= 300) return;
      const { pool } = require("./configuration/base_de_donnees");
      const auteur = req.utilisateur || {};
      const idAuteur = auteur.id_utilisateur ? Number(auteur.id_utilisateur) : null;
      const roleAuteur = String(auteur.role || "").toLowerCase();
      const nomAuteur = [auteur.prenom, auteur.nom].filter(Boolean).join(" ").trim() || auteur.email || "Un utilisateur";

      let titre = "Mise à jour enregistrée";
      let message = `Action (${methode}) effectuée sur ${urlOriginal.split("?")[0]}`;
      let typeNotif = "info";
      let refType = null;

      if (urlOriginal.includes("/utilisateurs")) {
        refType = "utilisateur";
        typeNotif = "utilisateur";
        const cibleNom = [req.body && req.body.prenom, req.body && req.body.nom].filter(Boolean).join(" ").trim()
          || (req.body && (req.body.email || req.body.nom_utilisateur))
          || "";
        const cibleRole = req.body && req.body.role ? ` (rôle : ${req.body.role})` : "";
        if (methode === "POST") {
          titre = "Nouvel utilisateur créé";
          message = roleAuteur === "admin" || roleAuteur === "administrateur"
            ? `Un administrateur (${nomAuteur}) a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`
            : `${nomAuteur} a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`;
        } else if (methode === "PUT" || methode === "PATCH") {
          titre = "Utilisateur modifié";
          message = `${nomAuteur} a mis à jour les informations de l'utilisateur ${cibleNom || ""}.`;
        } else if (methode === "DELETE") {
          titre = "Utilisateur supprimé";
          message = `${nomAuteur} a supprimé un utilisateur.`;
        }
      } else if (urlOriginal.includes("/demandes")) {
        refType = "demande_stage";
        typeNotif = "demande";
        titre = "Demande de stage mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une demande de stage.`;
      } else if (urlOriginal.includes("/affectations")) {
        refType = "affectation";
        typeNotif = "affectation";
        titre = "Affectation mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une affectation.`;
      } else if (urlOriginal.includes("/mouvements")) {
        refType = "mouvement";
        typeNotif = "mouvement";
        titre = "Mouvement enregistré";
        message = `${nomAuteur} a effectué une action (${methode}) sur un mouvement.`;
      } else if (urlOriginal.includes("/activites")) {
        refType = "activite";
        typeNotif = "activite";
        titre = "Activité / rapport mis à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une activité ou un rapport.`;
      } else if (urlOriginal.includes("/presences")) {
        refType = "presence";
        typeNotif = "presence";
        titre = "Présence enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur les présences.`;
      } else if (urlOriginal.includes("/evaluations")) {
        refType = "evaluation";
        typeNotif = "evaluation";
        titre = "Évaluation enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur une évaluation.`;
      } else if (urlOriginal.includes("/parametres")) {
        refType = "parametre";
        typeNotif = "parametre";
        titre = "Paramètre modifié";
        message = `${nomAuteur} a modifié un paramètre (${methode}).`;
      }

      const [destinataires] = await pool.query(
        `SELECT id_utilisateur FROM utilisateurs
         WHERE (actif = 1 OR actif IS NULL)
           AND (LOWER(role) IN ('admin', 'administrateur', 'encadreur', 'coordinateur')
                OR (? IS NOT NULL AND id_utilisateur = ?))`,
        [idAuteur, idAuteur]
      );

      const ids = Array.from(new Set(
        (destinataires || []).map((u) => Number(u.id_utilisateur)).filter((n) => Number.isInteger(n) && n > 0)
      ));

      for (const idDest of ids) {
        await pool.query(
          `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, lu)
           VALUES (?, ?, ?, ?, ?, 0)`,
          [idDest, titre.slice(0, 200), message, typeNotif.slice(0, 50), refType]
        );
      }
    } catch (_) {}
  });

  return next();
});


// Branchement global des notifications sur toutes les mutations (toutes pages / routes)
app.use((req, res, next) => {
  const methode = String(req.method || "").toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(methode)) return next();

  const urlOriginal = String(req.originalUrl || req.url || "");
  if (urlOriginal.includes("/notifications") || urlOriginal.includes("/authentification")) {
    return next();
  }

  res.on("finish", async () => {
    try {
      if (res.statusCode < 200 || res.statusCode >= 300) return;
      const { pool } = require("./configuration/base_de_donnees");
      const auteur = req.utilisateur || {};
      const idAuteur = auteur.id_utilisateur ? Number(auteur.id_utilisateur) : null;
      const roleAuteur = String(auteur.role || "").toLowerCase();
      const nomAuteur = [auteur.prenom, auteur.nom].filter(Boolean).join(" ").trim() || auteur.email || "Un utilisateur";

      let titre = "Mise à jour enregistrée";
      let message = `Action (${methode}) effectuée sur ${urlOriginal.split("?")[0]}`;
      let typeNotif = "info";
      let refType = null;

      if (urlOriginal.includes("/utilisateurs")) {
        refType = "utilisateur";
        typeNotif = "utilisateur";
        const cibleNom = [req.body && req.body.prenom, req.body && req.body.nom].filter(Boolean).join(" ").trim()
          || (req.body && (req.body.email || req.body.nom_utilisateur))
          || "";
        const cibleRole = req.body && req.body.role ? ` (rôle : ${req.body.role})` : "";
        if (methode === "POST") {
          titre = "Nouvel utilisateur créé";
          message = roleAuteur === "admin" || roleAuteur === "administrateur"
            ? `Un administrateur (${nomAuteur}) a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`
            : `${nomAuteur} a créé l'utilisateur ${cibleNom || "nouveau compte"}${cibleRole}.`;
        } else if (methode === "PUT" || methode === "PATCH") {
          titre = "Utilisateur modifié";
          message = `${nomAuteur} a mis à jour les informations de l'utilisateur ${cibleNom || ""}.`;
        } else if (methode === "DELETE") {
          titre = "Utilisateur supprimé";
          message = `${nomAuteur} a supprimé un utilisateur.`;
        }
      } else if (urlOriginal.includes("/demandes")) {
        refType = "demande_stage";
        typeNotif = "demande";
        titre = "Demande de stage mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une demande de stage.`;
      } else if (urlOriginal.includes("/affectations")) {
        refType = "affectation";
        typeNotif = "affectation";
        titre = "Affectation mise à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une affectation.`;
      } else if (urlOriginal.includes("/mouvements")) {
        refType = "mouvement";
        typeNotif = "mouvement";
        titre = "Mouvement enregistré";
        message = `${nomAuteur} a effectué une action (${methode}) sur un mouvement.`;
      } else if (urlOriginal.includes("/activites")) {
        refType = "activite";
        typeNotif = "activite";
        titre = "Activité / rapport mis à jour";
        message = `${nomAuteur} a effectué une action (${methode}) sur une activité ou un rapport.`;
      } else if (urlOriginal.includes("/presences")) {
        refType = "presence";
        typeNotif = "presence";
        titre = "Présence enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur les présences.`;
      } else if (urlOriginal.includes("/evaluations")) {
        refType = "evaluation";
        typeNotif = "evaluation";
        titre = "Évaluation enregistrée";
        message = `${nomAuteur} a effectué une action (${methode}) sur une évaluation.`;
      } else if (urlOriginal.includes("/parametres")) {
        refType = "parametre";
        typeNotif = "parametre";
        titre = "Paramètre modifié";
        message = `${nomAuteur} a modifié un paramètre (${methode}).`;
      }

      const [destinataires] = await pool.query(
        `SELECT id_utilisateur FROM utilisateurs
         WHERE (actif = 1 OR actif IS NULL)
           AND (LOWER(role) IN ('admin', 'administrateur', 'encadreur', 'coordinateur')
                OR (? IS NOT NULL AND id_utilisateur = ?))`,
        [idAuteur, idAuteur]
      );

      const ids = Array.from(new Set(
        (destinataires || []).map((u) => Number(u.id_utilisateur)).filter((n) => Number.isInteger(n) && n > 0)
      ));

      for (const idDest of ids) {
        await pool.query(
          `INSERT INTO notifications (id_destinataire, titre, message, type_notification, reference_type, lu)
           VALUES (?, ?, ?, ?, ?, 0)`,
          [idDest, titre.slice(0, 200), message, typeNotif.slice(0, 50), refType]
        );
      }
    } catch (_) {}
  });

  return next();
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

app.use(gestionErreurs);

module.exports = app;

