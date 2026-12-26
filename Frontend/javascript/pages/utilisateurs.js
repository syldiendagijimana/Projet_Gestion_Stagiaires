if (typeof document !== "undefined" && document.body) { document.body.setAttribute("data-page", "utilisateurs"); }
﻿const PageUtilisateurs = (() => {
  const etat = {
    utilisateurs: [],
    recherche: '',
    filtreRole: 'tous',
    filtreStatut: 'tous',
    filtreVille: 'tous',
    pageCourante: 1,
    menuActionOuvertId: null,
    erreurChargement: '',
    conteneur: null,
    nettoyerModaleFn: null
  };

  const ROLES = [
    { valeur: 'admin', libelle: 'Administrateur' },
    { valeur: 'directeur', libelle: 'Directeur' },
    { valeur: 'responsable_stage', libelle: 'Responsable de stage' },
    { valeur: 'encadreur', libelle: 'Encadreur' },
    { valeur: 'stagiaire', libelle: 'Stagiaire' }
  ];

  const STYLE_CHAMP = 'width:100%;height:40px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;color:#0f172a;font-size:0.9rem;box-sizing:border-box;pointer-events:auto;';
  const STYLE_SECTION = 'border:1px solid #e2e8f0;border-radius:10px;padding:16px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);margin:0;';
  const STYLE_TITRE_SECTION = 'font-weight:700;font-size:0.9rem;padding:0 8px;color:#1e293b;';
  const STYLE_GRILLE = 'display:grid;grid-template-columns:repeat(2,minmax(220px,1fr));gap:14px 16px;';
  const STYLE_LABEL = 'display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:0.84rem;color:#334155;';
  const STYLE_PIED_MODALE = 'display:flex;justify-content:flex-end;align-items:center;gap:10px;padding:14px 4px 4px;margin-top:6px;border-top:1px solid #e2e8f0;background:#ffffff;position:sticky;bottom:0;z-index:5;';

  function t(cle, repli) {
    if (typeof Trads !== 'undefined' && typeof Trads.t === 'function') {
      const val = Trads.t(cle, repli);
      if (val && val !== cle) return val;
    }
    return repli;
  }

  function echapper(val) {
    if (typeof Formatage !== 'undefined' && typeof Formatage.echapper === 'function') {
      return Formatage.echapper(val ?? '');
    }
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formaterDateHeure(val) {
    if (!val) return '-';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    const jj = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const aaaa = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${jj}/${mm}/${aaaa} ${hh}:${min}`;
  }

  function formaterDateCourte(val) {
    if (!val) return '-';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    const jj = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const aaaa = d.getFullYear();
    return `${jj}/${mm}/${aaaa}`;
  }

  function dedoublonnerUtilisateurs(liste) {
    if (!Array.isArray(liste)) return [];
    const vus = new Set();
    return liste.filter((u) => {
      if (!u || typeof u !== 'object') return false;
      const id = u.id_utilisateur ?? u.id ?? '';
      const email = String(u.email || '').trim().toLowerCase();
      const cle = id !== '' ? `id:${id}` : (email ? `mail:${email}` : '');
      if (!cle) return true;
      if (vus.has(cle)) return false;
      vus.add(cle);
      return true;
    });
  }

  function nomComplet(u) {
    return [u?.prenom, u?.nom].filter(Boolean).join(' ').trim() || u?.email || `Utilisateur #${u?.id_utilisateur || ''}`;
  }

  function initiales(u) {
    const p = (u?.prenom || '').trim()[0] || '';
    const n = (u?.nom || '').trim()[0] || '';
    return (p + n || (u?.email || 'U')[0] || 'U').toUpperCase();
  }

    function normaliserUrlPhoto(val) {
    if (typeof val !== 'string') return '';
    const v = val.trim();
    if (!v || v === 'null' || v === 'undefined') return '';
    if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(v)) return v;
    return `/${v.replace(/^\.?\//, '')}`;
  }

  function extraireValeurPhoto(obj) {
    if (!obj || typeof obj !== 'object') return '';
    const champs = [
      obj.photo_profil,
      obj.photoProfil,
      obj.photo,
      obj.avatar,
      obj.avatar_url,
      obj.avatarUrl,
      obj.photo_url,
      obj.photoUrl,
      obj.image_profil,
      obj.imageProfil,
      obj.image,
      obj.url_photo,
      obj.chemin_photo
    ];
    for (const val of champs) {
      if (typeof val === 'string' && val.trim() !== '') {
        return val.trim();
      }
    }
    return '';
  }

  function obtenirPhotoActeur(u) {
    if (!u || typeof u !== 'object') return '';
    const idVal = String(u?.id_utilisateur ?? u?.id ?? '').trim().toLowerCase();
    const emailVal = String(u?.email || '').trim().toLowerCase();
    const roleVal = String(u?.role || '').trim().toLowerCase();
    const prenomVal = String(u?.prenom || '').trim().toLowerCase();
    const nomVal = String(u?.nom || '').trim().toLowerCase();

    // 1. Priorite aux champs photo renvoyes par l'objet utilisateur / profil
    
      try {
        const cleComposite = [idVal, emailVal, roleVal].filter(Boolean).join("_");
        const photoComposite = cleComposite ? normaliserUrlPhoto(localStorage.getItem("bbs_photo_acteur_" + cleComposite) || "") : "";
        if (photoComposite) return photoComposite;
      } catch (_) {}
const brute =
      extraireValeurPhoto(u) ||
      extraireValeurPhoto(u?.profil) ||
      extraireValeurPhoto(u?.utilisateur) ||
      extraireValeurPhoto(u?.acteur);
    const urlDirecte = normaliserUrlPhoto(brute);
    if (urlDirecte) return urlDirecte;

    // 2. Recherche dans localStorage (cles directes puis cles photo/avatar correspondantes)
    try {
      const clesDirectes = [
        obtenirClePhotoActeur(u),
        idVal ? `bbs_photo_acteur_${idVal}` : '',
        emailVal ? `bbs_photo_acteur_${emailVal}` : '',
        (idVal && emailVal) ? `bbs_photo_acteur_${idVal}_${emailVal}` : '',
        (idVal && roleVal) ? `bbs_photo_acteur_${idVal}_${roleVal}` : ''
      ].filter(Boolean);

      for (const cle of clesDirectes) {
        const val = localStorage.getItem(cle);
        const norm = normaliserUrlPhoto(val);
        if (norm) return norm;
      }

      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i) || '';
        if (!/photo|avatar|profil|image/i.test(k)) continue;
        const kLower = k.toLowerCase();
        const correspond =
          (idVal && kLower.includes(idVal)) ||
          (emailVal && kLower.includes(emailVal)) ||
          (prenomVal && nomVal && kLower.includes(prenomVal) && kLower.includes(nomVal));
        if (correspond) {
          const norm = normaliserUrlPhoto(localStorage.getItem(k));
          if (norm) return norm;
        }
      }
    } catch (_) {}

    return '';
  }

  function obtenirPhotoActeur(u) {
    const idVal = String(u?.id_utilisateur ?? u?.id ?? '').trim().toLowerCase();
    const emailVal = String(u?.email || '').trim().toLowerCase();
    const roleVal = String(u?.role || '').trim().toLowerCase();
    try {
      const clesDirectes = [
        idVal ? `bbs_photo_acteur_${idVal}` : '',
        emailVal ? `bbs_photo_acteur_${emailVal}` : '',
        (idVal && emailVal) ? `bbs_photo_acteur_${idVal}_${emailVal}` : '',
        (idVal && roleVal) ? `bbs_photo_acteur_${idVal}_${roleVal}` : ''
      ].filter(Boolean);
      for (const cle of clesDirectes) {
        const val = localStorage.getItem(cle);
        if (typeof val === 'string' && val.trim()) return val.trim();
      }
    } catch (_) {}

    const brute = extraireValeurPhoto(u) || extraireValeurPhoto(u?.profil) || extraireValeurPhoto(u?.utilisateur);
    if (!brute) return '';
    if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(brute)) return brute;
    return `/${brute.replace(/^\.?\//, '')}`;
  }

  function rendreAvatar(u, taille = 38) {
    const src = (typeof window.obtenirPhotoActeurStricte === "function" ? window.obtenirPhotoActeurStricte(u) : obtenirPhotoActeur(u));
    const nom = echapper(nomComplet(u));
    const init = echapper(initiales(u));
    const taillePolice = Math.max(12, Math.round(taille * 0.36));
    const repli = `<span style="width:${taille}px;height:${taille}px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#dbeafe;color:#1d4ed8;font-weight:700;font-size:${taillePolice}px;flex-shrink:0;">${init}</span>`;
    if (src) {
      const repliEsc = repli.replace(/"/g, '&quot;');
      return `<img data-photo-agrandir="${echapper(src)}" data-photo-nom="${nom}" title="Cliquer pour agrandir" src="${echapper(src)}" alt="${nom}" onerror="this.outerHTML=&quot;${repliEsc}&quot;" style="width:${taille}px;height:${taille}px;border-radius:50%;object-fit:cover;border:1px solid #cbd5e1;flex-shrink:0;cursor:zoom-in;" />`;
    }
    return repli;
  }

  function estAdminActif() {
    if (typeof Permissions !== 'undefined' && typeof Permissions.estAdmin === 'function') {
      return Boolean(Permissions.estAdmin());
    }
    try {
      const brut = localStorage.getItem('bbs_utilisateur') || localStorage.getItem('utilisateur');
      if (brut) {
        const role = JSON.parse(brut)?.role;
        return role === 'admin' || role === 'rh';
      }
    } catch (_) {}
    return true;
  }

  function restaurerStylesModale() {
    const backdrop = document.getElementById('modale-backdrop');
    const modale = backdrop?.querySelector('.modale');
    const corps = document.getElementById('modale-corps');
    if (modale) {
      modale.style.maxWidth = '';
      modale.style.width = '';
      modale.style.maxHeight = '';
      modale.style.display = '';
      modale.style.flexDirection = '';
    }
    if (corps) {
      corps.style.overflowY = '';
      corps.style.maxHeight = '';
      corps.style.paddingBottom = '';
    }
    if (typeof etat.nettoyerModaleFn === 'function') {
      const fn = etat.nettoyerModaleFn;
      etat.nettoyerModaleFn = null;
      fn();
    }
    try {
      document.querySelectorAll('form').forEach((f) => {
        f.dataset.enCours = '0';
        f.dataset.soumissionEnCours = '0';
        f.querySelectorAll('button[type="submit"]').forEach((b) => {
          b.disabled = false;
          if (b.dataset.texteOriginal) b.textContent = b.dataset.texteOriginal;
        });
      });
    } catch (_) {}
  }

  function fermerModaleProprement() {
    restaurerStylesModale();
    if (typeof FenetreModale !== 'undefined' && typeof FenetreModale.fermer === 'function') {
      FenetreModale.fermer();
    }
  }

  function ajusterFenetreModaleUtilisateurs() {
    restaurerStylesModale();
    const backdrop = document.getElementById('modale-backdrop');
    const modale = backdrop?.querySelector('.modale');
    const corps = document.getElementById('modale-corps');
    if (modale) {
      modale.style.maxWidth = '760px';
      modale.style.width = '92vw';
      modale.style.maxHeight = '88vh';
      modale.style.display = 'flex';
      modale.style.flexDirection = 'column';
    }
    if (corps) {
      corps.style.overflowY = 'auto';
      corps.style.maxHeight = 'calc(88vh - 70px)';
      corps.style.paddingBottom = '16px';
    }
    const btnFermer = document.getElementById('modale-fermer');
    const onFermer = () => restaurerStylesModale();
    btnFermer?.addEventListener('click', onFermer, { once: true });
    etat.nettoyerModaleFn = () => {
      btnFermer?.removeEventListener('click', onFermer);
    };
  }

  function initialiserBoutonsMotDePasse(conteneurForm) {
    if (!conteneurForm) return;
    conteneurForm.querySelectorAll('[data-toggle-mdp]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const cibleSelector = btn.getAttribute('data-toggle-mdp');
        const input = cibleSelector ? conteneurForm.querySelector(cibleSelector) : null;
        if (!input) return;
        const estMasque = input.type === 'password';
        input.type = estMasque ? 'text' : 'password';
        const icone = btn.querySelector('i');
        if (icone) icone.className = estMasque ? 'fas fa-eye-slash' : 'fas fa-eye';
      });
    });
  }

  function activerChampsEtBoutons(form, idBoutonAnnuler) {
    if (!form) return;
    form.dataset.enCours = '0';
    form.dataset.soumissionEnCours = '0';
    form.querySelectorAll('input, select, textarea, button').forEach((el) => {
      el.disabled = false;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.readOnly = false;
      el.style.pointerEvents = 'auto';
      el.style.opacity = '1';
    });
    document.getElementById(idBoutonAnnuler)?.addEventListener('click', (e) => {
      e.preventDefault();
      fermerModaleProprement();
    });
  }

  function utilisateursFiltres() {
    const q = (etat.recherche || '').trim().toLowerCase();
    return etat.utilisateurs.filter((u) => {
      if (etat.filtreRole !== 'tous' && String(u.role || '').toLowerCase() !== etat.filtreRole) return false;
      if (etat.filtreStatut !== 'tous' && String(u.statut_compte || 'actif').toLowerCase() !== etat.filtreStatut) return false;
      if (etat.filtreVille !== 'tous' && String(u.ville_province || '').trim() !== etat.filtreVille) return false;
      if (!q) return true;
      const cible = [u.nom, u.prenom, u.email, u.telephone, u.role, u.ville_province, u.adresse, u.statut_compte]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return cible.includes(q);
    });
  }

  function rendreStatistiques(liste) {
    const total = liste.length;
    const actifs = liste.filter((u) => (u.statut_compte || 'actif') === 'actif').length;
    const inactifs = liste.filter((u) => u.statut_compte === 'inactif').length;
    const rolesUniques = new Set(liste.map((u) => u.role).filter(Boolean)).size || ROLES.length;

    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;">
        <div style="display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:14px;background:#eef4ff;border:1px solid #dbeafe;box-shadow:0 2px 8px rgba(37,99,235,0.05);">
          <div style="width:46px;height:46px;border-radius:12px;background:#dbeafe;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:1.25rem;flex-shrink:0;">
            <i class="fas fa-users"></i>
          </div>
          <div>
            <div style="font-size:1.65rem;font-weight:800;line-height:1.1;color:#0f172a;">${total}</div>
            <div style="font-size:0.86rem;font-weight:600;color:#2563eb;margin-top:4px;">Total utilisateurs</div>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:14px;background:#e8f8ef;border:1px solid #bbf7d0;box-shadow:0 2px 8px rgba(22,163,74,0.05);">
          <div style="width:46px;height:46px;border-radius:12px;background:#16a34a;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:1.15rem;flex-shrink:0;">
            <i class="fas fa-check"></i>
          </div>
          <div>
            <div style="font-size:1.65rem;font-weight:800;line-height:1.1;color:#0f172a;">${actifs}</div>
            <div style="font-size:0.86rem;font-weight:600;color:#15803d;margin-top:4px;">Comptes actifs</div>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:14px;background:#fff4e8;border:1px solid #fed7aa;box-shadow:0 2px 8px rgba(249,115,22,0.05);">
          <div style="width:46px;height:46px;border-radius:12px;background:#f97316;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:1.15rem;flex-shrink:0;">
            <i class="fas fa-xmark"></i>
          </div>
          <div>
            <div style="font-size:1.65rem;font-weight:800;line-height:1.1;color:#0f172a;">${inactifs}</div>
            <div style="font-size:0.86rem;font-weight:600;color:#c2410c;margin-top:4px;">Comptes inactifs</div>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:14px;background:#f3efff;border:1px solid #ddd6fe;box-shadow:0 2px 8px rgba(124,58,237,0.05);">
          <div style="width:46px;height:46px;border-radius:12px;background:#ede9fe;color:#7c3aed;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;">
            <i class="fas fa-shield-halved"></i>
          </div>
          <div>
            <div style="font-size:1.65rem;font-weight:800;line-height:1.1;color:#0f172a;">${rolesUniques}</div>
            <div style="font-size:0.86rem;font-weight:600;color:#6d28d9;margin-top:4px;">Rôles différents</div>
          </div>
        </div>
      </div>
    `;
  }

  
const LIBELLES_ROLES_COMPLETS = {
  admin: "Administrateur système",
  directeur: "Directeur",
  responsable_stage: "Responsable de stage",
  encadreur: "Encadreur de stage",
  stagiaire: "Stagiaire"
};

function normaliserCleRoleComplet(roleBrut) {
  const r = String(roleBrut || "").trim().toLowerCase();
  if (!r) return "";
  if (r === "responsable" || r === "responsable_stage" || r === "responsable de stage") return "responsable_stage";
  if (r === "admin" || r === "administrateur" || r === "administrateur système" || r === "administrateur systeme") return "admin";
  if (r === "directeur" || r === "directeur général" || r === "directeur general") return "directeur";
  if (r === "encadreur" || r === "encadreur de stage") return "encadreur";
  if (r === "stagiaire") return "stagiaire";
  return r;
}

function formaterRoleComplet(roleBrut) {
  const cle = normaliserCleRoleComplet(roleBrut);
  if (!cle) return "Utilisateur";
  return LIBELLES_ROLES_COMPLETS[cle] || String(roleBrut);
}

function badgeRoleMaquette(role) {
    const r = String(role || '').toLowerCase();
    const styles = {
      admin: { bg: '#eff6ff', border: '#60a5fa', color: '#2563eb', label: 'Administrateur' },
      directeur: { bg: '#f5f3ff', border: '#a78bfa', color: '#7c3aed', label: 'Directeur' },
      responsable_stage: { bg: '#ecfeff', border: '#22d3ee', color: '#0891b2', label: 'Responsable de stage' },
      encadreur: { bg: '#fff7ed', border: '#fb923c', color: '#ea580c', label: 'Encadreur' },
      stagiaire: { bg: '#f0fdf4', border: '#4ade80', color: '#16a34a', label: 'Stagiaire' }
    };
    const s = styles[r] || { bg: '#f1f5f9', border: '#cbd5e1', color: '#334155', label: role || '-' };
    return `<span style="display:inline-flex;align-items:center;padding:3px 11px;border-radius:999px;background:${s.bg};border:1px solid ${s.border};color:${s.color};font-size:0.78rem;font-weight:600;white-space:nowrap;">${echapper(s.label)}</span>`;
  }

  function rendreTableau(liste) {
    const admin = estAdminActif();
    if (etat.erreurChargement) {
      return `
        <div class="carte" style="padding:20px;border-left:4px solid #dc2626;background:#fef2f2;color:#991b1b;border-radius:12px;">
          <strong>Erreur de chargement des données :</strong> ${echapper(etat.erreurChargement)}
        </div>
      `;
    }
    if (!liste.length) {
      return `<div style="background:#ffffff;border:1px solid #e2e8f0;padding:28px;text-align:center;color:#64748b;border-radius:14px;">Aucun utilisateur ne correspond aux filtres sélectionnés.</div>`;
    }

    const pageListe = liste;

    const lignesHtml = pageListe
      .map((u) => {
        const idNum = Number(u.id_utilisateur ?? u.id);
        const actif = (u.statut_compte || 'actif') === 'actif';
        const menuOuvert = etat.menuActionOuvertId === idNum;
        const badgeStatut = actif
          ? `<span style="display:inline-flex;align-items:center;padding:3px 11px;border-radius:999px;background:#f0fdf4;border:1px solid #4ade80;color:#16a34a;font-size:0.78rem;font-weight:600;">Actif</span>`
          : `<span style="display:inline-flex;align-items:center;padding:3px 11px;border-radius:999px;background:#fffbeb;border:1px solid #fbbf24;color:#d97706;font-size:0.78rem;font-weight:600;">Inactif</span>`;

        return `
          <tr style="border-bottom:1px solid #eef2f6;">
            <td style="padding:13px 16px;">
              <div style="display:flex;align-items:center;gap:12px;">
                ${rendreAvatar(u, 38)}
                <div style="font-weight:700;color:#0f172a;font-size:0.9rem;line-height:1.25;">${echapper(nomComplet(u))}</div>
              </div>
            </td>
            <td style="padding:13px 16px;color:#1e293b;font-size:0.88rem;">${echapper(u.email || '-')}</td>
            <td style="padding:13px 16px;color:#1e293b;font-size:0.88rem;white-space:nowrap;">${echapper(u.telephone || '-')}</td>
            <td style="padding:13px 16px;">${badgeRoleMaquette(u.role)}</td>
            <td style="padding:13px 16px;">${badgeStatut}</td>
            <td style="padding:13px 16px;color:#1e293b;font-size:0.87rem;white-space:nowrap;">${echapper(formaterDateHeure(u.derniere_connexion))}</td>
            <td style="padding:13px 16px;color:#1e293b;font-size:0.87rem;white-space:nowrap;">${echapper(formaterDateCourte(u.date_creation))}</td>
            <td style="padding:13px 16px;text-align:center;position:relative;">
              <div style="display:inline-flex;align-items:center;gap:6px;position:relative;">
                <button type="button" data-action="profil" data-id="${echapper(idNum)}" title="Voir le profil" style="width:28px;height:28px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;">
                  <i class="fas fa-eye" style="font-size:0.76rem;"></i>
                </button>
                ${
                  admin
                    ? `
                  <button type="button" data-action="modifier" data-id="${echapper(idNum)}" title="Modifier l'utilisateur" style="width:28px;height:28px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;">
                    <i class="fas fa-pen-to-square" style="font-size:0.76rem;"></i>
                  </button>
                  <button type="button" data-action="menu-plus" data-id="${echapper(idNum)}" title="Plus d'actions" style="width:28px;height:28px;border-radius:7px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;">
                    <i class="fas fa-ellipsis" style="font-size:0.76rem;"></i>
                  </button>
                  ${
                    menuOuvert
                      ? `<div style="position:absolute;right:0;top:34px;z-index:30;min-width:210px;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 10px 25px rgba(15,23,42,0.14);padding:6px;text-align:left;display:flex;flex-direction:column;gap:2px;">
                          <button type="button" data-action="infos-perso" data-id="${echapper(idNum)}" style="width:100%;padding:8px 10px;border:none;border-radius:7px;background:transparent;color:#0f172a;font-size:0.84rem;font-weight:600;display:flex;align-items:center;gap:8px;cursor:pointer;">
                            <i class="fas fa-id-card" style="color:#2563eb;width:15px;"></i>
                            <span>Informations personnelles</span>
                          </button>
                          <button type="button" data-action="mdp" data-id="${echapper(idNum)}" style="width:100%;padding:8px 10px;border:none;border-radius:7px;background:transparent;color:#0f172a;font-size:0.84rem;font-weight:600;display:flex;align-items:center;gap:8px;cursor:pointer;">
                            <i class="fas fa-key" style="color:#7c3aed;width:15px;"></i>
                            <span>Mot de passe</span>
                          </button>
                          <button type="button" data-action="statut" data-id="${echapper(idNum)}" data-prochain="${actif ? 'inactif' : 'actif'}" style="width:100%;padding:8px 10px;border:none;border-radius:7px;background:transparent;color:#0f172a;font-size:0.84rem;font-weight:600;display:flex;align-items:center;gap:8px;cursor:pointer;">
                            <i class="fas ${actif ? 'fa-user-slash' : 'fa-user-check'}" style="color:${actif ? '#d97706' : '#16a34a'};width:15px;"></i>
                            <span>${actif ? 'Désactiver le compte' : 'Activer le compte'}</span>
                          </button>
                          <hr style="border:none;border-top:1px solid #e2e8f0;margin:4px 0;" />
                          <button type="button" data-action="supprimer" data-id="${echapper(idNum)}" style="width:100%;padding:8px 10px;border:none;border-radius:7px;background:#fef2f2;color:#dc2626;font-size:0.84rem;font-weight:700;display:flex;align-items:center;gap:8px;cursor:pointer;">
                            <i class="fas fa-trash" style="width:15px;"></i>
                            <span>Supprimer définitivement</span>
                          </button>
                        </div>`
                      : ''
                  }
                `
                    : ''
                }
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
return `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 4px 16px rgba(15,23,42,0.04);overflow:visible;">
          <div style="max-height:440px;overflow:auto;scrollbar-gutter:stable;">
            <table style="width:100%;border-collapse:collapse;text-align:left;">
              <thead>
                <tr style="background:#f8fafc;border-bottom:1px solid #e2e8f0;color:#1e293b;font-size:0.86rem;font-weight:700;">
                  <th style="padding:13px 16px;">Utilisateur</th>
                  <th style="padding:13px 16px;">E-mail</th>
                  <th style="padding:13px 16px;">Téléphone</th>
                  <th style="padding:13px 16px;">Rôle</th>
                  <th style="padding:13px 16px;">Statut</th>
                  <th style="padding:13px 16px;">Dernière connexion</th>
                  <th style="padding:13px 16px;">Création</th>
                  <th style="padding:13px 16px;text-align:center;">Actions</th>
                </tr>
              </thead>
              <tbody>${lignesHtml}</tbody>
            </table>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:4px 4px;font-size:0.86rem;color:#334155;">
          <div>Total : <strong>${liste.length}</strong> utilisateurs</div>
</div>
      </div>
    `;
  }

  function ouvrirFicheProfil(u) {
    const html = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:center;gap:14px;padding-bottom:12px;border-bottom:1px solid #e2e8f0;">
          <span data-agrandir-profil="1" style="display:inline-flex;cursor:zoom-in;" title="Cliquer pour agrandir la photo">${rendreAvatar(u, 68)}</span>
          <div>
            <h4 style="margin:0;font-size:1.1rem;">${echapper(nomComplet(u))}</h4>
            <div style="font-size:0.85rem;color:#64748b;">${echapper(u.email || '-')} • Rôle : <strong>${echapper(u.role || '-')}</strong></div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(200px,1fr));gap:10px;font-size:0.88rem;">
          <div><strong>Téléphone :</strong> ${echapper(u.telephone || '-')}</div>
          <div><strong>Statut du compte :</strong> ${echapper(u.statut_compte || 'actif')}</div>
          <div><strong>Sexe :</strong> ${echapper(u.sexe || '-')}</div>
          <div><strong>Date de naissance :</strong> ${echapper(formaterDateCourte(u.date_naissance))}</div>
          <div><strong>Ville / Province :</strong> ${echapper(u.ville_province || '-')}</div>
          <div><strong>Adresse :</strong> ${echapper(u.adresse || '-')}</div>
          <div><strong>Dernière connexion :</strong> ${echapper(formaterDateHeure(u.derniere_connexion))}</div>
          <div><strong>Date de création :</strong> ${echapper(formaterDateCourte(u.date_creation))}</div>
        </div>
        <div style="${STYLE_PIED_MODALE}">
          <button type="button" class="bouton contour" id="btn-fermer-profil">Fermer</button>
        </div>
      </div>
    `;
    FenetreModale.ouvrir(`Profil utilisateur — ${nomComplet(u)}`, html, () => {
      ajusterFenetreModaleUtilisateurs();
      const srcPhoto = obtenirPhotoActeur(u);
      document.querySelectorAll('#modale-corps [data-agrandir-profil], #modale-corps img[data-photo-agrandir]').forEach((el) => {
        el.style.cursor = srcPhoto ? 'zoom-in' : 'default';
        el.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const imgSrc = el.getAttribute?.('data-photo-agrandir') || el.querySelector?.('img')?.getAttribute?.('data-photo-agrandir') || srcPhoto;
          if (imgSrc) ouvrirLightboxPhoto(imgSrc, nomComplet(u));
        });
      });
      document.getElementById('btn-fermer-profil')?.addEventListener('click', () => fermerModaleProprement());
    });
  }

  function construireFormulaireInfosPersonnelles(u = null) {
    return `
      <form id="form-infos-personnelles" style="display:flex;flex-direction:column;gap:14px;background:#f8fafc;padding:14px;border-radius:12px;">
        <fieldset style="${STYLE_SECTION}">
          <legend style="${STYLE_TITRE_SECTION}">1. Informations personnelles</legend>
          <div style="${STYLE_GRILLE}">
            <label style="${STYLE_LABEL}"><span>Prénom *</span><input type="text" name="prenom" required placeholder="Ex. Jean" value="${echapper(u?.prenom || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Nom *</span><input type="text" name="nom" required placeholder="Ex. Nduwimana" value="${echapper(u?.nom || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Téléphone</span><input type="text" name="telephone" placeholder="+257 ..." value="${echapper(u?.telephone || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Sexe</span>
              <select name="sexe" style="${STYLE_CHAMP}">
                <option value="">-- Sélectionner --</option>
                <option value="M" ${u?.sexe === 'M' ? 'selected' : ''}>Masculin (M)</option>
                <option value="F" ${u?.sexe === 'F' ? 'selected' : ''}>Féminin (F)</option>
              </select>
            </label>
            <label style="${STYLE_LABEL}"><span>Date de naissance</span><input type="date" name="date_naissance" value="${echapper((u?.date_naissance || '').slice(0, 10))}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Ville / Province</span><input type="text" name="ville_province" placeholder="Ex. Bujumbura" value="${echapper(u?.ville_province || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}grid-column:1 / -1;"><span>Adresse</span><input type="text" name="adresse" placeholder="Quartier, avenue, numéro..." value="${echapper(u?.adresse || '')}" style="${STYLE_CHAMP}" /></label>
          </div>
        </fieldset>
        <div style="${STYLE_PIED_MODALE}">
          <button type="button" class="bouton contour" id="btn-annuler-infos-perso">Annuler</button>
          <button type="submit" class="bouton primaire" id="btn-enregistrer-infos-perso">Enregistrer les informations personnelles</button>
        </div>
      </form>
    `;
  }

  function ouvrirFormulaireInfosPersonnelles(u) {
    FenetreModale.ouvrir(
      `Informations personnelles — ${nomComplet(u)}`,
      construireFormulaireInfosPersonnelles(u),
      () => {
        ajusterFenetreModaleUtilisateurs();
        const form = document.getElementById('form-infos-personnelles');
        activerChampsEtBoutons(form, 'btn-annuler-infos-perso');
        form?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const payload = {};
          for (const [k, v] of fd.entries()) {
            const val = typeof v === 'string' ? v.trim() : v;
            payload[k] = val === '' ? null : val;
          }
          if (!payload.prenom || !payload.nom) {
            Alertes.afficher('Le prénom et le nom sont obligatoires.', 'erreur');
            return;
          }
          try {
            await ApiClient.requete(`/utilisateurs/${u.id_utilisateur ?? u.id}`, {
              methode: 'PUT',
              corps: payload
            });
            Alertes.afficher('Informations personnelles enregistrées.', 'succes');
            fermerModaleProprement();
            await rafraichir();
          } catch (err) {
            Alertes.afficher(err?.message || 'Erreur lors de la mise à jour des informations personnelles.', 'erreur');
          }
        });
      }
    );
  }

  function construireFormulaireUtilisateur(utilisateurExistant = null) {
    const estEdition = Boolean(utilisateurExistant);
    const optionsRole = ROLES.map(
      (r) => `<option value="${r.valeur}" ${utilisateurExistant?.role === r.valeur ? 'selected' : ''}>${r.libelle}</option>`
    ).join('');

    return `
      <form id="form-utilisateur-complet" style="display:flex;flex-direction:column;gap:14px;background:#f8fafc;padding:14px;border-radius:12px;">
        <fieldset style="${STYLE_SECTION}">
          <legend style="${STYLE_TITRE_SECTION}">1. Informations personnelles</legend>
          <div style="${STYLE_GRILLE}">
            <label style="${STYLE_LABEL}"><span>Prénom *</span><input type="text" name="prenom" required placeholder="Ex. Jean" value="${echapper(utilisateurExistant?.prenom || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Nom *</span><input type="text" name="nom" required placeholder="Ex. Nduwimana" value="${echapper(utilisateurExistant?.nom || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Téléphone</span><input type="text" name="telephone" placeholder="+257 ..." value="${echapper(utilisateurExistant?.telephone || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Sexe</span>
              <select name="sexe" style="${STYLE_CHAMP}">
                <option value="">-- Sélectionner --</option>
                <option value="M" ${utilisateurExistant?.sexe === 'M' ? 'selected' : ''}>Masculin (M)</option>
                <option value="F" ${utilisateurExistant?.sexe === 'F' ? 'selected' : ''}>Féminin (F)</option>
              </select>
            </label>
            <label style="${STYLE_LABEL}"><span>Date de naissance</span><input type="date" name="date_naissance" value="${echapper((utilisateurExistant?.date_naissance || '').slice(0, 10))}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}"><span>Ville / Province</span><input type="text" name="ville_province" placeholder="Ex. Bujumbura" value="${echapper(utilisateurExistant?.ville_province || '')}" style="${STYLE_CHAMP}" /></label>
            <label style="${STYLE_LABEL}grid-column:1 / -1;"><span>Adresse</span><input type="text" name="adresse" placeholder="Quartier, avenue, numéro..." value="${echapper(utilisateurExistant?.adresse || '')}" style="${STYLE_CHAMP}" /></label>
          </div>
        </fieldset>

        <fieldset style="${STYLE_SECTION}">
          <legend style="${STYLE_TITRE_SECTION}">2. Informations du compte</legend>
          <div style="${STYLE_GRILLE}">
            <label style="${STYLE_LABEL}"><span>Adresse e-mail *</span><input type="email" name="email" required placeholder="nom@institut.bi" value="${echapper(utilisateurExistant?.email || '')}" style="${STYLE_CHAMP}" /></label>
            ${
              !estEdition
                ? `<label style="${STYLE_LABEL}">
                    <span>Mot de passe * (8 car. min.)</span>
                    <div style="position:relative;display:flex;align-items:center;">
                      <input type="password" id="champ-mdp-creation" name="mot_de_passe" required minlength="8" placeholder="Minimum 8 caractères" style="${STYLE_CHAMP}padding-right:40px;" />
                      <button type="button" data-toggle-mdp="#champ-mdp-creation" title="Afficher le mot de passe" style="position:absolute;right:8px;background:none;border:none;color:#64748b;cursor:pointer;padding:4px;">
                        <i class="fas fa-eye"></i>
                      </button>
                    </div>
                  </label>`
                : ''
            }
            <label style="${STYLE_LABEL}"><span>Rôle *</span><select name="role" required style="${STYLE_CHAMP}">${optionsRole}</select></label>
            <label style="${STYLE_LABEL}grid-column:1 / -1;">
              <span>Photo de profil (fichier image ou chemin / URL)</span>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
                <img id="apercu-photo-formulaire" src="${echapper(obtenirPhotoActeur(utilisateurExistant) || '')}" alt="Aperçu photo" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:1px solid #cbd5e1;background:#f1f5f9;${obtenirPhotoActeur(utilisateurExistant) ? '' : 'display:none;'}" />
                <input type="file" id="champ-photo-fichier" accept="image/*" style="flex:1 1 200px;font-size:0.84rem;" />
                <input type="text" id="champ-photo-texte" name="photo" placeholder="/uploads/... ou URL image" value="${echapper(utilisateurExistant?.photo || '')}" style="${STYLE_CHAMP}flex:1 1 220px;" />
              </div>
            </label>
            <label style="${STYLE_LABEL}"><span>Statut du compte</span>
              <select name="statut_compte" style="${STYLE_CHAMP}">
                <option value="actif" ${(utilisateurExistant?.statut_compte || 'actif') === 'actif' ? 'selected' : ''}>Actif</option>
                <option value="inactif" ${utilisateurExistant?.statut_compte === 'inactif' ? 'selected' : ''}>Inactif</option>
              </select>
            </label>
          </div>
        </fieldset>

        <div style="${STYLE_PIED_MODALE}">
          <button type="button" class="bouton contour" id="btn-annuler-utilisateur">Annuler</button>
          <button type="submit" class="bouton primaire" id="btn-enregistrer-utilisateur">${estEdition ? 'Enregistrer les modifications' : 'Créer l’utilisateur'}</button>
        </div>
      </form>
    `;
  }

  function ouvrirFormulaireUtilisateur(utilisateurExistant = null) {
    const estEdition = Boolean(utilisateurExistant);
    FenetreModale.ouvrir(
      estEdition ? `Modifier l’utilisateur — ${nomComplet(utilisateurExistant)}` : 'Ajouter un utilisateur',
      construireFormulaireUtilisateur(utilisateurExistant),
      () => {
        ajusterFenetreModaleUtilisateurs();
        const form = document.getElementById('form-utilisateur-complet');
        activerChampsEtBoutons(form, 'btn-annuler-utilisateur');
        initialiserBoutonsMotDePasse(form);

        form?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const payload = {};
          for (const [k, v] of fd.entries()) {
            const val = typeof v === 'string' ? v.trim() : v;
            payload[k] = val === '' ? null : val;
          }
          if (!payload.prenom || !payload.nom || !payload.email || !payload.role) {
            Alertes.afficher('Veuillez renseigner tous les champs obligatoires (*).', 'erreur');
            return;
          }
          if (!estEdition && (!payload.mot_de_passe || String(payload.mot_de_passe).length < 8)) {
            Alertes.afficher('Le mot de passe doit contenir au moins 8 caractères.', 'erreur');
            return;
          }
          try {
            if (estEdition) {
              await ApiClient.requete(`/utilisateurs/${utilisateurExistant.id_utilisateur ?? utilisateurExistant.id}`, {
                methode: 'PUT',
                corps: payload
              });
              Alertes.afficher('Utilisateur mis à jour avec succès.', 'succes');
            } else {
              await ApiClient.requete('/utilisateurs', {
                methode: 'POST',
                corps: payload
              });
              Alertes.afficher('Utilisateur créé avec succès.', 'succes');
            }
            fermerModaleProprement();
            await rafraichir();
          } catch (err) {
            Alertes.afficher(err?.message || 'Erreur lors de l’enregistrement de l’utilisateur.', 'erreur');
          }
        });
      }
    );
  }

  function ouvrirModalMotDePasse(u) {
    const html = `
      <form id="form-reset-mdp" style="display:flex;flex-direction:column;gap:14px;">
        <p style="margin:0;font-size:0.88rem;color:#475569;">Réinitialiser le mot de passe de <strong>${echapper(nomComplet(u))}</strong> (${echapper(u.email)}).</p>
        <label style="${STYLE_LABEL}">
          <span>Nouveau mot de passe * (8 car. min.)</span>
          <div style="position:relative;display:flex;align-items:center;">
            <input type="password" id="champ-nouveau-mdp" name="nouveau_mot_de_passe" required minlength="8" placeholder="Minimum 8 caractères" style="${STYLE_CHAMP}padding-right:40px;" />
            <button type="button" data-toggle-mdp="#champ-nouveau-mdp" title="Afficher le mot de passe" style="position:absolute;right:8px;background:none;border:none;color:#64748b;cursor:pointer;padding:4px;">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </label>
        <div style="${STYLE_PIED_MODALE}">
          <button type="button" class="bouton contour" id="btn-annuler-mdp">Annuler</button>
          <button type="submit" class="bouton primaire">Enregistrer le mot de passe</button>
        </div>
      </form>
    `;
    FenetreModale.ouvrir(`Mot de passe — ${nomComplet(u)}`, html, () => {
      ajusterFenetreModaleUtilisateurs();
      const form = document.getElementById('form-reset-mdp');
      activerChampsEtBoutons(form, 'btn-annuler-mdp');
      initialiserBoutonsMotDePasse(form);
      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const mdp = String(new FormData(form).get('nouveau_mot_de_passe') || '');
        if (mdp.length < 8) {
          Alertes.afficher('Le mot de passe doit contenir au moins 8 caractères.', 'erreur');
          return;
        }
        try {
          await ApiClient.requete(`/utilisateurs/${u.id_utilisateur ?? u.id}/mot-de-passe`, {
            methode: 'PATCH',
            corps: { nouveau_mot_de_passe: mdp }
          });
          Alertes.afficher('Mot de passe mis à jour avec succès.', 'succes');
          fermerModaleProprement();
        } catch (err) {
          Alertes.afficher(err?.message || 'Erreur lors de la réinitialisation du mot de passe.', 'erreur');
        }
      });
    });
  }

  function ouvrirLightboxPhoto(src, nom) {
    if (!src) return;
    const html = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:12px;">
        <img src="${echapper(src)}" alt="${echapper(nom || 'Photo de profil')}" style="max-width:100%;max-height:70vh;border-radius:10px;object-fit:contain;border:1px solid #e2e8f0;" />
        <div style="font-size:0.88rem;color:#475569;font-weight:600;">${echapper(nom || '')}</div>
        <div style="${STYLE_PIED_MODALE}width:100%;">
          <button type="button" class="bouton contour" id="btn-fermer-lightbox">Fermer</button>
        </div>
      </div>
    `;
    FenetreModale.ouvrir(nom ? `Photo — ${nom}` : 'Aperçu de la photo', html, () => {
      ajusterFenetreModaleUtilisateurs();
      document.getElementById('btn-fermer-lightbox')?.addEventListener('click', () => fermerModaleProprement());
    });
  }

  function rendrePage() {
    if (!etat.conteneur) return;
    const admin = estAdminActif();
    const villes = Array.from(
      new Set(etat.utilisateurs.map((u) => String(u.ville_province || '').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'fr'));

    const optionsRoleFiltre = [
      '<option value="tous">Tous les rôles</option>',
      ...ROLES.map((r) => `<option value="${r.valeur}" ${etat.filtreRole === r.valeur ? 'selected' : ''}>${r.libelle}</option>`)
    ].join('');

    const optionsVilleFiltre = [
      '<option value="tous">Toutes les villes</option>',
      ...villes.map((v) => `<option value="${echapper(v)}" ${etat.filtreVille === v ? 'selected' : ''}>${echapper(v)}</option>`)
    ].join('');

    const listeFiltree = utilisateursFiltres();

    etat.conteneur.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:18px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
          <div style="display:flex;align-items:center;gap:14px;">
            <div style="width:44px;height:44px;border-radius:12px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:1.35rem;flex-shrink:0;">
              <i class="fas fa-users"></i>
            </div>
            <div>
              <h2 style="margin:0;font-size:1.45rem;font-weight:800;color:#0f172a;letter-spacing:-0.01em;">${echapper(t('utilisateurs', 'Gestion des utilisateurs'))}</h2>
              <p style="margin:3px 0 0;font-size:0.88rem;color:#64748b;">Gérez les comptes, les rôles et les accès de la plateforme</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            ${
              admin
                ? `<button type="button" id="btn-ajouter-utilisateur" data-action="ajouter" style="display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:10px;border:none;background:#2563eb;color:#ffffff;font-size:0.9rem;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(37,99,235,0.25);">
                    <i class="fas fa-plus"></i>
                    <span>Ajouter un utilisateur</span>
                  </button>`
                : ''
            }
          </div>
        </div>

        ${rendreStatistiques(etat.utilisateurs)}

        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;box-shadow:0 2px 10px rgba(15,23,42,0.03);">
          <div style="position:relative;flex:1 1 250px;min-width:210px;">
            <i class="fas fa-search" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#64748b;font-size:0.88rem;"></i>
            <input type="search" id="util-recherche" value="${echapper(etat.recherche)}" placeholder="Rechercher un utilisateur..." style="width:100%;height:38px;padding:6px 12px 6px 38px;border:1px solid #cbd5e1;border-radius:9px;font-size:0.88rem;color:#0f172a;box-sizing:border-box;background:#ffffff;" />
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
            <select id="util-filtre-role" aria-label="Filtrer par rôle" style="height:38px;padding:0 12px;border:1px solid #cbd5e1;border-radius:9px;font-size:0.86rem;color:#1e293b;background:#ffffff;cursor:pointer;">
              ${optionsRoleFiltre}
            </select>
            <select id="util-filtre-statut" aria-label="Filtrer par statut" style="height:38px;padding:0 12px;border:1px solid #cbd5e1;border-radius:9px;font-size:0.86rem;color:#1e293b;background:#ffffff;cursor:pointer;">
              <option value="tous" ${etat.filtreStatut === 'tous' ? 'selected' : ''}>Tous les statuts</option>
              <option value="actif" ${etat.filtreStatut === 'actif' ? 'selected' : ''}>Actif</option>
              <option value="inactif" ${etat.filtreStatut === 'inactif' ? 'selected' : ''}>Inactif</option>
            </select>
            <select id="util-filtre-ville" aria-label="Filtrer par ville" style="height:38px;padding:0 12px;border:1px solid #cbd5e1;border-radius:9px;font-size:0.86rem;color:#1e293b;background:#ffffff;cursor:pointer;">
              ${optionsVilleFiltre}
            </select>
            <button type="button" id="btn-reinitialiser-filtres" style="height:38px;padding:0 14px;border:1px solid #cbd5e1;border-radius:9px;background:#ffffff;color:#1e293b;font-size:0.86rem;font-weight:600;display:inline-flex;align-items:center;gap:7px;cursor:pointer;">
              <i class="fas fa-rotate-right" style="font-size:0.82rem;"></i>
              <span>Réinitialiser</span>
            </button>
          </div>
        </div>

        <div id="zone-tableau-utilisateurs">
          ${rendreTableau(listeFiltree)}
        </div>
      </div>
    `;

    const rafraichirVueLocale = () => {
      const zone = etat.conteneur?.querySelector('#zone-tableau-utilisateurs');
      if (zone) zone.innerHTML = rendreTableau(utilisateursFiltres());
    };

    etat.conteneur.querySelector('#btn-ajouter-utilisateur')?.addEventListener('click', (e) => {
      e.preventDefault();
      etat.menuActionOuvertId = null;
      restaurerStylesModale();
      ouvrirFormulaireUtilisateur(null);
    });

    etat.conteneur.querySelector('#btn-reinitialiser-filtres')?.addEventListener('click', () => {
      etat.recherche = '';
      etat.filtreRole = 'tous';
      etat.filtreStatut = 'tous';
      etat.filtreVille = 'tous';
      etat.pageCourante = 1;
      etat.menuActionOuvertId = null;
      rendrePage();
    });

    etat.conteneur.querySelector('#util-recherche')?.addEventListener('input', (e) => {
      etat.recherche = e.target.value || '';
      etat.pageCourante = 1;
      rafraichirVueLocale();
    });

    etat.conteneur.querySelector('#util-filtre-role')?.addEventListener('change', (e) => {
      etat.filtreRole = e.target.value;
      etat.pageCourante = 1;
      rafraichirVueLocale();
    });

    etat.conteneur.querySelector('#util-filtre-statut')?.addEventListener('change', (e) => {
      etat.filtreStatut = e.target.value;
      etat.pageCourante = 1;
      rafraichirVueLocale();
    });

    etat.conteneur.querySelector('#util-filtre-ville')?.addEventListener('change', (e) => {
      etat.filtreVille = e.target.value;
      etat.pageCourante = 1;
      rafraichirVueLocale();
    });

    const zoneTableau = etat.conteneur.querySelector('#zone-tableau-utilisateurs');
    if (zoneTableau && !zoneTableau.dataset.evenementsLies) {
      zoneTableau.dataset.evenementsLies = '1';
      zoneTableau.addEventListener('click', async (e) => {
        const btnPage = e.target?.closest?.('button[data-page]');
        if (btnPage && !btnPage.disabled) {
          etat.pageCourante = Number(btnPage.getAttribute('data-page')) || 1;
          etat.menuActionOuvertId = null;
          rafraichirVueLocale();
          return;
        }

        const imgZoom = e.target?.closest?.('img[data-photo-agrandir]');
        if (imgZoom) {
          ouvrirLightboxPhoto(imgZoom.getAttribute('data-photo-agrandir'), imgZoom.getAttribute('data-photo-nom'));
          return;
        }

        const btn = e.target?.closest?.('button[data-action]');
        if (!btn) return;
        e.stopPropagation();
        const action = btn.getAttribute('data-action');
        const id = Number(btn.getAttribute('data-id'));

        if (action === 'menu-plus') {
          etat.menuActionOuvertId = etat.menuActionOuvertId === id ? null : id;
          rafraichirVueLocale();
          return;
        }

        etat.menuActionOuvertId = null;
        const cible = etat.utilisateurs.find((x) => Number(x.id_utilisateur ?? x.id) === id);
        if (!cible) return;

        if (action === 'profil') {
          ouvrirFicheProfil(cible);
        } else if (action === 'infos-perso') {
          ouvrirFormulaireInfosPersonnelles(cible);
        } else if (action === 'modifier') {
          ouvrirFormulaireUtilisateur(cible);
        } else if (action === 'supprimer') {
          const idCible = cible?.id_utilisateur ?? cible?.id ?? id;
          if (!idCible) {
            Alertes.afficher('Identifiant utilisateur introuvable.', 'erreur');
            return;
          }
          const confirme = window.confirm(`Voulez-vous vraiment supprimer définitivement l'utilisateur « ${nomComplet(cible)} » de la base de données ?`);
          if (!confirme) return;
          try {
            const cheminApi = (typeof ApiClient !== 'undefined' && typeof ApiClient.requete === 'function')
              ? `/utilisateurs/${encodeURIComponent(idCible)}`
              : `/api/utilisateurs/${encodeURIComponent(idCible)}`;
            if (typeof ApiClient !== 'undefined' && typeof ApiClient.requete === 'function') {
              await ApiClient.requete(cheminApi, { methode: 'DELETE', method: 'DELETE' });
            } else {
              const res = await fetch(cheminApi, { method: 'DELETE' });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
            }
            Alertes.afficher('Utilisateur supprimé de la base de données.', 'succes');
            await rafraichir();
          } catch (err) {
            Alertes.afficher(err?.message || 'Erreur lors de la suppression en base de données.', 'erreur');
          }
        } else if (action === 'mdp') {
          ouvrirModalMotDePasse(cible);
        } else if (action === 'statut') {
          const prochain = btn.getAttribute('data-prochain');
          try {
            await ApiClient.requete(`/utilisateurs/${id}/statut`, {
              methode: 'PATCH',
              corps: { statut_compte: prochain }
            });
            Alertes.afficher(`Compte ${prochain === 'actif' ? 'activé' : 'désactivé'}.`, 'succes');
            await rafraichir();
          } catch (err) {
            Alertes.afficher(err?.message || 'Erreur lors de la mise à jour du statut.', 'erreur');
          }
        }
      });
    }
  }

  async function rafraichir() {
    etat.erreurChargement = '';
    try {
      const rep = await ApiClient.requete('/utilisateurs');
      const rawListe = Array.isArray(rep) ? rep : (rep?.utilisateurs || rep?.donnees || rep?.data || []);
      etat.utilisateurs = dedoublonnerUtilisateurs(rawListe);
    } catch (err) {
      etat.erreurChargement = err?.message || 'Impossible de charger la liste des utilisateurs.';
      etat.utilisateurs = [];
    }
    rendrePage();
  }

  async function initialiser(conteneur = document.getElementById('contenu-principal') || document.body) {
    etat.conteneur = conteneur || document.getElementById('contenu-principal') || document.body;
    if (!window.__utilFermerMenuPlusLie) {
      window.__utilFermerMenuPlusLie = true;
      document.addEventListener('click', () => {
        if (etat.menuActionOuvertId !== null) {
          etat.menuActionOuvertId = null;
          const zone = etat.conteneur?.querySelector('#zone-tableau-utilisateurs');
          if (zone) zone.innerHTML = rendreTableau(utilisateursFiltres());
        }
      });
    }
    rendrePage();
    if (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function') {
      etat.recherche = BarreSuperieure.obtenirRecherche() || '';
      BarreSuperieure.lierRecherche((q) => {
        etat.recherche = q || '';
        const inputLocal = etat.conteneur?.querySelector('#util-recherche');
        if (inputLocal && inputLocal.value !== etat.recherche) inputLocal.value = etat.recherche;
        const zone = etat.conteneur?.querySelector('#zone-tableau-utilisateurs');
        if (zone) zone.innerHTML = rendreTableau(utilisateursFiltres());
      });
    }
    await rafraichir();
  }

  return { initialiser, rafraichir, ouvrirFormulaireUtilisateur, ouvrirFormulaireInfosPersonnelles };
})();

