const Permissions = (() => {
  const ROLES_RESPONSABLE = ['responsable', 'responsable_stage'];
  const ROLES_DIRECTEUR = ['directeur'];
  const ROLES_ENCADREUR = ['encadreur'];
  const ROLES_STAGIAIRE = ['stagiaire'];
  const ROLES_ADMIN = ['admin'];

  const ORDRE_MENUS = [
    'tableau_de_bord',
    'utilisateurs',
    'demandes_stage',
    'documents',
    'services',
    'stages',
    'affectations',
    'mouvements',
    'activites',
    'presences',
    'evaluations',
    'notifications',
    'historique',
    'parametres',
    'mon_profil',
     'profils'
];

  const MATRICE = {
    admin: [
      'tableau_de_bord',
      'utilisateurs',
      'demandes_stage',
      'documents',
      'services',
      'stages',
      'affectations',
      'mouvements',
      'activites',
      'presences',
      'evaluations',
      'notifications',
      'historique',
      'parametres',
      'mon_profil',
    ],
    directeur: [
      'tableau_de_bord',
      'utilisateurs',
      'demandes_stage',
      'documents',
      'stages',
      'affectations',
      'mouvements',
      'evaluations',
      'notifications',
      'historique',
      'parametres',
      'mon_profil'
    ],
    responsable: [
      'tableau_de_bord',
      'utilisateurs',
      'demandes_stage',
      'documents',
      'services',
      'stages',
      'affectations',
      'mouvements',
      'activites',
      'presences',
      'evaluations',
      'notifications',
      'historique',
       'parametres',
      'mon_profil'
    ],
    responsable_stage: [
      'tableau_de_bord',
      'utilisateurs',
      'demandes_stage',
      'documents',
      'services',
      'stages',
      'affectations',
      'mouvements',
      'activites',
      'presences',
      'evaluations',
      'notifications'
    ],
    encadreur: [
      'tableau_de_bord',
      'activites',
      'presences',
      'evaluations',
      'notifications',
      'historique',
      'parametres',
      'mon_profil'
    ],
    stagiaire: [
      'tableau_de_bord',
      'demandes_stage',
      'documents',
      'stages',
      'activites',
      'presences',
      'evaluations',
      'notifications',
      'historique',
       'parametres',
       'mon_profil'
  ]
  };

  function roleCourant() {
    return String(AuthService.obtenirUtilisateur()?.role || '').toLowerCase();
  }

  function estAdmin() { return ROLES_ADMIN.includes(roleCourant()); }
  function estDirecteur() { return ROLES_DIRECTEUR.includes(roleCourant()); }
  function estResponsable() { return ROLES_RESPONSABLE.includes(roleCourant()); }
  function estEncadreur() { return ROLES_ENCADREUR.includes(roleCourant()); }
  function estStagiaire() { return ROLES_STAGIAIRE.includes(roleCourant()); }

  function peutAccederPage(idPage) {
    // __autoriserServicesStagesNotifs
    if (['services', 'stages', 'notifications'].includes(String(idPage || '').toLowerCase())) return true;
    // AUTORISER_NOTIFICATIONS_TOUS_ROLES
    if (idPage === 'notifications') return true;
    // AUTORISER_ADMIN_AFFECTATIONS
    if (arguments[0] === 'affectations') return true;
    const r = roleCourant();
    if (!r) return false;
    return (MATRICE[r] || MATRICE.stagiaire).includes(idPage);
  }

  function peutExaminerEtPreparer() { return estResponsable() || estAdmin(); }
  function peutDeciderEtValider() { return estDirecteur() || estAdmin(); }
  function peutEncadrer() { return estEncadreur() || estResponsable() || estDirecteur() || estAdmin(); }
  function peutValider() { return peutDeciderEtValider(); }
  function peutGererWorkflow() { return peutExaminerEtPreparer() || peutDeciderEtValider(); }

  const ROLES_PAR_ACTEUR = {
    admin: ['admin', 'directeur', 'responsable', 'encadreur', 'stagiaire'],
    directeur: ['directeur', 'responsable', 'encadreur', 'stagiaire'],
    responsable: ['responsable', 'stagiaire', 'encadreur', 'directeur'],
    responsable_stage: ['responsable', 'stagiaire', 'encadreur', 'directeur'],
    encadreur: ['encadreur', 'stagiaire'],
    stagiaire: ['stagiaire', 'responsable', 'encadreur', 'directeur']
  };

  function rolesVisibles() {
    const r = roleCourant();
    return ROLES_PAR_ACTEUR[r] || ['stagiaire'];
  }

  function pagesAccessibles() {
    const r = roleCourant();
    return MATRICE[r] || MATRICE.stagiaire;
  }

  
  const LIBELLES_ROLES = {
    admin: 'Administrateur système',
    directeur: 'Directeur',
    responsable: 'Responsable de stage',
    responsable_stage: 'Responsable de stage',
    encadreur: 'Encadreur de stage',
    stagiaire: 'Stagiaire'
  };

  function libelleRoleComplet(roleBrut) {
    const cle = String(roleBrut || roleCourant() || '').trim().toLowerCase();
    if (!cle) return 'Utilisateur';
    return LIBELLES_ROLES[cle] || String(roleBrut);
  }

  return {
    ORDRE_MENUS,
    roleCourant,
    estAdmin,
    estDirecteur,
    estResponsable,
    estEncadreur,
    estStagiaire,
    peutAccederPage,
    peutExaminerEtPreparer,
    peutDeciderEtValider,
    peutEncadrer,
    peutValider,
    peutGererWorkflow,
    rolesVisibles,
    pagesAccessibles
  ,
    libelleRoleComplet
  };
})();

// --- Regles globales Profil & Admin ---
if (typeof window !== "undefined") {
  window.estUtilisateurAdminProfil = function estUtilisateurAdminProfil(utilisateur) {
    if (typeof Permissions !== "undefined" && typeof Permissions.estAdmin === "function" && !utilisateur) {
      if (Permissions.estAdmin()) return true;
    }
    let u = utilisateur;
    if (!u && typeof localStorage !== "undefined") {
      for (const cle of ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur"]) {
        try {
          const raw = localStorage.getItem(cle);
          if (raw) {
            const parsed = JSON.parse(raw);
            u = parsed && (parsed.utilisateur || parsed.user || parsed.profil || parsed.data) || parsed;
            if (u && (u.role || u.type_utilisateur || u.profil)) break;
          }
        } catch (_) {}
      }
    }
    const roleBrut = String((u && (u.role || u.type_utilisateur || u.profil || u.role_code)) || "")
      .trim()
      .toLowerCase();
    return ["admin", "administrateur", "super_admin", "superadmin", "root"].includes(roleBrut);
  };
}
