const PageAffectations = (() => {
  let cacheAffectations = [];
  let cacheStages = [];
  let cacheServices = [];
  let cacheStagiaires = [];
  let cacheEncadreurs = [];
  let filtreRecherche = '';
  let filtreStatut = '';
  let pageCourante = 1;
  const taillePage = 5;
  let conteneurCourant = null;
  let soumissionEnCours = false;

  async function appelerApi(chemin, options = undefined) {
    if (typeof ApiClient !== 'undefined' && typeof ApiClient.requete === 'function') {
      return options !== undefined ? ApiClient.requete(chemin, options) : ApiClient.requete(chemin);
    }
    return [];
  }

  const STATUTS_AFFECTATION = [
    'brouillon',
    'en_attente_validation',
    'validee',
    'refusee',
    'modifiee',
    'terminee',
    'annulee'
  ];

  const LISTE_STATUTS_TEXTE = STATUTS_AFFECTATION.join(', ');

  function roleUtilisateurCourant() {
    if (typeof AuthService !== 'undefined' && typeof AuthService.obtenirUtilisateur === 'function') {
      return String(AuthService.obtenirUtilisateur()?.role || '').toLowerCase();
    }
    return '';
  }

  function peutModifierAffectation() {
    if (typeof window.Permissions !== 'undefined') {
      if (typeof window.Permissions.peutExaminerEtPreparer === 'function' && window.Permissions.peutExaminerEtPreparer()) return true;
      if (typeof window.Permissions.peutDeciderEtValider === 'function' && window.Permissions.peutDeciderEtValider()) return true;
    }
    return ['admin', 'directeur', 'responsable', 'responsable_stage'].includes(roleUtilisateurCourant());
  }

  function peutSupprimerAffectation() {
    if (typeof window.Permissions !== 'undefined') {
      if (typeof window.Permissions.estAdmin === 'function' && window.Permissions.estAdmin()) return true;
      if (typeof window.Permissions.peutDeciderEtValider === 'function' && window.Permissions.peutDeciderEtValider()) return true;
      if (typeof window.Permissions.peutExaminerEtPreparer === 'function' && window.Permissions.peutExaminerEtPreparer()) return true;
    }
    return ['admin', 'directeur', 'responsable', 'responsable_stage'].includes(roleUtilisateurCourant());
  }

  function peutChangerStatutAffectation() {
    return peutModifierAffectation();
  }

  function echap(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function extraireListe(rep) {
    if (Array.isArray(rep)) return rep;
    if (!rep || typeof rep !== 'object') return [];
    for (const cle of ['affectations', 'stages', 'services', 'utilisateurs', 'donnees', 'rows', 'items', 'data']) {
      if (Array.isArray(rep[cle])) return rep[cle];
      if (rep[cle] && typeof rep[cle] === 'object') {
        for (const sous of ['affectations', 'stages', 'services', 'utilisateurs', 'donnees', 'rows', 'items']) {
          if (Array.isArray(rep[cle][sous])) return rep[cle][sous];
        }
      }
    }
    return [];
  }

  function nomComplet(prenom, nom, fallback = '—') {
    const txt = `${prenom || ''} ${nom || ''}`.trim();
    return txt || fallback;
  }

  function formaterDateCourte(d) {
    if (!d) return '—';
    const s = String(d).slice(0, 10);
    const p = s.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : s;
  }

  function normaliserPhoto(src) {
    if (!src || typeof src !== 'string') return '';
    const v = src.trim();
    if (!v || v === 'null' || v === 'undefined') return '';
    if (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://')) {
      return v;
    }
    const nettoye = v.replace(/^(\.\.\/)+/, '').replace(/^\.?\//, '');
    if (!nettoye) return '';
    if (nettoye.startsWith('uploads/') || nettoye.startsWith('assets/') || nettoye.startsWith('images/')) {
      return '/' + nettoye;
    }
    if (nettoye.startsWith('backend/uploads/')) {
      return '/' + nettoye.slice('backend/'.length);
    }
    return '/uploads/photos/' + nettoye.replace(/^uploads\/photos\//, '');
  }

  function lirePhotoDepuisStorage(idActeur, emailActeur = '', roleActeur = '') {
    try {
      if (typeof localStorage === 'undefined') return '';
      const idStr = String(idActeur || '').trim();
      const emailStr = String(emailActeur || '').trim();
      const roleStr = String(roleActeur || '').trim();
      const clesCibles = [];
      if (idStr && emailStr && roleStr) clesCibles.push(`bbs_photo_acteur_${idStr}_${emailStr}_${roleStr}`);
      if (idStr && emailStr) clesCibles.push(`bbs_photo_acteur_${idStr}_${emailStr}`);
      if (idStr) {
        clesCibles.push(
          `bbs_photo_acteur_${idStr}`,
          `photo_profil_${idStr}`,
          `photo_${idStr}`,
          `avatar_${idStr}`
        );
      }
      if (emailStr) {
        clesCibles.push(`bbs_photo_acteur_${emailStr}`, `photo_profil_${emailStr}`);
      }

      for (const cle of clesCibles) {
        if (!cle) continue;
        const val = localStorage.getItem(cle);
        if (typeof val === 'string' && val.trim()) {
          const norm = normaliserPhoto(val.trim());
          if (norm) return norm;
        }
      }

      if (idStr || emailStr) {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || !/photo|avatar|profil|acteur/i.test(k)) continue;
          const matchId = idStr && new RegExp(`(^|_)${idStr}($|_)`).test(k);
          const matchEmail = emailStr && k.includes(emailStr);
          if (matchId || matchEmail) {
            const val = localStorage.getItem(k);
            if (typeof val === 'string' && val.trim()) {
              const norm = normaliserPhoto(val.trim());
              if (norm) return norm;
            }
          }
        }
      }
    } catch (_) {}
    return '';
  }

  function recupererPhotoProfilSysteme(candidatsObj = [], idActeur = '', emailActeur = '', roleActeur = '') {
    for (const obj of candidatsObj) {
      if (!obj || typeof obj !== 'object') continue;
      const raw = obj.photo_profil || obj.photoProfil || obj.photo || obj.avatar || obj.image || obj.photo_url || obj.url_photo || obj.chemin_photo || '';
      if (typeof raw === 'string' && raw.trim()) {
        const norm = normaliserPhoto(raw.trim());
        if (norm) return norm;
      }
    }
    return lirePhotoDepuisStorage(idActeur, emailActeur, roleActeur);
  }

  
  function extrairePhotoProfil(obj) {
    if (!obj || typeof obj !== 'object') return '';
    return recupererPhotoProfilSysteme([obj]);
  }
  function initialesDe(nomTexte, fallback = 'U') {
    const parties = String(nomTexte || '').replace(/^(M\.|Mme|Mr)\s+/i, '').trim().split(/\s+/).filter(Boolean);
    if (!parties.length) return fallback;
    return ((parties[0][0] || '') + (parties[1]?.[0] || parties[0][1] || '') || fallback).toUpperCase();
  }

  
  window.ouvrirPhotoAffectationAgrandi = function ouvrirPhotoAffectationAgrandi(event, urlPhoto, nomPersonne) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const url = String(urlPhoto || '').trim();
    if (!url) return;
    document.getElementById('aff-modale-photo-agrandie')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'aff-modale-photo-agrandie';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.72);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;z-index:9900;padding:16px;';

    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#ffffff;border-radius:14px;max-width:520px;width:100%;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.45);border:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#0f172a;color:#ffffff;">
          <strong style="font-size:14px;font-weight:700;">${echap(nomPersonne || 'Photo de profil')}</strong>
          <button type="button" id="aff-fermer-photo-agrandie" aria-label="Fermer" style="border:none;background:rgba(255,255,255,0.12);color:#ffffff;width:30px;height:30px;border-radius:8px;font-size:18px;line-height:1;cursor:pointer;">&times;</button>
        </div>
        <div style="padding:18px;display:flex;align-items:center;justify-content:center;background:#f8fafc;">
          <img src="${echap(url)}" alt="${echap(nomPersonne || 'Photo de profil')}" style="max-width:100%;max-height:68vh;border-radius:10px;object-fit:contain;box-shadow:0 8px 24px rgba(15,23,42,0.14);" />
        </div>
      </div>
    `;

    const fermer = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#aff-fermer-photo-agrandie')?.addEventListener('click', fermer);

    document.body.appendChild(overlay);
  };

  function avatarPersonneHtml(nomTexte, photoRaw, variante = 'stagiaire') {
    const init = initialesDe(nomTexte, variante === 'encadreur' ? 'E' : 'S');
    const photo = normaliserPhoto(photoRaw);
    const bgInit = variante === 'encadreur' ? '#e0e7ff;color:#3730a3;border-color:#c7d2fe;' : '#dbeafe;color:#1d4ed8;border-color:#bfdbfe;';
    const borderImg = variante === 'encadreur' ? '#818cf8' : '#60a5fa';

    const badgeInit = `<span class="aff-avatar-init" style="display:${photo ? 'none' : 'inline-flex'};width:28px;height:28px;border-radius:50%;align-items:center;justify-content:center;font-size:11px;font-weight:700;border:1px solid ${bgInit}flex-shrink:0;">${echap(init)}</span>`;
    const imgHtml = photo
      ? `<img src="${echap(photo)}" alt="${echap(nomTexte)}" title="Cliquer pour agrandir la photo de ${echap(nomTexte)}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:1.5px solid ${borderImg};flex-shrink:0;cursor:pointer;" onclick="window.ouvrirPhotoAffectationAgrandi && window.ouvrirPhotoAffectationAgrandi(event, '${echap(photo)}', '${echap(nomTexte)}')" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';" />`
      : '';

    return `<div style="display:inline-flex;align-items:center;gap:8px;min-width:0;">${imgHtml}${badgeInit}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${echap(nomTexte)}</span></div>`;
  }

  
  const DICT_AFF = {
    fr: {
      titre_page: "Affectations",
      sous_titre_page: "Gestion des affectations des stagiaires",
      kpi_total: "Affectations totales",
      kpi_validees: "Validées",
      kpi_attente: "En attente",
      kpi_refusees: "Refusées",
      kpi_terminees: "Terminées",
      recherche_placeholder: "Rechercher stagiaire, encadreur, service...",
      tous_statuts: "Tous les statuts",
      reinitialiser: "Réinitialiser",
      csv: "CSV",
      imprimer: "Imprimer",
      nouvelle_affectation: "Nouvelle affectation",
      modifier_affectation: "Modifier l'affectation",
      col_num: "#",
      col_reference: "Référence",
      col_stagiaire: "Stagiaire",
      col_stage: "Stage",
      col_service: "Service",
      col_encadreur: "Encadreur",
      col_objectifs: "Objectifs",
      col_responsabilites: "Responsabilités / Obs.",
      col_periode: "Période",
      col_affecte_par: "Affecté par",
      col_statut: "Statut",
      col_actions: "Actions",
      aucune_affectation: "Aucune affectation trouvée.",
      pagination_info: "Affichage de {debut} à {fin} sur {total} affectations",
      statut_brouillon: "Brouillon",
      statut_en_attente_validation: "En attente",
      statut_validee: "Validée",
      statut_refusee: "Refusée",
      statut_en_cours: "En cours",
      statut_terminee: "Terminée",
      statut_annulee: "Annulée",
      lbl_stage_concerne: "Stage concerné",
      opt_select_stage: "Sélectionner un stage",
      lbl_stagiaire: "Stagiaire",
      opt_select_stagiaire: "Sélectionner un stagiaire",
      lbl_service_accueil: "Service d'accueil",
      opt_select_service: "Sélectionner un service",
      lbl_encadreur: "Encadreur",
      opt_select_encadreur: "Sélectionner un encadreur",
      lbl_date_debut: "Date de début",
      lbl_date_fin: "Date de fin",
      lbl_statut: "Statut",
      lbl_objectifs: "Objectifs",
      ph_objectifs: "Objectifs de l'affectation...",
      lbl_responsabilites_obs: "Responsabilités / Observation",
      ph_responsabilites: "Responsabilités assignées...",
      annuler: "Annuler",
      enregistrer: "Enregistrer",
      mettre_a_jour: "Mettre à jour",
      fermer: "Fermer",
      details_titre: "Détails de l'affectation",
      err_stage_stagiaire: "Veuillez sélectionner un stage et un stagiaire.",
      err_champs_requis: "Veuillez remplir tous les champs obligatoires (*).",
      err_enregistrement: "Erreur lors de l'enregistrement de l'affectation.",
      ok_maj: "Affectation mise à jour.",
      ok_enregistre: "Affectation enregistrée.",
      aucune_photo_profil: "Aucune photo enregistrée sur ce profil",
      cliquer_agrandir: "Cliquer pour agrandir",
      pagination_zero: "Affichage de 0 affectation",
      titre_voir: "Voir détails",
      titre_modifier: "Modifier",
      titre_statut: "Changer le statut",
      titre_valider: "Valider",
      titre_refuser: "Refuser",
      titre_supprimer: "Supprimer"
    },
    en: {
      titre_page: "Assignments",
      sous_titre_page: "Intern assignment management",
      kpi_total: "Total assignments",
      kpi_validees: "Approved",
      kpi_attente: "Pending",
      kpi_refusees: "Rejected",
      kpi_terminees: "Completed",
      recherche_placeholder: "Search intern, supervisor, department...",
      tous_statuts: "All statuses",
      reinitialiser: "Reset",
      csv: "CSV",
      imprimer: "Print",
      nouvelle_affectation: "New assignment",
      modifier_affectation: "Edit assignment",
      col_num: "#",
      col_reference: "Reference",
      col_stagiaire: "Intern",
      col_stage: "Internship",
      col_service: "Department",
      col_encadreur: "Supervisor",
      col_objectifs: "Objectives",
      col_responsabilites: "Responsibilities / Notes",
      col_periode: "Period",
      col_affecte_par: "Assigned by",
      col_statut: "Status",
      col_actions: "Actions",
      aucune_affectation: "No assignments found.",
      pagination_info: "Showing {debut} to {fin} of {total} assignments",
      statut_brouillon: "Draft",
      statut_en_attente_validation: "Pending",
      statut_validee: "Approved",
      statut_refusee: "Rejected",
      statut_en_cours: "In progress",
      statut_terminee: "Completed",
      statut_annulee: "Cancelled",
      lbl_stage_concerne: "Target internship",
      opt_select_stage: "Select an internship",
      lbl_stagiaire: "Intern",
      opt_select_stagiaire: "Select an intern",
      lbl_service_accueil: "Host department",
      opt_select_service: "Select a department",
      lbl_encadreur: "Supervisor",
      opt_select_encadreur: "Select a supervisor",
      lbl_date_debut: "Start date",
      lbl_date_fin: "End date",
      lbl_statut: "Status",
      lbl_objectifs: "Objectives",
      ph_objectifs: "Assignment objectives...",
      lbl_responsabilites_obs: "Responsibilities / Notes",
      ph_responsabilites: "Assigned responsibilities...",
      annuler: "Cancel",
      enregistrer: "Save",
      mettre_a_jour: "Update",
      fermer: "Close",
      details_titre: "Assignment details",
      err_stage_stagiaire: "Please select an internship and an intern.",
      err_champs_requis: "Please fill in all required fields (*).",
      err_enregistrement: "Error while saving the assignment.",
      ok_maj: "Assignment updated.",
      ok_enregistre: "Assignment saved.",
      aucune_photo_profil: "No profile photo saved",
      cliquer_agrandir: "Click to enlarge",
      pagination_zero: "Showing 0 assignments",
      titre_voir: "View details",
      titre_modifier: "Edit",
      titre_statut: "Change status",
      titre_valider: "Approve",
      titre_refuser: "Reject",
      titre_supprimer: "Delete"
    },
    sw: {
      titre_page: "Migao ya Wanafunzi",
      sous_titre_page: "Usimamizi wa migao ya wanafunzi wa mafunzo",
      kpi_total: "Jumla ya migao",
      kpi_validees: "Iliyoidhinishwa",
      kpi_attente: "Inayosubiri",
      kpi_refusees: "Iliyokataliwa",
      kpi_terminees: "Iliokamilika",
      recherche_placeholder: "Tafuta mwanafunzi, msimamizi, idara...",
      tous_statuts: "Hali zote",
      reinitialiser: "Weka upya",
      csv: "CSV",
      imprimer: "Chapisha",
      nouvelle_affectation: "Mgawo mpya",
      modifier_affectation: "Hariri mgawo",
      col_num: "#",
      col_reference: "Kumbukumbu",
      col_stagiaire: "Mwanafunzi",
      col_stage: "Mafunzo",
      col_service: "Idara",
      col_encadreur: "Msimamizi",
      col_objectifs: "Malengo",
      col_responsabilites: "Majukumu / Maelezo",
      col_periode: "Kipindi",
      col_affecte_par: "Amegawiwa na",
      col_statut: "Hali",
      col_actions: "Vitendo",
      aucune_affectation: "Hakuna mgawo uliopatikana.",
      pagination_info: "Inaonyesha {debut} hadi {fin} kati ya migao {total}",
      statut_brouillon: "Rasimu",
      statut_en_attente_validation: "Inasubiri",
      statut_validee: "Imeidhinishwa",
      statut_refusee: "Imekataliwa",
      statut_en_cours: "Inaendelea",
      statut_terminee: "Imekamilika",
      statut_annulee: "Imeghairiwa",
      lbl_stage_concerne: "Mafunzo husika",
      opt_select_stage: "Chagua mafunzo",
      lbl_stagiaire: "Mwanafunzi",
      opt_select_stagiaire: "Chagua mwanafunzi",
      lbl_service_accueil: "Idara inayopokea",
      opt_select_service: "Chagua idara",
      lbl_encadreur: "Msimamizi",
      opt_select_encadreur: "Chagua msimamizi",
      lbl_date_debut: "Tarehe ya kuanza",
      lbl_date_fin: "Tarehe ya kumaliza",
      lbl_statut: "Hali",
      lbl_objectifs: "Malengo",
      ph_objectifs: "Malengo ya mgawo...",
      lbl_responsabilites_obs: "Majukumu / Maelezo",
      ph_responsabilites: "Majukumu yaliyopangwa...",
      annuler: "Ghairi",
      enregistrer: "Hifadhi",
      mettre_a_jour: "Sasisha",
      fermer: "Funga",
      details_titre: "Maelezo ya mgawo",
      err_stage_stagiaire: "Tafadhali chagua mafunzo na mwanafunzi.",
      err_champs_requis: "Tafadhali jaza sehemu zote za lazima (*).",
      err_enregistrement: "Hitilafu wakati wa kuhifadhi mgawo.",
      ok_maj: "Mgawo umesasishwa.",
      ok_enregistre: "Mgawo umehifadhiwa.",
      aucune_photo_profil: "Hakuna picha ya wasifu iliyohifadhiwa",
      cliquer_agrandir: "Bofya ili kukuza",
      pagination_zero: "Inaonyesha migao 0",
      titre_voir: "Ona maelezo",
      titre_modifier: "Hariri",
      titre_statut: "Badili hali",
      titre_valider: "Idhinisha",
      titre_refuser: "Kataa",
      titre_supprimer: "Futa"
    }
  };

  function obtenirLangueAff() {
    try {
      const candidats = [
        window.Trads?.obtenirLangue?.(),
        window.BarreSuperieure?.obtenirLangue?.(),
        localStorage.getItem('langue'),
        document.documentElement?.lang
      ];
      for (const c of candidats) {
        if (!c || typeof c !== 'string') continue;
        const codeLang = c.trim().toLowerCase().slice(0, 2);
        if (DICT_AFF[codeLang]) return codeLang;
      }
    } catch (_) {}
    return 'fr';
  }

  function tAff(cle, fallback = '', vars = null) {
    const lang = obtenirLangueAff();
    const table = DICT_AFF[lang] || DICT_AFF.fr;
    let texte = table[cle] ?? DICT_AFF.fr[cle] ?? fallback ?? cle;
    if (vars && typeof vars === 'object') {
      for (const [k, v] of Object.entries(vars)) {
        texte = texte.replace(new RegExp('\{' + k + '\}', 'g'), String(v));
      }
    }
    return texte;
  }

  function libelleStatut(st) {
    const cle = 'statut_' + String(st || '').trim().toLowerCase();
    return tAff(cle, st || '—');
  }

  function badgeStatutPillHtml(st) {
    const s = String(st || 'brouillon').toLowerCase();
    const mapStyle = {
      validee: { bg: '#dcfce7', fg: '#15803d', ic: 'fa-check' },
      en_attente_validation: { bg: '#ffedd5', fg: '#c2410c', ic: 'fa-clock' },
      brouillon: { bg: '#dbeafe', fg: '#1d4ed8', ic: 'fa-user-pen' },
      modifiee: { bg: '#f3e8ff', fg: '#7e22ce', ic: 'fa-pen' },
      terminee: { bg: '#ccfbf1', fg: '#0f766e', ic: 'fa-flag-checkered' },
      refusee: { bg: '#fee2e2', fg: '#b91c1c', ic: 'fa-xmark' },
      annulee: { bg: '#f1f5f9', fg: '#475569', ic: 'fa-ban' }
    };
    const cfg = mapStyle[s] || mapStyle.brouillon;
    return `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;background:${cfg.bg};color:${cfg.fg};white-space:nowrap;"><i class="fas ${cfg.ic}" style="font-size:10px;"></i>${echap(libelleStatut(s))}</span>`;
  }

  function genererReferenceProchaine() {
    const annee = new Date().getFullYear();
    const suivant = cacheAffectations.length + 1;
    return `AFF-${annee}-${String(suivant).padStart(3, '0')}`;
  }

  function affectationsFiltrees() {
    return cacheAffectations.filter((a) => {
      if (filtreStatut && String(a.statut || '').toLowerCase() !== filtreStatut.toLowerCase()) {
        return false;
      }
      if (filtreRecherche && filtreRecherche.trim()) {
        const q = filtreRecherche.trim().toLowerCase();
        const texte = [
          a.reference_affectation,
          a.reference_stage,
          a.type_stage,
          nomComplet(a.stagiaire_prenom, a.stagiaire_nom, ''),
          nomComplet(a.encadreur_prenom, a.encadreur_nom, ''),
          a.nom_service,
          a.objectifs,
          a.statut
        ].join(' ').toLowerCase();
        if (!texte.includes(q)) return false;
      }
      return true;
    });
  }

  function mettreAJourStats() {
    if (!conteneurCourant) return;
    const setVal = (id, v) => {
      const el = conteneurCourant.querySelector(`#${id}`);
      if (el) el.textContent = String(v);
    };
    setVal('aff-kpi-total', cacheAffectations.length);
    setVal('aff-kpi-validees', cacheAffectations.filter((a) => a.statut === 'validee').length);
    setVal('aff-kpi-attente', cacheAffectations.filter((a) => a.statut === 'en_attente_validation').length);
    setVal('aff-kpi-refusees', cacheAffectations.filter((a) => a.statut === 'refusee').length);
    setVal('aff-kpi-terminees', cacheAffectations.filter((a) => a.statut === 'terminee').length);
  }

  function ouvrirModaleDetail(aff) {
    document.getElementById('aff-detail-modal')?.remove();
    const nomStag = nomComplet(aff.stagiaire_prenom, aff.stagiaire_nom, `Stagiaire #${aff.id_stagiaire || ''}`);
    const nomEnc = nomComplet(aff.encadreur_prenom, aff.encadreur_nom, `Encadreur #${aff.id_encadreur || ''}`);
    const stageLib = aff.type_stage || aff.reference_stage || `Stage #${aff.id_stage || ''}`;
    const serviceLib = aff.nom_service || `Service #${aff.id_service || ''}`;

    const overlay = document.createElement('div');
    overlay.id = 'aff-detail-modal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;z-index:9700;padding:16px;';
    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#fff;border-radius:14px;width:100%;max-width:620px;max-height:90vh;overflow:auto;box-shadow:0 24px 60px rgba(15,23,42,0.35);">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:linear-gradient(90deg,#1d6ef2,#2563eb);color:#fff;">
          <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;">
            <i class="fas fa-circle-info"></i>
            <span>Détails de l'affectation — ${echap(aff.reference_affectation || ('#' + aff.id_affectation))}</span>
          </div>
          <button type="button" id="aff-detail-x" style="border:none;background:transparent;color:#fff;font-size:22px;cursor:pointer;">&times;</button>
        </div>
        <div style="padding:18px 20px;display:grid;gap:12px;font-size:13.5px;color:#1e293b;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Stagiaire</div>
              <div style="margin-top:4px;">${avatarPersonneHtml(nomStag, aff.stagiaire_photo, 'stagiaire')}</div>
            </div>
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Encadreur</div>
              <div style="margin-top:4px;">${avatarPersonneHtml(nomEnc, aff.encadreur_photo, 'encadreur')}</div>
            </div>
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Stage</div>
              <div style="margin-top:4px;font-weight:600;">${echap(stageLib)}</div>
            </div>
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Service d'accueil</div>
              <div style="margin-top:4px;font-weight:600;">${echap(serviceLib)}</div>
            </div>
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Période</div>
              <div style="margin-top:4px;font-weight:600;">${echap(formaterDateCourte(aff.date_debut))} → ${echap(formaterDateCourte(aff.date_fin))}</div>
            </div>
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Statut</div>
              <div style="margin-top:4px;">${badgeStatutPillHtml(aff.statut)}</div>
            </div>
            <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
              <div style="font-size:11.5px;color:#64748b;font-weight:600;">Affecté par</div>
              <div style="margin-top:4px;">${aff.affecte_par_nom_affiche && aff.affecte_par_nom_affiche !== '—' ? avatarPersonneHtml(aff.affecte_par_nom_affiche, aff.affecte_par_photo_affiche || '', 'encadreur') : '—'}</div>
            </div>
          </div>
          <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
            <div style="font-size:11.5px;color:#64748b;font-weight:600;">Objectifs</div>
            <div style="margin-top:4px;">${echap(aff.objectifs || '—')}</div>
          </div>
          <div style="background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
            <div style="font-size:11.5px;color:#64748b;font-weight:600;">Responsabilités / Observation</div>
            <div style="margin-top:4px;">${echap(aff.responsabilites || aff.observation || '—')}</div>
          </div>
          <div style="display:flex;justify-content:flex-end;padding-top:6px;">
            <button type="button" id="aff-detail-fermer" style="padding:8px 16px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;cursor:pointer;">Fermer</button>
          </div>
        </div>
      </div>
    `;

    const fermer = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKeyDown);
    };
    const onKeyDown = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', onKeyDown);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#aff-detail-x')?.addEventListener('click', fermer);
    overlay.querySelector('#aff-detail-fermer')?.addEventListener('click', fermer);
    document.body.appendChild(overlay);
  }

  function ouvrirModaleFormulaireAffectation(affectationExistante = null) {
    if (!peutModifierAffectation()) {
      window.Alertes?.afficher?.("Vous n'avez pas les permissions nécessaires pour gérer une affectation.", 'erreur');
      return;
    }
    const estEdition = Boolean(affectationExistante);
    const ancien = document.getElementById('aff-modal-formulaire');
    if (ancien) ancien.remove();

    const overlay = document.createElement('div');
    overlay.id = 'aff-modal-formulaire';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.45);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:9750;padding:16px;';

    const optsStage = '<option value="">Sélectionner un stage</option>' + cacheStages.map((st) => {
      const idSt = st.id_stage ?? st.id;
      const lib = st.type_stage || st.reference_stage || ('Stage #' + idSt);
      const stagLib = nomComplet(st.stagiaire_prenom, st.stagiaire_nom, '');
      const sel = affectationExistante && Number(affectationExistante.id_stage) === Number(idSt) ? 'selected' : '';
      return '<option value="' + echap(idSt) + '" data-stagiaire="' + echap(st.id_stagiaire || '') + '" data-debut="' + echap(String(st.date_debut || '').slice(0, 10)) + '" data-fin="' + echap(String(st.date_fin_prevue || '').slice(0, 10)) + '" ' + sel + '>' + echap(lib) + (stagLib ? ' — ' + echap(stagLib) : '') + '</option>';
    }).join('');

    const optsStagiaire = '<option value="">Sélectionner un stagiaire</option>' + cacheStagiaires.map((u) => {
      const idU = u.id_utilisateur ?? u.id;
      const sel = affectationExistante && Number(affectationExistante.id_stagiaire) === Number(idU) ? 'selected' : '';
      return '<option value="' + echap(idU) + '" data-photo="' + echap(u.photo || '') + '" ' + sel + '>' + echap(nomComplet(u.prenom, u.nom, u.email || ('Stagiaire #' + idU))) + '</option>';
    }).join('');

    const optsService = '<option value="">Sélectionner un service</option>' + cacheServices.map((srv) => {
      const idS = srv.id_service ?? srv.id;
      const sel = affectationExistante && Number(affectationExistante.id_service) === Number(idS) ? 'selected' : '';
      return '<option value="' + echap(idS) + '" ' + sel + '>' + echap(srv.nom_service || srv.nom || ('Service #' + idS)) + '</option>';
    }).join('');

    const optsEncadreur = '<option value="">Sélectionner un encadreur</option>' + cacheEncadreurs.map((enc) => {
      const idE = enc.id_utilisateur ?? enc.id;
      const sel = affectationExistante && Number(affectationExistante.id_encadreur) === Number(idE) ? 'selected' : '';
      return '<option value="' + echap(idE) + '" data-photo="' + echap(enc.photo || '') + '" ' + sel + '>' + echap(nomComplet(enc.prenom, enc.nom, enc.email || ('Encadreur #' + idE))) + '</option>';
    }).join('');

    const statutCourant = affectationExistante?.statut || 'en_attente_validation';
    const optsStatut = STATUTS_AFFECTATION.map((st) =>
      '<option value="' + echap(st) + '" ' + (st === statutCourant ? 'selected' : '') + '>' + echap(libelleStatut(st)) + '</option>'
    ).join('');

    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#fff;border-radius:14px;width:100%;max-width:680px;max-height:90vh;overflow:auto;box-shadow:0 24px 60px rgba(15,23,42,0.35);">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:linear-gradient(90deg,#1d6ef2,#2563eb);color:#fff;">
          <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;">
            <i class="fas ${estEdition ? 'fa-pen-to-square' : 'fa-circle-plus'}"></i>
            <span>${estEdition ? echap(tAff('modifier_affectation')) + " " + echap(affectationExistante.reference_affectation || '') : echap(tAff('nouvelle_affectation'))}</span>
          </div>
          <button type="button" id="aff-modal-form-x" style="border:none;background:transparent;color:#fff;font-size:22px;cursor:pointer;">&times;</button>
        </div>
        <form id="aff-modal-form-el" style="padding:18px 20px;display:grid;gap:14px;margin:0;">
          <div id="aff-modal-form-err" style="display:none;padding:10px 12px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:13px;font-weight:600;"></div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Stage concerné ${estEdition ? '' : '*'}</label>
              <select name="id_stage" id="aff-m-stage" ${estEdition ? 'disabled' : 'required'} style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;background:#fff;">${optsStage}</select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Stagiaire ${estEdition ? '' : '*'}</label>
              <select name="id_stagiaire" id="aff-m-stagiaire" ${estEdition ? 'disabled' : 'required'} style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;background:#fff;">${optsStagiaire}</select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Service d'accueil *</label>
              <select name="id_service" id="aff-m-service" required style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;background:#fff;">${optsService}</select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Encadreur *</label>
              <select name="id_encadreur" id="aff-m-encadreur" required style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;background:#fff;">${optsEncadreur}</select>
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Date de début *</label>
              <input type="date" name="date_debut" id="aff-m-debut" value="${echap(String(affectationExistante?.date_debut || '').slice(0, 10))}" required style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;" />
            </div>
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Date de fin *</label>
              <input type="date" name="date_fin" id="aff-m-fin" value="${echap(String(affectationExistante?.date_fin || '').slice(0, 10))}" required style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;" />
            </div>
            ${estEdition ? `
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;" title="Statuts disponibles : ${echap(LISTE_STATUTS_TEXTE)}">Statut</label>
              <select name="statut" id="aff-m-statut" title="Statuts disponibles : ${echap(LISTE_STATUTS_TEXTE)}" style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;background:#fff;">${optsStatut}</select>
            </div>` : ''}
            <div>
              <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Objectifs</label>
              <input type="text" name="objectifs" id="aff-m-objectifs" value="${echap(affectationExistante?.objectifs || '')}" placeholder="Objectifs de l'affectation..." style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;" />
            </div>
          </div>
          <div>
            <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:5px;">Responsabilités / Observation</label>
            <input type="text" name="responsabilites" id="aff-m-resp" value="${echap(affectationExistante?.responsabilites || affectationExistante?.observation || '')}" placeholder="Responsabilités assignées..." style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;" />
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:6px;border-top:1px solid #e2e8f0;">
            <button type="button" id="aff-modal-form-cancel" style="padding:8px 16px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;cursor:pointer;">${echap(tAff('annuler'))}</button>
            <button type="submit" id="aff-modal-form-submit" style="padding:8px 18px;border-radius:8px;border:none;background:#1d6ef2;color:#fff;font-weight:700;cursor:pointer;">${estEdition ? echap(tAff('mettre_a_jour')) : echap(tAff('enregistrer'))}</button>
          </div>
        </form>
      </div>
    `;

    const fermer = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKeyDown);
    };
    const onKeyDown = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', onKeyDown);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#aff-modal-form-x')?.addEventListener('click', fermer);
    overlay.querySelector('#aff-modal-form-cancel')?.addEventListener('click', fermer);

    overlay.querySelector('#aff-m-stage')?.addEventListener('change', (e) => {
      const opt = e.currentTarget.selectedOptions[0];
      if (!opt || !opt.value) return;
      const idStag = opt.getAttribute('data-stagiaire');
      const debut = opt.getAttribute('data-debut');
      const fin = opt.getAttribute('data-fin');
      const selStag = overlay.querySelector('#aff-m-stagiaire');
      const inpDebut = overlay.querySelector('#aff-m-debut');
      const inpFin = overlay.querySelector('#aff-m-fin');
      if (idStag && selStag && !selStag.value) selStag.value = idStag;
      if (debut && inpDebut && !inpDebut.value) inpDebut.value = debut;
      if (fin && inpFin && !inpFin.value) inpFin.value = fin;
    });

    overlay.querySelector('#aff-modal-form-el')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = overlay.querySelector('#aff-modal-form-err');
      const btnSubmit = overlay.querySelector('#aff-modal-form-submit');
      const fd = new FormData(e.currentTarget);

      const idStage = Number(fd.get('id_stage') || affectationExistante?.id_stage || 0);
      const idStagiaire = Number(fd.get('id_stagiaire') || affectationExistante?.id_stagiaire || 0);
      const idService = Number(fd.get('id_service') || 0);
      const idEncadreur = Number(fd.get('id_encadreur') || 0);
      const dateDebut = String(fd.get('date_debut') || '').trim();
      const dateFin = String(fd.get('date_fin') || '').trim();
      const objectifs = String(fd.get('objectifs') || '').trim();
      const responsabilites = String(fd.get('responsabilites') || '').trim();
      const statut = String(fd.get('statut') || affectationExistante?.statut || 'en_attente_validation').trim();

      if (!estEdition && (!idStage || !idStagiaire)) {
        if (errEl) { errEl.textContent = 'Veuillez sélectionner un stage et un stagiaire.'; errEl.style.display = 'block'; }
        return;
      }
      if (!idService || !idEncadreur || !dateDebut || !dateFin) {
        if (errEl) { errEl.textContent = 'Veuillez remplir tous les champs obligatoires (*).'; errEl.style.display = 'block'; }
        return;
      }

      const payload = estEdition
        ? {
            id_service: idService,
            id_encadreur: idEncadreur,
            date_debut: dateDebut,
            date_fin: dateFin,
            statut,
            objectifs,
            responsabilites,
            observation: responsabilites
          }
        : {
            reference_affectation: genererReferenceProchaine(),
            id_stage: idStage,
            id_stagiaire: idStagiaire,
            id_service: idService,
            id_encadreur: idEncadreur,
            date_debut: dateDebut,
            date_fin: dateFin,
            statut: 'en_attente_validation',
            objectifs,
            responsabilites,
            observation: responsabilites
          };

      try {
        if (btnSubmit) btnSubmit.disabled = true;
        if (estEdition) {
          await appelerApi(`/affectations/${affectationExistante.id_affectation}`, {
            methode: 'PUT',
            corps: payload
          });
          window.Alertes?.afficher?.('Affectation mise à jour.', 'succes');
        } else {
          await appelerApi('/affectations', {
            methode: 'POST',
            corps: payload
          });
          window.Alertes?.afficher?.('Affectation enregistrée.', 'succes');
        }
        fermer();
        await rechargerTout();
      } catch (err) {
        if (errEl) {
          errEl.textContent = err?.message || "Erreur lors de l'enregistrement de l'affectation.";
          errEl.style.display = 'block';
        }
        window.Alertes?.afficher?.(err?.message || "Erreur lors de l'enregistrement.", 'erreur');
      } finally {
        if (btnSubmit) btnSubmit.disabled = false;
      }
    });

    document.body.appendChild(overlay);
  }

  function ouvrirModaleRefus(aff) {
    const ancien = document.getElementById('aff-modal-refus');
    if (ancien) ancien.remove();

    const overlay = document.createElement('div');
    overlay.id = 'aff-modal-refus';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.45);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:9750;padding:16px;';

    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#fff;border-radius:14px;width:100%;max-width:440px;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.35);">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:#dc2626;color:#fff;font-weight:700;">
          <span>Refuser l'affectation — ${echap(aff.reference_affectation || ('#' + aff.id_affectation))}</span>
          <button type="button" id="aff-ref-x" style="border:none;background:transparent;color:#fff;font-size:20px;cursor:pointer;">&times;</button>
        </div>
        <form id="aff-form-refus" style="padding:18px;display:grid;gap:14px;margin:0;">
          <div id="aff-ref-err" style="display:none;padding:8px 10px;border-radius:8px;background:#fef2f2;color:#b91c1c;font-size:12.5px;font-weight:600;"></div>
          <div>
            <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:6px;">Motif du refus *</label>
            <textarea name="observation" rows="3" placeholder="Indiquez le motif..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;"></textarea>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" id="aff-ref-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;cursor:pointer;">${echap(tAff('annuler'))}</button>
            <button type="submit" style="padding:8px 16px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">Confirmer le refus</button>
          </div>
        </form>
      </div>
    `;

    const fermer = () => overlay.remove();
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#aff-ref-x')?.addEventListener('click', fermer);
    overlay.querySelector('#aff-ref-cancel')?.addEventListener('click', fermer);

    overlay.querySelector('#aff-form-refus')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const motif = String(new FormData(e.currentTarget).get('observation') || '').trim();
      const errEl = overlay.querySelector('#aff-ref-err');
      if (!motif) {
        if (errEl) { errEl.textContent = 'Veuillez saisir un motif de refus.'; errEl.style.display = 'block'; }
        return;
      }
      try {
        await appelerApi(`/affectations/${aff.id_affectation}/refuser`, {
          methode: 'POST',
          corps: { observation: motif }
        });
        window.Alertes?.afficher?.('Affectation refusée.', 'succes');
        fermer();
        await rechargerTout();
      } catch (err) {
        if (errEl) { errEl.textContent = err?.message || 'Erreur lors du refus.'; errEl.style.display = 'block'; }
        window.Alertes?.afficher?.(err?.message || 'Erreur lors du refus.', 'erreur');
      }
    });

    document.body.appendChild(overlay);
  }

  async function validerLigne(aff) {
    try {
      await appelerApi(`/affectations/${aff.id_affectation}/valider`, {
        methode: 'POST',
        corps: {}
      });
      window.Alertes?.afficher?.('Affectation validée.', 'succes');
      await rechargerTout();
    } catch (err) {
      window.Alertes?.afficher?.(err?.message || 'Erreur lors de la validation.', 'erreur');
    }
  }

  function ouvrirModaleStatut(aff) {
    if (!peutChangerStatutAffectation()) {
      window.Alertes?.afficher?.("Vous n'avez pas les permissions pour changer le statut.", 'erreur');
      return;
    }
    const ancien = document.getElementById('aff-modal-statut');
    if (ancien) ancien.remove();

    const overlay = document.createElement('div');
    overlay.id = 'aff-modal-statut';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.45);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:9750;padding:16px;';

    const opts = STATUTS_AFFECTATION.map((st) =>
      '<option value="' + echap(st) + '" ' + (st === aff.statut ? 'selected' : '') + '>' + echap(libelleStatut(st)) + '</option>'
    ).join('');

    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#fff;border-radius:14px;width:100%;max-width:440px;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.35);">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:#1d6ef2;color:#fff;font-weight:700;">
          <span>Changer le statut — ${echap(aff.reference_affectation || ('#' + aff.id_affectation))}</span>
          <button type="button" id="aff-st-x" style="border:none;background:transparent;color:#fff;font-size:20px;cursor:pointer;">&times;</button>
        </div>
        <form id="aff-form-statut" style="padding:18px;display:grid;gap:14px;margin:0;">
          <div id="aff-st-err" style="display:none;padding:8px 10px;border-radius:8px;background:#fef2f2;color:#b91c1c;font-size:12.5px;font-weight:600;"></div>
          <div>
            <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:6px;">Nouveau statut</label>
            <select name="statut" style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;background:#fff;">${opts}</select>
          </div>
          <div>
            <label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:6px;">Observation (optionnel)</label>
            <input type="text" name="observation" value="${echap(aff.observation || '')}" placeholder="Commentaire..." style="width:100%;height:38px;padding:0 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13.5px;" />
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" id="aff-st-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;cursor:pointer;">${echap(tAff('annuler'))}</button>
            <button type="submit" style="padding:8px 16px;border-radius:8px;border:none;background:#1d6ef2;color:#fff;font-weight:700;cursor:pointer;">Enregistrer</button>
          </div>
        </form>
      </div>
    `;

    const fermer = () => overlay.remove();
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#aff-st-x')?.addEventListener('click', fermer);
    overlay.querySelector('#aff-st-cancel')?.addEventListener('click', fermer);

    overlay.querySelector('#aff-form-statut')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const nouveauStatut = String(fd.get('statut') || '').trim();
      const observation = String(fd.get('observation') || '').trim();
      try {
        await appelerApi(`/affectations/${aff.id_affectation}/statut`, {
          methode: 'PATCH',
          corps: { statut: nouveauStatut, observation }
        }).catch(async () => {
          await appelerApi(`/affectations/${aff.id_affectation}`, {
            methode: 'PUT',
            corps: { statut: nouveauStatut, observation }
          });
        });
        window.Alertes?.afficher?.('Statut mis à jour.', 'succes');
        fermer();
        await rechargerTout();
      } catch (err) {
        const errEl = overlay.querySelector('#aff-st-err');
        if (errEl) { errEl.textContent = err?.message || 'Erreur lors du changement de statut.'; errEl.style.display = 'block'; }
        window.Alertes?.afficher?.(err?.message || 'Erreur lors du changement de statut.', 'erreur');
      }
    });

    document.body.appendChild(overlay);
  }

  async function supprimerLigne(aff) {
    if (!peutSupprimerAffectation()) {
      window.Alertes?.afficher?.("Vous n'avez pas les permissions pour supprimer cette affectation.", 'erreur');
      return;
    }
    const ok = window.confirm(`Supprimer l'affectation ${aff.reference_affectation || ('#' + aff.id_affectation)} ?`);
    if (!ok) return;
    try {
      await appelerApi(`/affectations/${aff.id_affectation}`, { methode: 'DELETE' });
      window.Alertes?.afficher?.('Affectation supprimée.', 'succes');
      await rechargerTout();
    } catch (err) {
      window.Alertes?.afficher?.(err?.message || 'Erreur lors de la suppression.', 'erreur');
    }
  }

  function rendreTableau() {
    if (!conteneurCourant) return;
    const tbody = conteneurCourant.querySelector('#aff-tbody');
    const infoPag = conteneurCourant.querySelector('#aff-pag-info');
    const btnsPag = conteneurCourant.querySelector('#aff-pag-btns');
    if (!tbody) return;

    const liste = affectationsFiltrees();
    const debut = 0;
      const portion = liste;

    const peutValider = Boolean(window.Permissions?.peutValider?.());
    const peutModifier = peutModifierAffectation();
    const peutSupprimer = peutSupprimerAffectation();
    const peutStatut = peutChangerStatutAffectation();

    if (!portion.length) {
      tbody.innerHTML = `<tr><td colspan="12" style="text-align:center;padding:24px;color:#64748b;">${echap(tAff('aucune_affectation'))}</td></tr>`;
    } else {
      tbody.innerHTML = portion.map((a, idx) => {
        const nomStag = nomComplet(a.stagiaire_prenom, a.stagiaire_nom, `Stagiaire #${a.id_stagiaire || ''}`);
        const nomEnc = nomComplet(a.encadreur_prenom, a.encadreur_nom, `Encadreur #${a.id_encadreur || ''}`);
        const stageLib = a.type_stage || a.reference_stage || `Stage #${a.id_stage || ''}`;
        const serviceLib = a.nom_service || `Service #${a.id_service || ''}`;
        const peutAgirValidation = peutValider && ['en_attente_validation', 'brouillon', 'modifiee'].includes(String(a.statut || ''));

        const objTexte = String(a.objectifs || '').trim() || '—';
        const respTexte = String(a.responsabilites_affiche || a.responsabilites || a.observation || '').trim() || '—';
        const auteurTexte = String(a.affecte_par_nom_affiche || '—').trim() || '—';
        const auteurHtml = auteurTexte !== '—'
          ? avatarPersonneHtml(auteurTexte, a.affecte_par_photo_affiche || '', 'encadreur')
          : '<span style="color:#94a3b8;">—</span>';

        return `
          <tr style="border-bottom:1px solid #eef2f6;background:#ffffff;">
            <td style="padding:11px 12px;color:#334155;font-weight:500;">${debut + idx + 1}</td>
            <td style="padding:11px 12px;font-weight:600;color:#1e293b;white-space:nowrap;">${echap(a.reference_affectation)}</td>
            <td style="padding:11px 12px;color:#334155;">${avatarPersonneHtml(nomStag, a.stagiaire_photo, 'stagiaire')}</td>
            <td style="padding:11px 12px;color:#334155;">${echap(stageLib)}</td>
            <td style="padding:11px 12px;color:#334155;">${echap(serviceLib)}</td>
            <td style="padding:11px 12px;color:#334155;">${avatarPersonneHtml(nomEnc, a.encadreur_photo, 'encadreur')}</td>
            <td style="padding:11px 12px;color:#334155;max-width:200px;" title="${echap(objTexte)}">${echap(objTexte)}</td>
            <td style="padding:11px 12px;color:#334155;max-width:220px;" title="${echap(respTexte)}">${echap(respTexte)}</td>
            <td style="padding:11px 12px;color:#334155;white-space:nowrap;">${echap(formaterDateCourte(a.date_debut))} → ${echap(formaterDateCourte(a.date_fin))}</td>
            <td style="padding:11px 12px;color:#334155;">${auteurHtml}</td>
            <td style="padding:11px 12px;">${badgeStatutPillHtml(a.statut)}</td>
            <td style="padding:11px 12px;white-space:nowrap;">
              <div style="display:inline-flex;align-items:center;gap:6px;">
                <button type="button" class="aff-act-voir" data-id="${echap(a.id_affectation)}" title="${echap(tAff('titre_voir'))}" style="width:28px;height:28px;border-radius:6px;border:none;background:#e0f2fe;color:#0284c7;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-eye" style="font-size:12px;"></i></button>
                ${peutModifier ? `<button type="button" class="aff-act-modifier" data-id="${echap(a.id_affectation)}" title="${echap(tAff('titre_modifier'))}" style="width:28px;height:28px;border-radius:6px;border:none;background:#fef3c7;color:#b45309;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-pen" style="font-size:12px;"></i></button>` : ''}
                ${peutStatut ? `<button type="button" class="aff-act-statut" data-id="${echap(a.id_affectation)}" title="${echap(tAff('titre_statut'))}" style="width:28px;height:28px;border-radius:6px;border:none;background:#ede9fe;color:#6d28d9;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-rotate" style="font-size:12px;"></i></button>` : ''}
                ${peutAgirValidation ? `
                  <button type="button" class="aff-act-valider" data-id="${echap(a.id_affectation)}" title="${echap(tAff('titre_valider'))}" style="width:28px;height:28px;border-radius:6px;border:none;background:#dcfce7;color:#15803d;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-check" style="font-size:12px;"></i></button>
                  <button type="button" class="aff-act-refuser" data-id="${echap(a.id_affectation)}" title="${echap(tAff('titre_refuser'))}" style="width:28px;height:28px;border-radius:6px;border:none;background:#ffedd5;color:#c2410c;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-ban" style="font-size:12px;"></i></button>
                ` : ''}
                ${peutSupprimer ? `<button type="button" class="aff-act-supprimer" data-id="${echap(a.id_affectation)}" title="${echap(tAff('titre_supprimer'))}" style="width:28px;height:28px;border-radius:6px;border:none;background:#fee2e2;color:#b91c1c;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-trash" style="font-size:12px;"></i></button>` : ''}
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    if (infoPag) {
      infoPag.textContent = liste.length === 0
          ? tAff('pagination_zero')
          : echap(tAff('pagination_info', '', { debut: 1, fin: liste.length, total: liste.length }));
    }

    if (btnsPag) {
      btnsPag.innerHTML = '';

      btnsPag.querySelector('#aff-page-prev')?.addEventListener('click', () => {
        if (pageCourante > 1) { pageCourante -= 1; rendreTableau(); }
      });
      btnsPag.querySelector('#aff-page-next')?.addEventListener('click', () => {
        if (pageCourante < totalPages) { pageCourante += 1; rendreTableau(); }
      });
      btnsPag.querySelectorAll('.aff-page-num').forEach((b) => {
        b.addEventListener('click', () => {
          pageCourante = Number(b.dataset.p) || 1;
          rendreTableau();
        });
      });
    }

    tbody.querySelectorAll('.aff-act-voir').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cacheAffectations.find((x) => Number(x.id_affectation) === Number(btn.dataset.id));
        if (item) ouvrirModaleDetail(item);
      });
    });
    tbody.querySelectorAll('.aff-act-modifier').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cacheAffectations.find((x) => Number(x.id_affectation) === Number(btn.dataset.id));
        if (item) ouvrirModaleFormulaireAffectation(item);
      });
    });
    tbody.querySelectorAll('.aff-act-statut').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cacheAffectations.find((x) => Number(x.id_affectation) === Number(btn.dataset.id));
        if (item) ouvrirModaleStatut(item);
      });
    });
    tbody.querySelectorAll('.aff-act-valider').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cacheAffectations.find((x) => Number(x.id_affectation) === Number(btn.dataset.id));
        if (item) validerLigne(item);
      });
    });
    tbody.querySelectorAll('.aff-act-refuser').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cacheAffectations.find((x) => Number(x.id_affectation) === Number(btn.dataset.id));
        if (item) ouvrirModaleRefus(item);
      });
    });
    tbody.querySelectorAll('.aff-act-supprimer').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cacheAffectations.find((x) => Number(x.id_affectation) === Number(btn.dataset.id));
        if (item) supprimerLigne(item);
      });
    requestAnimationFrame(() => {
      conteneurCourant?.querySelector('#aff-zone-tableau')?._syncScrollBas?.();
    });
  });
  }

  async function rechargerTout() {
    try {
      const [repAff, repStg, repSrv, repUsr] = await Promise.all([
        appelerApi('/affectations').catch(() => []),
        appelerApi('/stages').catch(() => []),
        appelerApi('/services').catch(() => []),
        appelerApi('/utilisateurs').catch(() => [])
      ]);

      const utilisateurs = extraireListe(repUsr);
      const mapPhotos = new Map();
      const mapUsers = new Map();
      for (const u of utilisateurs) {
        const idU = Number(u.id_utilisateur ?? u.id ?? u.id_stagiaire ?? u.id_encadreur);
        if (idU) {
          mapUsers.set(idU, u);
          const p = extrairePhotoProfil(u);
          if (p) mapPhotos.set(idU, p);
        }
      }

      const utilisateurCourant = (typeof AuthService !== 'undefined' && typeof AuthService.obtenirUtilisateur === 'function')
        ? AuthService.obtenirUtilisateur()
        : null;
      const photoCourante = extrairePhotoProfil(utilisateurCourant);
      const idCourant = Number(utilisateurCourant?.id_utilisateur ?? utilisateurCourant?.id ?? 0);

      cacheAffectations = extraireListe(repAff).map((a) => {
        const idStag = Number(a.id_stagiaire ?? a.stagiaire_id ?? 0);
        const idEnc = Number(a.id_encadreur ?? a.encadreur_id ?? a.id_utilisateur_encadreur ?? 0);
        const nomEncComplet = nomComplet(a.encadreur_prenom, a.encadreur_nom, '').trim().toLowerCase();
        const uStag = idStag ? mapUsers.get(idStag) : null;
        let uEnc = idEnc ? mapUsers.get(idEnc) : null;
        if (!uEnc && nomEncComplet) {
          uEnc = utilisateurs.find((u) => nomComplet(u.prenom, u.nom, '').trim().toLowerCase() === nomEncComplet) || null;
        }

        const photoStag = recupererPhotoProfilSysteme(
          [
            { photo: a.stagiaire_photo },
            a,
            uStag
          ],
          idStag || a.stagiaire_id || '',
          a.stagiaire_email || uStag?.email || '',
          uStag?.role || 'stagiaire'
        );

        const photoEnc = recupererPhotoProfilSysteme(
          [
            {
              photo: a.encadreur_photo || a.photo_encadreur || a.encadreur_photo_profil || a.encadreur_avatar || ''
            },
            uEnc,
            uEnc ? mapUsers.get(Number(uEnc.id_utilisateur ?? uEnc.id ?? 0)) : null
          ],
          uEnc?.id_utilisateur ?? uEnc?.id ?? idEnc ?? a.encadreur_id ?? '',
          a.encadreur_email || uEnc?.email || '',
          uEnc?.role || 'encadreur'
        );

        const idAuteur = Number(
          a.affecte_par ?? a.cree_par ?? a.created_by ?? a.id_createur ?? a.id_utilisateur ?? a.valide_par ?? 0
        );
        const uAuteur = idAuteur ? mapUsers.get(idAuteur) : null;
        const nomAuteurDirect = a.affecte_par_nom || a.createur_nom || a.auteur_nom || a.utilisateur_nom || a.cree_par_nom || '';
        const prenomAuteur = a.affecte_par_prenom || uAuteur?.prenom || ((idAuteur && idAuteur === idCourant) ? utilisateurCourant?.prenom : '') || '';
        const nomAuteur = a.affecte_par_nom || uAuteur?.nom || ((idAuteur && idAuteur === idCourant) ? utilisateurCourant?.nom : '') || '';
        const prenomNomAuteur = [prenomAuteur, nomAuteur].map((v) => String(v || '').trim()).filter(Boolean).join(' ');
        const nomAuteurResolu = prenomNomAuteur
          || nomAuteurDirect
          || uAuteur?.email
          || (idAuteur ? ('Utilisateur #' + idAuteur) : '—');

        const photoAuteur = recupererPhotoProfilSysteme(
          [
            { photo: a.affecte_par_photo || a.createur_photo || a.auteur_photo || '' },
            uAuteur,
            (idAuteur && idAuteur === idCourant) ? utilisateurCourant : null
          ],
          idAuteur || '',
          uAuteur?.email || ((idAuteur && idAuteur === idCourant) ? utilisateurCourant?.email || '' : ''),
          uAuteur?.role || ((idAuteur && idAuteur === idCourant) ? utilisateurCourant?.role || '' : '')
        );

        return {
          ...a,
          stagiaire_photo: photoStag,
          encadreur_photo: photoEnc,
          affecte_par_nom_affiche: nomAuteurResolu,
          affecte_par_photo_affiche: photoAuteur,
          responsabilites_affiche: a.responsabilites || a.observation || ''
        };
      });

      cacheStages = extraireListe(repStg);
      cacheServices = extraireListe(repSrv);
      cacheStagiaires = utilisateurs.filter((u) => String(u.role || '').toLowerCase() === 'stagiaire');
      cacheEncadreurs = utilisateurs.filter((u) => ['encadreur', 'responsable_stage', 'directeur', 'admin'].includes(String(u.role || '').toLowerCase()));
    } catch (err) {
      console.error('[PageAffectations.rechargerTout]', err);
    }

    mettreAJourStats();
    rendreTableau();
  }

  async function rendre(conteneur) {
    conteneurCourant = conteneur;

    const optionsFiltreStatut = STATUTS_AFFECTATION.map((st) =>
      `<option value="${st}" ${filtreStatut === st ? 'selected' : ''}>${echap(libelleStatut(st))}</option>`
    ).join('');

    conteneur.innerHTML = `
      <div style="display:grid;gap:18px;font-family:'Inter',system-ui,sans-serif;">
        <!-- Bannière Affectations -->
        <div style="position:relative;border-radius:14px;overflow:hidden;min-height:92px;display:flex;align-items:center;padding:18px 24px;background:linear-gradient(90deg,rgba(23,98,219,0.92) 0%,rgba(37,117,252,0.78) 55%,rgba(148,163,184,0.45) 100%);box-shadow:0 8px 24px rgba(29,110,242,0.16);">
          <div style="display:flex;align-items:center;gap:16px;position:relative;z-index:2;">
            <div style="width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,0.22);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;border:2px solid rgba(255,255,255,0.45);">
              <i class="fas fa-users"></i>
            </div>
            <div>
              <h2 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;letter-spacing:-0.01em;">${echap(tAff('titre_page'))}</h2>
              <p style="margin:3px 0 0;color:rgba(255,255,255,0.92);font-size:13.5px;">${echap(tAff('sous_titre_page'))}</p>
            </div>
          </div>
        </div>

        <!-- 5 Cartes Statistiques -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:14px;">
          <div style="background:#eef4ff;border:1px solid #dbeafe;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#dbeafe;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fas fa-users"></i></div>
            <div>
              <div id="aff-kpi-total" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div>
              <div style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAff('kpi_total'))}</div>
            </div>
          </div>

          <div style="background:#ecfdf5;border:1px solid #d1fae5;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#d1fae5;color:#16a34a;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fas fa-circle-check"></i></div>
            <div>
              <div id="aff-kpi-validees" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div>
              <div style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAff('kpi_validees'))}</div>
            </div>
          </div>

          <div style="background:#fff7ed;border:1px solid #ffedd5;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#ffedd5;color:#f97316;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fas fa-clock"></i></div>
            <div>
              <div id="aff-kpi-attente" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div>
              <div style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAff('kpi_attente'))}</div>
            </div>
          </div>

          <div style="background:#fef2f2;border:1px solid #fee2e2;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#fee2e2;color:#ef4444;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fas fa-xmark"></i></div>
            <div>
              <div id="aff-kpi-refusees" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div>
              <div style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAff('kpi_refusees'))}</div>
            </div>
          </div>

          <div style="background:#f5f3ff;border:1px solid #ede9fe;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#ede9fe;color:#7c3aed;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fas fa-flag-checkered"></i></div>
            <div>
              <div id="aff-kpi-terminees" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div>
              <div style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAff('kpi_terminees'))}</div>
            </div>
          </div>
        </div>

        <!-- Barre d'actions et filtres -->
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;flex:1;min-width:260px;">
            <input id="aff-recherche" type="search" value="${echap(filtreRecherche)}" placeholder="${echap(tAff('recherche_placeholder'))}" style="flex:1;min-width:210px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;color:#0f172a;background:#fff;" />
            <select id="aff-filtre-statut" style="padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;color:#0f172a;background:#fff;">
              <option value="">${echap(tAff('tous_statuts'))}</option>
              ${optionsFiltreStatut}
            </select>
            <button type="button" id="aff-btn-reinitialiser-filtres" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:13px;font-weight:600;cursor:pointer;">
              ${echap(tAff('reinitialiser'))}
            </button>
          </div>

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <button type="button" id="aff-btn-export-csv" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;color:#1e293b;font-size:12.5px;font-weight:600;cursor:pointer;">
              <i class="fas fa-file-csv"></i> ${echap(tAff('csv'))}
            </button>
            <button type="button" id="aff-btn-export-pdf" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;color:#1e293b;font-size:12.5px;font-weight:600;cursor:pointer;">
              <i class="fas fa-print"></i> ${echap(tAff('imprimer'))}
            </button>
            ${peutModifierAffectation() ? `
              <button type="button" id="aff-btn-nouvelle" style="padding:8px 15px;border-radius:8px;border:none;background:#1d6ef2;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                <i class="fas fa-plus"></i> ${echap(tAff('nouvelle_affectation'))}
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Zone Tableau -->
        <div id="aff-zone-tableau"></div>
      </div>
    `;

    if (typeof mettreAJourStats === 'function') mettreAJourStats();
    if (typeof rendreTableau === 'function') rendreTableau();

    conteneur.querySelector('#aff-btn-nouvelle')?.addEventListener('click', () => {
      ouvrirModaleFormulaireAffectation(null);
    });

    conteneur.querySelector('#aff-recherche')?.addEventListener('input', (e) => {
      filtreRecherche = String(e.target.value || '').trim().toLowerCase();
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector('#aff-filtre-statut')?.addEventListener('change', (e) => {
      filtreStatut = String(e.target.value || '');
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector('#aff-btn-reinitialiser-filtres')?.addEventListener('click', () => {
      filtreRecherche = '';
      filtreStatut = '';
      pageCourante = 1;
      const inp = conteneur.querySelector('#aff-recherche');
      const sel = conteneur.querySelector('#aff-filtre-statut');
      if (inp) inp.value = '';
      if (sel) sel.value = '';
      rendreTableau();
    });

    conteneur.querySelector('#aff-btn-export-csv')?.addEventListener('click', () => {
      if (typeof Exportation !== 'undefined' && typeof Exportation.versCsv === 'function') {
        Exportation.versCsv(cacheAffectations, 'affectations.csv');
      } else if (typeof Exportation !== 'undefined' && typeof Exportation.exporterCsv === 'function') {
        Exportation.exporterCsv(cacheAffectations, 'affectations.csv');
      } else {
        const lignesCsv = [['Reference', 'Stagiaire', 'Stage', 'Service', 'Encadreur', 'Statut']].concat(
          affectationsFiltrees().map((a) => [
            a.reference_affectation || '',
            nomComplet(a.stagiaire_prenom, a.stagiaire_nom, ''),
            a.type_stage || a.reference_stage || '',
            a.nom_service || '',
            nomComplet(a.encadreur_prenom, a.encadreur_nom, ''),
            a.statut || ''
          ])
        );
        const csvStr = lignesCsv.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\n');
        const blob = new Blob(['\uFEFF' + csvStr], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const aEl = document.createElement('a');
        aEl.href = url;
        aEl.download = 'affectations.csv';
        aEl.click();
        URL.revokeObjectURL(url);
      }
    });

    conteneur.querySelector('#aff-btn-export-pdf')?.addEventListener('click', () => {
      window.print();
    });

    
    if (!document.getElementById('aff-style-unique-scroll')) {
      const stEl = document.createElement('style');
      stEl.id = 'aff-style-unique-scroll';
      stEl.textContent = '#aff-scroll-table.aff-no-nat-scroll::-webkit-scrollbar{display:none;height:0;}';
      document.head.appendChild(stEl);
    }
  
    const zoneTableau = conteneur.querySelector('#aff-zone-tableau');
    if (zoneTableau) {
      conteneur.style.maxWidth = '100%';
      conteneur.style.minWidth = '0';
      zoneTableau.style.maxWidth = '100%';
      zoneTableau.style.minWidth = '0';
      zoneTableau.style.overflowX = 'hidden';

      zoneTableau.innerHTML = `
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;max-width:100%;width:100%;min-width:0;">
          <div id="aff-scroll-table" class="aff-no-nat-scroll" style="overflow-x:auto;overflow-y:hidden;width:100%;max-width:100%;display:block;scrollbar-width:none;-ms-overflow-style:none;">
            <table style="width:max-content;min-width:100%;border-collapse:collapse;font-size:13px;">
              <thead>
                <tr style="background:#f8fafc;border-bottom:1px solid #e2e8f0;text-align:left;color:#475569;font-size:12px;text-transform:uppercase;letter-spacing:0.03em;">
                  <th style="padding:11px 12px;">#</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_reference'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_stagiaire'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_stage'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_service'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_encadreur'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_objectifs'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_responsabilites'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_periode'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_affecte_par'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_statut'))}</th>
                  <th style="padding:11px 12px;">${echap(tAff('col_actions'))}</th>
                </tr>
              </thead>
              <tbody id="aff-tbody"></tbody>
            </table>
          </div>
          <div id="aff-scroll-bas" title="Défiler la liste des affectations" style="overflow-x:auto;overflow-y:hidden;height:14px;background:#f8fafc;border-top:1px solid #e2e8f0;width:100%;max-width:100%;">
            <div id="aff-scroll-bas-inner" style="height:1px;width:100%;"></div>
          </div>
          <div style="padding:12px 16px;border-top:1px solid #e2e8f0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;background:#ffffff;">
            <div id="aff-pag-info" style="font-size:12.5px;color:#64748b;"></div>
            <div id="aff-pag-btns" style="display:flex;align-items:center;gap:6px;"></div>
          </div>
        </div>
      `;

      const scrollTable = zoneTableau.querySelector('#aff-scroll-table');
      const scrollBas = zoneTableau.querySelector('#aff-scroll-bas');
      const scrollBasInner = zoneTableau.querySelector('#aff-scroll-bas-inner');
      const tableEl = scrollTable ? scrollTable.querySelector('table') : null;

      const syncLargeurScroll = () => {
        if (scrollTable && scrollBasInner && tableEl) {
          const largeurTotale = Math.max(tableEl.scrollWidth, scrollTable.clientWidth);
          scrollBasInner.style.width = largeurTotale + 'px';
          scrollBas.style.display = largeurTotale > scrollTable.clientWidth + 1 ? 'block' : 'none';
          scrollBas.scrollLeft = scrollTable.scrollLeft;
        }
      };

      if (scrollTable && scrollBas) {
        let verrouScroll = false;
        scrollTable.addEventListener('scroll', () => {
          if (verrouScroll) return;
          verrouScroll = true;
          scrollBas.scrollLeft = scrollTable.scrollLeft;
          requestAnimationFrame(() => { verrouScroll = false; });
        });
        scrollBas.addEventListener('scroll', () => {
          if (verrouScroll) return;
          verrouScroll = true;
          scrollTable.scrollLeft = scrollBas.scrollLeft;
          requestAnimationFrame(() => { verrouScroll = false; });
        });
        window.addEventListener('resize', syncLargeurScroll);
        zoneTableau._syncScrollBas = syncLargeurScroll;
        syncLargeurScroll();
      }
    }

    await rechargerTout();
  }

  async function initialiser(conteneur) {
    const cible = conteneur || document.getElementById('contenu-principal');
    if (!cible) return;
    cible.style.display = 'block';
    cible.style.visibility = 'visible';
    cible.style.opacity = '1';
    try {
      await rendre(cible);
    } catch (err) {
      console.error('[PageAffectations.initialiser]', err);
      if (!cible.innerHTML || !cible.innerHTML.trim()) {
        cible.innerHTML = '<div style="padding:16px;background:#fff;border-radius:10px;color:#b91c1c;border:1px solid #fecaca;">Erreur d\'affichage des affectations : ' + echap(err && (err.message || err)) + '</div>';
      }
    }
  }




  let __affLangTimer = null;
  let __affLangBusy = false;

  function synchroniserZonePrincipaleAffectations() {
    if (__affLangBusy) return;
    __affLangBusy = true;
    try {
      const root = (typeof conteneurCourant !== "undefined" && conteneurCourant && document.body && document.body.contains(conteneurCourant))
        ? conteneurCourant
        : document;

      // 1. Bannière principale
      const h2 = root.querySelector("h2");
      if (h2) h2.textContent = tAff("titre_page");
      const pSub = h2 && h2.nextElementSibling;
      if (pSub && pSub.tagName === "P") pSub.textContent = tAff("sous_titre_page");

      // 2. Cartes KPI
      const kpiMap = [
        ["aff-kpi-total", "kpi_total"],
        ["aff-kpi-validees", "kpi_validees"],
        ["aff-kpi-attente", "kpi_attente"],
        ["aff-kpi-refusees", "kpi_refusees"],
        ["aff-kpi-terminees", "kpi_terminees"]
      ];
      for (const [idKpi, cleKpi] of kpiMap) {
        const elVal = root.querySelector("#" + idKpi);
        if (elVal && elVal.nextElementSibling) {
          elVal.nextElementSibling.textContent = tAff(cleKpi);
        }
      }

      // 3. Recherche, statut et boutons
      const inpSearch = root.querySelector("#aff-recherche");
      if (inpSearch) inpSearch.placeholder = tAff("recherche_placeholder");

      const selStatus = root.querySelector("#aff-filtre-statut");
      if (selStatus) {
        for (const opt of selStatus.options) {
          opt.textContent = opt.value === "" ? tAff("tous_statuts") : libelleStatut(opt.value);
        }
      }

      const btnReset = root.querySelector("#aff-btn-reinitialiser-filtres");
      if (btnReset) btnReset.textContent = tAff("reinitialiser");

      const btnCsv = root.querySelector("#aff-btn-export-csv");
      if (btnCsv) btnCsv.innerHTML = '<i class="fas fa-file-csv"></i> ' + echap(tAff("csv"));

      const btnPdf = root.querySelector("#aff-btn-export-pdf");
      if (btnPdf) btnPdf.innerHTML = '<i class="fas fa-print"></i> ' + echap(tAff("imprimer"));

      const btnNew = root.querySelector("#aff-btn-nouvelle");
      if (btnNew) btnNew.innerHTML = '<i class="fas fa-plus"></i> ' + echap(tAff("nouvelle_affectation"));

      // 4. En-têtes de colonnes et tableau
      const ths = root.querySelectorAll("#aff-zone-tableau thead th");
      const thKeys = [
        "col_num",
        "col_reference",
        "col_stagiaire",
        "col_stage",
        "col_service",
        "col_encadreur",
        "col_objectifs",
        "col_responsabilites",
        "col_periode",
        "col_affecte_par",
        "col_statut",
        "col_actions"
      ];
      ths.forEach((th, idx) => {
        if (thKeys[idx]) th.textContent = tAff(thKeys[idx]);
      });

      if (typeof mettreAJourStats === "function") mettreAJourStats();
      if (typeof rendreTableau === "function") rendreTableau();
    } catch (err) {
      console.warn("[PageAffectations] synchro langue:", err);
    } finally {
      __affLangBusy = false;
    }
  }

  if (!window.__affZoneLangueComplete) {
    window.__affZoneLangueComplete = true;
    window.addEventListener("changement-langue", () => {
      clearTimeout(__affLangTimer);
      __affLangTimer = setTimeout(synchroniserZonePrincipaleAffectations, 25);
    });
    window.addEventListener("storage", (e) => {
      if (!e || !e.key || e.key === "langue") {
        clearTimeout(__affLangTimer);
        __affLangTimer = setTimeout(synchroniserZonePrincipaleAffectations, 25);
      }
    });
  }


  return { rendre, initialiser };
})();

window.Pages = window.Pages || {};

    
    
  window.Pages.affectations = PageAffectations;
window.PageAffectations = PageAffectations;

(() => {
  if (document.getElementById('aff-scroll-vertical-fix')) return;
  const st = document.createElement('style');
  st.id = 'aff-scroll-vertical-fix';
  st.textContent = `
    #aff-zone-liste .table-responsive,
    #aff-zone-liste .dataTables_wrapper,
    [id*="affect"] .table-responsive {
      overflow-x: auto !important;
      overflow-y: auto !important;
      max-height: 440px !important;
      width: 100% !important;
    }
    #aff-zone-liste .aff-page-num,
    #aff-zone-liste #aff-page-prev,
    #aff-zone-liste #aff-page-next {
      display: none !important;
    }
  `;
  document.head.appendChild(st);
})();