if (typeof window !== 'undefined') {
  window.PageUtilisateurs = PageUtilisateurs;
}


if (typeof window !== "undefined" && !window.__supprimerPaginationUtilisateursDOM) {
  window.__supprimerPaginationUtilisateursDOM = true;
  const marquerEtNettoyer = () => {
    const chemin = String(window.location.pathname || "").toLowerCase();
    if (!chemin.includes("utilisateurs")) return;
    if (document.body && document.body.getAttribute("data-page") !== "utilisateurs") {
      document.body.setAttribute("data-page", "utilisateurs");
    }
    document.querySelectorAll(".pagination, .pagination-utilisateurs, .zone-pagination, [class*='pagination']").forEach((el) => {
      if (el.closest(".barre-laterale, aside, .sidebar")) return;
      el.remove();
    });
  };
  document.addEventListener("DOMContentLoaded", () => {
    marquerEtNettoyer();
    setTimeout(marquerEtNettoyer, 200);
    setTimeout(marquerEtNettoyer, 700);
  });
  window.addEventListener("load", marquerEtNettoyer);
}












/* sync-photo-liste-utilisateurs */
(() => {
  const CLES_SESSION = ["utilisateur", "user", "auth_user", "currentUser", "profil", "bbs_utilisateur_connecte"];

  function normaliserUrlPhoto(val) {
    if (!val || typeof val !== "string") return "";
    const propre = val.trim();
    if (!propre || propre === "null" || propre === "undefined") return "";
    if (
      propre.startsWith("http://") ||
      propre.startsWith("https://") ||
      propre.startsWith("data:image/") ||
      propre.startsWith("blob:")
    ) {
      return propre;
    }
    const base = window.location.origin || "http://localhost:3000";
    if (propre.startsWith("/")) return base + propre;
    const nettoye = propre.replace(/^[./]+/, "");
    if (nettoye.includes("uploads/")) return base + "/" + nettoye;
    return base + "/uploads/" + nettoye;
  }

  function extraireObjetUtilisateur(brut) {
    if (!brut) return null;
    try {
      const obj = typeof brut === "string" ? JSON.parse(brut) : brut;
      if (obj && typeof obj === "object") {
        return obj.utilisateur || obj.user || obj.profil || obj;
      }
    } catch (_) {}
    return null;
  }

  function recupererUtilisateurConnecte() {
    for (const cle of CLES_SESSION) {
      for (const store of [window.sessionStorage, window.localStorage]) {
        try {
          const u = extraireObjetUtilisateur(store.getItem(cle));
          if (u && (u.id_utilisateur || u.id || u.email || u.nom || u.prenom)) {
            return u;
          }
        } catch (_) {}
      }
    }
    return null;
  }

  function enregistrerPhotoSurUtilisateur(userCible, photoNorm) {
    if (!userCible || !photoNorm) return;
    const id = String(userCible.id_utilisateur ?? userCible.id ?? "").trim().toLowerCase();
    const email = String(userCible.email || "").trim().toLowerCase();
    const nom = String(userCible.nom || "").trim().toLowerCase();
    const prenom = String(userCible.prenom || "").trim().toLowerCase();

    const clesDirectes = [
      id ? "bbs_photo_acteur_" + id : "",
      id ? "photo_profil_" + id : "",
      id ? "photo_" + id : "",
      id ? "avatar_" + id : "",
      email ? "bbs_photo_acteur_" + email : "",
      email ? "photo_profil_" + email : "",
      (prenom && nom) ? "photo_profil_" + prenom + "_" + nom : ""
    ].filter(Boolean);

    for (const cle of clesDirectes) {
      try {
        localStorage.setItem(cle, photoNorm);
      } catch (_) {}
    }

    if (Array.isArray(window.__listeUtilisateursCache)) {
      window.__listeUtilisateursCache = window.__listeUtilisateursCache.map((u) => {
        if (!u || typeof u !== "object") return u;
        const uId = String(u.id_utilisateur ?? u.id ?? "").trim().toLowerCase();
        const uEmail = String(u.email || "").trim().toLowerCase();
        const match = (id && uId === id) || (email && uEmail === email);
        if (!match) return u;
        return Object.assign({}, u, {
          photo: photoNorm,
          photo_profil: photoNorm,
          avatar: photoNorm
        });
      });
    }

    for (const cle of CLES_SESSION) {
      for (const store of [window.localStorage, window.sessionStorage]) {
        try {
          const brut = store.getItem(cle);
          if (!brut) continue;
          const parsed = JSON.parse(brut);
          const cible = (parsed && typeof parsed === "object")
            ? (parsed.utilisateur || parsed.user || parsed.profil || parsed)
            : null;
          if (!cible || typeof cible !== "object") continue;
          const cId = String(cible.id_utilisateur ?? cible.id ?? "").trim().toLowerCase();
          const cEmail = String(cible.email || "").trim().toLowerCase();
          if ((id && cId === id) || (email && cEmail === email)) {
            cible.photo = photoNorm;
            cible.photo_profil = photoNorm;
            cible.avatar = photoNorm;
            store.setItem(cle, JSON.stringify(parsed));
          }
        } catch (_) {}
      }
    }
  }

  function obtenirPhotoCouranteActuelle() {
    let photoCourante = "";
    try {
      photoCourante = normaliserUrlPhoto(localStorage.getItem("bbs_photo_profil") || "");
    } catch (_) {}

    const imgSidebar = document.querySelector(
      "aside img[src], .sidebar img[src], .barre-laterale img[src], .avatar-profil-role img[src]"
    );
    if (imgSidebar) {
      const srcSidebar = (imgSidebar.currentSrc || imgSidebar.getAttribute("src") || "").trim();
      if (srcSidebar && !srcSidebar.startsWith("data:image/svg")) {
        const normSidebar = normaliserUrlPhoto(srcSidebar);
        if (normSidebar) photoCourante = normSidebar;
      }
    }

    const courant = recupererUtilisateurConnecte();
    if (!photoCourante && courant) {
      photoCourante = normaliserUrlPhoto(
        courant.photo || courant.photo_profil || courant.photoProfil || courant.avatar || ""
      );
    }

    /* enregistrement explicite uniquement lors du changement de photo */
    return photoCourante;
  }

  function contientJetonsId(texteCle, idCible) {
    if (!texteCle || !idCible) return false;
    return texteCle.split(/[^a-z0-9]+/).includes(idCible);
  }

  function estMemePersonne(a, b) {
    if (!a || !b) return false;
    const idA = String(a.id_utilisateur ?? a.id ?? "").trim().toLowerCase();
    const idB = String(b.id_utilisateur ?? b.id ?? "").trim().toLowerCase();
    if (idA && idB && idA === idB) return true;

    const mailA = String(a.email || "").trim().toLowerCase();
    const mailB = String(b.email || "").trim().toLowerCase();
    if (mailA && mailB && mailA === mailB) return true;

    return false;
  }

  function recupererPhotoStorageIndividuelle(userMatch) {
    const id = String(userMatch?.id_utilisateur ?? userMatch?.id ?? "").trim().toLowerCase();
    const email = String(userMatch?.email || "").trim().toLowerCase();
    const nom = String(userMatch?.nom || "").trim().toLowerCase();
    const prenom = String(userMatch?.prenom || "").trim().toLowerCase();

    const clesDirectes = [
      id ? "bbs_photo_acteur_" + id : "",
      id ? "photo_profil_" + id : "",
      id ? "photo_" + id : "",
      id ? "avatar_" + id : "",
      email ? "bbs_photo_acteur_" + email : "",
      email ? "photo_profil_" + email : "",
      (prenom && nom) ? "photo_profil_" + prenom + "_" + nom : ""
    ].filter(Boolean);

    for (const cle of clesDirectes) {
      try {
        const val = normaliserUrlPhoto(localStorage.getItem(cle) || sessionStorage.getItem(cle) || "");
        if (val) return val;
      } catch (_) {}
    }

    if (!id && !email && (!nom || !prenom)) return "";

    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i) || "";
      if (!/photo|avatar|profil|image/i.test(k)) continue;
      const kLower = k.toLowerCase();
      const matchCle =
        contientJetonsId(kLower, id) ||
        (email && kLower.includes(email)) ||
        (prenom && nom && kLower.includes(prenom) && kLower.includes(nom));

      if (matchCle) {
        const norm = normaliserUrlPhoto(localStorage.getItem(k) || "");
        if (norm) return norm;
      }
    }

    return "";
  }

  function estPastilleInitiales(el) {
    if (!el || el.tagName === "IMG" || el.tagName === "INPUT" || el.tagName === "BUTTON") return false;
    const txt = (el.textContent || "").trim();
    if (!txt || txt.length > 3) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.width <= 64 && rect.height <= 64) {
      return true;
    }
    return /^[A-ZÀ-Ü]{1,3}$/.test(txt);
  }

  function restaurerPastilleInitiales(pastille) {
    const img = pastille.querySelector("img.pastille-photo-user");
    if (img) img.remove();
    const initAttendues = pastille.getAttribute("data-init-orig");
    if (initAttendues && !pastille.textContent.trim()) {
      pastille.textContent = initAttendues;
    }
  }

  function appliquerPhotosIndividuelles(forcerMiseAJour) {
    const photoCouranteActuelle = obtenirPhotoCouranteActuelle();
    const hote = document.getElementById("contenu-principal") || document;
    const lignes = hote.querySelectorAll("table tbody tr");
    if (!lignes.length) return;

    const courant = recupererUtilisateurConnecte();
    const listeApi = Array.isArray(window.__listeUtilisateursCache) ? window.__listeUtilisateursCache : [];

    lignes.forEach((tr) => {
      const tdUser = tr.querySelector("td:first-child");
      if (!tdUser) return;

      

        const candidats = Array.from(tdUser.querySelectorAll("span, div, a"));
      const pastille = candidats.find((el) => estPastilleInitiales(el));
      if (!pastille) return;

      if (!pastille.getAttribute("data-init-orig")) {
        const txtInit = (pastille.textContent || "").trim();
        if (txtInit) pastille.setAttribute("data-init-orig", txtInit);
      }

      const texteLigne = (tr.textContent || "").toLowerCase();
      const idAttr =
        tr.getAttribute("data-id") ||
        tr.getAttribute("data-id-utilisateur") ||
        tr.querySelector("[data-id]")?.getAttribute("data-id") ||
        "";

      const userMatch = listeApi.find((u) => {
        if (idAttr && String(u.id_utilisateur ?? u.id ?? "") === String(idAttr)) return true;
        const email = String(u.email || "").trim().toLowerCase();
        const nom = String(u.nom || "").trim().toLowerCase();
        const prenom = String(u.prenom || "").trim().toLowerCase();
        return (
          (email && texteLigne.includes(email)) ||
          (prenom && nom && texteLigne.includes(prenom) && texteLigne.includes(nom))
        );
      }) || null;

      let urlPhoto = normaliserUrlPhoto(
        userMatch?.photo || userMatch?.photo_profil || userMatch?.photoProfil || userMatch?.avatar || ""
      );

      
        const imgExistante = tdUser.querySelector("img");
        if (imgExistante && urlPhoto) {
          if (forcerMiseAJour || imgExistante.getAttribute("src") !== urlPhoto) {
            imgExistante.setAttribute("src", urlPhoto);
            if (imgExistante.hasAttribute("data-photo-agrandir")) {
              imgExistante.setAttribute("data-photo-agrandir", urlPhoto);
            }
          }
          return;
        }

        if (!urlPhoto) {
        urlPhoto = recupererPhotoStorageIndividuelle(userMatch);
      }

      const estAdminCourant =
        (courant && (
          (userMatch && estMemePersonne(userMatch, courant)) ||
          (courant.email && texteLigne.includes(String(courant.email).trim().toLowerCase()))
        )) ||
        texteLigne.includes("admin@institution.test") ||
        texteLigne.includes("système administrateur") ||
        texteLigne.includes("systeme administrateur");

      if (estAdminCourant && photoCouranteActuelle) {
        urlPhoto = photoCouranteActuelle;
      } else if (!urlPhoto && courant && estAdminCourant) {
        urlPhoto = normaliserUrlPhoto(
          courant.photo || courant.photo_profil || courant.photoProfil || courant.avatar || ""
        );
      }

      if (!urlPhoto) {
        restaurerPastilleInitiales(pastille);
        return;
      }

      const rect = pastille.getBoundingClientRect();
      const taille = Math.max(32, Math.min(48, Math.round(rect.width || rect.height || 38)));

      pastille.style.width = taille + "px";
      pastille.style.height = taille + "px";
      pastille.style.minWidth = taille + "px";
      pastille.style.minHeight = taille + "px";
      pastille.style.maxWidth = taille + "px";
      pastille.style.maxHeight = taille + "px";
      pastille.style.borderRadius = "50%";
      pastille.style.overflow = "hidden";
      pastille.style.padding = "0";
      pastille.style.display = "inline-flex";
      pastille.style.alignItems = "center";
      pastille.style.justifyContent = "center";
      pastille.style.flexShrink = "0";

      let img = pastille.querySelector("img.pastille-photo-user");
      if (!img) {
        pastille.innerHTML = "";
        img = document.createElement("img");
        img.className = "pastille-photo-user";
        img.alt = "Photo de profil";
        img.style.cssText =
          "width:100%;height:100%;max-width:100%;max-height:100%;object-fit:cover;border-radius:50%;display:block;";
        pastille.appendChild(img);
      }

      if (forcerMiseAJour || img.getAttribute("src") !== urlPhoto) {
        img.setAttribute("src", urlPhoto);
        img.onerror = () => {
          restaurerPastilleInitiales(pastille);
        };
      }
    });
  }

  function declencherSyncImmediate() {
    appliquerPhotosIndividuelles(true);
    setTimeout(() => appliquerPhotosIndividuelles(true), 50);
    setTimeout(() => appliquerPhotosIndividuelles(true), 200);
    setTimeout(() => appliquerPhotosIndividuelles(true), 600);
  }

  document.addEventListener("change", (ev) => {
    const input = ev.target;
    if (input && input.tagName === "INPUT" && input.type === "file" && input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string" && reader.result.startsWith("data:image/")) {
          const courant = recupererUtilisateurConnecte();
          /* bbs_photo_profil gere uniquement sur Mon Profil */
          if (courant) {
            enregistrerPhotoSurUtilisateur(courant, reader.result);
          }
          declencherSyncImmediate();
        }
      };
      reader.readAsDataURL(input.files[0]);
    } else {
      setTimeout(declencherSyncImmediate, 40);
    }
  }, true);

  if (window.ApiClient && typeof window.ApiClient.requete === "function" && !window.ApiClient.__usersPhotoHook) {
    const orig = window.ApiClient.requete.bind(window.ApiClient);
    window.ApiClient.requete = async function (url, opts = {}) {
      const res = await orig(url, opts);
      if (String(url).includes("/utilisateurs") && (!opts.methode || opts.methode.toUpperCase() === "GET")) {
        const arr = Array.isArray(res?.donnees)
          ? res.donnees
          : Array.isArray(res?.utilisateurs)
            ? res.utilisateurs
            : Array.isArray(res)
              ? res
              : null;
        if (arr) window.__listeUtilisateursCache = arr;
      }
      declencherSyncImmediate();
      return res;
    };
    window.ApiClient.__usersPhotoHook = true;
  }

  const obs = new MutationObserver(() => appliquerPhotosIndividuelles(false));
  obs.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src"]
  });
  window.addEventListener("storage", declencherSyncImmediate);
  window.addEventListener("profil-mis-a-jour", declencherSyncImmediate);
  setTimeout(declencherSyncImmediate, 80);
})();


