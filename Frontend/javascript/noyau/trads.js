const Trads = (() => {
  const dictionnaire = {
    fr: {
      app_titre: 'Gestion des Stagiaires',
      app_badge: 'Suivi & Mouvements',
      inscription: 'Inscription stagiaire',
      se_connecter: 'Se connecter',
      connexion_sous_titre: 'Plateforme institutionnelle centralisée pour le traitement des demandes de stage, les affectations par service, le suivi des mouvements, les rapports d’activité, les présences et l’évaluation.',
      titre_tableau_de_bord: "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein De GLOBAL TECHNOLOGY.",
      rechercher: 'Rechercher...',
      notifications: 'Notifications',
      mode_sombre: 'Mode sombre',
      mode_clair: 'Mode clair',
      couleurs: 'Couleurs',
      couleur_menus: 'Menus',
      couleur_sidebar: 'Barre latérale',
      couleur_topbar: 'Fond barre supérieure',
      couleur_principal: 'Fond principal',
      reinitialiser_couleurs: 'Réinitialiser les couleurs',
      deconnexion: 'Déconnexion',
      role_label: 'Rôle',
      actualiser: 'Actualiser',
      filtrer: 'Filtrer...',
      tous_statuts: 'Tous les statuts',
      statut_actif: 'Actif',
      statut_en_attente: 'En attente',
      statut_refuse: 'Refusé',
      statut_termine: 'Terminé',

      // Page d'accueil / Bienvenue stagiaires
      bienvenue_badge_stagiaire: 'Espace Bienvenue Stagiaires',
      bienvenue_pill: 'Bienvenue aux Stagiaires',
      bienvenue_titre_stagiaire: "Bienvenue sur la page d'accueil De Gestion Des Mouvements Des Stagiaires Au Sein De GLOBAL TECHNOLOGY.",
      bienvenue_desc_stagiaire: "Préparez votre candidature, suivez l'avancement de votre demande de stage, consultez votre affectation et vos mouvements entre services, déposez vos rapports d'activité et suivez vos présences et évaluations.",
      parcours_stagiaire_titre: 'Votre parcours de stage en 3 étapes',
      etape1_titre: 'Candidature & Dossier',
      etape1_desc: 'Créez votre compte, soumettez votre dossier et suivez sa validation.',
      etape2_titre: 'Affectation & Mouvements',
      etape2_desc: "Découvrez votre service d'accueil, votre encadreur et vos mouvements.",
      etape3_titre: 'Activités, Présences & Évaluation',
      etape3_desc: 'Partagez vos tâches et rapports, marquez vos présences et consultez votre bilan.',
      mod1_cat: 'Dossier & Admission',
      mod1_titre: 'Demandes de stage',
      mod1_desc: 'Soumission des candidatures, pièces justificatives et suivi des décisions.',
      mod2_cat: 'Orientation',
      mod2_titre: 'Services & Mouvements',
      mod2_desc: 'Affectations aux services, changements de poste et suivi des déplacements.',
      mod3_cat: 'Progression',
      mod3_titre: 'Activités & Rapports',
      mod3_desc: "Tâches assignées, journal d'activités et rapports périodiques ou finaux.",
      mod4_cat: 'Suivi & Bilan',
      mod4_titre: 'Présences & Évaluations',
      mod4_desc: "Suivi de l'assiduité quotidienne et retours d'évaluation de l'encadreur.",
      footer_bienvenue: "© 2026 — Gestion des Mouvements des Stagiaires au Sein De GLOBAL TECHNOLOGY.",
      roles_bienvenue: 'Stagiaires • Encadreurs • Responsables & Administration',

      // Menus complets
      menu_tableau_de_bord: 'Tableau de bord',
      menu_utilisateurs: 'Utilisateurs',
      menu_demandes_stage: 'Demandes de stage',
      menu_documents: 'Documents',
      menu_services: 'Services',

      srv_total_services: 'Total services',
      srv_services_actifs: 'Services actifs',
      srv_services_inactifs: 'Services inactifs',
      srv_responsables: 'Responsables',
      srv_liste_services: 'Liste des services',
      srv_nouveau_service: 'Nouveau service',
      srv_exporter_excel: 'Exporter Excel',
      srv_exporter_pdf: 'Exporter PDF',
      srv_ajouter_service: 'Ajouter un service',
      srv_code_service: 'Code service',
      srv_nom_service: 'Nom du service',
      srv_localisation: 'Localisation',
      srv_responsable: 'Responsable',
      srv_description: 'Description',
      srv_statut: 'Statut',
      srv_actif: 'Actif',
      srv_inactif: 'Inactif',
      srv_reinitialiser: 'Réinitialiser',
      srv_enregistrer: 'Enregistrer',
      menu_stages: 'Stages',

      stg_total: 'Stages au total',
      stg_en_cours: 'En cours',
      stg_termines: 'Terminés',
      stg_suspendus: 'Suspendus',
      stg_prolonges: 'Prolongés',
      stg_liste: 'Liste des stages',
      stg_rechercher_placeholder: 'Rechercher un stage...',
      stg_tous_statuts: 'Tous les statuts',
      stg_nouveau: 'Nouveau stage',
      stg_exporter_excel: 'Exporter Excel',
      stg_exporter_pdf: 'Exporter PDF',
      stg_ajouter: 'Ajouter un stage',
      stg_modifier: 'Modifier le stage',
      stg_reference: 'Référence',
      stg_stagiaire: 'Stagiaire',
      stg_select_stagiaire: 'Sélectionner un stagiaire',
      stg_demande_id: 'ID Demande',
      stg_type_stage: 'Type de stage',
      stg_domaine: 'Domaine',
      stg_date_debut: 'Début',
      stg_date_fin_prevue: 'Fin prévue',
      stg_date_fin_reelle: 'Fin réelle',
      stg_duree: 'Durée',
      stg_statut: 'Statut',
      stg_objectifs: 'Objectifs',
      stg_observations: 'Observations',
      stg_actions: 'Actions',
      stg_reinitialiser: 'Réinitialiser',
      stg_enregistrer: 'Enregistrer',
      stg_aucun: 'Aucun stage trouvé.',
      stg_affichage_debut: 'Affichage de',
      stg_affichage_a: 'à',
      stg_affichage_sur: 'sur',
      stg_affichage_fin: 'stages',
      stg_infos_utiles: 'Informations utiles',
      stg_info_1: 'Durée calculée automatiquement selon les dates',
      stg_info_2: 'Le stage doit être validé par le Directeur',
      stg_info_3: 'Vous pouvez ajouter une observation si nécessaire.',
      stg_obligatoire_msg: 'Veuillez renseigner la référence, le stagiaire, le domaine et les dates.',
      stg_cree_msg: 'Stage enregistré avec succès.',
      stg_modifie_msg: 'Stage mis à jour.',
      stg_supprime_msg: 'Stage supprimé.',
      menu_affectations: 'Affectations',
      menu_mouvements: 'Mouvements',
      menu_activites: 'Activités et tâches',
      menu_presences: 'Présences',
      menu_evaluations: 'Évaluations',
      menu_historique: 'Historique',
      menu_parametres: 'Paramètres',
      menu_mon_profil: 'Mon profil',
      footer_2026_droits: '© 2026 — Gestion des Mouvements des Stagiaires au Sein De GLOBAL TECHNOLOGY. Tous droits réservés.',
      footer_2026_mentions: 'Suivi institutionnel & conformité',
      menu_profil: 'Profil',
      tout_marquer_lu: 'Tout marquer comme lu',
      aucune_notification: 'Aucune notification',

      // 8 Statistiques & Espace
      titre_huit_stats: 'Statistiques de l’application',
      total_stagiaires: 'Total Stagiaires',
      demandes_en_attente: 'Demandes en attente',
      stages_actifs: 'Stages actifs',
      demandes_refusees: 'Demandes refusées',
      services: 'Services',
      encadreurs: 'Encadreurs',
      presences: 'Présences',
      evaluations: 'Évaluations',

      espace_admin: 'Espace Administrateur',
      espace_rh: 'Espace Ressources Humaines',
      espace_encadreur: 'Espace Encadreur',
      espace_stagiaire: 'Espace Stagiaire',
      badge_admin: 'Administration Générale',
      action_admin: 'Gérer les utilisateurs',
      banniere_desc: 'Pilotage centralisé du circuit de gestion des stagiaires : suivi des dossiers, validations hiérarchiques, activités, présences et évaluations.',
      parcours_nav: 'Accès rapide aux modules',
      roles_visibles: 'Rôles visibles',
      derniers_mouvements: 'Derniers mouvements et demandes',
      courbe_evolution_titre: 'Courbe d’évolution mensuelle (Mouvements & Stages)',
      figure_repartition_titre: 'Répartition des dossiers par statut',
      figure_services_titre: 'Stagiaires par service / département',
      leg_mouvements: 'Mouvements',
      leg_stages: 'Stages actifs',
      photo_profil_titre: 'Photo de profil',
      choisir_galerie: 'Galerie',
      prendre_photo_camera: 'Caméra',
      capturer_photo: 'Capturer',
      supprimer_photo: 'Supprimer la photo',
      fermer: 'Fermer',
      changer_photo_astuce: 'Cliquer pour changer la photo',

      // Clés manquantes — Utilisateurs & actions courantes
      utilisateurs: 'Gestion des utilisateurs',
      utilisateurs_sous_titre: "Administration des comptes, rôles, statuts d'accès et profils des acteurs",
      utilisateurs_banniere_desc: 'Gérez les comptes, les rôles et les accès de la plateforme',
      ajouter_utilisateur: '+ Ajouter un utilisateur',
      total_utilisateurs: 'Total utilisateurs',
      comptes_actifs: 'Comptes actifs',
      comptes_inactifs: 'Comptes inactifs',
      roles_differents: 'Rôles différents',
      rechercher_utilisateur: 'Rechercher un utilisateur...',
      tous_roles: 'Tous les rôles',
      toutes_villes: 'Toutes les villes',
      reinitialiser: 'Réinitialiser',
      col_utilisateur: 'Utilisateur',
      col_email: 'E-mail',
      col_telephone: 'Téléphone',
      col_role: 'Rôle',
      col_statut: 'Statut',
      col_derniere_connexion: 'Dernière connexion',
      col_creation: 'Création',
      col_actions: 'Actions',
      role_admin: 'Administrateur',
      role_stagiaire: 'Stagiaire',
      statut_inactif: 'Inactif',
      supprimer: 'Supprimer',
      modifier: 'Modifier',
      enregistrer: 'Enregistrer',
      annuler: 'Annuler',
      confirmer_suppression_utilisateur: 'Voulez-vous vraiment supprimer cet utilisateur ?',
      utilisateur_supprime: 'Utilisateur supprimé avec succès.',
    },

    en: {
      app_titre: 'Intern Management',
      app_badge: 'Tracking & Movements',
      inscription: 'Intern registration',
      se_connecter: 'Sign in',
      connexion_sous_titre: 'Centralized institutional platform for internship requests, department assignments, movement tracking, activity reports, attendance, and evaluations.',
      titre_tableau_de_bord: 'Dashboard for Managing Intern Movements Within GLOBAL TECHNOLOGY.',
      rechercher: 'Search...',
      notifications: 'Notifications',
      mode_sombre: 'Dark mode',
      mode_clair: 'Light mode',
      couleurs: 'Colors',
      couleur_menus: 'Menus',
      couleur_sidebar: 'Sidebar',
      couleur_topbar: 'Top bar background',
      couleur_principal: 'Main background',
      reinitialiser_couleurs: 'Reset colors',
      deconnexion: 'Logout',
      role_label: 'Role',
      actualiser: 'Refresh',
      filtrer: 'Filter...',
      tous_statuts: 'All statuses',
      statut_actif: 'Active',
      statut_en_attente: 'Pending',
      statut_refuse: 'Rejected',
      statut_termine: 'Completed',

      // Intern welcome page
      bienvenue_badge_stagiaire: 'Intern Welcome Portal',
      bienvenue_pill: 'Welcome Interns',
      bienvenue_titre_stagiaire: 'Welcome to the home page of Intern Movement Management Within GLOBAL TECHNOLOGY.',
      bienvenue_desc_stagiaire: 'Prepare your application, track your internship request status, check your placement and movement across departments, submit activity reports, and monitor attendance and evaluations.',
      parcours_stagiaire_titre: 'Your internship journey in 3 steps',
      etape1_titre: 'Application & File',
      etape1_desc: 'Create your account, submit your file, and track approval.',
      etape2_titre: 'Placement & Movements',
      etape2_desc: 'View your assigned department, supervisor, and movement updates.',
      etape3_titre: 'Activities, Attendance & Evaluation',
      etape3_desc: 'Share tasks and reports, log attendance, and review your evaluation.',
      mod1_cat: 'Application & Admission',
      mod1_titre: 'Internship Requests',
      mod1_desc: 'Submit applications, supporting documents, and follow decisions.',
      mod2_cat: 'Placement',
      mod2_titre: 'Departments & Movements',
      mod2_desc: 'Department assignments, role transfers, and movement tracking.',
      mod3_cat: 'Progress',
      mod3_titre: 'Activities & Reports',
      mod3_desc: 'Assigned tasks, activity log, and periodic or final reports.',
      mod4_cat: 'Tracking & Review',
      mod4_titre: 'Attendance & Evaluations',
      mod4_desc: 'Daily attendance tracking and supervisor evaluation feedback.',
      footer_bienvenue: '© 2026 — Intern Movement Management Within GLOBAL TECHNOLOGY.',
      roles_bienvenue: 'Interns • Supervisors • Managers & Administration',

      // Complete menus
      menu_tableau_de_bord: 'Dashboard',
      menu_utilisateurs: 'Users',
      menu_demandes_stage: 'Internship Applications',
      menu_documents: 'Documents',
      menu_services: 'Departments',
      menu_stages: 'Internships',
      menu_affectations: 'Assignments',
      menu_mouvements: 'Movements',
      menu_activites: 'Activities & Tasks',
      menu_presences: 'Attendance',
      menu_evaluations: 'Evaluations',
      menu_historique: 'History',
      menu_parametres: 'Settings',
      menu_mon_profil: 'My Profile',
      footer_2026_droits: '© 2026 — Intern Movement Management Within GLOBAL TECHNOLOGY. All rights reserved.',
      footer_2026_mentions: 'Institutional tracking & compliance',
      menu_profil: 'Profile',
      tout_marquer_lu: 'Mark all as read',
      aucune_notification: 'No notifications',

      // 8 Stats & Workspace
      titre_huit_stats: 'Application Statistics',
      total_stagiaires: 'Total Interns',
      demandes_en_attente: 'Pending Applications',
      stages_actifs: 'Active Internships',
      demandes_refusees: 'Rejected Applications',
      services: 'Departments',
      encadreurs: 'Supervisors',
      presences: 'Attendance',
      evaluations: 'Evaluations',

      espace_admin: 'Administrator Workspace',
      espace_rh: 'HR Workspace',
      espace_encadreur: 'Supervisor Workspace',
      espace_stagiaire: 'Intern Workspace',
      badge_admin: 'General Administration',
      action_admin: 'Manage Users',
      banniere_desc: 'Centralized management of the internship workflow: application tracking, approvals, activities, attendance, and evaluations.',
      parcours_nav: 'Quick Module Access',
      roles_visibles: 'Visible roles',
      derniers_mouvements: 'Recent Movements & Applications',
      courbe_evolution_titre: 'Monthly Trend Curve (Movements & Internships)',
      figure_repartition_titre: 'Applications Breakdown by Status',
      figure_services_titre: 'Interns by Department',
      leg_mouvements: 'Movements',
      leg_stages: 'Active Internships',
      photo_profil_titre: 'Profile Photo',
      choisir_galerie: 'Gallery',
      prendre_photo_camera: 'Camera',
      capturer_photo: 'Capture',
      supprimer_photo: 'Remove photo',
      fermer: 'Close',
      changer_photo_astuce: 'Click to change photo',

      // Missing keys — Users & common actions
      utilisateurs: 'User Management',
      utilisateurs_sous_titre: 'Account, role, access status, and actor profile administration',
      utilisateurs_banniere_desc: 'Manage platform accounts, roles, and access permissions',
      ajouter_utilisateur: '+ Add User',
      total_utilisateurs: 'Total Users',
      comptes_actifs: 'Active Accounts',
      comptes_inactifs: 'Inactive Accounts',
      roles_differents: 'Distinct Roles',
      rechercher_utilisateur: 'Search for a user...',
      tous_roles: 'All Roles',
      toutes_villes: 'All Cities',
      reinitialiser: 'Reset',
      col_utilisateur: 'User',
      col_email: 'Email',
      col_telephone: 'Phone',
      col_role: 'Role',
      col_statut: 'Status',
      col_derniere_connexion: 'Last Login',
      col_creation: 'Created At',
      col_actions: 'Actions',
      role_admin: 'Administrator',
      role_stagiaire: 'Intern',
      statut_inactif: 'Inactive',
      supprimer: 'Delete',
      modifier: 'Edit',
      enregistrer: 'Save',
      annuler: 'Cancel',
      confirmer_suppression_utilisateur: 'Are you sure you want to delete this user?',
      utilisateur_supprime: 'User deleted successfully.',
    

      srv_total_services: 'Total services',
      srv_services_actifs: 'Active services',
      srv_services_inactifs: 'Inactive services',
      srv_responsables: 'Managers',
      srv_liste_services: 'Services list',
      srv_nouveau_service: 'New service',
      srv_exporter_excel: 'Export Excel',
      srv_exporter_pdf: 'Export PDF',
      srv_ajouter_service: 'Add a service',
      srv_modifier_service: 'Edit service',
      srv_code_service: 'Service code',
      srv_nom_service: 'Service name',
      srv_localisation: 'Location',
      srv_responsable: 'Manager',
      srv_select_responsable: 'Select a manager',
      srv_saisir_responsable: 'Or enter a manager (Ex: M. NDAYISHIMIYE)',
      srv_description: 'Description',
      srv_description_placeholder: 'Service description...',
      srv_statut: 'Status',
      srv_actif: 'Active',
      srv_inactif: 'Inactive',
      srv_reinitialiser: 'Reset',
      srv_enregistrer: 'Save',
      srv_actions: 'Actions',
      srv_aucun_service: 'No service found.',
      srv_affichage_debut: 'Showing',
      srv_affichage_a: 'to',
      srv_affichage_sur: 'of',
      srv_affichage_fin: 'services',
      srv_obligatoire_msg: 'Please enter the service code and name.',
      srv_cree_msg: 'Service saved successfully.',
      srv_modifie_msg: 'Service updated.',
      srv_supprime_msg: 'Service deleted.',
  

      stg_total: 'Total internships',
      stg_en_cours: 'In progress',
      stg_termines: 'Completed',
      stg_suspendus: 'Suspended',
      stg_prolonges: 'Extended',
      stg_liste: 'Internships list',
      stg_rechercher_placeholder: 'Search an internship...',
      stg_tous_statuts: 'All statuses',
      stg_nouveau: 'New internship',
      stg_exporter_excel: 'Export Excel',
      stg_exporter_pdf: 'Export PDF',
      stg_ajouter: 'Add an internship',
      stg_modifier: 'Edit internship',
      stg_reference: 'Reference',
      stg_stagiaire: 'Intern',
      stg_select_stagiaire: 'Select an intern',
      stg_demande_id: 'Request ID',
      stg_type_stage: 'Internship type',
      stg_domaine: 'Field',
      stg_date_debut: 'Start date',
      stg_date_fin_prevue: 'Planned end',
      stg_date_fin_reelle: 'Actual end',
      stg_duree: 'Duration',
      stg_statut: 'Status',
      stg_objectifs: 'Objectives',
      stg_observations: 'Notes',
      stg_actions: 'Actions',
      stg_reinitialiser: 'Reset',
      stg_enregistrer: 'Save',
      stg_aucun: 'No internship found.',
      stg_affichage_debut: 'Showing',
      stg_affichage_a: 'to',
      stg_affichage_sur: 'of',
      stg_affichage_fin: 'internships',
      stg_infos_utiles: 'Useful information',
      stg_info_1: 'Duration calculated automatically from dates',
      stg_info_2: 'The internship must be approved by the Director',
      stg_info_3: 'You can add a note if needed.',
      stg_obligatoire_msg: 'Please fill in reference, intern, field, and dates.',
      stg_cree_msg: 'Internship saved successfully.',
      stg_modifie_msg: 'Internship updated.',
      stg_supprime_msg: 'Internship deleted.',
  },

    sw: {
      app_titre: 'Usimamizi wa Wanafunzi wa Mafunzo',
      app_badge: 'Ufuatiliaji na Mienendo',
      inscription: 'Usajili wa mwanafunzi',
      se_connecter: 'Ingia',
      connexion_sous_titre: 'Jukwaa la kitaasisi la kusimamia maombi ya mafunzo, upangaji wa idara, mienendo, ripoti za shughuli, mahudhurio na tathmini.',
      titre_tableau_de_bord: 'Dashibodi — Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo Katika GLOBAL TECHNOLOGY.',
      rechercher: 'Tafuta...',
      notifications: 'Arifa',
      mode_sombre: 'Hali ya giza',
      mode_clair: 'Hali ya mwanga',
      couleurs: 'Rangi',
      couleur_menus: 'Menyu',
      couleur_sidebar: 'Upau wa pembeni',
      couleur_topbar: 'Mandharinyuma ya juu',
      couleur_principal: 'Mandharinyuma kuu',
      reinitialiser_couleurs: 'Rejesha rangi',
      deconnexion: 'Ondoka',
      role_label: 'Wajibu',
      actualiser: 'Sasisha',
      filtrer: 'Chuja...',
      tous_statuts: 'Hali zote',
      statut_actif: 'Inaendelea',
      statut_en_attente: 'Inasubiri',
      statut_refuse: 'Imekataliwa',
      statut_termine: 'Imekamilika',

      // Ukurasa wa karibu wanafunzi
      bienvenue_badge_stagiaire: 'Eneo la Karibu Wanafunzi',
      bienvenue_pill: 'Karibu Wanafunzi wa Mafunzo',
      bienvenue_titre_stagiaire: 'Karibu kwenye ukurasa wa nyumbani wa Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo Katika GLOBAL TECHNOLOGY.',
      bienvenue_desc_stagiaire: 'Andaa ombi lako, fuatilia hali ya maombi yako ya mafunzo, angalia upangaji wako na mienendo kati ya idara, wasilisha ripoti za shughuli, na fuatilia mahudhurio na tathmini.',
      parcours_stagiaire_titre: 'Hatua 3 za safari yako ya mafunzo',
      etape1_titre: 'Maombi na Hati',
      etape1_desc: 'Fungua akaunti, wasilisha hati zako, na fuatilia idhini.',
      etape2_titre: 'Upangaji na Mienendo',
      etape2_desc: 'Jua idara yako, msimamizi wako, na mabadiliko ya mienendo.',
      etape3_titre: 'Shughuli, Mahudhurio na Tathmini',
      etape3_desc: 'Shiriki kazi na ripoti, rekodi mahudhurio, na angalia tathmini yako.',
      mod1_cat: 'Maombi na Upokeaji',
      mod1_titre: 'Maombi ya Mafunzo',
      mod1_desc: 'Kutuma maombi, nyaraka muhimu, na kufuatilia maamuzi.',
      mod2_cat: 'Mwelekeo',
      mod2_titre: 'Idara na Mienendo',
      mod2_desc: 'Upangaji kwenye idara, uhamisho, na ufuatiliaji wa mienendo.',
      mod3_cat: 'Maendeleo',
      mod3_titre: 'Shughuli na Ripoti',
      mod3_desc: 'Kazi zilizopangiwa, kumbukumbu ya shughuli, na ripoti.',
      mod4_cat: 'Ufuatiliaji na Matokeo',
      mod4_titre: 'Mahudhurio na Tathmini',
      mod4_desc: 'Ufuatiliaji wa mahudhurio ya kila siku na maoni ya tathmini.',
      footer_bienvenue: '© 2026 — Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo Katika GLOBAL TECHNOLOGY.',
      roles_bienvenue: 'Wanafunzi • Wasimamizi • Wakuu na Utawala',

      // Menyu kamili
      menu_tableau_de_bord: 'Dashibodi',
      menu_utilisateurs: 'Watumiaji',
      menu_demandes_stage: 'Maombi ya Mafunzo',
      menu_documents: 'Nyaraka',
      menu_services: 'Idara',
      menu_stages: 'Mafunzo',
      menu_affectations: 'Mgawo',
      menu_mouvements: 'Mienendo',
      menu_activites: 'Shughuli na Kazi',
      menu_presences: 'Mahudhurio',
      menu_evaluations: 'Tathmini',
      menu_historique: 'Historia',
      menu_parametres: 'Mipangilio',
      menu_mon_profil: 'Wasifu Wangu',
      footer_2026_droits: '© 2026 — Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo Katika GLOBAL TECHNOLOGY. Haki zote zimehifadhiwa.',
      footer_2026_mentions: 'Ufuatiliaji wa kitaasisi na uzingatiaji',
      menu_profil: 'Wasifu',
      tout_marquer_lu: 'Weka zote zimesomwa',
      aucune_notification: 'Hakuna arifa',

      // Takwimu 8
      titre_huit_stats: 'Takwimu za Programu',
      total_stagiaires: 'Jumla ya Wanafunzi',
      demandes_en_attente: 'Maombi Yanayosubiri',
      stages_actifs: 'Mafunzo Yanayoendelea',
      demandes_refusees: 'Maombi Yaliyokataliwa',
      services: 'Idara',
      encadreurs: 'Wasimamizi',
      presences: 'Mahudhurio',
      evaluations: 'Tathmini',

      espace_admin: 'Eneo la Msimamizi Mkuu',
      espace_rh: 'Eneo la Rasilimali Watu',
      espace_encadreur: 'Eneo la Msimamizi',
      espace_stagiaire: 'Eneo la Mwanafunzi',
      badge_admin: 'Utawala Mkuu',
      action_admin: 'Simamia Watumiaji',
      banniere_desc: 'Usimamizi wa pamoja wa mchakato wa mafunzo: ufuatiliaji wa maombi, uidhinishaji, shughuli, mahudhurio na tathmini.',
      parcours_nav: 'Ufikiaji wa Haraka wa Moduli',
      roles_visibles: 'Wajibu wanaoonekana',
      derniers_mouvements: 'Mienendo na Maombi ya Hivi Karibuni',
      courbe_evolution_titre: 'Mchoro wa Mabadiliko ya Kila Mwezi (Mienendo na Mafunzo)',
      figure_repartition_titre: 'Mgawanyo wa Maombi kwa Hali',
      figure_services_titre: 'Wanafunzi kwa Idara',
      leg_mouvements: 'Mienendo',
      leg_stages: 'Mafunzo Yanayoendelea',
      photo_profil_titre: 'Picha ya Wasifu',
      choisir_galerie: 'Matunzio',
      prendre_photo_camera: 'Kamera',
      capturer_photo: 'Piga Picha',
      supprimer_photo: 'Ondoa picha',
      fermer: 'Funga',
      changer_photo_astuce: 'Bofya kubadilisha picha',

      // Funguo zilizokosekana — Watumiaji na vitendo vya kawaida
      utilisateurs: 'Usimamizi wa Watumiaji',
      utilisateurs_sous_titre: 'Usimamizi wa akaunti, wajibu, hali ya ufikiaji na wasifu wa watumiaji',
      utilisateurs_banniere_desc: 'Simamia akaunti, wajibu na ruhusa za mfumo',
      ajouter_utilisateur: '+ Ongeza Mtumiaji',
      total_utilisateurs: 'Jumla ya Watumiaji',
      comptes_actifs: 'Akaunti Zinazofanya Kazi',
      comptes_inactifs: 'Akaunti Zisizofanya Kazi',
      roles_differents: 'Wajibu Mbalimbali',
      rechercher_utilisateur: 'Tafuta mtumiaji...',
      tous_roles: 'Wajibu wote',
      toutes_villes: 'Miji yote',
      reinitialiser: 'Weka upya',
      col_utilisateur: 'Mtumiaji',
      col_email: 'Barua pepe',
      col_telephone: 'Simu',
      col_role: 'Wajibu',
      col_statut: 'Hali',
      col_derniere_connexion: 'Kuingia mwisho',
      col_creation: 'Tarehe ya kuundwa',
      col_actions: 'Vitendo',
      role_admin: 'Msimamizi Mkuu',
      role_stagiaire: 'Mwanafunzi',
      statut_inactif: 'Hafanyi kazi',
      supprimer: 'Futa',
      modifier: 'Hariri',
      enregistrer: 'Hifadhi',
      annuler: 'Ghairi',
      confirmer_suppression_utilisateur: 'Je, una uhakika unataka kufuta mtumiaji huyu?',
      utilisateur_supprime: 'Mtumiaji amefutwa kwa mafanikio.',
    

      srv_total_services: 'Jumla ya idara',
      srv_services_actifs: 'Idara zinazofanya kazi',
      srv_services_inactifs: 'Idara zisizofanya kazi',
      srv_responsables: 'Wasimamizi',
      srv_liste_services: 'Orodha ya idara',
      srv_nouveau_service: 'Idara mpya',
      srv_exporter_excel: 'Hamisha Excel',
      srv_exporter_pdf: 'Hamisha PDF',
      srv_ajouter_service: 'Ongeza idara',
      srv_modifier_service: 'Hariri idara',
      srv_code_service: 'Msimbo wa idara',
      srv_nom_service: 'Jina la idara',
      srv_localisation: 'Mahali',
      srv_responsable: 'Msimamizi',
      srv_select_responsable: 'Chagua msimamizi',
      srv_saisir_responsable: 'Au weka msimamizi (Mf: M. NDAYISHIMIYE)',
      srv_description: 'Maelezo',
      srv_description_placeholder: 'Maelezo ya idara...',
      srv_statut: 'Hali',
      srv_actif: 'Inafanya kazi',
      srv_inactif: 'Haifanyi kazi',
      srv_reinitialiser: 'Weka upya',
      srv_enregistrer: 'Hifadhi',
      srv_actions: 'Vitendo',
      srv_aucun_service: 'Hakuna idara iliyopatikana.',
      srv_affichage_debut: 'Inaonyesha',
      srv_affichage_a: 'hadi',
      srv_affichage_sur: 'kati ya',
      srv_affichage_fin: 'idara',
      srv_obligatoire_msg: 'Tafadhali weka msimbo na jina la idara.',
      srv_cree_msg: 'Idara imehifadhiwa kikamilifu.',
      srv_modifie_msg: 'Idara imesasishwa.',
      srv_supprime_msg: 'Idara imefutwa.',
  

      stg_total: 'Jumla ya mafunzo',
      stg_en_cours: 'Yanaendelea',
      stg_termines: 'Yamekamilika',
      stg_suspendus: 'Yamesimamishwa',
      stg_prolonges: 'Yameongezwa',
      stg_liste: 'Orodha ya mafunzo',
      stg_rechercher_placeholder: 'Tafuta mafunzo...',
      stg_tous_statuts: 'Hali zote',
      stg_nouveau: 'Mafunzo mapya',
      stg_exporter_excel: 'Hamisha Excel',
      stg_exporter_pdf: 'Hamisha PDF',
      stg_ajouter: 'Ongeza mafunzo',
      stg_modifier: 'Hariri mafunzo',
      stg_reference: 'Rejea',
      stg_stagiaire: 'Mwanafunzi',
      stg_select_stagiaire: 'Chagua mwanafunzi',
      stg_demande_id: 'ID ya Ombi',
      stg_type_stage: 'Aina ya mafunzo',
      stg_domaine: 'Fani',
      stg_date_debut: 'Kuanza',
      stg_date_fin_prevue: 'Mwisho uliopangwa',
      stg_date_fin_reelle: 'Mwisho halisi',
      stg_duree: 'Muda',
      stg_statut: 'Hali',
      stg_objectifs: 'Malengo',
      stg_observations: 'Angalizo',
      stg_actions: 'Vitendo',
      stg_reinitialiser: 'Weka upya',
      stg_enregistrer: 'Hifadhi',
      stg_aucun: 'Hakuna mafunzo yaliyopatikana.',
      stg_affichage_debut: 'Inaonyesha',
      stg_affichage_a: 'hadi',
      stg_affichage_sur: 'kati ya',
      stg_affichage_fin: 'mafunzo',
      stg_infos_utiles: 'Taarifa muhimu',
      stg_info_1: 'Muda huhesabiwa kiotomatiki kulingana na tarehe',
      stg_info_2: 'Mafunzo lazima yaidhinishwe na Mkurugenzi',
      stg_info_3: 'Unaweza kuongeza maelezo ikihitajika.',
      stg_obligatoire_msg: 'Tafadhali jaza rejea, mwanafunzi, fani na tarehe.',
      stg_cree_msg: 'Mafunzo yamehifadhiwa kikamilifu.',
      stg_modifie_msg: 'Mafunzo yamesasishwa.',
      stg_supprime_msg: 'Mafunzo yamefutwa.',
  }
  };

  function obtenirLangue() {
    try {
      const l = (localStorage.getItem('langue') || document.documentElement.lang || 'fr').toLowerCase();
      return dictionnaire[l] ? l : 'fr';
    } catch (_) {
      return 'fr';
    }
  }

  function definirLangue(langue) {
    const code = dictionnaire[String(langue || '').toLowerCase()] ? String(langue).toLowerCase() : 'fr';
    try {
      localStorage.setItem('langue', code);
    } catch (_) {}
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = code;
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('changement-langue', { detail: { langue: code } }));
    }
    return code;
  }

  function t(cle, fallback = '') {
    const lang = obtenirLangue();
    return dictionnaire[lang]?.[cle] || dictionnaire.fr?.[cle] || fallback || cle;
  }

  function appliquerDom(racine = (typeof document !== 'undefined' ? document.body : null)) {
    if (!racine || typeof racine.querySelectorAll !== 'function') return;
    racine.querySelectorAll('[data-i18n]').forEach((el) => {
      const cle = el.getAttribute('data-i18n');
      if (cle) {
        const val = t(cle, el.textContent);
        if (val) el.textContent = val;
      }
    });
    racine.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const cle = el.getAttribute('data-i18n-placeholder');
      if (cle) {
        const val = t(cle, el.getAttribute('placeholder') || '');
        if (val) el.setAttribute('placeholder', val);
      }
    });
    racine.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const cle = el.getAttribute('data-i18n-title');
      if (cle) {
        const val = t(cle, el.getAttribute('title') || '');
        if (val) el.setAttribute('title', val);
      }
    });
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('changement-langue', () => {
      if (document.body) appliquerDom(document.body);
    });
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        if (document.body) appliquerDom(document.body);
      });
    }
  }


  const MAP_TEXTES_DYN = {
    fr: {
      'Gestion des utilisateurs': 'Gestion des utilisateurs',
      "Gérez les comptes, les rôles et les accès de la plateforme": "Gérez les comptes, les rôles et les accès de la plateforme",
      'Actualiser': 'Actualiser',
      '+ Ajouter un utilisateur': '+ Ajouter un utilisateur',
      'Total utilisateurs': 'Total utilisateurs',
      'Comptes actifs': 'Comptes actifs',
      'Comptes inactifs': 'Comptes inactifs',
      'Rôles différents': 'Rôles différents',
      'Rechercher un utilisateur...': 'Rechercher un utilisateur...',
      'Tous les rôles': 'Tous les rôles',
      'Tous les statuts': 'Tous les statuts',
      'Toutes les villes': 'Toutes les villes',
      'Réinitialiser': 'Réinitialiser',
      'Utilisateur': 'Utilisateur',
      'E-mail': 'E-mail',
      'Téléphone': 'Téléphone',
      'Rôle': 'Rôle',
      'Statut': 'Statut',
      'Dernière connexion': 'Dernière connexion',
      'Création': 'Création',
      'Actions': 'Actions',
      'Administrateur': 'Administrateur',
      'Stagiaire': 'Stagiaire',
      'Encadreur': 'Encadreur',
      'Responsable': 'Responsable',
      'Actif': 'Actif',
      'Inactif': 'Inactif',
      'Désactiver': 'Désactiver',
      'Activer': 'Activer',
      'Supprimer': 'Supprimer'
    },
    en: {
      'Gestion des utilisateurs': 'User Management',
      "Gérez les comptes, les rôles et les accès de la plateforme": 'Manage platform accounts, roles, and access permissions',
      'Actualiser': 'Refresh',
      '+ Ajouter un utilisateur': '+ Add User',
      'Total utilisateurs': 'Total Users',
      'Comptes actifs': 'Active Accounts',
      'Comptes inactifs': 'Inactive Accounts',
      'Rôles différents': 'Distinct Roles',
      'Rechercher un utilisateur...': 'Search for a user...',
      'Tous les rôles': 'All Roles',
      'Tous les statuts': 'All Statuses',
      'Toutes les villes': 'All Cities',
      'Réinitialiser': 'Reset',
      'Utilisateur': 'User',
      'E-mail': 'Email',
      'Téléphone': 'Phone',
      'Rôle': 'Role',
      'Statut': 'Status',
      'Dernière connexion': 'Last Login',
      'Création': 'Created At',
      'Actions': 'Actions',
      'Administrateur': 'Administrator',
      'Stagiaire': 'Intern',
      'Encadreur': 'Supervisor',
      'Responsable': 'Manager',
      'Actif': 'Active',
      'Inactif': 'Inactive',
      'Désactiver': 'Disable',
      'Activer': 'Enable',
      'Supprimer': 'Delete'
    },
    sw: {
      'Gestion des utilisateurs': 'Usimamizi wa Watumiaji',
      "Gérez les comptes, les rôles et les accès de la plateforme": 'Simamia akaunti, wajibu na ruhusa za mfumo',
      'Actualiser': 'Sasisha',
      '+ Ajouter un utilisateur': '+ Ongeza Mtumiaji',
      'Total utilisateurs': 'Jumla ya Watumiaji',
      'Comptes actifs': 'Akaunti Zinazofanya Kazi',
      'Comptes inactifs': 'Akaunti Zisizofanya Kazi',
      'Rôles différents': 'Wajibu Mbalimbali',
      'Rechercher un utilisateur...': 'Tafuta mtumiaji...',
      'Tous les rôles': 'Wajibu wote',
      'Tous les statuts': 'Hali zote',
      'Toutes les villes': 'Miji yote',
      'Réinitialiser': 'Weka upya',
      'Utilisateur': 'Mtumiaji',
      'E-mail': 'Barua pepe',
      'Téléphone': 'Simu',
      'Rôle': 'Wajibu',
      'Statut': 'Hali',
      'Dernière connexion': 'Kuingia mwisho',
      'Création': 'Tarehe ya kuundwa',
      'Actions': 'Vitendo',
      'Administrateur': 'Msimamizi Mkuu',
      'Stagiaire': 'Mwanafunzi',
      'Encadreur': 'Msimamizi',
      'Responsable': 'Kiongozi',
      'Actif': 'Inaendelea',
      'Inactif': 'Hafanyi kazi',
      'Désactiver': 'Zima',
      'Activer': 'Washa',
      'Supprimer': 'Futa'
    }
  };

  const INVERSES_TEXTES = {};
  Object.values(MAP_TEXTES_DYN).forEach((table) => {
    Object.entries(table).forEach(([frCle, tradVal]) => {
      INVERSES_TEXTES[frCle.trim()] = frCle.trim();
      INVERSES_TEXTES[tradVal.trim()] = frCle.trim();
    });
  });

  function traduireChaineDyn(val) {
    if (typeof val !== 'string') return val;
    const brut = val.trim();
    if (!brut) return val;
    const lang = obtenirLangue();
    const cleFr = INVERSES_TEXTES[brut];
    if (cleFr && MAP_TEXTES_DYN[lang] && MAP_TEXTES_DYN[lang][cleFr]) {
      return val.replace(brut, MAP_TEXTES_DYN[lang][cleFr]);
    }
    const mPagination = brut.match(/^Affichage de (\d+) à (\d+) sur (\d+) utilisateurs$/i);
    if (mPagination) {
      const [, a, b, tot] = mPagination;
      if (lang === 'en') return val.replace(brut, `Showing ${a} to ${b} of ${tot} users`);
      if (lang === 'sw') return val.replace(brut, `Inaonyesha ${a} hadi ${b} kati ya watumiaji ${tot}`);
      return val.replace(brut, `Affichage de ${a} à ${b} sur ${tot} utilisateurs`);
    }
    const mShowing = brut.match(/^Showing (\d+) to (\d+) of (\d+) users$/i);
    if (mShowing) {
      const [, a, b, tot] = mShowing;
      if (lang === 'fr') return val.replace(brut, `Affichage de ${a} à ${b} sur ${tot} utilisateurs`);
      if (lang === 'sw') return val.replace(brut, `Inaonyesha ${a} hadi ${b} kati ya watumiaji ${tot}`);
    }
    return val;
  }

  const appliquerDomOrigine = appliquerDom;
  function appliquerDomEtendu(racine = (typeof document !== 'undefined' ? document.body : null)) {
    appliquerDomOrigine(racine);
    if (!racine || typeof racine.querySelectorAll !== 'function' || typeof NodeFilter === 'undefined') return;
    try {
      const walker = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
      let noeud;
      while ((noeud = walker.nextNode())) {
        const tag = noeud.parentElement?.tagName;
        if (!tag || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/i.test(tag)) continue;
        const maj = traduireChaineDyn(noeud.nodeValue);
        if (maj !== noeud.nodeValue) {
          noeud.nodeValue = maj;
        }
      }
      racine.querySelectorAll('input[placeholder], select option').forEach((el) => {
        if (el.hasAttribute('placeholder')) {
          const ph = el.getAttribute('placeholder');
          const majPh = traduireChaineDyn(ph);
          if (majPh !== ph) el.setAttribute('placeholder', majPh);
        } else if (el.tagName === 'OPTION') {
          const txt = el.textContent;
          const majTxt = traduireChaineDyn(txt);
          if (majTxt !== txt) el.textContent = majTxt;
        }
      });
    } catch (_) {}
  }
  return { t, obtenirLangue, definirLangue, dictionnaire, appliquerDom: appliquerDomEtendu };
})();

