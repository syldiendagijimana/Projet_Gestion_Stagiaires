const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const parametres = require('./configuration/parametres');
const { testerConnexion } = require('./configuration/base_de_donnees');
const { envoyerSucces, envoyerErreur } = require('./utilitaires/reponse');
const authentificationRoutes = require('./routes/authentification.routes');
const utilisateursRoutes = require('./routes/utilisateurs.routes');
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

app.use(express.static(path.resolve(__dirname, '../frontend')));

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

// Routes d'authentification et utilisateurs
app.use('/api/auth', authentificationRoutes);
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
const servicesRoutes = require('./routes/services.routes');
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

app.use(routeIntrouvable);
app.use(gestionErreurs);

module.exports = app;
if (require.main === module) {
  const { app: { port } } = require('./configuration/parametres');
  app.listen(port, () => console.log('API en ecoute sur le port ' + port));
}