/* titre-page-propre-utilisateurs */
(() => {
  const ID_TITRE_DROITE = "titre-gestion-utilisateurs-droite";
  let verrou = false;

  function estPageUtilisateurs() {
    const p = (window.location.pathname || "").toLowerCase();
    const h = (window.location.hash || "").toLowerCase();
    return p.includes("utilisateurs") || h.includes("utilisateurs");
  }

  function obtenirLangue() {
    const cles = ["langue", "lang", "bbs_langue", "i18n_lang", "locale", "preferred_lang"];
    for (const cle of cles) {
      for (const store of [window.localStorage, window.sessionStorage]) {
        try {
          const v = (store.getItem(cle) || "").trim().toLowerCase();
          if (v) return v.slice(0, 2);
        } catch (_) {}
      }
    }
    const btn = document.getElementById("bouton-langue");
    const txt = (btn?.textContent || "").trim().toLowerCase();
    if (txt.startsWith("en")) return "en";
    if (txt.startsWith("sw")) return "sw";
    if (txt.startsWith("fr")) return "fr";
    const hl = (document.documentElement.getAttribute("lang") || "").trim().toLowerCase();
    return hl ? hl.slice(0, 2) : "fr";
  }

  function obtenirTitre() {
    if (typeof Trads !== "undefined" && typeof Trads.t === "function") {
      for (const cle of ["utilisateurs", "gestion_des_utilisateurs", "menu_utilisateurs"]) {
        const val = Trads.t(cle);
        if (val && val !== cle) return val;
      }
    }
    const lang = obtenirLangue();
    if (lang === "en") return "User Management";
    if (lang === "sw") return "Usimamizi wa Watumiaji";
    return "Gestion des utilisateurs";
  }

  function placerTitreDroite() {
    if (verrou || !estPageUtilisateurs()) return;

    const header = document.querySelector("header.barre-superieure");
    if (!header) return;

    const texte = obtenirTitre();
    let el = document.getElementById(ID_TITRE_DROITE);

    if (!el) {
      el = document.createElement("span");
      el.id = ID_TITRE_DROITE;
      el.style.cssText = [
        "margin-left:auto",
        "margin-right:12px",
        "font-weight:700",
        "font-size:1rem",
        "line-height:1.2",
        "color:inherit",
        "white-space:nowrap",
        "display:inline-flex",
        "align-items:center",
        "pointer-events:none",
        "flex-shrink:0"
      ].join(";");
    }

    const actions = header.querySelector(".actions-header");
    if (actions && actions.parentElement === header) {
      if (el.nextSibling !== actions || el.parentElement !== header) {
        header.insertBefore(el, actions);
      }
    } else if (el.parentElement !== header) {
      header.appendChild(el);
    }

    if ((el.textContent || "").trim() !== texte) {
      verrou = true;
      try {
        el.textContent = texte;
      } finally {
        setTimeout(() => { verrou = false; }, 20);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(placerTitreDroite, 150));
  } else {
    setTimeout(placerTitreDroite, 150);
  }
  window.addEventListener("load", () => setTimeout(placerTitreDroite, 250));
  window.addEventListener("storage", placerTitreDroite);
  window.addEventListener("langue-changee", placerTitreDroite);
  window.addEventListener("hashchange", placerTitreDroite);
})();


  function rafraichirToutesPhotosTempsReel(detail) {
    try {
      const p = detail?.profil;
      const photo = detail?.photo;
      if (p && photo) {
        const id = String(p.id_utilisateur ?? p.id ?? "").trim().toLowerCase();
        const em = String(p.email || "").trim().toLowerCase();
        const rl = String(p.role || "").trim().toLowerCase();
        const comp = [id, em, rl].filter(Boolean).join("_");
        if (comp) localStorage.setItem("bbs_photo_acteur_" + comp, photo);
        if (id) localStorage.setItem("bbs_photo_acteur_" + id, photo);
        if (em) localStorage.setItem("bbs_photo_acteur_" + em, photo);
      }
      if (typeof appliquerPhotosIndividuelles === "function") {
        appliquerPhotosIndividuelles(true);
      }
      const zone = etat?.conteneur?.querySelector?.("#zone-tableau-utilisateurs") || document.getElementById("zone-tableau-utilisateurs");
      if (zone && typeof rendreTableau === "function" && typeof utilisateursFiltres === "function") {
        zone.innerHTML = rendreTableau(utilisateursFiltres());
      }
      const apercuForm = document.getElementById("apercu-photo-formulaire");
      if (apercuForm && photo) {
        apercuForm.src = photo;
        apercuForm.style.display = "";
      }
    } catch (_) {}
  }

  if (!window.__utilPhotoRealtimeBound) {
    window.__utilPhotoRealtimeBound = true;
    window.addEventListener("profil-mis-a-jour", (ev) => {
      rafraichirToutesPhotosTempsReel(ev?.detail);
    });
    window.addEventListener("storage", (ev) => {
      if (ev && typeof ev.key === "string" && /photo|avatar|profil/i.test(ev.key)) {
        rafraichirToutesPhotosTempsReel({ photo: ev.newValue || "" });
      }
    });
  }






function nettoyerSecondBlocProfilTousRoles() {
  try {
    const sidebar = document.querySelector(".sidebar, #sidebar, aside, .barre-laterale, .nav-sidebar") || document.body;
    if (!sidebar) return;

    const premiereCarte = sidebar.querySelector("#carte-profil-sidebar, .carte-profil-sidebar");
    if (!premiereCarte) return;
    premiereCarte.setAttribute("data-profil-principal", "1");

    const roleCarte = (premiereCarte.textContent || "").match(/R[ôo]le\s*:\s*([^\n]+)/i);
    const roleVal = roleCarte ? roleCarte[1].trim() : "";

    const elements = Array.from(sidebar.querySelectorAll("div, section, header, li, a"));
    for (const el of elements) {
      if (!el.isConnected) continue;
      if (el === premiereCarte || el.contains(premiereCarte) || premiereCarte.contains(el)) continue;
      if (el.closest("ul.nav, .menu-liste, .nav-links, nav")) continue;

      const apres = Boolean(premiereCarte.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (!apres) continue;

      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) continue;

      const aGestionStagiaires = /Gestion des Stagiaires/i.test(txt);
      const aLibelleRole = /Responsable de stage|Administrateur syst[èe]me|Directeur|Encadreur|Stagiaire/i.test(txt);
      const aAvatarOuInitiales = !!el.querySelector("img") || Array.from(el.querySelectorAll("span, div")).some((ch) => {
        const t = (ch.textContent || "").trim();
        return t.length >= 1 && t.length <= 3 && ch.children.length === 0;
      });

      const estDoublonProfil = (aAvatarOuInitiales && txt.length < 130 && !/R[ôo]le\s*:/i.test(txt))
        || (aGestionStagiaires && aLibelleRole && txt.length < 140)
        || (roleVal && new RegExp(roleVal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(txt) && txt.length < 130 && !/R[ôo]le\s*:/i.test(txt));

      if (estDoublonProfil) {
        el.remove();
      }
    }
  } catch (_) {}
}

if (!window.__observateurDoublonProfilActif) {
  window.__observateurDoublonProfilActif = true;
  const lancerNettoyage = () => {
    nettoyerSecondBlocProfilTousRoles();
    setTimeout(nettoyerSecondBlocProfilTousRoles, 100);
    setTimeout(nettoyerSecondBlocProfilTousRoles, 400);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", lancerNettoyage);
  } else {
    lancerNettoyage();
  }
  window.addEventListener("hashchange", lancerNettoyage);
  window.addEventListener("profil-mis-a-jour", lancerNettoyage);
  const obs = new MutationObserver(() => nettoyerSecondBlocProfilTousRoles());
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      if (document.body) obs.observe(document.body, { childList: true, subtree: true });
    });
  }
}
// === UTILISATEURS : ISOLATION STRICTE PHOTO PAR UTILISATEUR ===
(() => {
  try {
    function estPhotoValide(val) {
      if (typeof val !== "string") return "";
      const s = val.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function extrairePhotoObjetStrict(obj) {
      if (!obj || typeof obj !== "object") return "";
      const candidats = [
        obj.photo_profil, obj.photoProfil, obj.photo, obj.avatar,
        obj.avatar_url, obj.avatarUrl, obj.photo_url, obj.photoUrl,
        obj.image_profil, obj.imageProfil, obj.url_photo, obj.chemin_photo
      ];
      for (const c of candidats) {
        const v = estPhotoValide(c);
        if (v) return v;
      }
      return "";
    }

    function photoStricteUtilisateur(u) {
      if (!u || typeof u !== "object") return "";
      const directe = extrairePhotoObjetStrict(u)
        || extrairePhotoObjetStrict(u.profil)
        || extrairePhotoObjetStrict(u.utilisateur)
        || extrairePhotoObjetStrict(u.acteur);
      if (directe) return directe;

      const idStr = String(u.id_utilisateur ?? u.id ?? "").trim().toLowerCase();
      const emailStr = String(u.email || "").trim().toLowerCase();
      const roleStr = String(u.role || "").trim().toLowerCase();

      const clesExactes = [];
      if (idStr && emailStr && roleStr) clesExactes.push("bbs_photo_acteur_" + idStr + "_" + emailStr + "_" + roleStr);
      if (idStr && emailStr) clesExactes.push("bbs_photo_acteur_" + idStr + "_" + emailStr);
      if (idStr && roleStr) clesExactes.push("bbs_photo_acteur_" + idStr + "_" + roleStr);
      if (idStr) clesExactes.push("bbs_photo_acteur_" + idStr, "photo_profil_" + idStr);
      if (emailStr) clesExactes.push("bbs_photo_acteur_" + emailStr, "photo_profil_" + emailStr);

      for (const cle of clesExactes) {
        try {
          const v = estPhotoValide(localStorage.getItem(cle) || "");
          if (v) return v;
        } catch (_) {}
      }
      return "";
    }

    window.obtenirPhotoActeurStricte = photoStricteUtilisateur;
  } catch (_) {}
})();
// === UTILISATEURS : SECURISATION PHOTO COURANTE STRICTE ===
(() => {
  try {
    window.obtenirPhotoCouranteActuelle = function () { return ""; };
  } catch (_) {}
})();
// === UTILISATEURS : VERROU ANTI-CROISEMENT PHOTO ===
(() => {
  try {
    function photoValide(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function normTexte(t) {
      return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
    }

    function lireConnecte() {
      try {
        if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
          const u = Authentification.obtenirUtilisateur();
          if (u && (u.id_utilisateur || u.id || u.email)) return u;
        }
      } catch (_) {}
      for (const cle of ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur"]) {
        try {
          const raw = localStorage.getItem(cle);
          if (!raw) continue;
          const p = JSON.parse(raw);
          const u = p && (p.utilisateur || p.user || p.profil || p.data || p);
          if (u && (u.id_utilisateur || u.id || u.email)) return u;
        } catch (_) {}
      }
      return null;
    }

    function photoSidebarActuelle() {
      try {
        const img = document.querySelector("aside img[src], .sidebar img[src], .barre-laterale img[src], #carte-profil-sidebar img[src], .carte-profil-sidebar img[src]");
        if (!img) return "";
        const s = (img.currentSrc || img.getAttribute("src") || "").trim();
        if (!s || s.startsWith("data:image/svg")) return "";
        return photoValide(s);
      } catch (_) {
        return "";
      }
    }

    function infosLigne(tr) {
      const txtBrut = tr.textContent || "";
      const txtNorm = normTexte(txtBrut);
      const mEmail = txtBrut.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
      const email = mEmail ? mEmail[0].trim().toLowerCase() : "";
      let id = String(tr.getAttribute("data-id") || tr.getAttribute("data-user-id") || tr.getAttribute("data-id-utilisateur") || "").trim().toLowerCase();
      let role = "";

      if (Array.isArray(window.__listeUtilisateursCache)) {
        const found = window.__listeUtilisateursCache.find((u) => {
          const uId = String(u?.id_utilisateur ?? u?.id ?? "").trim().toLowerCase();
          const uEm = String(u?.email || "").trim().toLowerCase();
          const nomFull = normTexte(`${u?.prenom || ""} ${u?.nom || ""}`);
          if (id && uId === id) return true;
          if (email && uEm === email) return true;
          if (nomFull && nomFull.length > 2 && txtNorm.includes(nomFull)) return true;
          return false;
        });
        if (found) {
          if (!id) id = String(found.id_utilisateur ?? found.id ?? "").trim().toLowerCase();
          role = String(found.role || "").trim().toLowerCase();
        }
      }

      const conn = lireConnecte();
      let estConnecte = false;
      if (conn) {
        const cId = String(conn.id_utilisateur ?? conn.id ?? "").trim().toLowerCase();
        const cEm = String(conn.email || "").trim().toLowerCase();
        const cNom = normTexte(`${conn.prenom || ""} ${conn.nom || ""}`);
        if ((id && cId && id === cId) || (email && cEm && email === cEm) || (cNom && cNom.length > 2 && txtNorm.includes(cNom))) {
          if (!id && cId) id = cId;
          if (!role && conn.role) role = String(conn.role).trim().toLowerCase();
          estConnecte = true;
        }
      }
      return { id, email, role, estConnecte };
    }

    function photoStricteLigne({ id, email, role, estConnecte }) {
      const cles = [];
      if (id && email && role) cles.push("bbs_photo_acteur_" + id + "_" + email + "_" + role);
      if (id && email) cles.push("bbs_photo_acteur_" + id + "_" + email);
      if (id && role) cles.push("bbs_photo_acteur_" + id + "_" + role);
      if (id) cles.push("bbs_photo_acteur_" + id, "photo_profil_" + id);
      if (email) cles.push("bbs_photo_acteur_" + email, "photo_profil_" + email);
      for (const k of cles) {
        try {
          const p = photoValide(localStorage.getItem(k) || "");
          if (p) return p;
        } catch (_) {}
      }
      if (estConnecte) {
        try {
          const pGlob = photoValide(localStorage.getItem("bbs_photo_profil") || "");
          if (pGlob) return pGlob;
        } catch (_) {}
        const pSide = photoSidebarActuelle();
        if (pSide) return pSide;
      }
      return "";
    }

    function appliquerSurLigne(tr) {
      const info = infosLigne(tr);
      if (!info.id && !info.email && !info.estConnecte) return;
      const photo = photoStricteLigne(info);
      const td = tr.querySelector("td");
      if (!td) return;
      let img = td.querySelector("img");
      if (photo) {
        if (!img) {
          img = document.createElement("img");
          img.alt = "Avatar";
          img.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;flex-shrink:0;cursor:zoom-in;";
          const spanInit = td.querySelector("span");
          if (spanInit && spanInit.parentElement) {
            spanInit.style.display = "none";
            spanInit.parentElement.insertBefore(img, spanInit);
          } else {
            td.prepend(img);
          }
        }
        if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
        img.style.display = "";
      } else if (img) {
        img.remove();
        const spanInit = td.querySelector("span");
        if (spanInit) spanInit.style.display = "";
      }
    }

    function synchroniserToutesLignes() {
      document.querySelectorAll("table tbody tr").forEach(appliquerSurLigne);
    }

    window.appliquerPhotosIndividuelles = synchroniserToutesLignes;
    window.declencherSyncImmediate = synchroniserToutesLignes;
    synchroniserToutesLignes();
    setTimeout(synchroniserToutesLignes, 120);
    setTimeout(synchroniserToutesLignes, 450);
  } catch (_) {}
})();
// === VISIONNEUSE AGRANDISSEMENT PHOTO AU CLIC ===
(() => {
  try {
    const ID_OVERLAY = "bbs-visionneuse-photo-overlay";

    function fermerVisionneuse() {
      const el = document.getElementById(ID_OVERLAY);
      if (el) el.remove();
    }

    function extraireNomLigne(img) {
      const attrNom = (img.getAttribute("data-photo-nom") || img.getAttribute("alt") || "").trim();
      if (attrNom && attrNom.toLowerCase() !== "avatar" && attrNom.toLowerCase() !== "photo de profil") {
        return attrNom;
      }
      const tr = img.closest ? img.closest("tr") : null;
      if (tr) {
        const txt = (tr.innerText || tr.textContent || "").replace(/\s+/g, " ").trim();
        const mEmail = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        if (mEmail) {
          const avantEmail = txt.slice(0, txt.indexOf(mEmail[0])).trim();
          if (avantEmail) return avantEmail;
          return mEmail[0];
        }
      }
      return attrNom || "Photo de profil";
    }

    function ouvrirVisionneuse(src, titre) {
      const cleanSrc = String(src || "").trim();
      if (!cleanSrc || cleanSrc === "null" || cleanSrc === "undefined") return;
      fermerVisionneuse();

      const overlay = document.createElement("div");
      overlay.id = ID_OVERLAY;
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:99999",
        "background:rgba(15,23,42,0.84)",
        "display:flex",
        "flex-direction:column",
        "align-items:center",
        "justify-content:center",
        "padding:24px",
        "gap:12px"
      ].join(";");

      const barre = document.createElement("div");
      barre.style.cssText = "display:flex;align-items:center;justify-content:space-between;width:100%;max-width:720px;color:#f8fafc;gap:12px;";

      const lbl = document.createElement("span");
      lbl.textContent = titre || "Aperçu de la photo";
      lbl.style.cssText = "font-size:0.95rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";

      const btnFermer = document.createElement("button");
      btnFermer.type = "button";
      btnFermer.textContent = "✕ Fermer";
      btnFermer.style.cssText = "background:#ffffff;color:#0f172a;border:none;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer;flex-shrink:0;";
      btnFermer.addEventListener("click", (e) => { e.stopPropagation(); fermerVisionneuse(); });

      barre.appendChild(lbl);
      barre.appendChild(btnFermer);

      const imgGrand = document.createElement("img");
      imgGrand.src = cleanSrc;
      imgGrand.alt = titre || "Photo agrandie";
      imgGrand.style.cssText = [
        "max-width:90vw",
        "max-height:80vh",
        "width:auto",
        "height:auto",
        "border-radius:14px",
        "object-fit:contain",
        "background:#ffffff",
        "box-shadow:0 20px 50px rgba(0,0,0,0.45)",
        "border:2px solid rgba(255,255,255,0.25)"
      ].join(";");
      imgGrand.addEventListener("click", (e) => e.stopPropagation());

      overlay.addEventListener("click", fermerVisionneuse);
      overlay.appendChild(barre);
      overlay.appendChild(imgGrand);
      document.body.appendChild(overlay);
    }

    function marquerCurseurs() {
      document.querySelectorAll("img").forEach((img) => {
        if (img.closest && img.closest("#" + ID_OVERLAY)) return;
        const src = (img.currentSrc || img.getAttribute("src") || "").trim();
        if (!src || src.startsWith("data:image/svg")) return;
        img.style.cursor = "zoom-in";
        if (!img.title) img.title = "Cliquer pour agrandir";
      });
    }

    if (!window.__visionneusePhotoClicBound) {
      window.__visionneusePhotoClicBound = true;
      document.addEventListener("click", (e) => {
        const cible = e && e.target;
        if (!cible) return;
        if (cible.closest && cible.closest("#" + ID_OVERLAY)) return;

        const img = cible.tagName === "IMG" ? cible : (cible.closest ? cible.closest("img") : null);
        if (!img) return;

        const src = (img.getAttribute("data-photo-agrandir") || img.currentSrc || img.getAttribute("src") || "").trim();
        if (!src || src.startsWith("data:image/svg")) return;

        const estZonePhoto = Boolean(
          img.hasAttribute("data-photo-agrandir") ||
          img.closest("table") ||
          img.closest("aside, .sidebar, .barre-laterale, #carte-profil-sidebar, .carte-profil-sidebar") ||
          img.closest("#page-profil, .page-profil, [data-page='profil'], #modale-corps")
        );
        if (!estZonePhoto) return;

        e.preventDefault();
        e.stopPropagation();
        ouvrirVisionneuse(src, extraireNomLigne(img));
      }, true);

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") fermerVisionneuse();
      });
    }

    marquerCurseurs();
    setTimeout(marquerCurseurs, 150);
    setTimeout(marquerCurseurs, 500);
  } catch (_) {}
})();
// === ISOLATION STRICTE : UN EMAIL = SA PROPRE PHOTO ===
(() => {
  try {
    function nettoyerPhoto(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function cleEmail(email) {
      return String(email || "").trim().toLowerCase();
    }

    function lirePhotoParEmail(email) {
      const em = cleEmail(email);
      if (!em) return "";
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          const p = nettoyerPhoto(localStorage.getItem(cle) || "");
          if (p) return p;
        } catch (_) {}
      }
      return "";
    }

    function ecrirePhotoParEmail(email, photo) {
      const em = cleEmail(email);
      if (!em) return;
      const propre = nettoyerPhoto(photo);
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          if (propre) localStorage.setItem(cle, propre);
          else localStorage.removeItem(cle);
        } catch (_) {}
      }
    }

    function synchroniserPhotoConnecteDepuisSidebar() {
      try {
        const uRaw = localStorage.getItem("bbs_utilisateur") || localStorage.getItem("utilisateur") || "";
        if (!uRaw) return;
        const parsed = JSON.parse(uRaw);
        const u = parsed && (parsed.utilisateur || parsed.user || parsed.profil || parsed);
        const em = cleEmail(u && u.email);
        if (!em) return;
        if (lirePhotoParEmail(em)) return;
        const imgSide = document.querySelector("#carte-profil-sidebar img[src], .carte-profil-sidebar img[src], aside img[src], .sidebar img[src]");
        const srcSide = imgSide ? nettoyerPhoto(imgSide.currentSrc || imgSide.getAttribute("src") || "") : "";
        if (srcSide && !srcSide.startsWith("data:image/svg")) {
          ecrirePhotoParEmail(em, srcSide);
        }
      } catch (_) {}
    }

    function extraireEmailLigne(tr) {
      const txt = tr.textContent || "";
      const m = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
      return m ? cleEmail(m[0]) : "";
    }

    function synchroniserCartesEtLignesParEmail() {
      synchroniserPhotoConnecteDepuisSidebar();

      document.querySelectorAll("table tbody tr").forEach((tr) => {
        const em = extraireEmailLigne(tr);
        if (!em) return;
        const td = tr.querySelector("td");
        if (!td) return;
        const photo = lirePhotoParEmail(em);
        let img = td.querySelector("img");
        const spanInit = td.querySelector("span");
        if (photo) {
          if (!img) {
            img = document.createElement("img");
            img.alt = em;
            img.setAttribute("data-photo-nom", em);
            img.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;flex-shrink:0;cursor:zoom-in;";
            if (spanInit && spanInit.parentElement) {
              spanInit.style.display = "none";
              spanInit.parentElement.insertBefore(img, spanInit);
            } else {
              td.prepend(img);
            }
          }
          if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
          img.setAttribute("data-photo-agrandir", photo);
          img.style.display = "";
          img.style.cursor = "zoom-in";
          if (spanInit) spanInit.style.display = "none";
        } else {
          if (img) img.remove();
          if (spanInit) spanInit.style.display = "";
        }
      });
    }

    document.addEventListener("change", (e) => {
      const inp = e && e.target && e.target.id === "mp-file-photo" ? e.target : null;
      const fichier = inp && inp.files && inp.files[0];
      if (!fichier) return;
      let em = "";
      try {
        if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
          em = cleEmail(Authentification.obtenirUtilisateur()?.email);
        }
      } catch (_) {}
      if (!em) {
        for (const k of ["bbs_utilisateur", "utilisateur", "user"]) {
          try {
            const raw = localStorage.getItem(k);
            if (!raw) continue;
            const p = JSON.parse(raw);
            const u = p && (p.utilisateur || p.user || p.profil || p);
            if (u && u.email) { em = cleEmail(u.email); break; }
          } catch (_) {}
        }
      }
      if (!em) return;
      const lecteur = new FileReader();
      lecteur.onload = () => {
        if (typeof lecteur.result === "string" && lecteur.result.startsWith("data:image/")) {
          ecrirePhotoParEmail(em, lecteur.result);
          synchroniserCartesEtLignesParEmail();
        }
      };
      lecteur.readAsDataURL(fichier);
    }, true);

    window.appliquerPhotosIndividuelles = synchroniserCartesEtLignesParEmail;
    window.declencherSyncImmediate = synchroniserCartesEtLignesParEmail;
    synchroniserCartesEtLignesParEmail();
    setTimeout(synchroniserCartesEtLignesParEmail, 150);
    setTimeout(synchroniserCartesEtLignesParEmail, 500);
  } catch (_) {}
})();
// === CENTRAGE EXACT DES INITIALES AVATAR ===
(() => {
  try {
    function centrerInitiales() {
      const candidats = document.querySelectorAll("table tbody tr td span, #carte-profil-sidebar span, .carte-profil-sidebar span, aside span, .sidebar span");
      candidats.forEach((sp) => {
        if (!sp || sp.closest("img")) return;
        const txt = (sp.textContent || "").trim();
        if (!/^[A-Za-zÀ-ÿ]{1,3}$/.test(txt)) return;
        if (sp.children.length > 0) return;
        const rect = sp.getBoundingClientRect();
        const taille = Math.max(24, Math.min(64, Math.round(rect.width || rect.height || 38)));
        const police = Math.max(11, Math.round(taille * 0.36));
        sp.style.setProperty("width", taille + "px", "important");
        sp.style.setProperty("height", taille + "px", "important");
        sp.style.setProperty("min-width", taille + "px", "important");
        sp.style.setProperty("min-height", taille + "px", "important");
        sp.style.setProperty("border-radius", "50%", "important");
        sp.style.setProperty("display", "inline-flex", "important");
        sp.style.setProperty("align-items", "center", "important");
        sp.style.setProperty("justify-content", "center", "important");
        sp.style.setProperty("text-align", "center", "important");
        sp.style.setProperty("line-height", "1", "important");
        sp.style.setProperty("padding", "0", "important");
        sp.style.setProperty("margin", "0", "important");
        sp.style.setProperty("font-size", police + "px", "important");
        sp.style.setProperty("font-weight", "700", "important");
        sp.style.setProperty("vertical-align", "middle", "important");
        sp.style.setProperty("flex-shrink", "0", "important");
      });
    }

    const origAppliquer = window.appliquerPhotosIndividuelles;
    window.appliquerPhotosIndividuelles = function (...args) {
      if (typeof origAppliquer === "function") origAppliquer.apply(this, args);
      centrerInitiales();
    };

    centrerInitiales();
    setTimeout(centrerInitiales, 120);
    setTimeout(centrerInitiales, 450);
  } catch (_) {}
})();
// === AJUSTEMENT FINAL AVATARS INITIALES ET PHOTO EMAIL ===
(() => {
  try {
    function nettoyerPhoto(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function ajusterCerclesInitiales() {
      const spans = document.querySelectorAll("table tbody tr td span");
      spans.forEach((sp) => {
        if (!sp || sp.closest("img") || sp.children.length > 0) return;
        const txt = (sp.textContent || "").trim();
        if (!/^[A-Za-zÀ-ÿ]{1,3}$/.test(txt)) return;
        sp.style.setProperty("width", "36px", "important");
        sp.style.setProperty("height", "36px", "important");
        sp.style.setProperty("min-width", "36px", "important");
        sp.style.setProperty("min-height", "36px", "important");
        sp.style.setProperty("border-radius", "50%", "important");
        sp.style.setProperty("display", "inline-flex", "important");
        sp.style.setProperty("align-items", "center", "important");
        sp.style.setProperty("justify-content", "center", "important");
        sp.style.setProperty("text-align", "center", "important");
        sp.style.setProperty("line-height", "1", "important");
        sp.style.setProperty("padding", "0", "important");
        sp.style.setProperty("margin", "0", "important");
        sp.style.setProperty("font-size", "13px", "important");
        sp.style.setProperty("font-weight", "700", "important");
        sp.style.setProperty("letter-spacing", "0.02em", "important");
        sp.style.setProperty("flex-shrink", "0", "important");
      });
    }

    function restaurerPhotoSyldieSiPresente() {
      const photoSyldie = nettoyerPhoto(
        localStorage.getItem("bbs_photo_acteur_syldie@gmail.com") ||
        localStorage.getItem("photo_profil_syldie@gmail.com") ||
        localStorage.getItem("bbs_photo_profil") || ""
      );
      if (!photoSyldie) return;
      localStorage.setItem("bbs_photo_acteur_syldie@gmail.com", photoSyldie);
      localStorage.setItem("photo_profil_syldie@gmail.com", photoSyldie);
      const sideImg = document.querySelector("#carte-profil-sidebar img, .carte-profil-sidebar img, aside img, .sidebar img");
      if (sideImg) {
        if (sideImg.getAttribute("src") !== photoSyldie) sideImg.setAttribute("src", photoSyldie);
        sideImg.style.display = "";
      }
    }

    function toutAjuster() {
      restaurerPhotoSyldieSiPresente();
      if (typeof window.appliquerPhotosIndividuelles === "function") {
        window.appliquerPhotosIndividuelles();
      }
      ajusterCerclesInitiales();
    }

    toutAjuster();
    setTimeout(toutAjuster, 150);
    setTimeout(toutAjuster, 500);
  } catch (_) {}
})();
// === SYNCHRONISATION TEMPS REEL MODIFICATION & SUPPRESSION PHOTO ===
(() => {
  try {
    function nettoyerPhoto(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function cleEmail(em) {
      return String(em || "").trim().toLowerCase();
    }

    function emailCourant() {
      try {
        if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
          const u = Authentification.obtenirUtilisateur();
          if (u && u.email) return cleEmail(u.email);
        }
      } catch (_) {}
      for (const k of ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur"]) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const p = JSON.parse(raw);
          const u = p && (p.utilisateur || p.user || p.profil || p.data || p);
          if (u && u.email) return cleEmail(u.email);
        } catch (_) {}
      }
      return "";
    }

    function definirPhotoEmail(email, photo) {
      const em = cleEmail(email);
      if (!em) return;
      const propre = nettoyerPhoto(photo);
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          if (propre) localStorage.setItem(cle, propre);
          else localStorage.removeItem(cle);
        } catch (_) {}
      }
      if (em === emailCourant()) {
        try {
          if (propre) localStorage.setItem("bbs_photo_profil", propre);
          else localStorage.removeItem("bbs_photo_profil");
        } catch (_) {}
      }
    }

    function lirePhotoEmail(email) {
      const em = cleEmail(email);
      if (!em) return "";
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          const p = nettoyerPhoto(localStorage.getItem(cle) || "");
          if (p) return p;
        } catch (_) {}
      }
      return "";
    }

    function mettreAJourSidebarPourEmail(em) {
      const cibleEm = cleEmail(em) || emailCourant();
      if (!cibleEm) return;
      const photo = lirePhotoEmail(cibleEm);
      const cartes = document.querySelectorAll("#carte-profil-sidebar, .carte-profil-sidebar, aside, .sidebar");
      cartes.forEach((carte) => {
        const txt = carte.textContent || "";
        const matchEm = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        const carteEm = matchEm ? cleEmail(matchEm[0]) : emailCourant();
        if (carteEm && carteEm !== cibleEm) return;
        const img = carte.querySelector("img");
        const spans = Array.from(carte.querySelectorAll("span")).filter((s) => {
          const t = (s.textContent || "").trim();
          return /^[A-Za-zÀ-ÿ]{1,3}$/.test(t) && s.children.length === 0;
        });
        if (photo) {
          if (img) {
            if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
            img.setAttribute("data-photo-agrandir", photo);
            img.style.display = "";
            img.style.cursor = "zoom-in";
          }
          spans.forEach((sp) => { sp.style.display = "none"; });
        } else {
          if (img) {
            img.removeAttribute("src");
            img.removeAttribute("data-photo-agrandir");
            img.style.display = "none";
          }
          spans.forEach((sp) => { sp.style.display = "inline-flex"; });
        }
      });
    }

    function mettreAJourListeUtilisateurs() {
      document.querySelectorAll("table tbody tr").forEach((tr) => {
        const txt = tr.textContent || "";
        const m = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        const em = m ? cleEmail(m[0]) : "";
        if (!em) return;
        const td = tr.querySelector("td");
        if (!td) return;
        const photo = lirePhotoEmail(em);
        let img = td.querySelector("img");
        const spanInit = Array.from(td.querySelectorAll("span")).find((s) => {
          const t = (s.textContent || "").trim();
          return /^[A-Za-zÀ-ÿ]{1,3}$/.test(t) && s.children.length === 0;
        });
        if (photo) {
          if (!img) {
            img = document.createElement("img");
            img.alt = em;
            img.setAttribute("data-photo-nom", em);
            img.style.cssText = "width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;cursor:zoom-in;";
            if (spanInit && spanInit.parentElement) {
              spanInit.style.display = "none";
              spanInit.parentElement.insertBefore(img, spanInit);
            } else {
              td.prepend(img);
            }
          }
          if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
          img.setAttribute("data-photo-agrandir", photo);
          img.style.display = "";
          img.style.cursor = "zoom-in";
          if (spanInit) spanInit.style.display = "none";
        } else {
          if (img) img.remove();
          if (spanInit) {
            spanInit.style.setProperty("display", "inline-flex", "important");
            spanInit.style.setProperty("align-items", "center", "important");
            spanInit.style.setProperty("justify-content", "center", "important");
            spanInit.style.setProperty("line-height", "1", "important");
          }
        }
      });
    }

    function synchroniserToutTempsReel(emailCible) {
      mettreAJourSidebarPourEmail(emailCible);
      mettreAJourListeUtilisateurs();
    }

    // Ne jamais re-creer une photo supprimee si une suppression explicite a eu lieu
    window.restaurerPhotoSyldieSiPresente = function () { synchroniserToutTempsReel(); };
    window.appliquerPhotosIndividuelles = synchroniserToutTempsReel;
    window.declencherSyncImmediate = synchroniserToutTempsReel;

    // Ecouteur changement fichier photo (profil ou formulaire)
    document.addEventListener("change", (e) => {
      const inp = e && e.target;
      if (!inp || inp.type !== "file") return;
      const fichier = inp.files && inp.files[0];
      if (!fichier) return;
      const form = inp.closest ? inp.closest("form, .modale, #modale-corps, #page-profil, .page-profil") : null;
      const mForm = form ? (form.textContent || "").match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i) : null;
      const em = cleEmail(mForm ? mForm[0] : emailCourant());
      if (!em) return;
      const lecteur = new FileReader();
      lecteur.onload = () => {
        if (typeof lecteur.result === "string" && lecteur.result.startsWith("data:image/")) {
          definirPhotoEmail(em, lecteur.result);
          synchroniserToutTempsReel(em);
        }
      };
      lecteur.readAsDataURL(fichier);
    }, true);

    // Ecouteur clic sur bouton de suppression de photo
    document.addEventListener("click", (e) => {
      const btn = e && e.target && e.target.closest ? e.target.closest("button, a") : null;
      if (!btn) return;
      const txt = (btn.textContent || btn.getAttribute("aria-label") || btn.title || "").toLowerCase();
      if (/supprim|retir|effac|remove|delete/.test(txt) && /photo|avatar|image|profil/.test(txt + " " + (btn.closest("form, #page-profil, .page-profil, .modale")?.textContent || "").toLowerCase())) {
        const zone = btn.closest("form, #page-profil, .page-profil, .modale, #modale-corps");
        const mZone = zone ? (zone.textContent || "").match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i) : null;
        const em = cleEmail(mZone ? mZone[0] : emailCourant());
        if (em) {
          definirPhotoEmail(em, "");
          setTimeout(() => synchroniserToutTempsReel(em), 40);
          setTimeout(() => synchroniserToutTempsReel(em), 200);
        }
      }
    }, true);

    window.addEventListener("profil-mis-a-jour", (ev) => {
      const d = ev && ev.detail;
      const em = cleEmail(d?.profil?.email || d?.email || emailCourant());
      if (em && d && Object.prototype.hasOwnProperty.call(d, "photo")) {
        definirPhotoEmail(em, d.photo || "");
      }
      synchroniserToutTempsReel(em);
    });

    window.addEventListener("storage", (ev) => {
      if (!ev || typeof ev.key !== "string") return;
      const m = ev.key.match(/^(?:bbs_photo_acteur_|photo_profil_)(.+)$/i);
      const em = m ? cleEmail(m[1]) : emailCourant();
      if (m) {
        definirPhotoEmail(em, ev.newValue || "");
      }
      synchroniserToutTempsReel(em);
    });

    synchroniserToutTempsReel();
    setTimeout(synchroniserToutTempsReel, 150);
  } catch (_) {}
})();
// === ANTI-DOUBLON PHOTO PAR LIGNE TABLEAU ===
(() => {
  try {
    function nettoyerPhoto(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function cleEmail(em) {
      return String(em || "").trim().toLowerCase();
    }

    function photoPourEmail(em) {
      if (!em) return "";
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          const p = nettoyerPhoto(localStorage.getItem(cle) || "");
          if (p) return p;
        } catch (_) {}
      }
      return "";
    }

    function dedoublonnerPhotosTableau() {
      document.querySelectorAll("table tbody tr").forEach((tr) => {
        const txt = tr.textContent || "";
        const m = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        const em = m ? cleEmail(m[0]) : "";
        const td = tr.querySelector("td");
        if (!td) return;

        const imgs = Array.from(td.querySelectorAll("img"));
        const photo = em ? photoPourEmail(em) : nettoyerPhoto(imgs[0]?.getAttribute("src") || "");
        const spanInit = Array.from(td.querySelectorAll("span")).find((s) => {
          const t = (s.textContent || "").trim();
          return /^[A-Za-zÀ-ÿ]{1,3}$/.test(t) && s.children.length === 0;
        });

        if (photo) {
          let gardee = imgs[0] || null;
          imgs.slice(1).forEach((extra) => extra.remove());
          if (!gardee) {
            gardee = document.createElement("img");
            gardee.alt = em || "Avatar";
            if (spanInit && spanInit.parentElement) {
              spanInit.parentElement.insertBefore(gardee, spanInit);
            } else {
              td.prepend(gardee);
            }
          }
          if (gardee.getAttribute("src") !== photo) gardee.setAttribute("src", photo);
          gardee.setAttribute("data-photo-agrandir", photo);
          if (em) gardee.setAttribute("data-photo-nom", em);
          gardee.style.cssText = "width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;cursor:zoom-in;";
          gardee.style.display = "";
          if (spanInit) spanInit.style.display = "none";
        } else {
          imgs.forEach((im) => im.remove());
          if (spanInit) {
            spanInit.style.display = "inline-flex";
          }
        }
      });
    }

    const origSync = window.appliquerPhotosIndividuelles;
    window.appliquerPhotosIndividuelles = function (...args) {
      if (typeof origSync === "function") origSync.apply(this, args);
      dedoublonnerPhotosTableau();
    };
    window.declencherSyncImmediate = window.appliquerPhotosIndividuelles;

    dedoublonnerPhotosTableau();
    setTimeout(dedoublonnerPhotosTableau, 120);
    setTimeout(dedoublonnerPhotosTableau, 450);
  } catch (_) {}
})();