window.Trads = Trads;



window.tradsZonePrincipaleDemandes = {
  "fr": {
    "titre_page_demandes": "Liste des demandes de stage",
    "sous_titre_page_demandes": "Consultez et gérez toutes les demandes de stage",
    "stat_total_demandes": "Total demandes",
    "stat_en_attente": "En attente",
    "stat_approuvees": "Approuvées",
    "stat_refusees": "Refusées",
    "rechercher_demande": "Rechercher une demande...",
    "tous_statuts": "Tous les statuts",
    "tous_types": "Tous les types",
    "toutes_filieres": "Toutes les filières",
    "reinitialiser_filtres": "Réinitialiser",
    "affichage_pagination": "Affichage de {debut} à {fin} sur {total} demandes"
  },
  "en": {
    "titre_page_demandes": "Internship Applications List",
    "sous_titre_page_demandes": "View and manage all internship applications",
    "stat_total_demandes": "Total applications",
    "stat_en_attente": "Pending",
    "stat_approuvees": "Approved",
    "stat_refusees": "Rejected",
    "rechercher_demande": "Search an application...",
    "tous_statuts": "All statuses",
    "tous_types": "All types",
    "toutes_filieres": "All tracks",
    "reinitialiser_filtres": "Reset",
    "affichage_pagination": "Showing {debut} to {fin} of {total} applications"
  },
  "sw": {
    "titre_page_demandes": "Orodha ya Maombi ya Mafunzo",
    "sous_titre_page_demandes": "Angalia na dhibiti maombi yote ya mafunzo",
    "stat_total_demandes": "Jumla ya maombi",
    "stat_en_attente": "Yanayosubiri",
    "stat_approuvees": "Yaliyoidhinishwa",
    "stat_refusees": "Yaliyokataliwa",
    "rechercher_demande": "Tafuta ombi...",
    "tous_statuts": "Hali zote",
    "tous_types": "Aina zote",
    "toutes_filieres": "Fani zote",
    "reinitialiser_filtres": "Weka upya",
    "affichage_pagination": "Inaonyesha {debut} hadi {fin} kati ya maombi {total}"
  },
  "rn": {
    "titre_page_demandes": "Urutonde rw'ivyifuzo vy'imyimenyerezo",
    "sous_titre_page_demandes": "Raba kandi ucunge ivyifuzo vyose vy'imyimenyerezo",
    "stat_total_demandes": "Ivyifuzo vyose",
    "stat_en_attente": "Birindiriye",
    "stat_approuvees": "Vyemewe",
    "stat_refusees": "Vyanzwe",
    "rechercher_demande": "Rondera icifuzo...",
    "tous_statuts": "Imimerere yose",
    "tous_types": "Ubwoko bwose",
    "toutes_filieres": "Uburyo bwose",
    "reinitialiser_filtres": "Subiza uko vyari",
    "affichage_pagination": "Kwerekana {debut} gushika {fin} kuri {total}"
  }
};
window.tDemandeZone = function(cle, secours = '') {
  const langRaw = (window.LangueCourante || window.langueActuelle || localStorage.getItem('langue') || document.documentElement.lang || 'fr').toLowerCase();
  const lang = langRaw.startsWith('en') ? 'en' : langRaw.startsWith('sw') ? 'sw' : langRaw.startsWith('rn') ? 'rn' : 'fr';
  if (typeof t === 'function') {
    const valT = t(cle);
    if (valT && valT !== cle) return valT;
  }
  const dico = window.tradsZonePrincipaleDemandes[lang] || window.tradsZonePrincipaleDemandes.fr;
  return (dico && dico[cle]) || secours || cle;
};

