const PageStages = (() => {
  let cacheStages = [];
  let cacheStagiaires = [];
  let cacheDemandesApprouvees = [];
  let pageCourante = 1;
  let filtreStatut = '';
  let filtreRechercheLocal = '';
  const TAILLE_PAGE = 6;
  let conteneurCourant = null;

  const STATUTS_ENUM = [
    'en_attente_affectation',
    'accepte',
    'en_cours',
    'suspendu',
    'termine',
    'prolonge',
    'annule'
  ];

  const FALLBACK_EN = {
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
    stg_supprime_msg: 'Internship deleted.'
  };

  const FALLBACK_SW = {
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
    stg_supprime_msg: 'Mafunzo yamefutwa.'
  };

  function echap(txt) {
    if (typeof Formatage !== 'undefined' && typeof Formatage.echapper === 'function') {
      return Formatage.echapper(txt);
    }
    return String(txt ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function obtenirLangueCourante() {
    try {
      if (typeof Trads !== 'undefined' && typeof Trads.obtenirLangue === 'function') {
        return String(Trads.obtenirLangue() || 'fr').toLowerCase();
      }
    } catch (_) {}
    const txtBtn = String(document.getElementById('bouton-langue')?.textContent || '').trim().toLowerCase();
    if (txtBtn === 'en' || txtBtn === 'sw' || txtBtn === 'fr') return txtBtn;
    return String(window.localStorage?.getItem('bbs_langue') || window.localStorage?.getItem('langue') || 'fr').toLowerCase();
  }

  function tStg(cle, fallbackFr) {
    const lang = obtenirLangueCourante();
    if (typeof Trads !== 'undefined' && typeof Trads.t === 'function') {
      const val = Trads.t(cle);
      if (val && val !== cle && (lang.startsWith('fr') || val !== fallbackFr)) {
        return val;
      }
    }
    if (lang.startsWith('en') && FALLBACK_EN[cle]) return FALLBACK_EN[cle];
    if (lang.startsWith('sw') && FALLBACK_SW[cle]) return FALLBACK_SW[cle];
    return fallbackFr;
  }

  function libelleStatut(statut) {
    const s = String(statut || 'en_attente_affectation').toLowerCase();
    const map = {
      en_attente_affectation: tStg('stg_en_attente', 'En attente'),
      accepte: tStg('stg_accepte', 'Accepté'),
      en_cours: tStg('stg_en_cours', 'En cours'),
      suspendu: tStg('stg_suspendus', 'Suspendu'),
      termine: tStg('stg_termines', 'Terminé'),
      prolonge: tStg('stg_prolonges', 'Prolongé'),
      annule: tStg('stg_annule', 'Annulé')
    };
    return map[s] || statut || '-';
  }

  function formatDateCourt(val) {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
    return d.toLocaleDateString('fr-FR');
  }

  function calculerDureeJours(debut, fin) {
    if (!debut || !fin) return '';
    const d1 = new Date(debut);
    const d2 = new Date(fin);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return '';
    const jours = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    return jours > 0 ? jours : 1;
  }

  function genererReferenceSuivante() {
    const annee = new Date().getFullYear();
    const prochain = cacheStages.length + 1;
  if (!document.getElementById('stg-scroll-vertical-fix')) {
    document.head.insertAdjacentHTML('beforeend', `
<style id="stg-scroll-vertical-fix">
  #stg-zone-liste .table-responsive,
  #stg-zone-liste .dataTables_wrapper,
  [id*="stages"] .table-responsive {
    overflow-x: auto !important;
    overflow-y: auto !important;
    max-height: 440px !important;
    width: 100% !important;
  }
  #stg-zone-liste .pagination,
  #stg-zone-liste [class*="pagination"],
  [id*="stages"] .pagination,
  [id*="stages"] [class*="pagination"] {
    display: none !important;
  }
</style>
`);
  }
    return `STG-${annee}-${String(prochain).padStart(3, '0')}`;
  }

  function obtenirProfilCourant() {
    try {
      if (typeof Authentification !== 'undefined' && typeof Authentification.obtenirUtilisateur === 'function') {
        const u = Authentification.obtenirUtilisateur();
        if (u && typeof u === 'object') return u;
      }
    } catch (_) {}
    try {
      for (const k of ['bbs_utilisateur', 'utilisateur']) {
        const raw = window.localStorage?.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const u = parsed?.utilisateur || parsed?.user || parsed;
        if (u && typeof u === 'object') return u;
      }
    } catch (_) {}
    return null;
  }

  function normaliserPhoto(val) {
    const v = String(val || '').trim();
    if (!v) return '';
    if (
      v.startsWith('data:image/') ||
      v.startsWith('blob:') ||
      v.startsWith('http://') ||
      v.startsWith('https://') ||
      v.startsWith('/')
    ) return v;
    const nettoye = v.replace(/^\.?\//, '');
    if (nettoye.startsWith('uploads/') || nettoye.startsWith('api/')) return '/' + nettoye;
    return '/uploads/photos/' + nettoye;
  }

  function recupererPhotoProfilUtilisateur(profil = null) {
    const p = profil || obtenirProfilCourant();
    if (!p || typeof window === 'undefined' || !window.localStorage) return '';
    const idActeur = String(p.id_utilisateur ?? p.id ?? '').trim();
    const emailActeur = String(p.email || '').trim().toLowerCase();
    const roleActeur = String(p.role || '').trim().toLowerCase();

    const cles = [];
    const cleExacte = [idActeur, emailActeur, roleActeur].filter(Boolean).join('_');
    if (cleExacte) cles.push(`bbs_photo_acteur_${cleExacte}`);
    if (idActeur && emailActeur) cles.push(`bbs_photo_acteur_${idActeur}_${emailActeur}`);
    if (idActeur) cles.push(`bbs_photo_acteur_${idActeur}`, `photo_profil_${idActeur}`);
    if (emailActeur) cles.push(`bbs_photo_acteur_${emailActeur}`, `photo_profil_${emailActeur}`);

    for (const c of cles) {
      try {
        const v = window.localStorage.getItem(c);
        if (typeof v === 'string' && v.trim()) return normaliserPhoto(v.trim());
      } catch (_) {}
    }

    const directe = p.photo_profil || p.photo || p.avatar || '';
    if (directe) return normaliserPhoto(directe);

    try {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i) || '';
        if (!k.startsWith('bbs_photo_acteur_') && !/photo|avatar/i.test(k)) continue;
        const kMin = k.toLowerCase();
        if ((idActeur && kMin.includes(idActeur.toLowerCase())) || (emailActeur && kMin.includes(emailActeur))) {
          const v = window.localStorage.getItem(k);
          if (typeof v === 'string' && v.trim()) return normaliserPhoto(v.trim());
        }
      }
    } catch (_) {}

    return '';
  }

  window.ouvrirPhotoStageAgrandi = function ouvrirPhotoStageAgrandi(event, urlPhoto, titreNom) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const url = String(urlPhoto || '').trim();
    if (!url) return;
    document.getElementById('modale-apercu-photo-stage')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'modale-apercu-photo-stage';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';

    const box = document.createElement('div');
    box.style.cssText = 'background:#ffffff;border-radius:14px;max-width:460px;width:100%;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.3);display:flex;flex-direction:column;gap:12px;';
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <strong style="font-size:15px;color:#0f172a;">${echap(titreNom || 'Photo de profil')}</strong>
        <button type="button" id="fermer-apercu-photo-stage" aria-label="Fermer" style="border:none;background:#f1f5f9;color:#0f172a;width:32px;height:32px;border-radius:8px;font-size:18px;cursor:pointer;">&times;</button>
      </div>
      <div style="display:flex;justify-content:center;align-items:center;background:#f8fafc;border-radius:10px;padding:12px;">
        <img src="${echap(url)}" alt="${echap(titreNom || 'Photo de profil')}" style="max-width:100%;max-height:360px;border-radius:10px;object-fit:contain;" />
      </div>
    `;

    overlay.appendChild(box);
    const fermer = () => {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    };
    const onKey = (e) => { if (e.key === 'Escape') fermer(); };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    document.getElementById('fermer-apercu-photo-stage')?.addEventListener('click', fermer);
  };

  function injecterStylesStages() {
    if (document.getElementById('styles-page-stages')) return;
    const style = document.createElement('style');
    style.id = 'styles-page-stages';
    style.textContent = `
      .stg-bandeau-utilisateur {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 12px 16px; margin-bottom: 16px; border-radius: 12px;
        background: var(--surface, #ffffff); border: 1px solid var(--bordure, #e2e8f0);
      }
      .stg-utilisateur-info { display: flex; align-items: center; gap: 10px; }
      .stg-avatar-img {
        width: 38px; height: 38px; border-radius: 50%; object-fit: cover;
        border: 1px solid #cbd5e1; cursor: pointer; flex-shrink: 0;
      }
      .stg-avatar-init {
        width: 38px; height: 38px; border-radius: 50%; display: inline-flex;
        align-items: center; justify-content: center; background: #dbeafe;
        color: #1d4ed8; font-weight: 700; font-size: 13px; flex-shrink: 0;
      }
      .stg-stats-grid {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 14px; margin-bottom: 20px;
      }
      @media (max-width: 1200px) { .stg-stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      @media (max-width: 720px) { .stg-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 480px) { .stg-stats-grid { grid-template-columns: 1fr; } }
      .stg-stat-card {
        display: flex; align-items: center; gap: 12px; padding: 14px 16px;
        border-radius: 14px; border: 1px solid var(--bordure, #e2e8f0);
        background: var(--surface, #ffffff); box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      }
      .stg-stat-card.bleu { background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%); border-color: #bfdbfe; }
      .stg-stat-card.vert { background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%); border-color: #bbf7d0; }
      .stg-stat-card.orange { background: linear-gradient(135deg, #fff7ed 0%, #ffffff 100%); border-color: #fed7aa; }
      .stg-stat-card.violet { background: linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%); border-color: #ddd6fe; }
      .stg-stat-card.cyan { background: linear-gradient(135deg, #ecfeff 0%, #ffffff 100%); border-color: #a5f3fc; }
      .stg-stat-icone {
        width: 42px; height: 42px; border-radius: 11px; display: inline-flex;
        align-items: center; justify-content: center; font-size: 17px; flex-shrink: 0;
      }
      .stg-stat-card.bleu .stg-stat-icone { background: #dbeafe; color: #1d4ed8; }
      .stg-stat-card.vert .stg-stat-icone { background: #dcfce7; color: #15803d; }
      .stg-stat-card.orange .stg-stat-icone { background: #ffedd5; color: #c2410c; }
      .stg-stat-card.violet .stg-stat-icone { background: #ede9fe; color: #6d28d9; }
      .stg-stat-card.cyan .stg-stat-icone { background: #cffafe; color: #0e7490; }
      .stg-stat-valeur { font-size: 22px; font-weight: 800; line-height: 1.1; color: var(--texte-principal, #0f172a); }
      .stg-stat-libelle { font-size: 12.5px; color: var(--texte-secondaire, #64748b); margin-top: 2px; }

      .stg-carte {
        background: var(--surface, #ffffff); border: 1px solid var(--bordure, #e2e8f0);
        border-radius: 14px; padding: 18px 20px; margin-bottom: 20px;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
      }
      .stg-entete-bloc {
        display: flex; align-items: center; justify-content: space-between;
        flex-wrap: wrap; gap: 12px; margin-bottom: 16px;
      }
      .stg-titre-bloc {
        display: inline-flex; align-items: center; gap: 10px;
        font-size: 17px; font-weight: 700; color: var(--texte-principal, #0f172a); margin: 0;
      }
      .stg-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
      .stg-input-recherche {
        padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px;
        font-size: 13px; min-width: 190px; background: #ffffff; color: #0f172a;
      }
      .stg-select-filtre {
        padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px;
        font-size: 13px; background: #ffffff; color: #0f172a;
      }
      .stg-btn {
        display: inline-flex; align-items: center; gap: 7px; padding: 8px 13px;
        border-radius: 8px; border: 1px solid transparent; font-size: 13px;
        font-weight: 600; cursor: pointer;
      }
      .stg-btn-primaire { background: #16a34a; color: #ffffff; }
      .stg-btn-primaire:hover { background: #15803d; }
      .stg-btn-bleu { background: #1d6ef2; color: #ffffff; }
      .stg-btn-bleu:hover { background: #1558c0; }
      .stg-btn-excel { background: #15803d; color: #ffffff; }
      .stg-btn-pdf { background: #ef4444; color: #ffffff; }
      .stg-btn-secondaire { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }

      .stg-table-wrap { width: 100%; overflow-x: auto; }
      .stg-table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .stg-table th {
        text-align: left; padding: 10px 10px; font-size: 12px; font-weight: 700;
        color: #475569; background: #f8fafc; border-bottom: 1px solid #e2e8f0; white-space: nowrap;
      }
      .stg-table td {
        padding: 10px 10px; border-bottom: 1px solid #f1f5f9;
        color: var(--texte-principal, #1e293b); vertical-align: middle;
      }
      .stg-badge {
        display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px;
        border-radius: 999px; font-size: 11.5px; font-weight: 600; white-space: nowrap;
      }
      .stg-badge.en_cours, .stg-badge.accepte { background: #dcfce7; color: #15803d; }
      .stg-badge.termine { background: #dbeafe; color: #1d4ed8; }
      .stg-badge.en_attente_affectation { background: #ffedd5; color: #c2410c; }
      .stg-badge.suspendu { background: #ede9fe; color: #6d28d9; }
      .stg-badge.prolonge { background: #cffafe; color: #0e7490; }
      .stg-badge.annule { background: #fee2e2; color: #b91c1c; }

      .stg-actions-cell { display: inline-flex; align-items: center; gap: 5px; }
      .stg-icon-btn {
        width: 28px; height: 28px; border-radius: 7px; border: none;
        display: inline-flex; align-items: center; justify-content: center;
        color: #ffffff; cursor: pointer; font-size: 11.5px;
      }
      .stg-icon-btn.voir { background: #2563eb; }
      .stg-icon-btn.editer { background: #1d6ef2; }
      .stg-icon-btn.supprimer { background: #ef4444; }

      .stg-pied-tableau {
        display: flex; align-items: center; justify-content: space-between;
        flex-wrap: wrap; gap: 12px; margin-top: 14px; font-size: 13px; color: #64748b;
      }
      .stg-pagination { display: inline-flex; align-items: center; gap: 5px; }
      .stg-page-btn {
        min-width: 32px; height: 32px; padding: 0 8px; border-radius: 7px;
        border: 1px solid #cbd5e1; background: #ffffff; color: #334155;
        font-weight: 600; cursor: pointer;
      }
      .stg-page-btn.active { background: #2563eb; color: #ffffff; border-color: #2563eb; }
      .stg-page-btn:disabled { opacity: 0.45; cursor: not-allowed; }

      .stg-modal-arriere-plan {
        position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(2px); display: flex; align-items: center;
        justify-content: center; z-index: 9500; padding: 16px;
      }
      .stg-modal-carte {
        background: #ffffff; border-radius: 14px; width: 100%; max-width: 820px;
        max-height: 90vh; overflow-y: auto; padding: 20px 22px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.32); border: 1px solid #e2e8f0;
      }
      .stg-modal-tete {
        display: flex; align-items: center; justify-content: space-between;
        gap: 12px; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0;
      }
      .stg-modal-fermer {
        border: none; background: #f1f5f9; color: #0f172a;
        width: 34px; height: 34px; border-radius: 8px; font-size: 18px; cursor: pointer;
      }
      .stg-form-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; align-items: start; }
      @media (max-width: 768px) { .stg-form-layout { grid-template-columns: 1fr; } }
      .stg-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      @media (max-width: 560px) { .stg-form-grid { grid-template-columns: 1fr; } }
      .stg-champ { display: flex; flex-direction: column; gap: 5px; }
      .stg-champ label { font-size: 12.5px; font-weight: 600; color: #1e293b; }
      .stg-requis { color: #dc2626; }
      .stg-champ input, .stg-champ select, .stg-champ textarea {
        width: 100%; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px;
        font-size: 13px; background: #ffffff; color: #0f172a; box-sizing: border-box;
      }
      .stg-champ textarea { min-height: 68px; resize: vertical; }
      .stg-infos-carte {
        background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px;
        padding: 14px; font-size: 12.5px; color: #1e3a8a;
      }
      .stg-infos-carte ul { margin: 8px 0 0 0; padding-left: 18px; display: grid; gap: 6px; }
      .stg-form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
    `;
    document.head.appendChild(style);
  }

    function recupererPhotoStagiaire(stage) {
    const idStag = String(stage.id_stagiaire ?? stage.id_utilisateur ?? '').trim();
    const uCache = cacheStagiaires.find((u) => String(u.id_utilisateur ?? u.id ?? '') === idStag) || {};
    const nomComplet = nomStagiaire(stage).trim().toLowerCase();
    const emailStag = String(stage.stagiaire_email || uCache.email || '').trim().toLowerCase();
    const roleStag = String(stage.stagiaire_role || uCache.role || 'stagiaire').trim().toLowerCase();

    const candidats = [
      stage.stagiaire_photo,
      stage.photo_profil,
      stage.photo,
      stage.avatar,
      uCache.photo_profil,
      uCache.photo,
      uCache.avatar
    ].filter((v) => typeof v === 'string' && v.trim() !== '');

    if (candidats.length > 0) {
      return normaliserPhoto(candidats[0].trim());
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      const clesDirectes = [
        `bbs_photo_acteur_${idStag}_${emailStag}_${roleStag}`,
        `bbs_photo_acteur_${idStag}_${emailStag}`,
        `bbs_photo_acteur_${idStag}`,
        `photo_profil_${idStag}`,
        `photo_${idStag}`,
        `avatar_${idStag}`,
        emailStag ? `bbs_photo_acteur_${emailStag}` : '',
        emailStag ? `photo_profil_${emailStag}` : ''
      ].filter(Boolean);

      for (const cle of clesDirectes) {
        try {
          const val = window.localStorage.getItem(cle);
          if (typeof val === 'string' && val.trim() !== '') {
            return normaliserPhoto(val.trim());
          }
        } catch (_) {}
      }

      try {
        const idEsc = idStag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const rxId = idStag ? new RegExp(`(^|[_-])${idEsc}([_-]|$)`) : null;
        for (let i = 0; i < window.localStorage.length; i += 1) {
          const cle = window.localStorage.key(i) || '';
          const cleMin = cle.toLowerCase();
          if (!/photo|avatar|profil|acteur|stagiaire/i.test(cleMin)) continue;
          const matchId = rxId ? rxId.test(cleMin) : false;
          const matchEmail = emailStag && cleMin.includes(emailStag);
          const matchNom = nomComplet && nomComplet.split(/\s+/).some((p) => p.length > 2 && cleMin.includes(p));
          if (matchId || matchEmail || matchNom) {
            const val = window.localStorage.getItem(cle);
            if (typeof val === 'string' && val.trim() !== '') {
              return normaliserPhoto(val.trim());
            }
          }
        }
      } catch (_) {}
    }

    return '';
  }

  function celluleStagiaireHtml(stage) {
    const nom = nomStagiaire(stage);
    const parties = nom.split(/\s+/).filter(Boolean);
    const initiales = ((parties[0]?.[0] || '') + (parties[1]?.[0] || parties[0]?.[1] || '') || 'S').toUpperCase();
    const urlPhoto = recupererPhotoStagiaire(stage);

    const badgeInitiales = `<span style="display:${urlPhoto ? 'none' : 'inline-flex'};width:34px;height:34px;border-radius:50%;align-items:center;justify-content:center;background:#dbeafe;color:#1d4ed8;font-weight:700;font-size:12px;flex-shrink:0;border:1px solid #bfdbfe;">${echap(initiales)}</span>`;

    const imgHtml = urlPhoto
      ? `<img src="${echap(urlPhoto)}" alt="${echap(nom)}" style="width:34px;height:34px;border-radius:50%;object-fit:cover;border:1.5px solid #93c5fd;cursor:pointer;flex-shrink:0;" title="Voir la photo de ${echap(nom)}" onclick="window.ouvrirPhotoStageAgrandi && window.ouvrirPhotoStageAgrandi(event, '${echap(urlPhoto)}', '${echap(nom)}')" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';" />`
      : '';

    return `<div style="display:inline-flex;align-items:center;gap:9px;min-width:155px;">${imgHtml}${badgeInitiales}<span style="font-weight:600;color:#0f172a;">${echap(nom)}</span></div>`;
  }
  function nomStagiaire(stage) {
    const complet = [stage.stagiaire_prenom || stage.prenom, stage.stagiaire_nom || stage.nom]
      .filter(Boolean).join(' ').trim();
    if (complet) return complet;
    const found = cacheStagiaires.find((u) => Number(u.id_utilisateur ?? u.id) === Number(stage.id_stagiaire));
    if (found) {
      return [found.prenom, found.nom].filter(Boolean).join(' ').trim() || found.email || `#${stage.id_stagiaire}`;
    }
    return stage.id_stagiaire ? `Stagiaire #${stage.id_stagiaire}` : '-';
  }

  function mettreAJourStats(conteneur) {
    const total = cacheStages.length;
    const enCours = cacheStages.filter((s) => String(s.statut || '').toLowerCase() === 'en_cours').length;
    const termines = cacheStages.filter((s) => String(s.statut || '').toLowerCase() === 'termine').length;
    const suspendus = cacheStages.filter((s) => String(s.statut || '').toLowerCase() === 'suspendu').length;
    const prolonges = cacheStages.filter((s) => String(s.statut || '').toLowerCase() === 'prolonge').length;

    const map = {
      '#stg-stat-total': total,
      '#stg-stat-en-cours': enCours,
      '#stg-stat-termines': termines,
      '#stg-stat-suspendus': suspendus,
      '#stg-stat-prolonges': prolonges
    };
    for (const [sel, val] of Object.entries(map)) {
      const el = conteneur.querySelector(sel);
      if (el) el.textContent = String(val);
    }
  }

  function filtrer(rechercheGlobale = '') {
    const q = (filtreRechercheLocal || rechercheGlobale || '').trim().toLowerCase();
    return cacheStages.filter((s) => {
      if (filtreStatut && String(s.statut || '').toLowerCase() !== filtreStatut.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      const champs = [
        s.reference_stage,
        nomStagiaire(s),
        s.type_stage,
        s.domaine,
        s.statut,
        s.objectifs,
        s.observations
      ];
      return champs.some((v) => String(v || '').toLowerCase().includes(q));
    });
  }

  function ouvrirFormulaireAjoutModal() {
    document.getElementById('stg-modale-ajout')?.remove();
    const refAuto = genererReferenceSuivante();
    const optionsStagiaires = cacheStagiaires.map((u) => {
      const idU = u.id_utilisateur ?? u.id;
      const lib = [u.prenom, u.nom].filter(Boolean).join(' ').trim() || u.email || `#${idU}`;
      return `<option value="${echap(idU)}">${echap(lib)}</option>`;
    }).join('');

    const optionsStatuts = STATUTS_ENUM.map((st) =>
      `<option value="${st}" ${st === 'en_attente_affectation' ? 'selected' : ''}>${echap(libelleStatut(st))}</option>`
    ).join('');

    const overlay = document.createElement('div');
    overlay.id = 'stg-modale-ajout';
    overlay.className = 'stg-modal-arriere-plan';

    overlay.innerHTML = `
      <div class="stg-modal-carte" role="dialog" aria-modal="true">
        <div class="stg-modal-tete">
          <h3 class="stg-titre-bloc">
            <i class="fas fa-plus-circle" style="color:#16a34a;"></i>
            ${echap(tStg('stg_ajouter', 'Ajouter un stage'))}
          </h3>
          <button type="button" class="stg-modal-fermer" id="stg-modal-fermer" aria-label="Fermer">&times;</button>
        </div>

        <form id="stg-form-ajout-modal">
          <div class="stg-form-layout">
            <div class="stg-form-grid">
              <div class="stg-champ">
                <label>${echap(tStg('stg_reference', 'Référence'))} <span class="stg-requis">*</span></label>
                <input type="text" name="reference_stage" value="${echap(refAuto)}" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_stagiaire', 'Stagiaire'))} <span class="stg-requis">*</span></label>
                <select name="id_stagiaire" required>
                  <option value="">${echap(tStg('stg_select_stagiaire', 'Sélectionner un stagiaire'))}</option>
                  ${optionsStagiaires}
                </select>
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_demande_id', 'ID Demande'))}</label>
                <select name="id_demande">
                  <option value="">-- Automatique / Sans demande --</option>
                  ${cacheDemandesApprouvees.map((d) => `<option value="${echap(d.id_demande)}">#${echap(d.id_demande)} - ${echap(d.reference_demande || '')} (${echap(d.domaine || d.domaine_demande || '')})${cacheStages.some((st) => Number(st.id_demande) === Number(d.id_demande)) ? ' [Déjà lié]' : ''}</option>`).join('')}
                </select>
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_type_stage', 'Type de stage'))} <span class="stg-requis">*</span></label>
                <select name="type_stage" required>
                  <option value="Stage académique">Stage académique</option>
                  <option value="Stage professionnel">Stage professionnel</option>
                  <option value="Stage pratique">Stage pratique</option>
                </select>
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_domaine', 'Domaine'))} <span class="stg-requis">*</span></label>
                <input type="text" name="domaine" placeholder="Ex: Informatique" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_statut', 'Statut'))} <span class="stg-requis">*</span></label>
                <select name="statut" id="stg-edit-statut">${optionsStatuts}</select>
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_date_debut', 'Début'))} <span class="stg-requis">*</span></label>
                <input type="date" name="date_debut" id="stg-m-debut" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_date_fin_prevue', 'Fin prévue'))} <span class="stg-requis">*</span></label>
                <input type="date" name="date_fin_prevue" id="stg-m-fin" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_duree', 'Durée'))} (jours)</label>
                <input type="number" name="duree" id="stg-m-duree" min="1" placeholder="Auto" />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_date_fin_reelle', 'Fin réelle'))}</label>
                <input type="date" name="date_fin_reelle" />
              </div>
              <div class="stg-champ" style="grid-column:1 / -1;">
                <label>${echap(tStg('stg_objectifs', 'Objectifs'))}</label>
                <textarea name="objectifs" placeholder="Décrivez les objectifs du stage..."></textarea>
              </div>
              <div class="stg-champ" style="grid-column:1 / -1;">
                <label>${echap(tStg('stg_observations', 'Observations'))}</label>
                <textarea name="observations" placeholder="Observations..."></textarea>
              </div>
            </div>

            <div class="stg-infos-carte">
              <strong><i class="fas fa-circle-info"></i> ${echap(tStg('stg_infos_utiles', 'Informations utiles'))}</strong>
              <ul>
                <li>${echap(tStg('stg_info_1', 'Durée calculée automatiquement selon les dates'))}</li>
                <li>${echap(tStg('stg_info_2', 'Le stage doit être validé par le Directeur'))}</li>
                <li>${echap(tStg('stg_info_3', 'Vous pouvez ajouter une observation si nécessaire.'))}</li>
              </ul>
            </div>
          </div>

          <div class="stg-form-actions">
            <button type="reset" class="stg-btn stg-btn-secondaire">
              <i class="fas fa-rotate-left"></i> ${echap(tStg('stg_reinitialiser', 'Réinitialiser'))}
            </button>
            <button type="submit" class="stg-btn stg-btn-bleu">
              <i class="fas fa-floppy-disk"></i> ${echap(tStg('stg_enregistrer', 'Enregistrer'))}
            </button>
          </div>
        </form>
      </div>
    `;

    const fermer = () => {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    };
    const onKey = (ev) => { if (ev.key === 'Escape') fermer(); };
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay) fermer(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    overlay.querySelector('#stg-modal-fermer')?.addEventListener('click', fermer);

    const inpDebut = overlay.querySelector('#stg-m-debut');
    const inpFin = overlay.querySelector('#stg-m-fin');
    const inpDuree = overlay.querySelector('#stg-m-duree');
    const majDuree = () => {
      if (inpDebut?.value && inpFin) {
        inpFin.min = inpDebut.value;
        if (inpFin.value && inpFin.value < inpDebut.value) {
          inpFin.value = inpDebut.value;
        }
      }
      const d = calculerDureeJours(inpDebut?.value, inpFin?.value);
      if (d && inpDuree) inpDuree.value = String(d);
    };
    inpDebut?.addEventListener('change', majDuree);
    inpFin?.addEventListener('change', majDuree);

    const form = overlay.querySelector('#stg-form-ajout-modal');
    form?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const referenceStage = String(fd.get('reference_stage') || '').trim();
      const idStagiaire = Number(fd.get('id_stagiaire') || 0);
      const domaine = String(fd.get('domaine') || '').trim();
      const typeStage = String(fd.get('type_stage') || '').trim();
      const dateDebut = String(fd.get('date_debut') || '').trim();
      const dateFinPrevue = String(fd.get('date_fin_prevue') || '').trim();

      if (dateDebut && dateFinPrevue && dateFinPrevue < dateDebut) {
        Alertes?.afficher?.('La date de fin prévue doit être postérieure ou égale à la date de début.', 'erreur');
        return;
      }
      if (!idStagiaire || !typeStage || !domaine || !dateDebut || !dateFinPrevue) {
        Alertes?.afficher?.('Veuillez compléter tous les champs obligatoires (stagiaire, type de stage, domaine, date de début et date de fin prévue).', 'erreur');
        const zoneMsg = document.getElementById('stg-erreur-formulaire');
        if (zoneMsg) {
          zoneMsg.textContent = 'Veuillez compléter tous les champs obligatoires (stagiaire, type de stage, domaine, date de début et date de fin prévue).';
          zoneMsg.style.display = 'block';
        }
        return;
      }

      const dureeCalculee = Number(fd.get('duree')) || calculerDureeJours(dateDebut, dateFinPrevue) || null;
      const payload = {
        id_demande: (fd.get('id_demande') && String(fd.get('id_demande')).trim() !== '') ? Number(fd.get('id_demande')) : null,
        id_stagiaire: idStagiaire,
        reference_stage: referenceStage,
        type_stage: String(fd.get('type_stage') || 'Stage académique').trim(),
        domaine,
        objectifs: String(fd.get('objectifs') || '').trim() || null,
        date_debut: dateDebut,
        date_fin_prevue: dateFinPrevue,
        date_fin_reelle: String(fd.get('date_fin_reelle') || '').trim() || null,
        duree: dureeCalculee,
        statut: String(fd.get('statut') || 'en_attente_affectation').trim(),
        observations: String(fd.get('observations') || '').trim() || null
      };

      try {
        await ApiClient.requete('/stages', { methode: 'POST', corps: payload });
        Alertes?.afficher?.(tStg('stg_cree_msg', 'Stage enregistré avec succès.'), 'succes');
        fermer();
        await rechargerTout();
      } catch (err) {
        Alertes?.afficher?.(err.message || 'Erreur lors de la création du stage.', 'erreur');
      }
    });
  }

  function ouvrirDetailsStage(stage) {
    const html = `
      <div style="display:grid;gap:9px;font-size:13.5px;">
        <div><strong>${echap(tStg('stg_reference', 'Référence'))} :</strong> ${echap(stage.reference_stage)}</div>
        <div><strong>${echap(tStg('stg_stagiaire', 'Stagiaire'))} :</strong> ${echap(nomStagiaire(stage))}</div>
        <div><strong>${echap(tStg('stg_type_stage', 'Type de stage'))} :</strong> ${echap(stage.type_stage || '-')}</div>
        <div><strong>${echap(tStg('stg_domaine', 'Domaine'))} :</strong> ${echap(stage.domaine || '-')}</div>
        <div><strong>${echap(tStg('stg_date_debut', 'Début'))} :</strong> ${echap(formatDateCourt(stage.date_debut))}</div>
        <div><strong>${echap(tStg('stg_date_fin_prevue', 'Fin prévue'))} :</strong> ${echap(formatDateCourt(stage.date_fin_prevue))}</div>
        <div><strong>${echap(tStg('stg_date_fin_reelle', 'Fin réelle'))} :</strong> ${echap(formatDateCourt(stage.date_fin_reelle))}</div>
        <div><strong>${echap(tStg('stg_duree', 'Durée'))} :</strong> ${echap(stage.duree ? stage.duree + ' j' : '-')}</div>
        <div><strong>${echap(tStg('stg_statut', 'Statut'))} :</strong> ${echap(libelleStatut(stage.statut))}</div>
        <div><strong>${echap(tStg('stg_objectifs', 'Objectifs'))} :</strong> ${echap(stage.objectifs || '-')}</div>
        <div><strong>${echap(tStg('stg_observations', 'Observations'))} :</strong> ${echap(stage.observations || '-')}</div>
      </div>
    `;
    FenetreModale?.ouvrir?.(stage.reference_stage || 'Détails du stage', html);
  }

  function ouvrirModaleEditionStage(stage) {
    document.getElementById('stg-modale-edition')?.remove();
    const optionsStatuts = STATUTS_ENUM.map((st) =>
      `<option value="${st}" ${String(stage.statut || '').toLowerCase() === st ? 'selected' : ''}>${echap(libelleStatut(st))}</option>`
    ).join('');

    const overlay = document.createElement('div');
    overlay.id = 'stg-modale-edition';
    overlay.className = 'stg-modal-arriere-plan';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:9600;padding:16px;';

    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#ffffff;border-radius:14px;width:100%;max-width:680px;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.35);border:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;border-bottom:1px solid #e2e8f0;background:#f8fafc;flex-shrink:0;">
          <h3 class="stg-titre-bloc" style="margin:0;">
            <i class="fas fa-pen-to-square" style="color:#1d6ef2;"></i>
            ${echap(tStg('stg_modifier', 'Modifier le stage'))} — ${echap(stage.reference_stage || '')}
          </h3>
          <button type="button" class="stg-modal-fermer" id="stg-edit-fermer" aria-label="Fermer">&times;</button>
        </div>

        <form id="form-editer-stage" style="display:flex;flex-direction:column;flex:1;min-height:0;margin:0;">
          <div style="padding:16px 20px;overflow-y:auto;display:grid;gap:12px;flex:1;">
            <div id="stg-edit-erreur" style="display:none;padding:10px 12px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:13px;font-weight:600;"></div>
            <div class="stg-form-grid">
              <div class="stg-champ">
                <label>${echap(tStg('stg_reference', 'Référence'))} <span class="stg-requis">*</span></label>
                <input type="text" name="reference_stage" value="${echap(stage.reference_stage || '')}" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_type_stage', 'Type de stage'))} <span class="stg-requis">*</span></label>
                <select name="type_stage" required>
                  <option value="Stage académique" ${stage.type_stage === 'Stage académique' ? 'selected' : ''}>Stage académique</option>
                  <option value="Stage professionnel" ${stage.type_stage === 'Stage professionnel' ? 'selected' : ''}>Stage professionnel</option>
                  <option value="Stage pratique" ${stage.type_stage === 'Stage pratique' ? 'selected' : ''}>Stage pratique</option>
                </select>
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_domaine', 'Domaine'))} <span class="stg-requis">*</span></label>
                <input type="text" name="domaine" value="${echap(stage.domaine || '')}" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_statut', 'Statut'))}</label>
                <select name="statut" id="stg-edit-statut-2">${optionsStatuts}</select>
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_date_debut', 'Début'))} <span class="stg-requis">*</span></label>
                <input type="date" name="date_debut" id="stg-edit-debut" value="${echap(String(stage.date_debut || '').slice(0, 10))}" required />
              </div>
              <div class="stg-champ">
                <label>${echap(tStg('stg_date_fin_prevue', 'Fin prévue'))} <span class="stg-requis">*</span></label>
                <input type="date" name="date_fin_prevue" id="stg-edit-fin" value="${echap(String(stage.date_fin_prevue || '').slice(0, 10))}" required />
              </div>
              <div class="stg-champ" style="grid-column:1 / -1;">
                <label>${echap(tStg('stg_date_fin_reelle', 'Fin réelle'))}</label>
                <input type="date" name="date_fin_reelle" value="${echap(String(stage.date_fin_reelle || '').slice(0, 10))}" />
              </div>
            </div>
            <div class="stg-champ">
              <label>${echap(tStg('stg_objectifs', 'Objectifs'))}</label>
              <textarea name="objectifs" rows="2">${echap(stage.objectifs || '')}</textarea>
            </div>
            <div class="stg-champ">
              <label>${echap(tStg('stg_observations', 'Observations'))}</label>
              <textarea name="observations" rows="2">${echap(stage.observations || '')}</textarea>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:12px 20px;border-top:1px solid #e2e8f0;background:#f8fafc;flex-shrink:0;">
            <button type="button" class="stg-btn stg-btn-secondaire" id="stg-edit-annuler">Annuler</button>
            <button type="submit" class="stg-btn stg-btn-bleu" style="min-width:165px;justify-content:center;">
              <i class="fas fa-floppy-disk"></i> ${echap(tStg('stg_enregistrer', 'Enregistrer'))}
            </button>
          </div>
        </form>
      </div>
    `;

    const fermer = () => {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    };
    const onKey = (ev) => { if (ev.key === 'Escape') fermer(); };
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay) fermer(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);

    overlay.querySelector('#stg-edit-fermer')?.addEventListener('click', fermer);
    overlay.querySelector('#stg-edit-annuler')?.addEventListener('click', fermer);

    const inpDebut = overlay.querySelector('#stg-edit-debut');
    const inpFin = overlay.querySelector('#stg-edit-fin');
    if (inpDebut?.value && inpFin) inpFin.min = inpDebut.value;
    inpDebut?.addEventListener('change', () => {
      if (inpDebut.value && inpFin) {
        inpFin.min = inpDebut.value;
        if (inpFin.value && inpFin.value < inpDebut.value) inpFin.value = inpDebut.value;
      }
    });

    const form = overlay.querySelector('#form-editer-stage');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const fd = new FormData(form);
        const refEdit = String(fd.get('reference_stage') || '').trim();
        const typeEdit = String(fd.get('type_stage') || '').trim();
        const domEdit = String(fd.get('domaine') || '').trim();
        const dateDebut = String(fd.get('date_debut') || '').trim();
        const dateFinPrevue = String(fd.get('date_fin_prevue') || '').trim();
        const errBox = overlay.querySelector('#stg-edit-erreur');
        if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
        if (!refEdit || !typeEdit || !domEdit || !dateDebut || !dateFinPrevue) {
          const msg = 'Veuillez compléter tous les champs obligatoires (référence, type de stage, domaine, date de début et date de fin prévue).';
          if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
          Alertes?.afficher?.(msg, 'erreur');
          return;
        }
        if (dateDebut && dateFinPrevue && dateFinPrevue < dateDebut) {
          Alertes?.afficher?.('La date de fin prévue doit être postérieure ou égale à la date de début.', 'erreur');
          return;
        }
        await ApiClient.requete(`/stages/${stage.id_stage}`, {
          methode: 'PUT',
          corps: {
            reference_stage: String(fd.get('reference_stage') || '').trim(),
            type_stage: String(fd.get('type_stage') || '').trim(),
            domaine: String(fd.get('domaine') || '').trim(),
            date_debut: dateDebut,
            date_fin_prevue: dateFinPrevue,
            date_fin_reelle: String(fd.get('date_fin_reelle') || '').trim() || null,
            duree: calculerDureeJours(dateDebut, dateFinPrevue) || stage.duree || null,
            statut: String(overlay.querySelector('#stg-edit-statut-2')?.value || fd.get('statut') || stage.statut || 'en_attente_affectation').trim(),
            objectifs: String(fd.get('objectifs') || '').trim() || null,
            observations: String(fd.get('observations') || '').trim() || null
          }
        });
        Alertes?.afficher?.(tStg('stg_modifie_msg', 'Stage mis à jour.'), 'succes');
        fermer();
        await rechargerTout();
      } catch (err) {
        Alertes?.afficher?.(err.message || 'Erreur lors de la modification.', 'erreur');
      }
    });
  }

  async function supprimerStage(stage) {
    if (!window.confirm(`Supprimer le stage ${stage.reference_stage || stage.id_stage} ?`)) return;
    try {
      await ApiClient.requete(`/stages/${stage.id_stage}`, { methode: 'DELETE' });
      Alertes?.afficher?.(tStg('stg_supprime_msg', 'Stage supprimé.'), 'succes');
      await rechargerTout();
    } catch (err) {
      Alertes?.afficher?.(err.message || 'Erreur lors de la suppression.', 'erreur');
    }
  }

  function exporterPdfStages(lignes) {
    const w = window.open('', '_blank', 'width=980,height=720');
    if (!w) return;
    const lignesHtml = lignes.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${echap(s.reference_stage)}</strong></td>
        <td>${celluleStagiaireHtml(s)}</td>
        <td>${echap(s.type_stage || '-')}</td>
        <td>${echap(s.domaine || '-')}</td>
        <td>${echap(formatDateCourt(s.date_debut))}</td>
        <td>${echap(formatDateCourt(s.date_fin_prevue))}</td>
        <td>${echap(formatDateCourt(s.date_fin_reelle))}</td>
        <td>${echap(s.duree ? s.duree + ' j' : '-')}</td>
        <td>${echap(libelleStatut(s.statut))}</td>
      </tr>
    `).join('');

    w.document.write(`
      <!doctype html><html lang="fr"><head><meta charset="utf-8" /><title>${echap(tStg('stg_liste', 'Liste des stages'))}</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12px;}th,td{border:1px solid #cbd5e1;padding:7px;text-align:left;}th{background:#f1f5f9;}</style>
      </head><body><h2>${echap(tStg('stg_liste', 'Liste des stages'))}</h2>
      <table><thead><tr><th>#</th><th>${echap(tStg('stg_reference', 'Référence'))}</th><th>${echap(tStg('stg_stagiaire', 'Stagiaire'))}</th><th>${echap(tStg('stg_type_stage', 'Type de stage'))}</th><th>${echap(tStg('stg_domaine', 'Domaine'))}</th><th>${echap(tStg('stg_date_debut', 'Début'))}</th><th>${echap(tStg('stg_date_fin_prevue', 'Fin prévue'))}</th><th>${echap(tStg('stg_date_fin_reelle', 'Fin réelle'))}</th><th>${echap(tStg('stg_duree', 'Durée'))}</th><th>${echap(tStg('stg_statut', 'Statut'))}</th></tr></thead>
      <tbody>${lignesHtml}</tbody></table></body></html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  }

  function dessinerTableau(conteneur, rechercheGlobale = '') {
    const cible = conteneur.querySelector('#zone-tableau-stages');
    if (!cible) return;

    const toutesFiltrees = filtrer(rechercheGlobale);
    const totalFiltre = toutesFiltrees.length;
        const debut = 0;
      const lignesPage = toutesFiltrees;
    const peutGerer = typeof Permissions !== 'undefined' && typeof Permissions.peutExaminerEtPreparer === 'function'
      ? Permissions.peutExaminerEtPreparer()
      : true;

    const lignesHtml = lignesPage.length
      ? lignesPage.map((s, idx) => {
          const st = String(s.statut || 'en_attente_affectation').toLowerCase();
          const btns = peutGerer
            ? `
              <div class="stg-actions-cell">
                <button type="button" class="stg-icon-btn voir" title="Voir" data-stg-action="voir" data-stg-id="${s.id_stage}"><i class="fas fa-eye"></i></button>
                <button type="button" class="stg-icon-btn editer" title="Modifier" data-stg-action="editer" data-stg-id="${s.id_stage}"><i class="fas fa-pen"></i></button>
                <button type="button" class="stg-icon-btn supprimer" title="Supprimer" data-stg-action="supprimer" data-stg-id="${s.id_stage}"><i class="fas fa-trash"></i></button>
              </div>
            `
            : `
              <div class="stg-actions-cell">
                <button type="button" class="stg-icon-btn voir" title="Voir" data-stg-action="voir" data-stg-id="${s.id_stage}"><i class="fas fa-eye"></i></button>
              </div>
            `;
          return `
            <tr>
              <td>${debut + idx + 1}</td>
              <td><strong>${echap(s.reference_stage || '-')}</strong></td>
              <td>${celluleStagiaireHtml(s)}</td>
              <td>${echap(s.type_stage || '-')}</td>
              <td>${echap(s.domaine || '-')}</td>
              <td>${echap(formatDateCourt(s.date_debut))}</td>
              <td>${echap(formatDateCourt(s.date_fin_prevue))}</td>
              <td>${echap(formatDateCourt(s.date_fin_reelle))}</td>
              <td>${echap(s.duree ? s.duree + ' j' : '-')}</td>
              <td><span class="stg-badge ${echap(st)}">${echap(libelleStatut(s.statut))}</span></td>
              <td>${btns}</td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="11" style="text-align:center;padding:20px;color:#64748b;">${echap(tStg('stg_aucun', 'Aucun stage trouvé.'))}</td></tr>`;
cible.innerHTML = `
      <div class="stg-table-wrap">
        <table class="stg-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${echap(tStg('stg_reference', 'Référence'))}</th>
              <th>${echap(tStg('stg_stagiaire', 'Stagiaire'))}</th>
              <th>${echap(tStg('stg_type_stage', 'Type de stage'))}</th>
              <th>${echap(tStg('stg_domaine', 'Domaine'))}</th>
              <th>${echap(tStg('stg_date_debut', 'Début'))}</th>
              <th>${echap(tStg('stg_date_fin_prevue', 'Fin prévue'))}</th>
              <th>${echap(tStg('stg_date_fin_reelle', 'Fin réelle'))}</th>
              <th>${echap(tStg('stg_duree', 'Durée'))}</th>
              <th>${echap(tStg('stg_statut', 'Statut'))}</th>
              <th>${echap(tStg('stg_actions', 'Actions'))}</th>
            </tr>
          </thead>
          <tbody>${lignesHtml}</tbody>
        </table>
      </div>
      <div class="stg-pied-tableau">
        <div>${echap(tStg('stg_affichage_debut', 'Affichage de'))} ${totalFiltre === 0 ? 0 : debut + 1} ${echap(tStg('stg_affichage_a', 'à'))} ${Math.min(totalFiltre, debut + lignesPage.length)} ${echap(tStg('stg_affichage_sur', 'sur'))} ${totalFiltre} ${echap(tStg('stg_affichage_fin', 'stages'))}</div>
        </div>
    `;

    cible.querySelectorAll('[data-stg-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-stg-page');
        if (val === 'prev') pageCourante = Math.max(1, pageCourante - 1);
        else if (val === 'next') pageCourante = Math.min(totalPages, pageCourante + 1);
        else pageCourante = Number(val) || 1;
        dessinerTableau(conteneur, BarreSuperieure?.obtenirRecherche?.() || '');
      });
    });

    cible.querySelectorAll('[data-stg-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-stg-id'));
        const action = btn.getAttribute('data-stg-action');
        const stg = cacheStages.find((item) => Number(item.id_stage) === id);
        if (!stg) return;
        if (action === 'voir') ouvrirDetailsStage(stg);
        else if (action === 'editer') ouvrirModaleEditionStage(stg);
        else if (action === 'supprimer') await supprimerStage(stg);
      });
    });
  }

  async function chargerDonnees() {
    const [repStages, repUsers, repDemandes] = await Promise.all([
      ApiClient.requete('/stages').catch(() => []),
      ApiClient.requete('/utilisateurs').catch(() => []),
      ApiClient.requete('/demandes').catch(() => [])
    ]);
    const listeDem = Array.isArray(repDemandes) ? repDemandes : (repDemandes?.donnees || []);
    cacheDemandesApprouvees = listeDem.filter((d) => String(d.statut || '').toLowerCase() === 'approuvee');
    cacheStages = Array.isArray(repStages) ? repStages : (repStages?.donnees || []);
    const listeUsers = Array.isArray(repUsers) ? repUsers : (repUsers?.donnees || []);
    cacheStagiaires = listeUsers.filter((u) => !u.role || String(u.role).toLowerCase() === 'stagiaire');
    if (!cacheStagiaires.length) cacheStagiaires = listeUsers;
  }

  async function rechargerTout() {
    if (!conteneurCourant) return;
    await chargerDonnees();
    mettreAJourStats(conteneurCourant);
    dessinerTableau(conteneurCourant, BarreSuperieure?.obtenirRecherche?.() || '');
  }

  async function initialiser(conteneur = document.getElementById('contenu-principal') || document.body) {
    conteneurCourant = conteneur;
    injecterStylesStages();
    await chargerDonnees();

    const profil = obtenirProfilCourant();
    const nomPrenom = [profil?.prenom, profil?.nom].filter(Boolean).join(' ') || profil?.email || 'Utilisateur';
    const initiales = ((profil?.prenom?.[0] || '') + (profil?.nom?.[0] || '') || 'U').toUpperCase();
    const urlPhotoProfil = recupererPhotoProfilUtilisateur(profil);
    const peutGerer = typeof Permissions !== 'undefined' && typeof Permissions.peutExaminerEtPreparer === 'function'
      ? Permissions.peutExaminerEtPreparer()
      : true;

    const optionsFiltreStatut = STATUTS_ENUM.map((st) =>
      `<option value="${st}" ${filtreStatut === st ? 'selected' : ''}>${echap(libelleStatut(st))}</option>`
    ).join('');

    conteneur.innerHTML = `
      <div class="stg-bandeau-utilisateur">
        <div class="stg-utilisateur-info">
          ${urlPhotoProfil
            ? `<img src="${echap(urlPhotoProfil)}" alt="${echap(nomPrenom)}" class="stg-avatar-img" title="Cliquer pour agrandir" onclick="window.ouvrirPhotoStageAgrandi(event, '${echap(urlPhotoProfil)}', '${echap(nomPrenom)}')" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';" /><span class="stg-avatar-init" style="display:none;">${echap(initiales)}</span>`
            : `<span class="stg-avatar-init">${echap(initiales)}</span>`
          }
          <div>
            <div style="font-weight:700;font-size:14px;">${echap(nomPrenom)}</div>
            <div style="font-size:12px;color:#64748b;">${echap(profil?.role || '')}</div>
          </div>
        </div>
      </div>

      <div class="stg-stats-grid">
        <div class="stg-stat-card bleu">
          <div class="stg-stat-icone"><i class="fas fa-users"></i></div>
          <div>
            <div class="stg-stat-valeur" id="stg-stat-total">0</div>
            <div class="stg-stat-libelle">${echap(tStg('stg_total', 'Stages au total'))}</div>
          </div>
        </div>
        <div class="stg-stat-card vert">
          <div class="stg-stat-icone"><i class="fas fa-check-circle"></i></div>
          <div>
            <div class="stg-stat-valeur" id="stg-stat-en-cours">0</div>
            <div class="stg-stat-libelle">${echap(tStg('stg_en_cours', 'En cours'))}</div>
          </div>
        </div>
        <div class="stg-stat-card orange">
          <div class="stg-stat-icone"><i class="fas fa-flag-checkered"></i></div>
          <div>
            <div class="stg-stat-valeur" id="stg-stat-termines">0</div>
            <div class="stg-stat-libelle">${echap(tStg('stg_termines', 'Terminés'))}</div>
          </div>
        </div>
        <div class="stg-stat-card violet">
          <div class="stg-stat-icone"><i class="fas fa-pause-circle"></i></div>
          <div>
            <div class="stg-stat-valeur" id="stg-stat-suspendus">0</div>
            <div class="stg-stat-libelle">${echap(tStg('stg_suspendus', 'Suspendus'))}</div>
          </div>
        </div>
        <div class="stg-stat-card cyan">
          <div class="stg-stat-icone"><i class="fas fa-calendar-plus"></i></div>
          <div>
            <div class="stg-stat-valeur" id="stg-stat-prolonges">0</div>
            <div class="stg-stat-libelle">${echap(tStg('stg_prolonges', 'Prolongés'))}</div>
          </div>
        </div>
      </div>

      <div class="stg-carte">
        <div class="stg-entete-bloc">
          <h3 class="stg-titre-bloc"><i class="fas fa-list-ul" style="color:#1d6ef2;"></i> ${echap(tStg('stg_liste', 'Liste des stages'))}</h3>
          <div class="stg-toolbar">
            <input type="search" id="stg-filtre-recherche" class="stg-input-recherche" value="${echap(filtreRechercheLocal)}" placeholder="${echap(tStg('stg_rechercher_placeholder', 'Rechercher un stage...'))}" />
            <select id="stg-filtre-statut" class="stg-select-filtre">
              <option value="">${echap(tStg('stg_tous_statuts', 'Tous les statuts'))}</option>
              ${optionsFiltreStatut}
            </select>
            ${peutGerer ? `<button type="button" class="stg-btn stg-btn-primaire" id="stg-btn-nouveau"><i class="fas fa-plus"></i> ${echap(tStg('stg_nouveau', 'Nouveau stage'))}</button>` : ''}
            <button type="button" class="stg-btn stg-btn-excel" id="stg-btn-excel"><i class="fas fa-file-excel"></i> ${echap(tStg('stg_exporter_excel', 'Exporter Excel'))}</button>
            <button type="button" class="stg-btn stg-btn-pdf" id="stg-btn-pdf"><i class="fas fa-file-pdf"></i> ${echap(tStg('stg_exporter_pdf', 'Exporter PDF'))}</button>
          </div>
        </div>
        <div id="zone-tableau-stages"></div>
      </div>
    `;

    mettreAJourStats(conteneur);
    dessinerTableau(conteneur, BarreSuperieure?.obtenirRecherche?.() || '');

    conteneur.querySelector('#stg-filtre-recherche')?.addEventListener('input', (e) => {
      filtreRechercheLocal = e.target.value || '';
      pageCourante = 1;
      dessinerTableau(conteneur, BarreSuperieure?.obtenirRecherche?.() || '');
    });

    conteneur.querySelector('#stg-filtre-statut')?.addEventListener('change', (e) => {
      filtreStatut = e.target.value || '';
      pageCourante = 1;
      dessinerTableau(conteneur, BarreSuperieure?.obtenirRecherche?.() || '');
    });

    BarreSuperieure?.lierRecherche?.((q) => {
      pageCourante = 1;
      dessinerTableau(conteneur, q);
    });

    conteneur.querySelector('#stg-btn-nouveau')?.addEventListener('click', () => {
      ouvrirFormulaireAjoutModal();
    });

    conteneur.querySelector('#stg-btn-excel')?.addEventListener('click', () => {
      const lignesExport = filtrer(BarreSuperieure?.obtenirRecherche?.() || '');
      Exportation?.exporterCsvDepuisObjet?.('stages', [
        { label: tStg('stg_reference', 'Référence'), cle: 'reference_stage' },
        { label: tStg('stg_stagiaire', 'Stagiaire'), valeur: (r) => nomStagiaire(r) },
        { label: tStg('stg_type_stage', 'Type de stage'), cle: 'type_stage' },
        { label: tStg('stg_domaine', 'Domaine'), cle: 'domaine' },
        { label: tStg('stg_date_debut', 'Début'), valeur: (r) => formatDateCourt(r.date_debut) },
        { label: tStg('stg_date_fin_prevue', 'Fin prévue'), valeur: (r) => formatDateCourt(r.date_fin_prevue) },
        { label: tStg('stg_date_fin_reelle', 'Fin réelle'), valeur: (r) => formatDateCourt(r.date_fin_reelle) },
        { label: tStg('stg_duree', 'Durée'), cle: 'duree' },
        { label: tStg('stg_statut', 'Statut'), valeur: (r) => libelleStatut(r.statut) }
      ], lignesExport);
    });

    conteneur.querySelector('#stg-btn-pdf')?.addEventListener('click', () => {
      exporterPdfStages(filtrer(BarreSuperieure?.obtenirRecherche?.() || ''));
    });

    if (!window.__stgEcouteLanguePhoto) {
      window.__stgEcouteLanguePhoto = true;
      const rafraichir = () => {
        if (conteneurCourant && document.body.contains(conteneurCourant)) {
          initialiser(conteneurCourant);
        }
      };
      document.getElementById('bouton-langue')?.addEventListener('click', () => setTimeout(rafraichir, 120));
      window.addEventListener('storage', (ev) => {
        if (!ev?.key || /lang|photo|avatar|bbs_photo_acteur/i.test(ev.key)) rafraichir();
      });
    }
  }

  return { initialiser };
})();
if (typeof window !== "undefined" && typeof PageStages !== "undefined") { window.PageStages = PageStages; }
