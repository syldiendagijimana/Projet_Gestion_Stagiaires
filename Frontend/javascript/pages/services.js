const PageServices = (() => {
  let cacheServices = [];
  let pageCourante = 1;
  const TAILLE_PAGE = 6;
  let conteneurCourant = null;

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
    const btnLang = document.getElementById('bouton-langue');
    const txtBtn = String(btnLang?.textContent || '').trim().toLowerCase();
    if (txtBtn === 'en' || txtBtn === 'fr') return txtBtn;
    return String(window.localStorage?.getItem('bbs_langue') || window.localStorage?.getItem('langue') || 'fr').toLowerCase();
  }

  const FALLBACK_EN = {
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
    srv_supprime_msg: 'Service deleted.'
  };

  const FALLBACK_SW = {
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
    srv_supprime_msg: 'Idara imefutwa.'
  };

  function tSrv(cle, fallbackFr) {
    const lang = obtenirLangueCourante();
    if (typeof Trads !== 'undefined' && typeof Trads.t === 'function') {
      const val = Trads.t(cle);
      if (val && val !== cle && (!lang.startsWith('en') || val !== fallbackFr)) {
        return val;
      }
    }
    if (lang.startsWith('en') && FALLBACK_EN[cle]) {
      return FALLBACK_EN[cle];
    }
    if (lang.startsWith('sw') && FALLBACK_SW[cle]) {
      return FALLBACK_SW[cle];
    }
    return fallbackFr;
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
    ) {
      return v;
    }
    const nettoye = v.replace(/^\.?\//, '');
    if (nettoye.startsWith('uploads/') || nettoye.startsWith('api/')) {
      return '/' + nettoye;
    }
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

  window.ouvrirPhotoServiceAgrandi = function ouvrirPhotoServiceAgrandi(event, urlPhoto, titreNom) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const url = String(urlPhoto || '').trim();
    if (!url) return;
    document.getElementById('modale-apercu-photo-service')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'modale-apercu-photo-service';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';

    const box = document.createElement('div');
    box.style.cssText = 'background:#ffffff;border-radius:14px;max-width:460px;width:100%;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.3);display:flex;flex-direction:column;gap:12px;';
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <strong style="font-size:15px;color:#0f172a;">${echap(titreNom || 'Photo de profil')}</strong>
        <button type="button" id="fermer-apercu-photo-service" aria-label="Fermer" style="border:none;background:#f1f5f9;color:#0f172a;width:32px;height:32px;border-radius:8px;font-size:18px;cursor:pointer;">&times;</button>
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
    const onKey = (e) => {
      if (e.key === 'Escape') fermer();
    };
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) fermer();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    document.getElementById('fermer-apercu-photo-service')?.addEventListener('click', fermer);
  };

  function injecterStylesServices() {
    if (document.getElementById('styles-page-services')) return;
    const style = document.createElement('style');
    style.id = 'styles-page-services';
    style.textContent = `
      .srv-bandeau-utilisateur {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 16px;
        margin-bottom: 16px;
        border-radius: 12px;
        background: var(--surface, #ffffff);
        border: 1px solid var(--bordure, #e2e8f0);
      }
      .srv-utilisateur-info {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .srv-avatar-img {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid #cbd5e1;
        cursor: pointer;
        flex-shrink: 0;
      }
      .srv-avatar-init {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #dbeafe;
        color: #1d4ed8;
        font-weight: 700;
        font-size: 13px;
        flex-shrink: 0;
      }
      .srv-stats-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 16px;
        margin-bottom: 20px;
      }
      @media (max-width: 1024px) { .srv-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 600px) { .srv-stats-grid { grid-template-columns: 1fr; } }
      .srv-stat-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 16px 18px;
        border-radius: 14px;
        border: 1px solid var(--bordure, #e2e8f0);
        background: var(--surface, #ffffff);
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      }
      .srv-stat-card.bleu { background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%); border-color: #bfdbfe; }
      .srv-stat-card.vert { background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%); border-color: #bbf7d0; }
      .srv-stat-card.rouge { background: linear-gradient(135deg, #fef2f2 0%, #ffffff 100%); border-color: #fecaca; }
      .srv-stat-card.violet { background: linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%); border-color: #ddd6fe; }
      .srv-stat-icone {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }
      .srv-stat-card.bleu .srv-stat-icone { background: #dbeafe; color: #1d4ed8; }
      .srv-stat-card.vert .srv-stat-icone { background: #dcfce7; color: #15803d; }
      .srv-stat-card.rouge .srv-stat-icone { background: #fee2e2; color: #b91c1c; }
      .srv-stat-card.violet .srv-stat-icone { background: #ede9fe; color: #6d28d9; }
      .srv-stat-valeur { font-size: 24px; font-weight: 800; line-height: 1.1; color: var(--texte-principal, #0f172a); }
      .srv-stat-libelle { font-size: 13px; color: var(--texte-secondaire, #64748b); margin-top: 2px; }
      .srv-carte {
        background: var(--surface, #ffffff);
        border: 1px solid var(--bordure, #e2e8f0);
        border-radius: 14px;
        padding: 18px 20px;
        margin-bottom: 20px;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
      }
      .srv-entete-bloc {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 16px;
      }
      .srv-titre-bloc {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-size: 17px;
        font-weight: 700;
        color: var(--texte-principal, #0f172a);
        margin: 0;
      }
      .srv-actions-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
      .srv-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 14px;
        border-radius: 8px;
        border: 1px solid transparent;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }
      .srv-btn-primaire { background: #1d6ef2; color: #ffffff; }
      .srv-btn-primaire:hover { background: #1558c0; }
      .srv-btn-excel { background: #16a34a; color: #ffffff; }
      .srv-btn-excel:hover { background: #15803d; }
      .srv-btn-pdf { background: #2563eb; color: #ffffff; }
      .srv-btn-pdf:hover { background: #1d4ed8; }
      .srv-btn-secondaire { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }
      .srv-table-wrap { width: 100%; overflow-x: auto; }
      .srv-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
      .srv-table th {
        text-align: left;
        padding: 11px 12px;
        font-size: 12.5px;
        font-weight: 700;
        color: #475569;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
        white-space: nowrap;
      }
      .srv-table td {
        padding: 11px 12px;
        border-bottom: 1px solid #f1f5f9;
        color: var(--texte-principal, #1e293b);
        vertical-align: middle;
      }
      .srv-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }
      .srv-badge.actif { background: #dcfce7; color: #15803d; }
      .srv-badge.inactif { background: #ffedd5; color: #c2410c; }
      .srv-actions-cell { display: inline-flex; align-items: center; gap: 6px; }
      .srv-icon-btn {
        width: 30px;
        height: 30px;
        border-radius: 7px;
        border: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        cursor: pointer;
        font-size: 12px;
      }
      .srv-icon-btn.voir { background: #2563eb; }
      .srv-icon-btn.editer { background: #1d6ef2; }
      .srv-icon-btn.supprimer { background: #ef4444; }
      .srv-pied-tableau {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 14px;
        font-size: 13px;
        color: #64748b;
      }
      .srv-pagination { display: inline-flex; align-items: center; gap: 5px; }
      .srv-page-btn {
        min-width: 32px;
        height: 32px;
        padding: 0 8px;
        border-radius: 7px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #334155;
        font-weight: 600;
        cursor: pointer;
      }
      .srv-page-btn.active { background: #2563eb; color: #ffffff; border-color: #2563eb; }
      .srv-page-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .srv-form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      @media (max-width: 640px) { .srv-form-grid { grid-template-columns: 1fr; } }
      .srv-champ { display: flex; flex-direction: column; gap: 6px; }
      .srv-champ label { font-size: 13px; font-weight: 600; color: #1e293b; }
      .srv-requis { color: #dc2626; }
      .srv-champ input, .srv-champ select, .srv-champ textarea {
        width: 100%;
        padding: 9px 12px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-size: 13.5px;
        background: #ffffff;
        color: #0f172a;
        box-sizing: border-box;
      }
      .srv-champ textarea { min-height: 76px; resize: vertical; }
      .srv-radio-groupe { display: flex; align-items: center; gap: 18px; padding-top: 6px; }
      .srv-radio-groupe label { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; cursor: pointer; }
      .srv-form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }

      .srv-modal-arriere-plan {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9500;
        padding: 16px;
      }
      .srv-modal-carte {
        background: #ffffff;
        border-radius: 14px;
        width: 100%;
        max-width: 680px;
        max-height: 90vh;
        overflow-y: auto;
        padding: 20px 22px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.32);
        border: 1px solid #e2e8f0;
      }
      .srv-modal-tete {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;
        padding-bottom: 10px;
        border-bottom: 1px solid #e2e8f0;
      }
      .srv-modal-fermer {
        border: none;
        background: #f1f5f9;
        color: #0f172a;
        width: 34px;
        height: 34px;
        border-radius: 8px;
        font-size: 18px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function obtenirListeResponsables() {
    const setResp = new Set();
    for (const s of cacheServices) {
      const r = String(s.responsable_service || '').trim();
      if (r) setResp.add(r);
    }
    return Array.from(setResp).sort((a, b) => a.localeCompare(b, 'fr'));
  }

  function mettreAJourStats(conteneur) {
    const total = cacheServices.length;
    const actifs = cacheServices.filter((s) => String(s.statut || 'actif').toLowerCase() === 'actif').length;
    const inactifs = total - actifs;
    const responsables = obtenirListeResponsables().length;

    const elTotal = conteneur.querySelector('#srv-stat-total');
    const elActifs = conteneur.querySelector('#srv-stat-actifs');
    const elInactifs = conteneur.querySelector('#srv-stat-inactifs');
    const elResp = conteneur.querySelector('#srv-stat-responsables');

    if (elTotal) elTotal.textContent = String(total);
    if (elActifs) elActifs.textContent = String(actifs);
    if (elInactifs) elInactifs.textContent = String(inactifs);
    if (elResp) elResp.textContent = String(responsables);
  }

  function filtrer(filtre = '') {
    const q = String(filtre || '').trim().toLowerCase();
    if (!q) return cacheServices;
    return cacheServices.filter((s) =>
      [s.code_service, s.nom_service, s.description, s.localisation, s.responsable_service, s.statut]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }

  function ouvrirFormulaireAjoutModal() {
    document.getElementById('srv-modale-ajout')?.remove();
    const responsables = obtenirListeResponsables();
    const optionsResp = responsables.map((r) => `<option value="${echap(r)}">${echap(r)}</option>`).join('');

    const overlay = document.createElement('div');
    overlay.id = 'srv-modale-ajout';
    overlay.className = 'srv-modal-arriere-plan';

    overlay.innerHTML = `
      <div class="srv-modal-carte" role="dialog" aria-modal="true" aria-labelledby="srv-modal-titre">
        <div class="srv-modal-tete">
          <h3 id="srv-modal-titre" class="srv-titre-bloc">
            <i class="fas fa-building" style="color:#1d6ef2;"></i>
            ${echap(tSrv('srv_ajouter_service', 'Ajouter un service'))}
          </h3>
          <button type="button" class="srv-modal-fermer" id="srv-modal-fermer" aria-label="Fermer">&times;</button>
        </div>
        <form id="srv-form-ajout-modal">
          <div class="srv-form-grid">
            <div class="srv-champ">
              <label for="srv-m-code">${echap(tSrv('srv_code_service', 'Code service'))} <span class="srv-requis">*</span></label>
              <input type="text" id="srv-m-code" name="code_service" placeholder="Ex: ADM" required />
            </div>
            <div class="srv-champ">
              <label for="srv-m-nom">${echap(tSrv('srv_nom_service', 'Nom du service'))} <span class="srv-requis">*</span></label>
              <input type="text" id="srv-m-nom" name="nom_service" placeholder="Ex: Administration" required />
            </div>
            <div class="srv-champ">
              <label for="srv-m-localisation">${echap(tSrv('srv_localisation', 'Localisation'))}</label>
              <input type="text" id="srv-m-localisation" name="localisation" placeholder="Ex: Bâtiment A" />
            </div>
            <div class="srv-champ">
              <label for="srv-m-resp-select">${echap(tSrv('srv_responsable', 'Responsable'))}</label>
              <select id="srv-m-resp-select" name="responsable_select">
                <option value="">${echap(tSrv('srv_select_responsable', 'Sélectionner un responsable'))}</option>
                ${optionsResp}
              </select>
              <input type="text" id="srv-m-resp-saisi" name="responsable_saisi" placeholder="${echap(tSrv('srv_saisir_responsable', 'Ou saisir un responsable (Ex: M. NDAYISHIMIYE)'))}" style="margin-top:6px;" />
            </div>
          </div>

          <div class="srv-champ" style="margin-top:14px;">
            <label for="srv-m-description">${echap(tSrv('srv_description', 'Description'))}</label>
            <textarea id="srv-m-description" name="description" placeholder="${echap(tSrv('srv_description_placeholder', 'Description du service...'))}"></textarea>
          </div>

          <div class="srv-champ" style="margin-top:14px;">
            <label>${echap(tSrv('srv_statut', 'Statut'))}</label>
            <div class="srv-radio-groupe">
              <label><input type="radio" name="statut" value="actif" checked /> ${echap(tSrv('srv_actif', 'Actif'))}</label>
              <label><input type="radio" name="statut" value="inactif" /> ${echap(tSrv('srv_inactif', 'Inactif'))}</label>
            </div>
          </div>

          <div class="srv-form-actions">
            <button type="reset" class="srv-btn srv-btn-secondaire" id="srv-m-reinitialiser">
              <i class="fas fa-rotate-left"></i> ${echap(tSrv('srv_reinitialiser', 'Réinitialiser'))}
            </button>
            <button type="submit" class="srv-btn srv-btn-primaire" id="srv-m-enregistrer">
              <i class="fas fa-floppy-disk"></i> ${echap(tSrv('srv_enregistrer', 'Enregistrer'))}
            </button>
          </div>
        </form>
      </div>
    `;

    const fermer = () => {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    };
    const onKey = (ev) => {
      if (ev.key === 'Escape') fermer();
    };
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) fermer();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    overlay.querySelector('#srv-modal-fermer')?.addEventListener('click', fermer);
    setTimeout(() => overlay.querySelector('#srv-m-code')?.focus(), 50);

    const form = overlay.querySelector('#srv-form-ajout-modal');
    form?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const codeService = String(fd.get('code_service') || '').trim();
      const nomService = String(fd.get('nom_service') || '').trim();
      if (!codeService || !nomService) {
        Alertes?.afficher?.(tSrv('srv_obligatoire_msg', 'Veuillez renseigner le code et le nom du service.'), 'erreur');
        return;
      }
      try {
        await ApiClient.requete('/services', {
          methode: 'POST',
          corps: {
            code_service: codeService,
            nom_service: nomService,
            localisation: String(fd.get('localisation') || '').trim() || null,
            responsable_service: String(fd.get('responsable_saisi') || '').trim() || String(fd.get('responsable_select') || '').trim() || null,
            description: String(fd.get('description') || '').trim() || null,
            statut: String(fd.get('statut') || 'actif') === 'inactif' ? 'inactif' : 'actif'
          }
        });
        Alertes?.afficher?.(tSrv('srv_cree_msg', 'Service enregistré avec succès.'), 'succes');
        fermer();
        await rechargerTout();
      } catch (err) {
        Alertes?.afficher?.(err.message || 'Erreur lors de la création du service.', 'erreur');
      }
    });
  }

  function exporterPdfServices(lignes) {
    const w = window.open('', '_blank', 'width=960,height=700');
    if (!w) return;
    const lignesHtml = lignes.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${echap(s.code_service)}</strong></td>
        <td>${echap(s.nom_service)}</td>
        <td>${echap(s.description || '-')}</td>
        <td>${echap(s.localisation || '-')}</td>
        <td>${echap(s.responsable_service || '-')}</td>
        <td>${echap((s.statut || 'actif').toLowerCase() === 'inactif' ? tSrv('srv_inactif', 'Inactif') : tSrv('srv_actif', 'Actif'))}</td>
      </tr>
    `).join('');

    w.document.write(`
      <!doctype html><html lang="fr"><head><meta charset="utf-8" /><title>${echap(tSrv('srv_liste_services', 'Liste des services'))}</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12.5px;}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;}th{background:#f1f5f9;}</style>
      </head><body><h2>${echap(tSrv('srv_liste_services', 'Liste des services'))}</h2>
      <table><thead><tr><th>#</th><th>${echap(tSrv('srv_code_service', 'Code service'))}</th><th>${echap(tSrv('srv_nom_service', 'Nom du service'))}</th><th>${echap(tSrv('srv_description', 'Description'))}</th><th>${echap(tSrv('srv_localisation', 'Localisation'))}</th><th>${echap(tSrv('srv_responsable', 'Responsable'))}</th><th>${echap(tSrv('srv_statut', 'Statut'))}</th></tr></thead>
      <tbody>${lignesHtml}</tbody></table></body></html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  }

  function ouvrirDetailsService(service) {
    const estActif = String(service.statut || 'actif').toLowerCase() !== 'inactif';
    const html = `
      <div style="display:grid;gap:10px;font-size:14px;">
        <div><strong>${echap(tSrv('srv_code_service', 'Code service'))} :</strong> ${echap(service.code_service)}</div>
        <div><strong>${echap(tSrv('srv_nom_service', 'Nom du service'))} :</strong> ${echap(service.nom_service)}</div>
        <div><strong>${echap(tSrv('srv_localisation', 'Localisation'))} :</strong> ${echap(service.localisation || '-')}</div>
        <div><strong>${echap(tSrv('srv_responsable', 'Responsable'))} :</strong> ${echap(service.responsable_service || '-')}</div>
        <div><strong>${echap(tSrv('srv_statut', 'Statut'))} :</strong> ${estActif ? echap(tSrv('srv_actif', 'Actif')) : echap(tSrv('srv_inactif', 'Inactif'))}</div>
        <div><strong>${echap(tSrv('srv_description', 'Description'))} :</strong> ${echap(service.description || '-')}</div>
      </div>
    `;
    FenetreModale?.ouvrir?.(`${service.code_service} — ${service.nom_service}`, html);
  }

  function ouvrirModaleEditionService(service) {
    const estInactif = String(service.statut || '').toLowerCase() === 'inactif';
    const html = `
      <form id="form-editer-service" style="display:grid;gap:12px;">
        <div class="srv-champ">
          <label>${echap(tSrv('srv_code_service', 'Code service'))} <span class="srv-requis">*</span></label>
          <input type="text" name="code_service" value="${echap(service.code_service)}" required />
        </div>
        <div class="srv-champ">
          <label>${echap(tSrv('srv_nom_service', 'Nom du service'))} <span class="srv-requis">*</span></label>
          <input type="text" name="nom_service" value="${echap(service.nom_service)}" required />
        </div>
        <div class="srv-champ">
          <label>${echap(tSrv('srv_localisation', 'Localisation'))}</label>
          <input type="text" name="localisation" value="${echap(service.localisation || '')}" />
        </div>
        <div class="srv-champ">
          <label>${echap(tSrv('srv_responsable', 'Responsable'))}</label>
          <input type="text" name="responsable_service" value="${echap(service.responsable_service || '')}" />
        </div>
        <div class="srv-champ">
          <label>${echap(tSrv('srv_description', 'Description'))}</label>
          <textarea name="description">${echap(service.description || '')}</textarea>
        </div>
        <div class="srv-champ">
          <label>${echap(tSrv('srv_statut', 'Statut'))}</label>
          <div class="srv-radio-groupe">
            <label><input type="radio" name="statut" value="actif" ${!estInactif ? 'checked' : ''} /> ${echap(tSrv('srv_actif', 'Actif'))}</label>
            <label><input type="radio" name="statut" value="inactif" ${estInactif ? 'checked' : ''} /> ${echap(tSrv('srv_inactif', 'Inactif'))}</label>
          </div>
        </div>
        <div class="srv-form-actions">
          <button type="submit" class="srv-btn srv-btn-primaire">${echap(tSrv('srv_enregistrer', 'Enregistrer'))}</button>
        </div>
      </form>
    `;
    FenetreModale?.ouvrir?.(tSrv('srv_modifier_service', 'Modifier le service'), html, () => {
      const form = document.getElementById('form-editer-service');
      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const fd = new FormData(form);
          await ApiClient.requete(`/services/${service.id_service}`, {
            methode: 'PUT',
            corps: {
              code_service: String(fd.get('code_service') || '').trim(),
              nom_service: String(fd.get('nom_service') || '').trim(),
              localisation: String(fd.get('localisation') || '').trim() || null,
              responsable_service: String(fd.get('responsable_service') || '').trim() || null,
              description: String(fd.get('description') || '').trim() || null,
              statut: String(fd.get('statut') || 'actif') === 'inactif' ? 'inactif' : 'actif'
            }
          });
          Alertes?.afficher?.(tSrv('srv_modifie_msg', 'Service mis à jour.'), 'succes');
          FenetreModale?.fermer?.();
          await rechargerTout();
        } catch (err) {
          Alertes?.afficher?.(err.message || 'Erreur lors de la modification.', 'erreur');
        }
      });
    });
  }

  async function supprimerService(service) {
    if (!window.confirm(`Supprimer "${service.nom_service}" ?`)) return;
    try {
      await ApiClient.requete(`/services/${service.id_service}`, { methode: 'DELETE' });
      Alertes?.afficher?.(tSrv('srv_supprime_msg', 'Service supprimé.'), 'succes');
      await rechargerTout();
    } catch (err) {
      Alertes?.afficher?.(err.message || 'Erreur lors de la suppression.', 'erreur');
    }
  }

  function dessinerTableau(conteneur, filtre = '') {
    const cible = conteneur.querySelector('#zone-tableau-services');
    if (!cible) return;

    const toutesFiltrees = filtrer(filtre);
    const totalFiltre = toutesFiltrees.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltre / TAILLE_PAGE));
    if (pageCourante > totalPages) pageCourante = totalPages;

    const debut = (pageCourante - 1) * TAILLE_PAGE;
    const lignesPage = toutesFiltrees.slice(debut, debut + TAILLE_PAGE);
    const peutGerer = typeof Permissions !== 'undefined' && typeof Permissions.peutExaminerEtPreparer === 'function'
      ? Permissions.peutExaminerEtPreparer()
      : true;

    const lignesHtml = lignesPage.length
      ? lignesPage.map((s, idx) => {
          const estActif = String(s.statut || 'actif').toLowerCase() !== 'inactif';
          const badgeHtml = estActif
            ? `<span class="srv-badge actif"><i class="fas fa-check-circle"></i> ${echap(tSrv('srv_actif', 'Actif'))}</span>`
            : `<span class="srv-badge inactif"><i class="fas fa-exclamation-circle"></i> ${echap(tSrv('srv_inactif', 'Inactif'))}</span>`;
          const btnsAction = peutGerer
            ? `
              <div class="srv-actions-cell">
                <button type="button" class="srv-icon-btn voir" title="Voir" data-srv-action="voir" data-srv-id="${s.id_service}"><i class="fas fa-eye"></i></button>
                <button type="button" class="srv-icon-btn editer" title="Modifier" data-srv-action="editer" data-srv-id="${s.id_service}"><i class="fas fa-pen"></i></button>
                <button type="button" class="srv-icon-btn supprimer" title="Supprimer" data-srv-action="supprimer" data-srv-id="${s.id_service}"><i class="fas fa-trash"></i></button>
              </div>
            `
            : `
              <div class="srv-actions-cell">
                <button type="button" class="srv-icon-btn voir" title="Voir" data-srv-action="voir" data-srv-id="${s.id_service}"><i class="fas fa-eye"></i></button>
              </div>
            `;
          return `
            <tr>
              <td>${debut + idx + 1}</td>
              <td><strong>${echap(s.code_service)}</strong></td>
              <td>${echap(s.nom_service)}</td>
              <td>${echap(s.description || '-')}</td>
              <td>${echap(s.localisation || '-')}</td>
              <td>${echap(s.responsable_service || '-')}</td>
              <td>${badgeHtml}</td>
              <td>${btnsAction}</td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="8" style="text-align:center;padding:20px;color:#64748b;">${echap(tSrv('srv_aucun_service', 'Aucun service trouvé.'))}</td></tr>`;

    let pagesBtns = '';
    for (let p = 1; p <= totalPages; p += 1) {
      pagesBtns += `<button type="button" class="srv-page-btn ${p === pageCourante ? 'active' : ''}" data-srv-page="${p}">${p}</button>`;
    }

    cible.innerHTML = `
      <div class="srv-table-wrap">
        <table class="srv-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${echap(tSrv('srv_code_service', 'Code service'))}</th>
              <th>${echap(tSrv('srv_nom_service', 'Nom du service'))}</th>
              <th>${echap(tSrv('srv_description', 'Description'))}</th>
              <th>${echap(tSrv('srv_localisation', 'Localisation'))}</th>
              <th>${echap(tSrv('srv_responsable', 'Responsable'))}</th>
              <th>${echap(tSrv('srv_statut', 'Statut'))}</th>
              <th>${echap(tSrv('srv_actions', 'Actions'))}</th>
            </tr>
          </thead>
          <tbody>${lignesHtml}</tbody>
        </table>
      </div>
      <div class="srv-pied-tableau">
        <div>${echap(tSrv('srv_affichage_debut', 'Affichage de'))} ${totalFiltre === 0 ? 0 : debut + 1} ${echap(tSrv('srv_affichage_a', 'à'))} ${Math.min(totalFiltre, debut + lignesPage.length)} ${echap(tSrv('srv_affichage_sur', 'sur'))} ${totalFiltre} ${echap(tSrv('srv_affichage_fin', 'services'))}</div>
        <div class="srv-pagination">
          <button type="button" class="srv-page-btn" data-srv-page="prev" ${pageCourante <= 1 ? 'disabled' : ''}>&laquo;</button>
          ${pagesBtns}
          <button type="button" class="srv-page-btn" data-srv-page="next" ${pageCourante >= totalPages ? 'disabled' : ''}>&raquo;</button>
        </div>
      </div>
    `;

    cible.querySelectorAll('[data-srv-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-srv-page');
        if (val === 'prev') pageCourante = Math.max(1, pageCourante - 1);
        else if (val === 'next') pageCourante = Math.min(totalPages, pageCourante + 1);
        else pageCourante = Number(val) || 1;
        const q = (typeof BarreSuperieure !== 'undefined' && BarreSuperieure.obtenirRecherche) ? BarreSuperieure.obtenirRecherche() : '';
        dessinerTableau(conteneur, q);
      });
    });

    cible.querySelectorAll('[data-srv-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-srv-id'));
        const action = btn.getAttribute('data-srv-action');
        const srv = cacheServices.find((item) => Number(item.id_service) === id);
        if (!srv) return;
        if (action === 'voir') ouvrirDetailsService(srv);
        else if (action === 'editer') ouvrirModaleEditionService(srv);
        else if (action === 'supprimer') await supprimerService(srv);
      });
    });
  }

  async function rechargerTout() {
    if (!conteneurCourant) return;
    const rep = await ApiClient.requete('/services').catch(() => []);
    cacheServices = Array.isArray(rep) ? rep : (rep?.donnees || []);
    mettreAJourStats(conteneurCourant);
    const q = (typeof BarreSuperieure !== 'undefined' && BarreSuperieure.obtenirRecherche) ? BarreSuperieure.obtenirRecherche() : '';
    dessinerTableau(conteneurCourant, q);
  }

  async function initialiser(conteneur = document.getElementById('contenu-principal') || document.body) {
    conteneurCourant = conteneur;
    injecterStylesServices();

    const rep = await ApiClient.requete('/services').catch(() => []);
    cacheServices = Array.isArray(rep) ? rep : (rep?.donnees || []);

    const profil = obtenirProfilCourant();
    const nomPrenom = [profil?.prenom, profil?.nom].filter(Boolean).join(' ') || profil?.email || 'Utilisateur';
    const initiales = ((profil?.prenom?.[0] || '') + (profil?.nom?.[0] || '') || 'U').toUpperCase();
    const urlPhotoProfil = recupererPhotoProfilUtilisateur(profil);
    const peutGerer = typeof Permissions !== 'undefined' && typeof Permissions.peutExaminerEtPreparer === 'function'
      ? Permissions.peutExaminerEtPreparer()
      : true;

    conteneur.innerHTML = `
      <div class="srv-bandeau-utilisateur">
        <div class="srv-utilisateur-info">
          ${urlPhotoProfil
            ? `<img src="${echap(urlPhotoProfil)}" alt="${echap(nomPrenom)}" class="srv-avatar-img" title="Cliquer pour agrandir" onclick="window.ouvrirPhotoServiceAgrandi(event, '${echap(urlPhotoProfil)}', '${echap(nomPrenom)}')" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';" /><span class="srv-avatar-init" style="display:none;">${echap(initiales)}</span>`
            : `<span class="srv-avatar-init">${echap(initiales)}</span>`
          }
          <div>
            <div style="font-weight:700;font-size:14px;">${echap(nomPrenom)}</div>
            <div style="font-size:12px;color:#64748b;">${echap(profil?.role || '')}</div>
          </div>
        </div>
      </div>

      <div class="srv-stats-grid">
        <div class="srv-stat-card bleu">
          <div class="srv-stat-icone"><i class="fas fa-file-alt"></i></div>
          <div>
            <div class="srv-stat-valeur" id="srv-stat-total">0</div>
            <div class="srv-stat-libelle">${echap(tSrv('srv_total_services', 'Total services'))}</div>
          </div>
        </div>
        <div class="srv-stat-card vert">
          <div class="srv-stat-icone"><i class="fas fa-check-circle"></i></div>
          <div>
            <div class="srv-stat-valeur" id="srv-stat-actifs">0</div>
            <div class="srv-stat-libelle">${echap(tSrv('srv_services_actifs', 'Services actifs'))}</div>
          </div>
        </div>
        <div class="srv-stat-card rouge">
          <div class="srv-stat-icone"><i class="fas fa-times-circle"></i></div>
          <div>
            <div class="srv-stat-valeur" id="srv-stat-inactifs">0</div>
            <div class="srv-stat-libelle">${echap(tSrv('srv_services_inactifs', 'Services inactifs'))}</div>
          </div>
        </div>
        <div class="srv-stat-card violet">
          <div class="srv-stat-icone"><i class="fas fa-users"></i></div>
          <div>
            <div class="srv-stat-valeur" id="srv-stat-responsables">0</div>
            <div class="srv-stat-libelle">${echap(tSrv('srv_responsables', 'Responsables'))}</div>
          </div>
        </div>
      </div>

      <div class="srv-carte">
        <div class="srv-entete-bloc">
          <h3 class="srv-titre-bloc"><i class="fas fa-list-ul" style="color:#1d6ef2;"></i> ${echap(tSrv('srv_liste_services', 'Liste des services'))}</h3>
          <div class="srv-actions-toolbar">
            ${peutGerer ? `<button type="button" class="srv-btn srv-btn-primaire" id="srv-btn-nouveau"><i class="fas fa-plus"></i> ${echap(tSrv('srv_nouveau_service', 'Nouveau service'))}</button>` : ''}
            <button type="button" class="srv-btn srv-btn-excel" id="srv-btn-excel"><i class="fas fa-file-excel"></i> ${echap(tSrv('srv_exporter_excel', 'Exporter Excel'))}</button>
            <button type="button" class="srv-btn srv-btn-pdf" id="srv-btn-pdf"><i class="fas fa-file-pdf"></i> ${echap(tSrv('srv_exporter_pdf', 'Exporter PDF'))}</button>
          </div>
        </div>
        <div id="zone-tableau-services"></div>
      </div>
    `;

    mettreAJourStats(conteneur);
    dessinerTableau(conteneur, BarreSuperieure?.obtenirRecherche?.() || '');

    BarreSuperieure?.lierRecherche?.((q) => {
      pageCourante = 1;
      dessinerTableau(conteneur, q);
    });

    conteneur.querySelector('#srv-btn-nouveau')?.addEventListener('click', () => {
      ouvrirFormulaireAjoutModal();
    });

    conteneur.querySelector('#srv-btn-excel')?.addEventListener('click', () => {
      const lignesExport = filtrer(BarreSuperieure?.obtenirRecherche?.() || '');
      Exportation?.exporterCsvDepuisObjet?.('services', [
        { label: tSrv('srv_code_service', 'Code service'), cle: 'code_service' },
        { label: tSrv('srv_nom_service', 'Nom du service'), cle: 'nom_service' },
        { label: tSrv('srv_description', 'Description'), cle: 'description' },
        { label: tSrv('srv_localisation', 'Localisation'), cle: 'localisation' },
        { label: tSrv('srv_responsable', 'Responsable'), cle: 'responsable_service' },
        { label: tSrv('srv_statut', 'Statut'), valeur: (r) => (String(r.statut || 'actif').toLowerCase() === 'inactif' ? tSrv('srv_inactif', 'Inactif') : tSrv('srv_actif', 'Actif')) }
      ], lignesExport);
    });

    conteneur.querySelector('#srv-btn-pdf')?.addEventListener('click', () => {
      exporterPdfServices(filtrer(BarreSuperieure?.obtenirRecherche?.() || ''));
    });

    if (!window.__srvEcouteLanguePhoto) {
      window.__srvEcouteLanguePhoto = true;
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
if (typeof window !== "undefined" && typeof PageServices !== "undefined") { window.PageServices = PageServices; }