window.tradsZonePrincipaleMouvements = {
  "fr": {
    "titre_page_mouvements": "",
    "sous_titre_page_mouvements": "",
    "kpi_total": "",
    "kpi_valides": "",
    "kpi_attente": "",
    "kpi_refuses": "",
    "kpi_en_cours": "",
    "liste_titre": "",
    "form_ajouter_titre": "Ajouter",
    "form_editer_titre": "Modifier"
  },
  "en": {
    "titre_page_mouvements": "",
    "sous_titre_page_mouvements": "",
    "kpi_total": "",
    "kpi_valides": "",
    "kpi_attente": "",
    "kpi_refuses": "",
    "kpi_en_cours": "",
    "liste_titre": "",
    "form_ajouter_titre": "Ajouter",
    "form_editer_titre": "Modifier"
  },
  "rn": {
    "titre_page_mouvements": "",
    "sous_titre_page_mouvements": "",
    "kpi_total": "",
    "kpi_valides": "",
    "kpi_attente": "",
    "kpi_refuses": "",
    "kpi_en_cours": "",
    "liste_titre": "",
    "form_ajouter_titre": "Ajouter",
    "form_editer_titre": "Modifier"
  }
};
window.tMouvementZone = function(cle, secours = '') {
  const langRaw = (window.LangueCourante || window.langueActuelle || localStorage.getItem('langue') || document.documentElement.lang || 'fr').toLowerCase();
  const lang = langRaw.startsWith('en') ? 'en' : langRaw.startsWith('rn') ? 'rn' : 'fr';
  if (typeof t === 'function') {
    const valT = t(cle);
    if (valT && valT !== cle) return valT;
  }
  const dico = window.tradsZonePrincipaleMouvements[lang] || window.tradsZonePrincipaleMouvements.fr;
  return (dico && dico[cle]) || secours || cle;
};




window.tradsZonePrincipalePresences = {
  "fr": {
    "titre_page": "Présences",
    "sous_titre": "Suivi de l’assiduité, retards, absences et justifications",
    "onglet_presences": "Présences",
    "onglet_evaluations": "Évaluations",
    "kpi_total": "Total suivis",
    "kpi_presents": "Présents",
    "kpi_retards": "Retards",
    "kpi_absents": "Absents",
    "kpi_justifies": "Absences justifiées",
    "liste_titre": "Liste des présences",
    "tous_statuts": "Tous les statuts",
    "btn_nouveau": "Nouvelle présence",
    "btn_export": "Export CSV",
    "col_id": "ID",
    "col_date": "Date",
    "col_stage": "Stage",
    "col_stagiaire": "Stagiaire",
    "col_arrivee": "Arrivée",
    "col_depart": "Départ",
    "col_statut": "Statut",
    "col_motif": "Motif",
    "col_observation": "Observation",
    "col_actions": "Actions",
    "btn_voir": "Voir",
    "btn_modifier": "Modifier",
    "btn_supprimer": "Supprimer",
    "statut_present": "Présent",
    "statut_retard": "En retard",
    "statut_absent": "Absent",
    "statut_absence_justifiee": "Absence justifiée",
    "vide_liste": "Aucune présence enregistrée."
  },
  "en": {
    "titre_page": "Attendance",
    "sous_titre": "Tracking attendance, late arrivals, absences, and justifications",
    "onglet_presences": "Attendance",
    "onglet_evaluations": "Evaluations",
    "kpi_total": "Total Records",
    "kpi_presents": "Present",
    "kpi_retards": "Late",
    "kpi_absents": "Absent",
    "kpi_justifies": "Excused Absences",
    "liste_titre": "Attendance List",
    "tous_statuts": "All Statuses",
    "btn_nouveau": "New Attendance",
    "btn_export": "Export CSV",
    "col_id": "ID",
    "col_date": "Date",
    "col_stage": "Internship",
    "col_stagiaire": "Intern",
    "col_arrivee": "Arrival",
    "col_depart": "Departure",
    "col_statut": "Status",
    "col_motif": "Reason",
    "col_observation": "Remark",
    "col_actions": "Actions",
    "btn_voir": "View",
    "btn_modifier": "Edit",
    "btn_supprimer": "Delete",
    "statut_present": "Present",
    "statut_retard": "Late",
    "statut_absent": "Absent",
    "statut_absence_justifiee": "Excused Absence",
    "vide_liste": "No attendance records found."
  },
  "sw": {
    "titre_page": "Mahudhurio",
    "sous_titre": "Ufuatiliaji wa mahudhurio, kuchelewa, kutokuwepo na sababu zake",
    "onglet_presences": "Mahudhurio",
    "onglet_evaluations": "Tathmini",
    "kpi_total": "Jumla ya Rekodi",
    "kpi_presents": "Waliopo",
    "kpi_retards": "Waliochelewa",
    "kpi_absents": "Wasiopo",
    "kpi_justifies": "Kutokuwepo kwa Sababu",
    "liste_titre": "Orodha ya Mahudhurio",
    "tous_statuts": "Hali Zote",
    "btn_nouveau": "Mahudhurio Mapya",
    "btn_export": "Hamisha CSV",
    "col_id": "ID",
    "col_date": "Tarehe",
    "col_stage": "Mafunzo",
    "col_stagiaire": "Mwanafunzi",
    "col_arrivee": "Kuwasili",
    "col_depart": "Kuondoka",
    "col_statut": "Hali",
    "col_motif": "Sababu",
    "col_observation": "Maelezo",
    "col_actions": "Vitendo",
    "btn_voir": "Tazama",
    "btn_modifier": "Hariri",
    "btn_supprimer": "Futa",
    "statut_present": "Yupo",
    "statut_retard": "Amechelewa",
    "statut_absent": "Hayupo",
    "statut_absence_justifiee": "Kutokuwepo kwa Sababu",
    "vide_liste": "Hakuna rekodi za mahudhurio."
  }
};

function __resoudreLanguePE() {
  const fromTrads = (typeof Trads !== "undefined" && typeof Trads.obtenirLangue === "function")
    ? Trads.obtenirLangue()
    : ((typeof Trads !== "undefined" && typeof Trads.langueCourante === "function") ? Trads.langueCourante() : "");
  const raw = String(fromTrads || window.LangueCourante || window.langueActuelle || localStorage.getItem("langue") || localStorage.getItem("lang") || document.documentElement.lang || "fr").toLowerCase().trim();
  if (raw.startsWith("en")) return "en";
  if (raw.startsWith("sw")) return "sw";
  return "fr";
}

window.tPresenceZone = function(cle, secours = "") {
  const lang = __resoudreLanguePE();

  const dico = window.tradsZonePrincipalePresences[lang] || window.tradsZonePrincipalePresences.fr;
  return (dico && dico[cle]) || secours || cle;
};

window.tradsZonePrincipaleEvaluations = {
  "fr": {
    "titre_page": "Évaluations",
    "sous_titre": "Évaluations périodiques et finales, 11 critères sur 20 et publication",
    "onglet_presences": "Présences",
    "onglet_evaluations": "Évaluations",
    "kpi_total": "Évaluations",
    "kpi_meilleure": "Meilleure note",
    "kpi_moyenne": "Moyenne générale",
    "kpi_finales": "Finales",
    "kpi_publiees": "Publiées",
    "liste_titre": "Liste des évaluations",
    "tous_types": "Tous les types",
    "btn_nouveau": "Nouvelle évaluation",
    "btn_export": "Export CSV",
    "col_id": "ID",
    "col_date": "Date",
    "col_stage": "Stage",
    "col_stagiaire": "Stagiaire",
    "col_type": "Type",
    "col_note": "Note /20",
    "col_appreciation": "Appréciation",
    "col_publiee": "Publiée",
    "col_actions": "Actions",
    "btn_voir": "Voir",
    "btn_publier": "Publier",
    "btn_modifier": "Modifier",
    "btn_supprimer": "Supprimer",
    "type_mi_parcours": "Mi-parcours",
    "type_finale": "Finale",
    "type_mensuelle": "Mensuelle",
    "type_hebdomadaire": "Hebdomadaire",
    "publie_oui": "Publiée",
    "publie_non": "En attente",
    "vide_liste": "Aucune évaluation enregistrée."
  },
  "en": {
    "titre_page": "Evaluations",
    "sous_titre": "Periodic and final evaluations, 11 criteria out of 20, and publication",
    "onglet_presences": "Attendance",
    "onglet_evaluations": "Evaluations",
    "kpi_total": "Evaluations",
    "kpi_meilleure": "Highest Score",
    "kpi_moyenne": "Overall Average",
    "kpi_finales": "Final",
    "kpi_publiees": "Published",
    "liste_titre": "Evaluations List",
    "tous_types": "All Types",
    "btn_nouveau": "New Evaluation",
    "btn_export": "Export CSV",
    "col_id": "ID",
    "col_date": "Date",
    "col_stage": "Internship",
    "col_stagiaire": "Intern",
    "col_type": "Type",
    "col_note": "Score /20",
    "col_appreciation": "Appreciation",
    "col_publiee": "Published",
    "col_actions": "Actions",
    "btn_voir": "View",
    "btn_publier": "Publish",
    "btn_modifier": "Edit",
    "btn_supprimer": "Delete",
    "type_mi_parcours": "Mid-term",
    "type_finale": "Final",
    "type_mensuelle": "Monthly",
    "type_hebdomadaire": "Weekly",
    "publie_oui": "Published",
    "publie_non": "Pending",
    "vide_liste": "No evaluations found."
  },
  "sw": {
    "titre_page": "Tathmini",
    "sous_titre": "Tathmini za vipindi na za mwisho, vigezo 11 kati ya 20 na uchapishaji",
    "onglet_presences": "Mahudhurio",
    "onglet_evaluations": "Tathmini",
    "kpi_total": "Tathmini",
    "kpi_meilleure": "Alama ya Juu",
    "kpi_moyenne": "Wastani wa Jumla",
    "kpi_finales": "Za Mwisho",
    "kpi_publiees": "Zilizochapishwa",
    "liste_titre": "Orodha ya Tathmini",
    "tous_types": "Aina Zote",
    "btn_nouveau": "Tathmini Mpya",
    "btn_export": "Hamisha CSV",
    "col_id": "ID",
    "col_date": "Tarehe",
    "col_stage": "Mafunzo",
    "col_stagiaire": "Mwanafunzi",
    "col_type": "Aina",
    "col_note": "Alama /20",
    "col_appreciation": "Maoni",
    "col_publiee": "Imechapishwa",
    "col_actions": "Vitendo",
    "btn_voir": "Tazama",
    "btn_publier": "Chapisha",
    "btn_modifier": "Hariri",
    "btn_supprimer": "Futa",
    "type_mi_parcours": "Katikati ya Mafunzo",
    "type_finale": "Ya Mwisho",
    "type_mensuelle": "Ya Kila Mwezi",
    "type_hebdomadaire": "Ya Kila Wiki",
    "publie_oui": "Imechapishwa",
    "publie_non": "Inasubiri",
    "vide_liste": "Hakuna tathmini zilizopatikana."
  }
};

window.tEvaluationZone = function(cle, secours = "") {
  const lang = __resoudreLanguePE();

  const dico = window.tradsZonePrincipaleEvaluations[lang] || window.tradsZonePrincipaleEvaluations.fr;
  return (dico && dico[cle]) || secours || cle;
};


const extraPresencesTrads = {
  fr: {
    modal_titre_ajout: "Enregistrer une présence",
    modal_titre_edit: "Modifier une présence",
    lbl_stage: "Stage *",
    ph_stage: "Sélectionner un stage",
    lbl_stagiaire: "Stagiaire *",
    ph_stagiaire: "Sélectionner un stagiaire",
    lbl_encadreur: "Encadreur",
    ph_encadreur: "Sélectionner un encadreur",
    lbl_date_suivi: "Date de suivi *",
    lbl_arrivee: "Heure d’arrivée",
    lbl_depart: "Heure de départ",
    lbl_statut_pres: "Statut de présence *",
    lbl_motif: "Motif d’absence / retard",
    ph_motif: "Préciser la raison...",
    lbl_observation: "Observation",
    ph_observation: "Ajouter une observation...",
    btn_annuler: "Annuler",
    btn_enregistrer: "Enregistrer la présence"
  },
  en: {
    modal_titre_ajout: "Record Attendance",
    modal_titre_edit: "Edit Attendance",
    lbl_stage: "Internship *",
    ph_stage: "Select an internship",
    lbl_stagiaire: "Intern *",
    ph_stagiaire: "Select an intern",
    lbl_encadreur: "Supervisor",
    ph_encadreur: "Select a supervisor",
    lbl_date_suivi: "Tracking Date *",
    lbl_arrivee: "Arrival Time",
    lbl_depart: "Departure Time",
    lbl_statut_pres: "Attendance Status *",
    lbl_motif: "Absence / Late Reason",
    ph_motif: "Specify the reason...",
    lbl_observation: "Observation",
    ph_observation: "Add an observation...",
    btn_annuler: "Cancel",
    btn_enregistrer: "Save Attendance"
  },
  sw: {
    modal_titre_ajout: "Rekodi Mahudhurio",
    modal_titre_edit: "Hariri Mahudhurio",
    lbl_stage: "Mafunzo *",
    ph_stage: "Chagua mafunzo",
    lbl_stagiaire: "Mwanafunzi *",
    ph_stagiaire: "Chagua mwanafunzi",
    lbl_encadreur: "Msimamizi",
    ph_encadreur: "Chagua msimamizi",
    lbl_date_suivi: "Tarehe ya Ufuatiliaji *",
    lbl_arrivee: "Muda wa Kuwasili",
    lbl_depart: "Muda wa Kuondoka",
    lbl_statut_pres: "Hali ya Mahudhurio *",
    lbl_motif: "Sababu ya Kutokuwepo / Kuchelewa",
    ph_motif: "Eleza sababu...",
    lbl_observation: "Maelezo",
    ph_observation: "Ongeza maelezo...",
    btn_annuler: "Ghairi",
    btn_enregistrer: "Hifadhi Mahudhurio"
  }
};

const extraEvaluationsTrads = {
  fr: {
    modal_titre_ajout: "Enregistrer une évaluation",
    modal_titre_edit: "Modifier une évaluation",
    lbl_stage: "Stage *",
    ph_stage: "Sélectionner un stage",
    lbl_stagiaire: "Stagiaire *",
    ph_stagiaire: "Sélectionner un stagiaire",
    lbl_encadreur: "Encadreur",
    ph_encadreur: "Sélectionner un encadreur",
    lbl_type_eval: "Type d’évaluation *",
    opt_periodique: "Périodique",
    opt_mi_parcours: "Mi-parcours",
    opt_finale: "Finale",
    lbl_date_suivi: "Date de suivi *",
    titre_grille: "Grille d’évaluation (11 critères sur 20)",
    crit_1: "1. Ponctualité",
    crit_2: "2. Assiduité",
    crit_3: "3. Discipline",
    crit_4: "4. Adaptation",
    crit_5: "5. Qualité du travail",
    crit_6: "6. Participation",
    crit_7: "7. Compétences techniques",
    crit_8: "8. Communication",
    crit_9: "9. Esprit d’équipe",
    crit_10: "10. Autonomie",
    crit_11: "11. Respect des consignes",
    lbl_note_globale: "Note globale",
    lbl_appreciation: "Appréciation",
    lbl_publier: "Publier l’évaluation",
    lbl_points_forts: "Points forts",
    ph_points_forts: "Décrire les points forts...",
    lbl_points_amelio: "Points d’amélioration",
    ph_points_amelio: "Décrire les points à améliorer...",
    lbl_recommandations: "Recommandations",
    ph_recommandations: "Conseils et recommandations...",
    lbl_observation: "Observation",
    ph_observation: "Ajouter une observation...",
    btn_annuler: "Annuler",
    btn_enregistrer: "Enregistrer l’évaluation",
    mention_excellent: "Excellent",
    mention_tres_bien: "Très bien",
    mention_bien: "Bien",
    mention_assez_bien: "Assez bien",
    mention_insuffisant: "Insuffisant"
  },
  en: {
    modal_titre_ajout: "Record Evaluation",
    modal_titre_edit: "Edit Evaluation",
    lbl_stage: "Internship *",
    ph_stage: "Select an internship",
    lbl_stagiaire: "Intern *",
    ph_stagiaire: "Select an intern",
    lbl_encadreur: "Supervisor",
    ph_encadreur: "Select a supervisor",
    lbl_type_eval: "Evaluation Type *",
    opt_periodique: "Periodic",
    opt_mi_parcours: "Mid-term",
    opt_finale: "Final",
    lbl_date_suivi: "Tracking Date *",
    titre_grille: "Evaluation Grid (11 criteria out of 20)",
    crit_1: "1. Punctuality",
    crit_2: "2. Attendance",
    crit_3: "3. Discipline",
    crit_4: "4. Adaptability",
    crit_5: "5. Work Quality",
    crit_6: "6. Participation",
    crit_7: "7. Technical Skills",
    crit_8: "8. Communication",
    crit_9: "9. Teamwork",
    crit_10: "10. Autonomy",
    crit_11: "11. Following Instructions",
    lbl_note_globale: "Overall Score",
    lbl_appreciation: "Appreciation",
    lbl_publier: "Publish Evaluation",
    lbl_points_forts: "Strengths",
    ph_points_forts: "Describe strengths...",
    lbl_points_amelio: "Areas for Improvement",
    ph_points_amelio: "Describe areas to improve...",
    lbl_recommandations: "Recommendations",
    ph_recommandations: "Advice and recommendations...",
    lbl_observation: "Observation",
    ph_observation: "Add an observation...",
    btn_annuler: "Cancel",
    btn_enregistrer: "Save Evaluation",
    mention_excellent: "Excellent",
    mention_tres_bien: "Very Good",
    mention_bien: "Good",
    mention_assez_bien: "Fair",
    mention_insuffisant: "Insufficient"
  },
  sw: {
    modal_titre_ajout: "Rekodi Tathmini",
    modal_titre_edit: "Hariri Tathmini",
    lbl_stage: "Mafunzo *",
    ph_stage: "Chagua mafunzo",
    lbl_stagiaire: "Mwanafunzi *",
    ph_stagiaire: "Chagua mwanafunzi",
    lbl_encadreur: "Msimamizi",
    ph_encadreur: "Chagua msimamizi",
    lbl_type_eval: "Aina ya Tathmini *",
    opt_periodique: "Ya Kipindi",
    opt_mi_parcours: "Katikati ya Mafunzo",
    opt_finale: "Ya Mwisho",
    lbl_date_suivi: "Tarehe ya Ufuatiliaji *",
    titre_grille: "Jedwali la Tathmini (vigezo 11 kati ya 20)",
    crit_1: "1. Uwahi",
    crit_2: "2. Mahudhurio",
    crit_3: "3. Nidhamu",
    crit_4: "4. Kubadilika",
    crit_5: "5. Ubora wa Kazi",
    crit_6: "6. Ushiriki",
    crit_7: "7. Ujuzi wa Kiufundi",
    crit_8: "8. Mawasiliano",
    crit_9: "9. Ushirikiano wa Timu",
    crit_10: "10. Kujitegemea",
    crit_11: "11. Kufuata Maagizo",
    lbl_note_globale: "Alama ya Jumla",
    lbl_appreciation: "Tathmini / Maoni",
    lbl_publier: "Chapisha Tathmini",
    lbl_points_forts: "Mambo Mazuri",
    ph_points_forts: "Eleza mambo mazuri...",
    lbl_points_amelio: "Maeneo ya Kuboresha",
    ph_points_amelio: "Eleza maeneo ya kuboresha...",
    lbl_recommandations: "Mapendekezo",
    ph_recommandations: "Ushauri na mapendekezo...",
    lbl_observation: "Maelezo",
    ph_observation: "Ongeza maelezo...",
    btn_annuler: "Ghairi",
    btn_enregistrer: "Hifadhi Tathmini",
    mention_excellent: "Bora Sana",
    mention_tres_bien: "Vizuri Sana",
    mention_bien: "Vizuri",
    mention_assez_bien: "Wastani",
    mention_insuffisant: "Haitoshi"
  }
};

for (const kLang of ["fr", "en", "sw"]) {
  if (window.tradsZonePrincipalePresences && window.tradsZonePrincipalePresences[kLang]) {
    Object.assign(window.tradsZonePrincipalePresences[kLang], extraPresencesTrads[kLang]);
  }
  if (window.tradsZonePrincipaleEvaluations && window.tradsZonePrincipaleEvaluations[kLang]) {
    Object.assign(window.tradsZonePrincipaleEvaluations[kLang], extraEvaluationsTrads[kLang]);
  }
}


if (typeof window !== "undefined") {
  const colsEvalSup = {
    fr: { col_recommandations: "Recommandations" },
    en: { col_recommandations: "Recommendations" },
    sw: { col_recommandations: "Mapendekezo" }
  };
  for (const l of ["fr", "en", "sw"]) {
    if (window.tradsZonePrincipaleEvaluations && window.tradsZonePrincipaleEvaluations[l]) {
      Object.assign(window.tradsZonePrincipaleEvaluations[l], colsEvalSup[l]);
    }
  }
}


if (typeof window !== "undefined") {
  window.__notifTrads = {
    fr: {
      titre_page: "Notifications",
      sous_titre: "Vos messages et alertes importants",
      kpi_total: "Total notifications",
      kpi_non_lues: "Non lues",
      kpi_lues: "Lues",
      kpi_aujourd_hui: "Aujourd'hui",
      kpi_aujourd_hui_sub: "{n} notification(s)",
      liste_titre: "Liste des notifications",
      btn_tout_lire: "Marquer tout comme lu",
      btn_supprimer_tout: "Supprimer tout",
      btn_voir: "Voir",
      btn_supprimer: "Supprimer",
      marquer_lu: "Marquer comme lu",
      marquer_non_lu: "Marquer comme non lu",
      filtres_titre: "Filtres",
      lbl_type: "Type de notification",
      tous_types: "Tous les types",
      lbl_statut: "Statut",
      tous_statuts: "Toutes les notifications",
      statut_non_lues: "Non lues uniquement",
      statut_lues: "Lues uniquement",
      lbl_periode: "Période",
      periode_toute: "Toute la période",
      periode_7j: "7 derniers jours",
      periode_30j: "30 derniers jours",
      periode_aujourdhui: "Aujourd'hui",
      btn_appliquer: "Appliquer les filtres",
      btn_reinitialiser: "Réinitialiser",
      info_titre: "Informations",
      info_non_lues: "Vous avez {n} notification(s) non lue(s).",
      info_aucune_non_lue: "Toutes vos notifications ont été lues.",
      btn_voir_toutes: "Voir toutes les notifications",
      affichage_range: "Affichage de {debut} à {fin} sur {total} notification(s)",
      aucune_notif: "Aucune notification à afficher pour ces critères.",
      msg_tout_lu: "Toutes les notifications ont été marquées comme lues.",
      msg_suppr_tout: "Toutes les notifications ont été supprimées.",
      msg_suppr_ok: "Notification supprimée.",
      msg_etat_lu: "Notification marquée comme lue.",
      msg_etat_non_lu: "Notification marquée comme non lue.",
      confirm_suppr_tout: "Voulez-vous vraiment supprimer toutes vos notifications ?",
      confirm_suppr_une: "Voulez-vous supprimer cette notification ?",
      detail_titre: "Détail de la notification",
      detail_type: "Type",
      detail_date: "Date de création",
      detail_etat: "État",
      detail_ref: "Référence",
      etat_lu: "Lu",
      etat_non_lu: "Non lu",
      btn_fermer: "Fermer",
      btn_aller_ref: "Ouvrir l'élément lié",
      type_affectation: "Affectation",
      type_activite: "Activité",
      type_demande: "Demande",
      type_rapport: "Rapport",
      type_rappel: "Rappel",
      type_evaluation: "Évaluation",
      type_mouvement: "Mouvement",
      type_presence: "Présence",
      type_stage: "Stage",
      type_systeme: "Système"
    },
    en: {
      titre_page: "Notifications",
      sous_titre: "Your important messages and alerts",
      kpi_total: "Total notifications",
      kpi_non_lues: "Unread",
      kpi_lues: "Read",
      kpi_aujourd_hui: "Today",
      kpi_aujourd_hui_sub: "{n} notification(s)",
      liste_titre: "Notifications list",
      btn_tout_lire: "Mark all as read",
      btn_supprimer_tout: "Delete all",
      btn_voir: "View",
      btn_supprimer: "Delete",
      marquer_lu: "Mark as read",
      marquer_non_lu: "Mark as unread",
      filtres_titre: "Filters",
      lbl_type: "Notification type",
      tous_types: "All types",
      lbl_statut: "Status",
      tous_statuts: "All notifications",
      statut_non_lues: "Unread only",
      statut_lues: "Read only",
      lbl_periode: "Period",
      periode_toute: "All time",
      periode_7j: "Last 7 days",
      periode_30j: "Last 30 days",
      periode_aujourdhui: "Today",
      btn_appliquer: "Apply filters",
      btn_reinitialiser: "Reset",
      info_titre: "Information",
      info_non_lues: "You have {n} unread notification(s).",
      info_aucune_non_lue: "All your notifications have been read.",
      btn_voir_toutes: "View all notifications",
      affichage_range: "Showing {debut} to {fin} of {total} notification(s)",
      aucune_notif: "No notifications match the selected filters.",
      msg_tout_lu: "All notifications marked as read.",
      msg_suppr_tout: "All notifications deleted.",
      msg_suppr_ok: "Notification deleted.",
      msg_etat_lu: "Notification marked as read.",
      msg_etat_non_lu: "Notification marked as unread.",
      confirm_suppr_tout: "Are you sure you want to delete all notifications?",
      confirm_suppr_une: "Delete this notification?",
      detail_titre: "Notification details",
      detail_type: "Type",
      detail_date: "Created at",
      detail_etat: "Status",
      detail_ref: "Reference",
      etat_lu: "Read",
      etat_non_lu: "Unread",
      btn_fermer: "Close",
      btn_aller_ref: "Open linked item",
      type_affectation: "Assignment",
      type_activite: "Activity",
      type_demande: "Request",
      type_rapport: "Report",
      type_rappel: "Reminder",
      type_evaluation: "Evaluation",
      type_mouvement: "Movement",
      type_presence: "Attendance",
      type_stage: "Internship",
      type_systeme: "System"
    },
    sw: {
      titre_page: "Arifa",
      sous_titre: "Ujumbe wako muhimu na tahadhari",
      kpi_total: "Jumla ya arifa",
      kpi_non_lues: "Hazijasomwa",
      kpi_lues: "Zimesomwa",
      kpi_aujourd_hui: "Leo",
      kpi_aujourd_hui_sub: "arifa {n}",
      liste_titre: "Orodha ya arifa",
      btn_tout_lire: "Weka zote kuwa zimesomwa",
      btn_supprimer_tout: "Futa zote",
      btn_voir: "Angalia",
      btn_supprimer: "Futa",
      marquer_lu: "Weka imesomwa",
      marquer_non_lu: "Weka haijasomwa",
      filtres_titre: "Vichujio",
      lbl_type: "Aina ya arifa",
      tous_types: "Aina zote",
      lbl_statut: "Hali",
      tous_statuts: "Arifa zote",
      statut_non_lues: "Hazijasomwa pekee",
      statut_lues: "Zimesomwa pekee",
      lbl_periode: "Kipindi",
      periode_toute: "Wakati wote",
      periode_7j: "Siku 7 zilizopita",
      periode_30j: "Siku 30 zilizopita",
      periode_aujourdhui: "Leo",
      btn_appliquer: "Tumia vichujio",
      btn_reinitialiser: "Weka upya",
      info_titre: "Maelezo",
      info_non_lues: "Una arifa {n} ambazo hazijasomwa.",
      info_aucune_non_lue: "Arifa zako zote zimesomwa.",
      btn_voir_toutes: "Angalia arifa zote",
      affichage_range: "Inaonyesha {debut} hadi {fin} kati ya arifa {total}",
      aucune_notif: "Hakuna arifa zinazolingana na vichujio hivi.",
      msg_tout_lu: "Arifa zote zimewekwa kuwa zimesomwa.",
      msg_suppr_tout: "Arifa zote zimefutwa.",
      msg_suppr_ok: "Arifa imefutwa.",
      msg_etat_lu: "Arifa imewekwa kuwa imesomwa.",
      msg_etat_non_lu: "Arifa imewekwa kuwa haijasomwa.",
      confirm_suppr_tout: "Je, una uhakika unataka kufuta arifa zote?",
      confirm_suppr_une: "Futa arifa hii?",
      detail_titre: "Maelezo ya arifa",
      detail_type: "Aina",
      detail_date: "Tarehe ya kuundwa",
      detail_etat: "Hali",
      detail_ref: "Rejea",
      etat_lu: "Imesomwa",
      etat_non_lu: "Haijasomwa",
      btn_fermer: "Funga",
      btn_aller_ref: "Fungua kipengele husika",
      type_affectation: "Mgawo",
      type_activite: "Shughuli",
      type_demande: "Ombi",
      type_rapport: "Ripoti",
      type_rappel: "Ukumbusho",
      type_evaluation: "Tathmini",
      type_mouvement: "Uhamisho",
      type_presence: "Mahudhurio",
      type_stage: "Mafunzo",
      type_systeme: "Mfumo"
    }
  };

  window.tNotifPage = function(cle, params) {
    const langRaw = (window.Trads && typeof window.Trads.obtenirLangue === "function"
      ? window.Trads.obtenirLangue()
      : (document.documentElement.lang || localStorage.getItem("langue") || "fr")).toLowerCase();
    const lang = ["fr", "en", "sw"].includes(langRaw) ? langRaw : "fr";
    const dico = window.__notifTrads[lang] || window.__notifTrads.fr;
    let texte = dico[cle] || window.__notifTrads.fr[cle] || cle;
    if (params && typeof params === "object") {
      for (const [k, v] of Object.entries(params)) {
        texte = texte.replace(new RegExp("\{" + k + "\}", "g"), String(v));
      }
    }
    return texte;
  };
}

// __extensionTradsHistNotifParamForm : Traductions Historique, Notifications, Paramètres et Formulaires
(function () {
  if (typeof window === "undefined") return;

  const DICT_ETENDU = {
    fr: {
      // Historique
      titre_historique: "Historique des activités",
      sous_titre_historique: "Suivi chronologique des actions, connexions et modifications du système.",
      historique_recherche: "Rechercher une action, un utilisateur ou un détail...",
      historique_periode: "Période",
      historique_tout: "Toutes les entrées",
      historique_7j: "7 derniers jours",
      historique_30j: "30 derniers jours",
      historique_vide: "Aucune entrée d'historique trouvée pour ces critères.",
      historique_detail: "Détail de l'événement",
      historique_imprimer: "Imprimer",
      historique_fermer: "Fermer",

      // Notifications
      titre_notifications: "Centre de notifications",
      sous_titre_notifications: "Alertes, validations, rappels et événements récents.",
      notif_toutes: "Toutes les notifications",
      notif_non_lues: "Non lues",
      notif_lues: "Lues",
      notif_tout_marquer_lu: "Tout marquer comme lu",
      notif_marquer_lu: "Marquer comme lu",
      notif_supprimer: "Supprimer",
      notif_aucune: "Aucune notification à afficher.",

      // Paramètres
      titre_parametres: "Paramètres de l'application",
      sous_titre_parametres: "Configuration générale, apparence, sécurité, langues et préférences système.",
      param_categorie: "Catégorie",
      param_cle: "Clé",
      param_valeur: "Valeur",
      param_description: "Description",
      param_type: "Type",
      param_portee: "Portée",
      param_nouveau: "Nouveau paramètre",
      param_modifier: "Modifier le paramètre",
      param_aucun: "Aucun paramètre trouvé.",

      // Formulaires (communs)
      form_enregistrer: "Enregistrer",
      form_valider: "Valider",
      form_annuler: "Annuler",
      form_ajouter: "Ajouter",
      form_modifier: "Modifier",
      form_supprimer: "Supprimer",
      form_rechercher: "Rechercher",
      form_filtrer: "Filtrer",
      form_reinitialiser: "Réinitialiser",
      form_champ_obligatoire: "Ce champ est obligatoire.",
      form_enregistrement_ok: "Enregistrement effectué avec succès.",
      form_suppression_ok: "Élément supprimé avec succès.",
      form_erreur_enregistrement: "Une erreur est survenue lors de l'enregistrement."
    },
    en: {
      // History
      titre_historique: "Activity History",
      sous_titre_historique: "Chronological tracking of actions, logins, and system changes.",
      historique_recherche: "Search an action, user, or detail...",
      historique_periode: "Period",
      historique_tout: "All entries",
      historique_7j: "Last 7 days",
      historique_30j: "Last 30 days",
      historique_vide: "No history entries match these criteria.",
      historique_detail: "Event Details",
      historique_imprimer: "Print",
      historique_fermer: "Close",

      // Notifications
      titre_notifications: "Notifications Center",
      sous_titre_notifications: "Alerts, approvals, reminders, and recent events.",
      notif_toutes: "All notifications",
      notif_non_lues: "Unread",
      notif_lues: "Read",
      notif_tout_marquer_lu: "Mark all as read",
      notif_marquer_lu: "Mark as read",
      notif_supprimer: "Delete",
      notif_aucune: "No notifications to display.",

      // Settings
      titre_parametres: "Application Settings",
      sous_titre_parametres: "General configuration, appearance, security, languages, and system preferences.",
      param_categorie: "Category",
      param_cle: "Key",
      param_valeur: "Value",
      param_description: "Description",
      param_type: "Type",
      param_portee: "Scope",
      param_nouveau: "New setting",
      param_modifier: "Edit setting",
      param_aucun: "No settings found.",

      // Forms
      form_enregistrer: "Save",
      form_valider: "Submit",
      form_annuler: "Cancel",
      form_ajouter: "Add",
      form_modifier: "Edit",
      form_supprimer: "Delete",
      form_rechercher: "Search",
      form_filtrer: "Filter",
      form_reinitialiser: "Reset",
      form_champ_obligatoire: "This field is required.",
      form_enregistrement_ok: "Saved successfully.",
      form_suppression_ok: "Deleted successfully.",
      form_erreur_enregistrement: "An error occurred while saving."
    }
  };

  window.__DICT_ETENDU_TRADS__ = DICT_ETENDU;

  function detecterLangue() {
    try {
      const courant = (typeof window.Trads !== "undefined" && typeof window.Trads.langue === "function")
        ? window.Trads.langue()
        : (localStorage.getItem("bbs_langue") || localStorage.getItem("langue") || "fr");
      return String(courant || "fr").toLowerCase().startsWith("en") ? "en" : "fr";
    } catch (_) {
      return "fr";
    }
  }

  function traduireCleEtendue(cle, fallback) {
    const lang = detecterLangue();
    if (typeof window.Trads !== "undefined" && typeof window.Trads.t === "function") {
      const val = window.Trads.t(cle, "");
      if (val && val !== cle) return val;
    }
    const table = DICT_ETENDU[lang] || DICT_ETENDU.fr;
    if (Object.prototype.hasOwnProperty.call(table, cle)) return table[cle];
    if (Object.prototype.hasOwnProperty.call(DICT_ETENDU.fr, cle)) return DICT_ETENDU.fr[cle];
    return fallback !== undefined ? fallback : cle;
  }

  function appliquerFormulaires(racine) {
    const zone = racine || document;
    if (!zone || !zone.querySelectorAll) return;
    zone.querySelectorAll("form").forEach((form) => {
      form.querySelectorAll("[data-i18n]").forEach((el) => {
        const cle = el.getAttribute("data-i18n");
        if (cle) el.textContent = traduireCleEtendue(cle, el.textContent);
      });
      form.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const cle = el.getAttribute("data-i18n-placeholder");
        if (cle) el.setAttribute("placeholder", traduireCleEtendue(cle, el.getAttribute("placeholder") || ""));
      });
      form.querySelectorAll("[data-i18n-title]").forEach((el) => {
        const cle = el.getAttribute("data-i18n-title");
        if (cle) el.setAttribute("title", traduireCleEtendue(cle, el.getAttribute("title") || ""));
      });
    });
  }

  if (typeof window.Trads === "object" && window.Trads !== null) {
    const baseT = typeof window.Trads.t === "function" ? window.Trads.t.bind(window.Trads) : null;
    window.Trads.t = function (cle, fallback) {
      if (baseT) {
        const r = baseT(cle, "");
        if (r && r !== cle) return r;
      }
      return traduireCleEtendue(cle, fallback);
    };
    if (typeof window.Trads.appliquerFormulaires !== "function") {
      window.Trads.appliquerFormulaires = appliquerFormulaires;
    }
  } else {
    window.Trads = {
      t: traduireCleEtendue,
      appliquerFormulaires: appliquerFormulaires,
      appliquerDom: function (racine) {
        appliquerFormulaires(racine || document);
      }
    };
  }
})();

// __tradsFormulairesComplets : Traductions FR, EN, SW sans risque de récursion
(function () {
  if (typeof window === "undefined" || window.__tradsFrEnSwSafe) return;
  window.__tradsFrEnSwSafe = true;

  const FORM_DICT = {
    fr: {
      titre_historique: "Historique des activités",
      sous_titre_historique: "Suivi chronologique des actions, connexions et modifications du système.",
      historique_recherche: "Rechercher une action, un utilisateur ou un détail...",
      historique_periode: "Période",
      historique_tout: "Toutes les entrées",
      historique_7j: "7 derniers jours",
      historique_30j: "30 derniers jours",
      historique_vide: "Aucune entrée d'historique trouvée pour ces critères.",
      historique_detail: "Détail de l'événement",
      historique_imprimer: "Imprimer",
      historique_fermer: "Fermer",
      hist_recherche_ph: "Rechercher une action, un utilisateur...",
      hist_btn_rechercher: "Rechercher",
      hist_btn_reset: "Réinitialiser",
      hist_voir_detail: "Voir le détail",
      hist_imprimer_detail: "Imprimer le détail",
      titre_notifications: "Centre de notifications",
      sous_titre_notifications: "Alertes, validations, rappels et événements récents.",
      notif_toutes: "Toutes les notifications",
      notif_non_lues: "Non lues",
      notif_lues: "Lues",
      notif_tout_marquer_lu: "Tout marquer comme lu",
      notif_marquer_lu: "Marquer comme lu",
      notif_supprimer: "Supprimer",
      notif_aucune: "Aucune notification à afficher.",
      notif_recherche_ph: "Titre, message, utilisateur...",
      titre_parametres: "Paramètres de l'application",
      sous_titre_parametres: "Configuration générale, apparence, sécurité, langues et préférences système.",
      param_categorie: "Catégorie",
      param_cle: "Clé",
      param_valeur: "Valeur",
      param_description: "Description",
      param_type: "Type",
      param_portee: "Portée",
      param_nouveau: "Nouveau paramètre",
      param_modifier: "Modifier le paramètre",
      param_aucun: "Aucun paramètre trouvé.",
      pm_nouveau_param: "Nouveau paramètre",
      pm_export_excel: "Exporter Excel",
      pm_export_pdf: "Exporter PDF",
      pm_recherche_ph: "Rechercher un paramètre...",
      pm_lbl_categorie: "Catégorie",
      pm_lbl_nom_param: "Nom du paramètre",
      pm_ph_nom_param: "ex: Langue par défaut",
      pm_lbl_valeur_param: "Valeur du paramètre",
      pm_ph_valeur_param: "ex: Gestion des Stagiaires",
      pm_lbl_portee: "Portée",
      pm_lbl_description: "Description",
      pm_ph_description: "Description du paramètre",
      pm_btn_annuler: "Annuler",
      pm_btn_enregistrer: "Enregistrer",
      form_enregistrer: "Enregistrer",
      form_valider: "Valider",
      form_annuler: "Annuler",
      form_ajouter: "Ajouter",
      form_modifier: "Modifier",
      form_supprimer: "Supprimer",
      form_rechercher: "Rechercher",
      form_filtrer: "Filtrer",
      form_reinitialiser: "Réinitialiser",
      form_champ_obligatoire: "Ce champ est obligatoire.",
      form_enregistrement_ok: "Enregistrement effectué avec succès.",
      form_suppression_ok: "Élément supprimé avec succès.",
      form_erreur_enregistrement: "Une erreur est survenue lors de l'enregistrement."
    },
    en: {
      titre_historique: "Activity History",
      sous_titre_historique: "Chronological tracking of actions, logins, and system changes.",
      historique_recherche: "Search an action, user, or detail...",
      historique_periode: "Period",
      historique_tout: "All entries",
      historique_7j: "Last 7 days",
      historique_30j: "Last 30 days",
      historique_vide: "No history entries match these criteria.",
      historique_detail: "Event Details",
      historique_imprimer: "Print",
      historique_fermer: "Close",
      hist_recherche_ph: "Search an action, user...",
      hist_btn_rechercher: "Search",
      hist_btn_reset: "Reset",
      hist_voir_detail: "View details",
      hist_imprimer_detail: "Print details",
      titre_notifications: "Notifications Center",
      sous_titre_notifications: "Alerts, approvals, reminders, and recent events.",
      notif_toutes: "All notifications",
      notif_non_lues: "Unread",
      notif_lues: "Read",
      notif_tout_marquer_lu: "Mark all as read",
      notif_marquer_lu: "Mark as read",
      notif_supprimer: "Delete",
      notif_aucune: "No notifications to display.",
      notif_recherche_ph: "Title, message, user...",
      titre_parametres: "Application Settings",
      sous_titre_parametres: "General configuration, appearance, security, languages, and system preferences.",
      param_categorie: "Category",
      param_cle: "Key",
      param_valeur: "Value",
      param_description: "Description",
      param_type: "Type",
      param_portee: "Scope",
      param_nouveau: "New setting",
      param_modifier: "Edit setting",
      param_aucun: "No settings found.",
      pm_nouveau_param: "New setting",
      pm_export_excel: "Export Excel",
      pm_export_pdf: "Export PDF",
      pm_recherche_ph: "Search a setting...",
      pm_lbl_categorie: "Category",
      pm_lbl_nom_param: "Setting name",
      pm_ph_nom_param: "e.g. Default language",
      pm_lbl_valeur_param: "Setting value",
      pm_ph_valeur_param: "e.g. Interns Management",
      pm_lbl_portee: "Scope",
      pm_lbl_description: "Description",
      pm_ph_description: "Setting description",
      pm_btn_annuler: "Cancel",
      pm_btn_enregistrer: "Save",
      form_enregistrer: "Save",
      form_valider: "Submit",
      form_annuler: "Cancel",
      form_ajouter: "Add",
      form_modifier: "Edit",
      form_supprimer: "Delete",
      form_rechercher: "Search",
      form_filtrer: "Filter",
      form_reinitialiser: "Reset",
      form_champ_obligatoire: "This field is required.",
      form_enregistrement_ok: "Saved successfully.",
      form_suppression_ok: "Deleted successfully.",
      form_erreur_enregistrement: "An error occurred while saving."
    },
    sw: {
      titre_historique: "Historia ya Shughuli",
      sous_titre_historique: "Ufuatiliaji wa ratiba wa vitendo, kuingia na mabadiliko ya mfumo.",
      historique_recherche: "Tafuta kitendo, mtumiaji au maelezo...",
      historique_periode: "Kipindi",
      historique_tout: "Rekodi zote",
      historique_7j: "Siku 7 zilizopita",
      historique_30j: "Siku 30 zilizopita",
      historique_vide: "Hakuna rekodi za historia zinazolingana na vigezo hivi.",
      historique_detail: "Maelezo ya tukio",
      historique_imprimer: "Chapisha",
      historique_fermer: "Funga",
      hist_recherche_ph: "Tafuta kitendo, mtumiaji...",
      hist_btn_rechercher: "Tafuta",
      hist_btn_reset: "Weka upya",
      hist_voir_detail: "Ona maelezo",
      hist_imprimer_detail: "Chapisha maelezo",
      titre_notifications: "Kituo cha Arifa",
      sous_titre_notifications: "Tahadhari, idhini, vikumbusho na matukio ya hivi karibuni.",
      notif_toutes: "Arifa zote",
      notif_non_lues: "Hazijasomwa",
      notif_lues: "Zimesomwa",
      notif_tout_marquer_lu: "Weka zote kuwa zimesomwa",
      notif_marquer_lu: "Weka kuwa imesomwa",
      notif_supprimer: "Futa",
      notif_aucune: "Hakuna arifa za kuonyesha.",
      notif_recherche_ph: "Kichwa, ujumbe, mtumiaji...",
      titre_parametres: "Mipangilio ya Programu",
      sous_titre_parametres: "Usanidi wa jumla, muonekano, usalama, lugha na mapendeleo ya mfumo.",
      param_categorie: "Jamii",
      param_cle: "Ufunguo",
      param_valeur: "Thamani",
      param_description: "Maelezo",
      param_type: "Aina",
      param_portee: "Upeo",
      param_nouveau: "Mpangilio mpya",
      param_modifier: "Hariri mpangilio",
      param_aucun: "Hakuna mipangilio iliyopatikana.",
      pm_nouveau_param: "Mpangilio mpya",
      pm_export_excel: "Hamisha Excel",
      pm_export_pdf: "Hamisha PDF",
      pm_recherche_ph: "Tafuta mpangilio...",
      pm_lbl_categorie: "Jamii",
      pm_lbl_nom_param: "Jina la mpangilio",
      pm_ph_nom_param: "mf. Lugha chaguo-msingi",
      pm_lbl_valeur_param: "Thamani ya mpangilio",
      pm_ph_valeur_param: "mf. Usimamizi wa Wanafunzi",
      pm_lbl_portee: "Upeo",
      pm_lbl_description: "Maelezo",
      pm_ph_description: "Maelezo ya mpangilio",
      pm_btn_annuler: "Ghairi",
      pm_btn_enregistrer: "Hifadhi",
      form_enregistrer: "Hifadhi",
      form_valider: "Thibitisha",
      form_annuler: "Ghairi",
      form_ajouter: "Ongeza",
      form_modifier: "Hariri",
      form_supprimer: "Futa",
      form_rechercher: "Tafuta",
      form_filtrer: "Chuja",
      form_reinitialiser: "Weka upya",
      form_champ_obligatoire: "Sehemu hii inahitajika.",
      form_enregistrement_ok: "Imehifadhiwa kwa mafanikio.",
      form_suppression_ok: "Imefutwa kwa mafanikio.",
      form_erreur_enregistrement: "Hitilafu imetokea wakati wa kuhifadhi."
    }
  };

  function normLang(v) {
    const low = String(v || "fr").trim().toLowerCase();
    if (low === "en" || low.startsWith("en-")) return "en";
    if (low === "sw" || low.startsWith("sw-")) return "sw";
    return "fr";
  }

  function lireLang() {
    try {
      const l = (window.Trads && typeof window.Trads.obtenirLangue === "function" && !window.__enCoursLireLang)
        ? (() => { window.__enCoursLireLang = true; try { return window.Trads.obtenirLangue(); } finally { window.__enCoursLireLang = false; } })()
        : (localStorage.getItem("bbs_langue") || localStorage.getItem("langue") || "fr");
      return normLang(l);
    } catch (_) {
      return "fr";
    }
  }

  function appliquerFormulaires(racine) {
    const zone = racine || document;
    if (!zone || !zone.querySelectorAll) return;
    zone.querySelectorAll("form").forEach((form) => {
      form.querySelectorAll("[data-i18n]").forEach((el) => {
        const cle = el.getAttribute("data-i18n");
        if (cle) el.textContent = traduireCle(cle, el.textContent);
      });
      form.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const cle = el.getAttribute("data-i18n-placeholder");
        if (cle) el.setAttribute("placeholder", traduireCle(cle, el.getAttribute("placeholder") || ""));
      });
    });
  }

  const baseT = (window.Trads && typeof window.Trads.t === "function") ? window.Trads.t.bind(window.Trads) : null;
  const baseDef = (window.Trads && typeof window.Trads.definirLangue === "function") ? window.Trads.definirLangue.bind(window.Trads) : null;

  function traduireCle(cle, repli) {
    const l = lireLang();
    const tab = FORM_DICT[l] || FORM_DICT.fr;
    if (Object.prototype.hasOwnProperty.call(tab, cle)) return tab[cle];
    if (baseT && !window.__enCoursT) {
      window.__enCoursT = true;
      try {
        const r = baseT(cle, "");
        if (r && r !== cle) return r;
      } finally {
        window.__enCoursT = false;
      }
    }
    if (Object.prototype.hasOwnProperty.call(FORM_DICT.fr, cle)) return FORM_DICT.fr[cle];
    return repli !== undefined ? repli : cle;
  }

  if (window.Trads) {
    window.Trads.t = traduireCle;
    window.Trads.appliquerFormulaires = appliquerFormulaires;
    window.Trads.definirLangue = function (lang) {
      if (window.__enCoursDef) return;
      window.__enCoursDef = true;
      try {
        const cible = normLang(lang);
        try { localStorage.setItem("bbs_langue", cible); localStorage.setItem("langue", cible); } catch (_) {}
        if (baseDef) baseDef(cible);
        appliquerFormulaires(document);
      } finally {
        window.__enCoursDef = false;
      }
    };
  }
})();

// __appliquerZonePrincipaleFrEnSw : Traduction des éléments de la zone principale en FR, EN et SW
(function () {
  if (typeof window === "undefined" || window.__zonePrincipaleTradsReady) return;
  window.__zonePrincipaleTradsReady = true;

  function lireLangueActive() {
    try {
      const l = (window.Trads && typeof window.Trads.obtenirLangue === "function" && !window.__enCoursLireLangZone)
        ? (() => { window.__enCoursLireLangZone = true; try { return window.Trads.obtenirLangue(); } finally { window.__enCoursLireLangZone = false; } })()
        : (localStorage.getItem("bbs_langue") || localStorage.getItem("langue") || "fr");
      const low = String(l || "fr").trim().toLowerCase();
      if (low === "en" || low.startsWith("en-")) return "en";
      if (low === "sw" || low.startsWith("sw-")) return "sw";
      return "fr";
    } catch (_) {
      return "fr";
    }
  }

  function tZone(cle, repli) {
    const lang = lireLangueActive();
    const dict = window.__FORM_DICT_TRADS__ || {};
    if (dict[lang] && Object.prototype.hasOwnProperty.call(dict[lang], cle)) {
      return dict[lang][cle];
    }
    if (dict.fr && Object.prototype.hasOwnProperty.call(dict.fr, cle)) {
      return dict.fr[cle];
    }
    return repli !== undefined ? repli : cle;
  }

  function appliquerZonePrincipale(racine) {
    if (window.__enCoursAppliquerZone) return;
    window.__enCoursAppliquerZone = true;
    try {
      const zone = (racine && racine.nodeType === 1)
        ? racine
        : (document.getElementById("contenu-principal") || document.querySelector("main") || document.body);
      if (!zone || !zone.querySelectorAll) return;

      zone.querySelectorAll("[data-i18n]").forEach((el) => {
        const cle = el.getAttribute("data-i18n");
        if (cle) el.textContent = tZone(cle, el.textContent);
      });

      zone.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const cle = el.getAttribute("data-i18n-placeholder");
        if (cle) el.setAttribute("placeholder", tZone(cle, el.getAttribute("placeholder") || ""));
      });

      zone.querySelectorAll("[data-i18n-title]").forEach((el) => {
        const cle = el.getAttribute("data-i18n-title");
        if (cle) el.setAttribute("title", tZone(cle, el.getAttribute("title") || ""));
      });

      const replacementsTexte = [
        ["Nouveau paramètre", "pm_nouveau_param"],
        ["Exporter Excel", "pm_export_excel"],
        ["Exporter PDF", "pm_export_pdf"],
        ["Catégorie", "pm_lbl_categorie"],
        ["Nom du paramètre", "pm_lbl_nom_param"],
        ["Valeur du paramètre", "pm_lbl_valeur_param"],
        ["Portée", "pm_lbl_portee"],
        ["Description", "pm_lbl_description"],
        ["Annuler", "pm_btn_annuler"],
        ["Enregistrer", "pm_btn_enregistrer"],
        ["Rechercher", "hist_btn_rechercher"],
        ["Réinitialiser", "hist_btn_reset"],
        ["Imprimer le détail", "hist_imprimer_detail"]
      ];

      zone.querySelectorAll("button, label, h1, h2, h3, span, a").forEach((el) => {
        if (el.children && el.children.length > 0 && el.tagName !== "BUTTON" && el.tagName !== "LABEL") return;
        const txtCourant = String(el.textContent || "").trim();
        for (const [frTexte, cle] of replacementsTexte) {
          if (txtCourant === frTexte) {
            el.textContent = tZone(cle, frTexte);
            break;
          }
        }
      });

      const replacementsPlaceholder = [
        ["Rechercher un paramètre...", "pm_recherche_ph"],
        ["ex: Langue par défaut", "pm_ph_nom_param"],
        ["ex: Gestion des Stagiaires", "pm_ph_valeur_param"],
        ["Description du paramètre", "pm_ph_description"],
        ["Rechercher une action, un utilisateur...", "hist_recherche_ph"],
        ["Titre, message, utilisateur...", "notif_recherche_ph"]
      ];

      zone.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((inp) => {
        const ph = String(inp.getAttribute("placeholder") || "").trim();
        for (const [frPh, cle] of replacementsPlaceholder) {
          if (ph === frPh) {
            inp.setAttribute("placeholder", tZone(cle, frPh));
            break;
          }
        }
      });
    } finally {
      window.__enCoursAppliquerZone = false;
    }
  }

  if (window.Trads) {
    window.Trads.appliquerZonePrincipale = appliquerZonePrincipale;
    const prevDef = typeof window.Trads.definirLangue === "function" ? window.Trads.definirLangue.bind(window.Trads) : null;
    window.Trads.definirLangue = function (lang) {
      if (window.__enCoursDefZone) return;
      window.__enCoursDefZone = true;
      try {
        if (prevDef) prevDef(lang);
        appliquerZonePrincipale(document.getElementById("contenu-principal") || document.body);
      } finally {
        window.__enCoursDefZone = false;
      }
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    appliquerZonePrincipale(document.getElementById("contenu-principal") || document.body);
  });
})();


// --- Correctif unifié changement de langue FR / EN / SW ---
if (typeof window !== "undefined") {
  const normaliserLangueUnifiee = (val) => {
    const v = String(val || "").trim().toLowerCase();
    if (v.startsWith("en")) return "en";
    if (v.startsWith("sw")) return "sw";
    if (v.startsWith("fr")) return "fr";
    return "fr";
  };

  const appliquerToutesTraductionsUnifiees = () => {
    if (!document.body) return;
    if (window.__enCoursTradUnifiee) return;
    window.__enCoursTradUnifiee = true;
    try {
      const lang = normaliserLangueUnifiee(
        localStorage.getItem("langue") ||
        localStorage.getItem("bbs_langue") ||
        document.documentElement.lang ||
        "fr"
      );
      document.documentElement.lang = lang;

      if (window.Trads && typeof window.Trads.appliquerFormulaires === "function") {
        window.Trads.appliquerFormulaires(document.body);
      }
      if (window.Trads && typeof window.Trads.appliquerZonePrincipale === "function") {
        window.Trads.appliquerZonePrincipale(document.body);
      }
      if (typeof Trads !== "undefined" && typeof Trads.appliquerDom === "function") {
        Trads.appliquerDom(document.body);
      }
    } finally {
      window.__enCoursTradUnifiee = false;
    }
  };

  const baseDefinirLangue =
    window.Trads && typeof window.Trads.definirLangue === "function"
      ? window.Trads.definirLangue.bind(window.Trads)
      : null;

  if (window.Trads) {
    window.Trads.definirLangue = function (langue) {
      const code = normaliserLangueUnifiee(langue);
      try {
        localStorage.setItem("langue", code);
        localStorage.setItem("bbs_langue", code);
      } catch (_) {}
      document.documentElement.lang = code;

      if (baseDefinirLangue) {
        try {
          baseDefinirLangue(code);
        } catch (_) {}
      }

      appliquerToutesTraductionsUnifiees();
      setTimeout(appliquerToutesTraductionsUnifiees, 60);
      setTimeout(appliquerToutesTraductionsUnifiees, 250);

      try {
        window.dispatchEvent(new CustomEvent("changement-langue", { detail: { langue: code } }));
      } catch (_) {}
    };

    if (typeof window.Trads.obtenirLangue !== "function") {
      window.Trads.obtenirLangue = () =>
        normaliserLangueUnifiee(
          localStorage.getItem("langue") ||
          localStorage.getItem("bbs_langue") ||
          document.documentElement.lang ||
          "fr"
        );
    }
  }

  window.addEventListener("changement-langue", () => {
    appliquerToutesTraductionsUnifiees();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      appliquerToutesTraductionsUnifiees();
      setTimeout(appliquerToutesTraductionsUnifiees, 150);
    });
  } else {
    appliquerToutesTraductionsUnifiees();
    setTimeout(appliquerToutesTraductionsUnifiees, 150);
  }
}

// === EXTENSION TRADUCTIONS PARAMETRES & PAGES ===
(() => {
  try {
    const DICT_PARAM_PAGES = {
      fr: {
        parametres: "Paramètres",
        configurer_application: "Configurez l'application selon vos besoins",
        categories: "Catégories",
        portees: "Portées",
        derniere_modification: "Dernière modification",
        parametres_generaux: "Paramètres généraux",
        parametres_personnels: "Paramètres personnels",
        avances: "Avancés",
        reinitialiser: "Réinitialiser",
        enregistrer_parametres: "Enregistrer les paramètres",
        nom_etablissement: "Nom de l'établissement",
        devise: "Devise",
        duree_stage_mois: "Durée de stage (mois)",
        nombre_max_stagiaires: "Nombre max de stagiaires",
        theme_par_defaut: "Thème par défaut",
        langue_par_defaut: "Langue par défaut",
        activer_notifications: "Activer les notifications",
        mode_affichage: "Mode d'affichage",
        description_application: "Description de l'application",
        parametres_securite: "Paramètres de sécurité",
        duree_expiration_session: "Durée d'expiration de session (minutes)",
        longueur_minimale_mdp: "Longueur minimale du mot de passe",
        complexite_mdp: "Complexité du mot de passe",
        app_securisee: "Votre application est sécurisée",
        app_securisee_desc: "Les paramètres de sécurité sont conformes aux bonnes pratiques.",
        astuce: "Astuce",
        astuce_globaux: "Les paramètres globaux s'appliquent à tous les utilisateurs de l'application.",
        active: "Activé",
        desactive: "Désactivé",
        clair: "Clair",
        sombre: "Sombre",
        rechercher: "Rechercher...",
        notifications: "Notifications",
        deconnexion: "Déconnexion"
      },
      en: {
        parametres: "Settings",
        configurer_application: "Configure the application according to your needs",
        categories: "Categories",
        portees: "Scopes",
        derniere_modification: "Last updated",
        parametres_generaux: "General settings",
        parametres_personnels: "Personal settings",
        avances: "Advanced",
        reinitialiser: "Reset",
        enregistrer_parametres: "Save settings",
        nom_etablissement: "Institution name",
        devise: "Currency",
        duree_stage_mois: "Internship duration (months)",
        nombre_max_stagiaires: "Max number of interns",
        theme_par_defaut: "Default theme",
        langue_par_defaut: "Default language",
        activer_notifications: "Enable notifications",
        mode_affichage: "Display mode",
        description_application: "Application description",
        parametres_securite: "Security settings",
        duree_expiration_session: "Session timeout (minutes)",
        longueur_minimale_mdp: "Minimum password length",
        complexite_mdp: "Password complexity",
        app_securisee: "Your application is secured",
        app_securisee_desc: "Security settings comply with best practices.",
        astuce: "Tip",
        astuce_globaux: "Global settings apply to all users of the application.",
        active: "Enabled",
        desactive: "Disabled",
        clair: "Light",
        sombre: "Dark",
        rechercher: "Search...",
        notifications: "Notifications",
        deconnexion: "Logout"
      },
      sw: {
        parametres: "Mipangilio",
        configurer_application: "Sanidi programu kulingana na mahitaji yako",
        categories: "Kategoria",
        portees: "Upeo",
        derniere_modification: "Mabadiliko ya mwisho",
        parametres_generaux: "Mipangilio ya jumla",
        parametres_personnels: "Mipangilio binafsi",
        avances: "Ya juu",
        reinitialiser: "Weka upya",
        enregistrer_parametres: "Hifadhi mipangilio",
        nom_etablissement: "Jina la taasisi",
        devise: "Sarafu",
        duree_stage_mois: "Muda wa mafunzo (miezi)",
        nombre_max_stagiaires: "Idadi ya juu ya wanafunzi wa mafunzo",
        theme_par_defaut: "Mandhari chaguo-msingi",
        langue_par_defaut: "Lugha chaguo-msingi",
        activer_notifications: "Washa arifa",
        mode_affichage: "Hali ya muonekano",
        description_application: "Maelezo ya programu",
        parametres_securite: "Mipangilio ya usalama",
        duree_expiration_session: "Muda wa kuisha kwa kikao (dakika)",
        longueur_minimale_mdp: "Urefu wa chini wa nenosiri",
        complexite_mdp: "Ugumu wa nenosiri",
        app_securisee: "Programu yako ni salama",
        app_securisee_desc: "Mipangilio ya usalama inafuata miongozo bora.",
        astuce: "Kidokezo",
        astuce_globaux: "Mipangilio ya jumla inatumika kwa watumiaji wote wa programu.",
        active: "Imewashwa",
        desactive: "Imezimwa",
        clair: "Mwanga",
        sombre: "Giza",
        rechercher: "Tafuta...",
        notifications: "Arifa",
        deconnexion: "Ondoka"
      }
    };

    const lireLangueCourante = () => {
      try {
        const v =
          (typeof window.Trads === "object" && window.Trads && typeof window.Trads.obtenirLangue === "function"
            ? window.Trads.obtenirLangue()
            : null) ||
          localStorage.getItem("bbs_langue") ||
          localStorage.getItem("langue") ||
          "fr";
        return ["fr", "en", "sw"].includes(String(v).toLowerCase()) ? String(v).toLowerCase() : "fr";
      } catch (_) {
        return "fr";
      }
    };

    const appliquerSurRacine = (racine, lang) => {
      try {
        const cible = racine || document.body;
        if (!cible) return;
        const dico = DICT_PARAM_PAGES[lang] || DICT_PARAM_PAGES.fr;

        cible.querySelectorAll("[data-i18n]").forEach((el) => {
          try {
            const cle = el.getAttribute("data-i18n");
            if (cle && dico[cle]) {
              const spanEnfant = el.querySelector("span");
              if (spanEnfant && el.children.length === 1 && !el.firstChild.textContent.trim()) {
                spanEnfant.textContent = dico[cle];
              } else {
                el.textContent = dico[cle];
              }
            }
          } catch (_) {}
        });

        cible.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
          try {
            const cle = el.getAttribute("data-i18n-placeholder");
            if (cle && dico[cle]) {
              el.setAttribute("placeholder", dico[cle]);
            }
          } catch (_) {}
        });
      } catch (_) {}
    };

    if (typeof window.Trads === "object" && window.Trads) {
      const ancienAppliquer = typeof window.Trads.appliquer === "function" ? window.Trads.appliquer.bind(window.Trads) : null;
      const ancienAppliquerZone = typeof window.Trads.appliquerZonePrincipale === "function"
        ? window.Trads.appliquerZonePrincipale.bind(window.Trads)
        : null;

      window.Trads.dictionnaireParamPages = DICT_PARAM_PAGES;

      window.Trads.appliquer = function (langArg) {
        const lang = ["fr", "en", "sw"].includes(String(langArg || "").toLowerCase())
          ? String(langArg).toLowerCase()
          : lireLangueCourante();
        try {
          localStorage.setItem("bbs_langue", lang);
          localStorage.setItem("langue", lang);
        } catch (_) {}
        try {
          if (document.documentElement) document.documentElement.setAttribute("lang", lang);
        } catch (_) {}
        if (ancienAppliquer) {
          try { ancienAppliquer(lang); } catch (_) {}
        }
        appliquerSurRacine(document.body, lang);
        try {
          window.dispatchEvent(new CustomEvent("bbs-langue-changee", { detail: { langue: lang } }));
        } catch (_) {}
      };

      window.Trads.appliquerZonePrincipale = function (zone) {
        if (ancienAppliquerZone) {
          try { ancienAppliquerZone(zone); } catch (_) {}
        }
        appliquerSurRacine(zone || document.getElementById("contenu-principal"), lireLangueCourante());
      };
    }

    window.appliquerTraductionsGlobales = function (langArg) {
      try {
        const lang = ["fr", "en", "sw"].includes(String(langArg || "").toLowerCase())
          ? String(langArg).toLowerCase()
          : lireLangueCourante();
        if (window.Trads && typeof window.Trads.appliquer === "function") {
          window.Trads.appliquer(lang);
        } else {
          appliquerSurRacine(document.body, lang);
        }
      } catch (_) {}
    };
  } catch (_) {}
})();

// === TABLEAU TRADUCTIONS UI PARAMETRES FR / EN / SW ===
(() => {
  try {
    const PAIRES_UI = [
      ["Paramètres", "Settings", "Mipangilio"],
      ["Configurez l'application selon vos besoins", "Configure the application according to your needs", "Sanidi programu kulingana na mahitaji yako"],
      ["Catégories", "Categories", "Kategoria"],
      ["Portées", "Scopes", "Upeo"],
      ["Dernière modification", "Last updated", "Mabadiliko ya mwisho"],
      ["Paramètres généraux", "General settings", "Mipangilio ya jumla"],
      ["Paramètres personnels", "Personal settings", "Mipangilio binafsi"],
      ["Avancés", "Advanced", "Ya juu"],
      ["Paramètres généraux de l'application", "General application settings", "Mipangilio ya jumla ya programu"],
      ["Paramètres personnels de l'utilisateur", "User personal settings", "Mipangilio binafsi ya mtumiaji"],
      ["Paramètres avancés du système", "Advanced system settings", "Mipangilio ya juu ya mfumo"],
      ["Réinitialiser", "Reset", "Weka upya"],
      ["Enregistrer les paramètres", "Save settings", "Hifadhi mipangilio"],
      ["Nom de l'établissement", "Institution name", "Jina la taasisi"],
      ["Devise", "Currency", "Sarafu"],
      ["Durée de stage (mois)", "Internship duration (months)", "Muda wa mafunzo (miezi)"],
      ["Nombre max de stagiaires", "Max number of interns", "Idadi ya juu ya wanafunzi wa mafunzo"],
      ["Thème par défaut", "Default theme", "Mandhari chaguo-msingi"],
      ["Langue par défaut", "Default language", "Lugha chaguo-msingi"],
      ["Activer les notifications", "Enable notifications", "Washa arifa"],
      ["Mode d'affichage", "Display mode", "Hali ya muonekano"],
      ["Description de l'application", "Application description", "Maelezo ya programu"],
      ["Plateforme de gestion des mouvements et du suivi des stagiaires...", "Platform for managing intern movements and tracking...", "Jukwaa la kusimamia mienendo na ufuatiliaji wa wanafunzi wa mafunzo..."],
      ["Paramètres de sécurité", "Security settings", "Mipangilio ya usalama"],
      ["Durée d'expiration de session (minutes)", "Session timeout (minutes)", "Muda wa kuisha kwa kikao (dakika)"],
      ["Longueur minimale du mot de passe", "Minimum password length", "Urefu wa chini wa nenosiri"],
      ["Complexité du mot de passe", "Password complexity", "Ugumu wa nenosiri"],
      ["Votre application est sécurisée", "Your application is secured", "Programu yako ni salama"],
      ["Les paramètres de sécurité sont conformes aux bonnes pratiques.", "Security settings comply with best practices.", "Mipangilio ya usalama inafuata miongozo bora."],
      ["Astuce", "Tip", "Kidokezo"],
      ["Les paramètres globaux s'appliquent à tous les utilisateurs de l'application.", "Global settings apply to all users of the application.", "Mipangilio ya jumla inatumika kwa watumiaji wote wa programu."],
      ["Activé", "Enabled", "Imewashwa"],
      ["Désactivé", "Disabled", "Imezimwa"],
      ["Clair", "Light", "Mwanga"],
      ["Sombre", "Dark", "Giza"],
      ["Général", "General", "Jumla"],
      ["Notifications", "Notifications", "Arifa"],
      ["Apparence", "Appearance", "Muonekano"],
      ["Sécurité", "Security", "Usalama"],
      ["Langues", "Languages", "Lugha"],
      ["Rapports", "Reports", "Ripoti"],
      ["Sauvegarde", "Backup", "Hifadhi nakala"],
      ["Divers", "Miscellaneous", "Mengineyo"],
      ["Bleu Moderne", "Modern Blue", "Bluu ya Kisasa"],
      ["Vert Émeraude", "Emerald Green", "Kijani Zumaridi"],
      ["Violet Royal", "Royal Violet", "Zambarau ya Kifalme"],
      ["Ambre Doré", "Golden Amber", "Kahawia ya Dhahabu"],
      ["Français (FR)", "French (FR)", "Kifaransa (FR)"],
      ["English (EN)", "English (EN)", "Kiingereza (EN)"],
      ["Kiswahili (SW)", "Swahili (SW)", "Kiswahili (SW)"],
      ["Activée", "Enabled", "Imewashwa"],
      ["Standard", "Standard", "Wastani"],
      ["Élevée", "High", "Juu"],
      ["Rechercher...", "Search...", "Tafuta..."],
      ["Déconnexion", "Logout", "Ondoka"]
    ];

    const mapParLangue = { fr: {}, en: {}, sw: {} };
    const versFr = {};
    PAIRES_UI.forEach(([fr, en, sw]) => {
      mapParLangue.fr[fr] = fr;
      mapParLangue.en[fr] = en;
      mapParLangue.sw[fr] = sw;
      versFr[fr] = fr;
      versFr[en] = fr;
      versFr[sw] = fr;
    });

    function obtenirLangueCouranteUI() {
      try {
        const l = (typeof Trads !== "undefined" && Trads && typeof Trads.obtenirLangue === "function")
          ? Trads.obtenirLangue()
          : (localStorage.getItem("langue") || (document.documentElement && document.documentElement.lang) || "fr");
        const low = String(l || "fr").toLowerCase();
        return ["fr", "en", "sw"].includes(low) ? low : "fr";
      } catch (_) {
        return "fr";
      }
    }

    function traduireTexteUI(texte, lang) {
      try {
        if (typeof texte !== "string") return texte;
        const trim = texte.trim();
        if (!trim) return texte;
        const sourceFr = versFr[trim];
        if (!sourceFr) return texte;
        const cible = (mapParLangue[lang] && mapParLangue[lang][sourceFr]) || sourceFr;
        return texte.replace(trim, cible);
      } catch (_) {
        return texte;
      }
    }

    function appliquerTraductionsUI(racine) {
      try {
        const base = racine || document.body;
        if (!base) return;
        const lang = obtenirLangueCouranteUI();

        const walker = document.createTreeWalker(base, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walker.nextNode())) {
          try {
            const pEl = n.parentElement;
            if (!pEl) continue;
            const tag = pEl.tagName;
            if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA") continue;
            const maj = traduireTexteUI(n.nodeValue, lang);
            if (maj !== n.nodeValue) n.nodeValue = maj;
          } catch (_) {}
        }

        base.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
          try {
            const ph = el.getAttribute("placeholder");
            const maj = traduireTexteUI(ph, lang);
            if (maj !== ph) el.setAttribute("placeholder", maj);
          } catch (_) {}
        });

        base.querySelectorAll("option").forEach((opt) => {
          try {
            const txt = opt.textContent;
            const maj = traduireTexteUI(txt, lang);
            if (maj !== txt) opt.textContent = maj;
          } catch (_) {}
        });
      } catch (_) {}
    }

    window.appliquerTraductionsUI = appliquerTraductionsUI;

    window.addEventListener("changement-langue", () => {
      try {
        appliquerTraductionsUI(document.body);
        setTimeout(() => appliquerTraductionsUI(document.body), 40);
      } catch (_) {}
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(() => appliquerTraductionsUI(document.body), 50));
    } else {
      setTimeout(() => appliquerTraductionsUI(document.body), 50);
    }
  } catch (_) {}
})();
