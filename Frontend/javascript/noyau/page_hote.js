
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

﻿const PageHote = (() => {
  const ICONES_MENU = {
    tableau_de_bord: 'fa-chart-pie',
    utilisateurs: 'fa-users-gear',
    demandes_stage: 'fa-file-signature',
    documents: 'fa-folder-open',
    services: 'fa-building',
    stages: 'fa-briefcase',
    affectations: 'fa-user-check',
    mouvements: 'fa-arrows-rotate',
    activites: 'fa-list-check',
    presences: 'fa-calendar-check',
    evaluations: 'fa-star-half-stroke',
    notifications: 'fa-bell',
    historique: 'fa-clock-rotate-left',
    parametres: 'fa-sliders',
    mon_profil: 'fa-id-badge'
  };

  const ROUTES = [
    { id: 'tableau_de_bord', cle: 'tableau_de_bord', fichier: '/pages/tableau_de_bord.html', module: () => typeof PageTableauDeBord !== 'undefined' ? PageTableauDeBord : null },
    { id: 'utilisateurs', cle: 'utilisateurs', fichier: '/pages/utilisateurs.html', module: () => typeof PageUtilisateurs !== 'undefined' ? PageUtilisateurs : null },
    { id: 'demandes_stage', cle: 'demandes_stage', fichier: '/pages/demandes_stage.html', module: () => typeof PageDemandesStage !== 'undefined' ? PageDemandesStage : null },
    { id: 'documents', cle: 'documents', fichier: '/pages/documents.html', module: () => typeof PageDocuments !== 'undefined' ? PageDocuments : null },
    { id: 'services', cle: 'services', fichier: '/pages/services.html', module: () => typeof PageServices !== 'undefined' ? PageServices : null },
    { id: 'stages', cle: 'stages', fichier: '/pages/stages.html', module: () => typeof PageStages !== 'undefined' ? PageStages : null },
    { id: 'affectations', cle: 'affectations', fichier: '/pages/affectations.html', module: () => typeof PageAffectations !== 'undefined' ? PageAffectations : null },
    { id: 'mouvements', cle: 'mouvements', fichier: '/pages/mouvements.html', module: () => typeof PageMouvements !== 'undefined' ? PageMouvements : null },
    { id: 'activites', cle: 'activites', fichier: '/pages/activites.html', module: () => typeof PageActivites !== 'undefined' ? PageActivites : null },
    { id: 'presences', cle: 'presences', fichier: '/pages/presences.html', module: () => typeof PagePresences !== 'undefined' ? PagePresences : null },
    { id: 'evaluations', cle: 'evaluations', fichier: '/pages/evaluations.html', module: () => typeof PageEvaluations !== 'undefined' ? PageEvaluations : null },
    { id: 'notifications', cle: 'notifications', fichier: '/pages/notifications.html', module: () => typeof PageNotifications !== 'undefined' ? PageNotifications : null },
    { id: 'historique', cle: 'historique', fichier: '/pages/historique.html', module: () => typeof PageHistorique !== 'undefined' ? PageHistorique : null },
    { id: 'parametres', cle: 'parametres', fichier: '/pages/parametres.html', module: () => typeof PageParametres !== 'undefined' ? PageParametres : null },
    { id: 'mon_profil', cle: 'mon_profil', fichier: '/pages/mon_profil.html', module: () => typeof PageMonProfil !== 'undefined' ? PageMonProfil : null }
  ];

  const CLES_ZONES = {
    menu: 'bbs_zone_couleur_menu',
    sidebar: 'bbs_zone_fond_sidebar',
    topbar: 'bbs_zone_fond_topbar',
    principal: 'bbs_zone_fond_principal'
  };

  let etatCourant = { idPage: 'tableau_de_bord', profil: null };

  function declencherDeconnexion() {
    AuthService.deconnecter();
    window.location.href = '/pages/login.html';
  }

  function rendreMenuLateral(idPage, profil) {
    const nav = document.getElementById('menu-navigation');
    if (!nav || !profil || typeof Permissions === 'undefined') return;

    const ordre = Array.isArray(Permissions?.ORDRE_MENUS) ? Permissions.ORDRE_MENUS : [];
    const visibles = ROUTES
      .filter((r) => Permissions.peutAccederPage(r.id))
      .sort((a, b) => {
        const ia = ordre.indexOf(a.id);
        const ib = ordre.indexOf(b.id);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      });
    nav.innerHTML = visibles.map((r) => {
      const ic = ICONES_MENU[r.id] || 'fa-circle-dot';
      const libelle = typeof Trads !== 'undefined' ? Trads.t(r.cle, r.id) : r.id;
      return `
        <a href="${r.fichier}" class="bouton-nav ${r.id === idPage ? 'actif' : ''}">
          <i class="fas ${Formatage.echapper(ic)}" aria-hidden="true"></i>
          <span>${Formatage.echapper(libelle)}</span>
        </a>
      `;
    }).join('') + `
      <button type="button" class="bouton-nav" data-action-deconnexion="1">
        <i class="fas fa-right-from-bracket" aria-hidden="true"></i>
        <span>${Formatage.echapper(typeof Trads !== 'undefined' ? Trads.t('deconnexion', 'Déconnexion') : 'Déconnexion')}</span>
      </button>
    `;

    nav.querySelectorAll('a.bouton-nav[href]').forEach((lien) => {
      lien.addEventListener('click', (ev) => {
        const href = lien.getAttribute('href');
        if (!href) return;
        ev.preventDefault();
        window.location.assign(href);
      });
    });
    nav.querySelector('[data-action-deconnexion]')?.addEventListener('click', (ev) => {
      ev.preventDefault();
      declencherDeconnexion();
    });
  }

  function rafraichirTraductionsPage() {
    if (typeof Trads === 'undefined') return;
    Trads.appliquerDom(document.body);
    rendreMenuLateral(etatCourant.idPage, etatCourant.profil);

    const route = ROUTES.find((r) => r.id === etatCourant.idPage);
    if (typeof BarreSuperieure !== 'undefined' && route) {
      assurerTitreBarreSuperieure(idPage, typeof Trads !== 'undefined' ? Trads.t(route.cle, route.id) : route.cle);
      const titreTraduit = Trads.t(route.cle, route.id);
      assurerTitreBarreSuperieure(etatCourant.idPage, titreTraduit);
      synchroniserBarreSuperieureComplete(idPage, typeof Trads !== 'undefined' ? Trads.t(route.cle, route.id) : route.cle);
        if (typeof BarreSuperieure.mettreAJourTitre === 'function') {
        const sousTitre = etatCourant.profil ? `${Trads.t('role', 'Rôle')} : ${formaterRoleComplet(etatCourant.profil.role)}` : '';
        const titreBarre = (etatCourant.idPage === 'tableau_de_bord') ? "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein d'une Institution." : titreTraduit;
        BarreSuperieure.mettreAJourTitre(titreBarre, '');
        const elTitrePage = document.getElementById('titre-page');
        if (elTitrePage) elTitrePage.textContent = titreBarre;
        const elSousTitre = document.getElementById('sous-titre-page');
        if (elSousTitre) elSousTitre.remove();
      }
    }

    if (etatCourant.profil) {
      monterSalutationEtPhotoProfil(etatCourant.profil);
    }
  }

  function appliquerCouleursZones() {
    const defautPrimaire = (typeof ThemeService !== 'undefined' && typeof ThemeService.obtenirCouleur === 'function')
      ? ThemeService.obtenirCouleur().couleur
      : '#2563eb';
    const menu = localStorage.getItem(CLES_ZONES.menu) || defautPrimaire;
    const sidebar = localStorage.getItem(CLES_ZONES.sidebar) || '#0f172a';
    const topbar = localStorage.getItem(CLES_ZONES.topbar) || '#ffffff';
    const principal = localStorage.getItem(CLES_ZONES.principal) || '#f8fafc';

    const root = document.documentElement;
    root.style.setProperty('--couleur-menu', menu);
    root.style.setProperty('--primaire', menu);
    root.style.setProperty('--fond-sidebar', sidebar);
    root.style.setProperty('--fond-topbar', topbar);
    root.style.setProperty('--fond-principal', principal);
    root.style.setProperty('--fond', principal);

    document.querySelectorAll('.barre-laterale, aside, .sidebar').forEach((el) => {
      el.style.backgroundColor = sidebar;
    });

    document.querySelectorAll('.barre-superieure, header, .topbar').forEach((el) => {
      el.style.backgroundColor = topbar;
    });

    document.querySelectorAll('body, #app-shell, .zone-principale, main, #contenu-principal').forEach((el) => {
      el.style.backgroundColor = principal;
    });

    document.querySelectorAll('#menu-navigation a.active, #menu-navigation a.actif, #menu-navigation .bouton-nav.active, #menu-navigation .bouton-nav.actif').forEach((el) => {
      el.style.backgroundColor = menu;
      el.style.color = '#ffffff';
    });
  }
  function obtenirSalutationSelonHeure() {
    const heure = new Date().getHours();
    const tFn = (cle, fallback) => (typeof Trads !== 'undefined' && typeof Trads.t === 'function') ? Trads.t(cle, fallback) : fallback;
    if (heure < 12) return tFn('bon_matin', 'Bonjour');
    if (heure < 18) return tFn('bon_apres_midi', 'Bon après-midi');
    return tFn('bonsoir', 'Bonsoir');
  }
  function lireFichierImageDataUrl(fichier) {
    return new Promise((resolve, reject) => {
      if (!fichier) return reject(new Error('Aucun fichier'));
      const lecteur = new FileReader();
      lecteur.onload = () => resolve(String(lecteur.result || ''));
      lecteur.onerror = () => reject(new Error('Lecture impossible'));
      lecteur.readAsDataURL(fichier);
    });
  }

  async function capturerViaCameraDirecte() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      return await new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:2000;display:flex;align-items:center;justify-content:center;padding:16px;';
        overlay.innerHTML = `
          <div style="background:#fff;padding:16px;border-radius:12px;max-width:420px;width:100%;display:flex;flex-direction:column;gap:10px;align-items:center;">
            <video autoplay playsinline style="width:100%;border-radius:8px;background:#000;"></video>
            <div style="display:flex;gap:10px;">
              <button type="button" id="btn-prendre-photo" class="bouton primaire">Capturer</button>
              <button type="button" id="btn-annuler-camera" class="bouton secondaire">Annuler</button>
            </div>
          </div>
        `;
        document.body.appendChild(overlay);
        const video = overlay.querySelector('video');
        video.srcObject = stream;
        const fermer = (res) => {
          stream.getTracks().forEach((tr) => tr.stop());
          overlay.remove();
          resolve(res);
        };
        overlay.querySelector('#btn-prendre-photo')?.addEventListener('click', () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 320;
          canvas.height = video.videoHeight || 240;
          canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
          fermer(canvas.toDataURL('image/jpeg', 0.88));
        });
        overlay.querySelector('#btn-annuler-camera')?.addEventListener('click', () => fermer(null));
      });
    } catch (_) {
      return null;
    }
  }

  function rendreApercuAvatar(conteneurAvatar, dataUrl, nomAffiche) {
    if (!conteneurAvatar) return;
    if (dataUrl) {
      conteneurAvatar.innerHTML = `<img src="${dataUrl}" alt="${Formatage.echapper(nomAffiche || 'Profil')}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`;
    } else {
      const initiales = String(nomAffiche || 'U').trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'U';
      conteneurAvatar.innerHTML = `<span>${Formatage.echapper(initiales)}</span>`;
    }
  }

  
    function synchroniserCleEtEvenementPhoto(profil, dataUrl) {
      if (!profil || !dataUrl) return;
      try {
        const idA = String(profil.id_utilisateur ?? profil.id ?? "").trim().toLowerCase();
        const emA = String(profil.email || "").trim().toLowerCase();
        const rlA = String(profil.role || "").trim().toLowerCase();
        const cleComposite = [idA, emA, rlA].filter(Boolean).join("_");
        if (cleComposite) localStorage.setItem("bbs_photo_acteur_" + cleComposite, dataUrl);
        if (idA) localStorage.setItem("bbs_photo_acteur_" + idA, dataUrl);
        if (emA) localStorage.setItem("bbs_photo_acteur_" + emA, dataUrl);
        window.dispatchEvent(new CustomEvent("profil-mis-a-jour", { detail: { profil, photo: dataUrl } }));
      } catch (_) {}
    }

    function obtenirClePhotoProfil(profil) {
    const idActeur = profil?.id_utilisateur ?? profil?.id ?? '';
    const emailActeur = String(profil?.email || '').trim().toLowerCase();
    const roleActeur = String(profil?.role || '').trim().toLowerCase();
    const cleUnique = [idActeur, emailActeur, roleActeur].filter(Boolean).join('_') || 'invite';
    return `bbs_photo_acteur_${cleUnique}`;
  }
  
    if (!window.__hotePhotoRealtimeBound) {
      window.__hotePhotoRealtimeBound = true;
      window.addEventListener("profil-mis-a-jour", (ev) => {
        const p = ev?.detail?.profil || etatCourant?.profil;
        const photoDirecte = ev?.detail?.photo;
        if (p) {
          if (photoDirecte) {
            const cleP = obtenirClePhotoProfil(p);
            try { localStorage.setItem(cleP, photoDirecte); } catch (_) {}
          }
          monterSalutationEtPhotoProfil(p);
        }
      });
      window.addEventListener("storage", (ev) => {
        if (ev && typeof ev.key === "string" && /photo|avatar|profil/i.test(ev.key) && etatCourant?.profil) {
          monterSalutationEtPhotoProfil(etatCourant.profil);
        }
      });
    }

    function monterSalutationEtPhotoProfil(profil) {
    if (!profil) return;
    const tFn = (cle, fallback) => (typeof Trads !== 'undefined' && typeof Trads.t === 'function') ? Trads.t(cle, fallback) : fallback;
    const salutation = obtenirSalutationSelonHeure();
    const nomPrenom = `${profil.prenom || ''} ${profil.nom || ''}`.trim() || profil.email || profil.role || 'Utilisateur';
    const clePhoto = obtenirClePhotoProfil(profil);
    const photoSauvegardee = localStorage.getItem(clePhoto) || '';

    const barreSup = document.querySelector('.barre-superieure, header, .topbar');
    if (barreSup) {
      let groupeGauche = document.getElementById('entete-gauche-compact');
      if (!groupeGauche) {
        groupeGauche = document.createElement('div');
        groupeGauche.id = 'entete-gauche-compact';
        groupeGauche.className = 'entete-gauche-compact';
        const titreEl = barreSup.querySelector('h1, .titre-page, .page-title');
        if (titreEl && titreEl.parentElement === barreSup) {
          barreSup.insertBefore(groupeGauche, titreEl);
          groupeGauche.appendChild(titreEl);
        } else {
          barreSup.prepend(groupeGauche);
        }
      }

      let badgeSalut = document.getElementById('salutation-barre-superieure');
      if (!badgeSalut) {
        badgeSalut = document.createElement('span');
        badgeSalut.id = 'salutation-barre-superieure';
        badgeSalut.className = 'salutation-barre-superieure';
      }
      badgeSalut.textContent = `${salutation}, ${nomPrenom}`;
      if (badgeSalut.parentElement !== groupeGauche) {
        groupeGauche.prepend(badgeSalut);
      }

      let groupeDroite = document.getElementById('actions-barre-droite');
      if (!groupeDroite) {
        groupeDroite = document.createElement('div');
        groupeDroite.id = 'actions-barre-droite';
        groupeDroite.className = 'actions-barre-droite';
        barreSup.appendChild(groupeDroite);
      }

      const elementsDroite = [
        document.querySelector('input[type="search"], .champ-recherche, #champ-recherche'),
        document.querySelector('.selecteur-langue-survol') || document.getElementById('bouton-langue'),
        document.querySelector('.selecteur-couleur-survol') || document.getElementById('bouton-couleur'),
        document.getElementById('bouton-theme'),
        document.getElementById('bouton-notifications')
      ].filter(Boolean);

      elementsDroite.forEach((el) => {
        if (el.parentElement !== groupeDroite) {
          groupeDroite.appendChild(el);
        }
      });
    }

    const userEl = document.getElementById('infos-utilisateur');
    if (userEl) userEl.style.display = 'none';

    const barreLaterale = document.querySelector('.barre-laterale, aside, .sidebar, nav.navigation-laterale')
      || document.getElementById('menu-navigation')?.parentElement;
    const menuNav = document.getElementById('menu-navigation');

    let blocProfil = document.getElementById('bloc-profil-nom');
    if (!blocProfil) {
      blocProfil = document.createElement('div');
      blocProfil.id = 'bloc-profil-nom';
      blocProfil.className = 'bloc-profil-nom';
    }

    if (barreLaterale) {
      const badgeRole = barreLaterale.querySelector('#role-utilisateur');
      if (badgeRole && badgeRole.parentElement === barreLaterale) {
        badgeRole.insertAdjacentElement('afterend', blocProfil);
      } else if (menuNav && menuNav.parentElement === barreLaterale) {
        barreLaterale.insertBefore(blocProfil, menuNav);
      } else {
        barreLaterale.prepend(blocProfil);
      }
    }

    const titreApp = 'Gestion des Stagiaires';
    const roleConnecte = formaterRoleComplet(profil.role) || 'Utilisateur';
    blocProfil.innerHTML = `
      <button type="button" class="bouton-profil-declencheur" id="btn-declencheur-profil">
        <span class="avatar-profil-role" id="avatar-profil-role"></span>
        <span class="nom-prenom-connecte" id="nom-prenom-connecte">${Formatage.echapper(nomPrenom)}</span>
      </button>
      <div class="sous-infos-profil-app" id="sous-infos-profil-app">
        <span class="titre-app-profil">${Formatage.echapper(titreApp)}</span>
        <span class="role-app-profil">${Formatage.echapper(roleConnecte)}</span>
      </div>
      <div class="popover-source-photo" id="popover-source-photo">
        <input type="file" id="input-galerie-photo" accept="image/*" style="display:none;" />
        <input type="file" id="input-camera-photo" accept="image/*" capture="user" style="display:none;" />
        <button type="button" class="bouton-source-photo" id="btn-galerie-photo">
          <i class="fas fa-images" aria-hidden="true"></i>
          <span>${Formatage.echapper(tFn('galerie_photo', 'Galerie'))}</span>
        </button>
        <button type="button" class="bouton-source-photo" id="btn-camera-photo">
          <i class="fas fa-camera" aria-hidden="true"></i>
          <span>${Formatage.echapper(tFn('camera_photo', 'Caméra'))}</span>
        </button>
      </div>
    `;

    rendreApercuAvatar(blocProfil.querySelector('#avatar-profil-role'), photoSauvegardee, nomPrenom);

    const btnDeclencheur = blocProfil.querySelector('#btn-declencheur-profil');
    const popover = blocProfil.querySelector('#popover-source-photo');
    const inputGalerie = blocProfil.querySelector('#input-galerie-photo');
    const inputCamera = blocProfil.querySelector('#input-camera-photo');

    btnDeclencheur?.addEventListener('click', (e) => {
      e.stopPropagation();
      popover?.classList.toggle('ouvert');
    });

    document.addEventListener('click', (e) => {
      if (!blocProfil.contains(e.target)) {
        popover?.classList.remove('ouvert');
      }
    });

    blocProfil.querySelector('#btn-galerie-photo')?.addEventListener('click', () => {
      popover?.classList.remove('ouvert');
      inputGalerie?.click();
    });

    blocProfil.querySelector('#btn-camera-photo')?.addEventListener('click', async () => {
      popover?.classList.remove('ouvert');
      const photoWebcam = await capturerViaCameraDirecte();
      if (photoWebcam) {
        localStorage.setItem(clePhoto, photoWebcam);
        synchroniserCleEtEvenementPhoto(profil, photoWebcam);
        try {
          const idA = profil?.id_utilisateur ?? profil?.id ?? "";
          const emA = String(profil?.email || "").trim().toLowerCase();
          if (idA) localStorage.setItem("bbs_photo_acteur_" + String(idA).toLowerCase(), photoWebcam);
          if (emA) localStorage.setItem("bbs_photo_acteur_" + emA, photoWebcam);
          window.dispatchEvent(new CustomEvent("profil-mis-a-jour", { detail: { profil, photo: photoWebcam } }));
        } catch (_) {}
        rendreApercuAvatar(blocProfil.querySelector('#avatar-profil-role'), photoWebcam, nomPrenom);
        return;
      }
      inputCamera?.click();
    });

    const traiterFichier = async (fichier) => {
      if (!fichier) return;
      const dataUrl = await lireFichierImageDataUrl(fichier);
      localStorage.setItem(clePhoto, dataUrl);
        synchroniserCleEtEvenementPhoto(profil, dataUrl);
        try {
          const idA = profil?.id_utilisateur ?? profil?.id ?? "";
          const emA = String(profil?.email || "").trim().toLowerCase();
          if (idA) localStorage.setItem("bbs_photo_acteur_" + String(idA).toLowerCase(), dataUrl);
          if (emA) localStorage.setItem("bbs_photo_acteur_" + emA, dataUrl);
          window.dispatchEvent(new CustomEvent("profil-mis-a-jour", { detail: { profil, photo: dataUrl } }));
        } catch (_) {}
      rendreApercuAvatar(blocProfil.querySelector('#avatar-profil-role'), dataUrl, nomPrenom);
    };

    inputGalerie?.addEventListener('change', (e) => traiterFichier(e.target.files?.[0]));
    inputCamera?.addEventListener('change', (e) => traiterFichier(e.target.files?.[0]));
  }
  function attacherBarreEtModale() {
    document.getElementById('bouton-deconnexion')?.addEventListener('click', declencherDeconnexion);

    document.getElementById('bouton-theme')?.addEventListener('click', () => {
      if (typeof ThemeService !== 'undefined') ThemeService.basculerMode();
    });

    const attacherSurvolStable = (conteneur, panneau) => {
      let timerFermeture = null;
      const ouvrir = () => {
        if (timerFermeture) {
          clearTimeout(timerFermeture);
          timerFermeture = null;
        }
        panneau.classList.add('ouvert');
      };
      const fermerDiffere = () => {
        timerFermeture = setTimeout(() => {
          panneau.classList.remove('ouvert');
        }, 220);
      };
      conteneur.addEventListener('mouseenter', ouvrir);
      conteneur.addEventListener('mouseleave', fermerDiffere);
      panneau.addEventListener('mouseenter', ouvrir);
      panneau.addEventListener('mouseleave', fermerDiffere);
    };

    const btnCouleur = document.getElementById('bouton-couleur');
    if (btnCouleur && !btnCouleur.closest('.selecteur-couleur-survol')) {
      const wrapCouleur = document.createElement('div');
      wrapCouleur.className = 'selecteur-couleur-survol';
      btnCouleur.parentNode?.insertBefore(wrapCouleur, btnCouleur);
      wrapCouleur.appendChild(btnCouleur);

      const defautPrimaire = (typeof ThemeService !== 'undefined' && typeof ThemeService.obtenirCouleur === 'function')
        ? ThemeService.obtenirCouleur().couleur
        : '#2563EB';
      const valMenu = localStorage.getItem(CLES_ZONES.menu) || defautPrimaire;
      const valSidebar = localStorage.getItem(CLES_ZONES.sidebar) || '#0f172a';
      const valTopbar = localStorage.getItem(CLES_ZONES.topbar) || '#ffffff';
      const valPrincipal = localStorage.getItem(CLES_ZONES.principal) || '#f8fafc';

      const tiroir = document.createElement('div');
      tiroir.className = 'tiroir-couleurs-survol';
      tiroir.innerHTML = `
        <label class="reglage-zone-item">
          <span>Menus</span>
          <input type="color" id="zone-couleur-menu" value="${Formatage.echapper(valMenu)}" />
        </label>
        <label class="reglage-zone-item">
          <span>Fond barre latérale</span>
          <input type="color" id="zone-fond-sidebar" value="${Formatage.echapper(valSidebar)}" />
        </label>
        <label class="reglage-zone-item">
          <span>Fond barre supérieure</span>
          <input type="color" id="zone-fond-topbar" value="${Formatage.echapper(valTopbar)}" />
        </label>
        <label class="reglage-zone-item">
          <span>Fond principal</span>
          <input type="color" id="zone-fond-principal" value="${Formatage.echapper(valPrincipal)}" />
        </label>
      `;
      wrapCouleur.appendChild(tiroir);
      attacherSurvolStable(wrapCouleur, tiroir);

      const lierZone = (idInput, cleStorage) => {
        const el = tiroir.querySelector(`#${idInput}`);
        el?.addEventListener('input', (e) => {
          localStorage.setItem(cleStorage, e.target.value);
          appliquerCouleursZones();
        });
      };

      lierZone('zone-couleur-menu', CLES_ZONES.menu);
      lierZone('zone-fond-sidebar', CLES_ZONES.sidebar);
      lierZone('zone-fond-topbar', CLES_ZONES.topbar);
      lierZone('zone-fond-principal', CLES_ZONES.principal);
    }

    const btnLangue = document.getElementById('bouton-langue');
    if (btnLangue && typeof Trads !== 'undefined' && !btnLangue.closest('.selecteur-langue-survol')) {
      const wrap = document.createElement('div');
      wrap.className = 'selecteur-langue-survol';
      btnLangue.parentNode?.insertBefore(wrap, btnLangue);
      wrap.appendChild(btnLangue);

      const menu = document.createElement('div');
      menu.className = 'menu-langues-survol';
      menu.setAttribute('role', 'menu');

      const labelsLangues = { fr: 'FR', en: 'EN', sw: 'SW' };
      const libellesMenuLangues = { fr: 'FR - Français', en: 'EN - English', sw: 'SW - Kiswahili' };
      const langues = Array.isArray(Trads.LANGUES) ? Trads.LANGUES : ['fr', 'en', 'sw'];

      langues.forEach((codeLang) => {
        const opt = document.createElement('button');
        opt.type = 'button';
        opt.className = 'option-langue-survol';
        opt.dataset.langue = codeLang;
        opt.textContent = libellesMenuLangues[codeLang] || labelsLangues[codeLang] || codeLang.toUpperCase();
        opt.addEventListener('click', (ev) => {
          ev.stopPropagation();
          Trads.definirLangue(codeLang);
          btnLangue.textContent = labelsLangues[codeLang] || codeLang.toUpperCase();
          menu.querySelectorAll('.option-langue-survol').forEach((el) => {
            el.classList.toggle('active', el.dataset.langue === codeLang);
          });
          menu.classList.remove('ouvert');
        });
        menu.appendChild(opt);
      });

      const lireLangueSûre = () => {
        try {
          if (typeof Trads.langueCourante === 'function') return Trads.langueCourante();
          if (typeof Trads.obtenirLangue === 'function') return Trads.obtenirLangue();
        } catch (_) {}
        return localStorage.getItem('langue') || document.documentElement.lang || 'fr';
      };

      const majEtatLangue = () => {
        const brut = String(lireLangueSûre() || 'fr').toLowerCase();
        const courante = brut.startsWith('en') ? 'en' : brut.startsWith('sw') ? 'sw' : 'fr';
        btnLangue.textContent = labelsLangues[courante] || courante.toUpperCase();
        menu.querySelectorAll('.option-langue-survol').forEach((el) => {
          el.classList.toggle('active', el.dataset.langue === courante);
        });
      };

      majEtatLangue();
      if (typeof Trads.sAbonner === 'function') {
        try { Trads.sAbonner(majEtatLangue); } catch (_) {}
      }
      window.addEventListener('changement-langue', majEtatLangue);
      wrap.appendChild(menu);
      attacherSurvolStable(wrap, menu);
    }

    const inputRechercheExistant = document.getElementById('recherche-globale') || document.querySelector('input[type="search"]');
    if (inputRechercheExistant && !inputRechercheExistant.closest('.groupe-recherche-icone')) {
      const groupeRecherche = document.createElement('div');
      groupeRecherche.className = 'groupe-recherche-icone';

      const btnLoupe = document.createElement('button');
      btnLoupe.type = 'button';
      btnLoupe.id = 'bouton-recherche-icone';
      btnLoupe.className = 'bouton contour bouton-recherche-icone';
      btnLoupe.setAttribute('aria-label', 'Rechercher');
      btnLoupe.innerHTML = '<i class="fas fa-magnifying-glass" aria-hidden="true"></i>';

      inputRechercheExistant.classList.add('champ-recherche-depliable');
      inputRechercheExistant.parentNode?.insertBefore(groupeRecherche, inputRechercheExistant);
      groupeRecherche.appendChild(btnLoupe);
      groupeRecherche.appendChild(inputRechercheExistant);

      const executerRecherche = (valeur) => {
        const terme = String(valeur || '').trim().toLowerCase();
        const zone = document.getElementById('contenu-principal');
        if (!zone) return;
        zone.querySelectorAll('table tbody tr, .carte, .stat-carte, .kpi-card, .ligne-element').forEach((el) => {
          if (el.id === 'bandeau-salutation-profil') return;
          const correspond = !terme || el.textContent.toLowerCase().includes(terme);
          el.classList.toggle('resultat-masque-recherche', !correspond);
        });
      };

      btnLoupe.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        groupeRecherche.classList.toggle('actif');
        if (groupeRecherche.classList.contains('actif')) {
          inputRechercheExistant.focus();
          executerRecherche(inputRechercheExistant.value);
        }
      });

      inputRechercheExistant.addEventListener('input', (e) => {
        executerRecherche(e.target.value);
      });
    }
    document.getElementById('bouton-notifications')?.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = '/pages/notifications.html';
    });

    document.getElementById('modale-fermer')?.addEventListener('click', () => {
      if (typeof FenetreModale !== 'undefined') FenetreModale.fermer();
    });

    document.getElementById('modale-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modale-backdrop' && typeof FenetreModale !== 'undefined') {
        FenetreModale.fermer();
      }
    });
  }
  function assurerTitreBarreSuperieure(idPage, titreTexte = '') {
    const titre = String(titreTexte || idPage || '').trim();
    if (!titre) return;
    let elTitre = document.getElementById('titre-page');
    if (!elTitre) {
      const barre = document.querySelector('.barre-superieure, header, .topbar');
      if (barre) {
        elTitre = document.createElement('h1');
        elTitre.id = 'titre-page';
        elTitre.className = 'titre-page';
        barre.prepend(elTitre);
      }
    }
    if (elTitre) {
      elTitre.textContent = titre;
    }
    if (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.mettreAJourTitre === 'function') {
      BarreSuperieure.mettreAJourTitre(titre, '');
    }
  }

  function synchroniserBarreSuperieureComplete(idPage, titreTexte = '') {
    assurerTitreBarreSuperieure(idPage, titreTexte);
    if (typeof BarreSuperieure !== 'undefined') {
      if (typeof BarreSuperieure.definirPageActive === 'function') {
        BarreSuperieure.definirPageActive(idPage);
      } else if (typeof BarreSuperieure.mettreAJourPage === 'function') {
        BarreSuperieure.mettreAJourPage(idPage);
      }
    }
  }
  async function demarrerPage(idPage) {
    etatCourant.idPage = idPage;
    if (typeof ThemeService !== 'undefined') ThemeService.appliquer();
    appliquerCouleursZones();
    if (typeof Trads !== 'undefined') Trads.appliquerDom(document.body);
    attacherBarreEtModale();

    const profil = await AuthService.chargerProfil();
    etatCourant.profil = profil;
    if (!profil && idPage !== 'inscription') {
      window.location.href = '/pages/login.html';
      return;
    }

    if (profil && typeof Permissions !== 'undefined' && !Permissions.peutAccederPage(idPage)) {
      window.location.href = '/pages/tableau_de_bord.html';
      return;
    }

    const roleEl = document.getElementById('role-utilisateur');
    const userEl = document.getElementById('infos-utilisateur');
    if (profil) {
      if (roleEl) roleEl.textContent = formaterRoleComplet(profil.role);
      if (userEl) userEl.textContent = `${profil.prenom} ${profil.nom} (${profil.email})`;
      rendreMenuLateral(idPage, profil);
    }

    const route = ROUTES.find((r) => r.id === idPage);
    if (typeof BarreSuperieure !== 'undefined' && route) {
      assurerTitreBarreSuperieure(idPage, typeof Trads !== 'undefined' ? Trads.t(route.cle, route.id) : route.cle);
      const titreTraduit = (route.id === 'tableau_de_bord' && typeof Trads !== 'undefined') ? Trads.t('titre_topbar_tableau_de_bord', Trads.t(route.cle, route.id)) : (typeof Trads !== 'undefined' ? Trads.t(route.cle, route.id) : route.cle);
      const titreBarre = (idPage === 'tableau_de_bord') ? "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein d'une Institution." : titreTraduit;
      assurerTitreBarreSuperieure(etatCourant.idPage, titreTraduit);
      synchroniserBarreSuperieureComplete(idPage, typeof Trads !== 'undefined' ? Trads.t(route.cle, route.id) : route.cle);
        if (typeof BarreSuperieure.mettreAJourTitre === 'function') {
        BarreSuperieure.mettreAJourTitre(titreBarre, '');
      }
      const elTitrePage = document.getElementById('titre-page');
      if (elTitrePage) elTitrePage.textContent = titreBarre;
      const elSousTitre = document.getElementById('sous-titre-page');
      if (elSousTitre) elSousTitre.remove();
    }

    const conteneur = document.getElementById('contenu-principal');
    if (conteneur) {
      conteneur.style.display = 'block';
      conteneur.style.visibility = 'visible';
      conteneur.style.opacity = '1';
      conteneur.style.minHeight = '240px';
    }
    const mod = route?.module();
    if (conteneur && mod && typeof mod.initialiser === 'function') {
      try {
        await mod.initialiser(conteneur);
      } catch (err) {
        console.error('[PageHote] Erreur mod.initialiser:', err);
        conteneur.innerHTML = `<div class="carte" style="padding:16px;background:#fff;color:#b91c1c;border-radius:10px;">
          <strong>Erreur tableau de bord :</strong>
          <pre style="margin-top:8px;white-space:pre-wrap;">${String(err && (err.stack || err.message || err))}</pre>
        </div>`;
      }
    } else if (conteneur && !conteneur.innerHTML.trim()) {
      conteneur.innerHTML = `<div class="carte" style="padding:16px;background:#fff;color:#0f172a;border-radius:10px;">
        Module <strong>${idPage}</strong> introuvable ou non charge.
      </div>`;
    }

    if (etatCourant.profil) {
      monterSalutationEtPhotoProfil(etatCourant.profil);
    }

    if (typeof Trads !== 'undefined' && typeof Trads.sAbonner === 'function') {
      Trads.sAbonner(() => rafraichirTraductionsPage());
    }

    if (profil && typeof NotifService !== 'undefined') {
      await NotifService.actualiserCompteur();
    }
  }

  return { demarrerPage, ROUTES, ICONES_MENU };
})();

/* === MODULE NAVIGATION MENUS ET COULEURS COMPLET === */
(() => {
  const MENUS_COMPLETS = [
    { id: 'tableau_de_bord', cle: 'menu_tableau_de_bord', fichier: 'tableau_de_bord.html', icone: 'fa-gauge-high', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'utilisateurs', cle: 'menu_utilisateurs', fichier: 'utilisateurs.html', icone: 'fa-users', roles: ['admin', 'rh'] },
    { id: 'demandes_stage', cle: 'menu_demandes_stage', fichier: 'demandes_stage.html', icone: 'fa-file-signature', roles: ['admin', 'rh', 'stagiaire'] },
    { id: 'documents', cle: 'menu_documents', fichier: 'documents.html', icone: 'fa-folder-open', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'services', cle: 'menu_services', fichier: 'services.html', icone: 'fa-building', roles: ['admin', 'rh'] },
    { id: 'stages', cle: 'menu_stages', fichier: 'stages.html', icone: 'fa-briefcase', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'affectations', cle: 'menu_affectations', fichier: 'affectations.html', icone: 'fa-people-arrows', roles: ['admin', 'rh', 'encadreur'] },
    { id: 'mouvements', cle: 'menu_mouvements', fichier: 'mouvements.html', icone: 'fa-right-left', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'activites', cle: 'menu_activites', fichier: 'activites.html', icone: 'fa-list-check', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'presences', cle: 'menu_presences', fichier: 'presences.html', icone: 'fa-calendar-check', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'evaluations', cle: 'menu_evaluations', fichier: 'evaluations.html', icone: 'fa-star', roles: ['admin', 'rh', 'encadreur', 'stagiaire'] },
    { id: 'historique', cle: 'menu_historique', fichier: 'historique.html', icone: 'fa-clock-rotate-left', roles: ['admin', 'rh'] },
    { id: 'parametres', cle: 'menu_parametres', fichier: 'parametres.html', icone: 'fa-gear', roles: ['admin'] }
  ];

  const CLES_COULEURS = {
    menu: 'tdb_couleur_menu',
    sidebar: 'tdb_fond_sidebar',
    topbar: 'tdb_fond_topbar',
    principal: 'tdb_fond_principal'
  };

  function obtenirProfilLocal() {
    try {
      if (typeof Authentification !== 'undefined' && typeof Authentification.obtenirUtilisateur === 'function') {
        return (typeof AuthService !== 'undefined' && AuthService.obtenirUtilisateur ? AuthService.obtenirUtilisateur() : (Authentification.obtenirUtilisateur ? Authentification.obtenirUtilisateur() : null));
      }
      const brut = localStorage.getItem('utilisateur') || localStorage.getItem('user');
      if (brut) return JSON.parse(brut);
    } catch (_) {}
    try { const raw = localStorage.getItem('bbs_utilisateur') || localStorage.getItem('utilisateur'); if (raw) return JSON.parse(raw); } catch (_) {} return null;
  }

  function obtenirPageActuelle() {
    const chemin = window.location.pathname.split('/').pop() || 'tableau_de_bord.html';
    return chemin.replace('.html', '') || 'tableau_de_bord';
  }

  function construireMenuLateralComplet() {
    const nav = document.getElementById('menu-navigation') || document.querySelector('.barre-laterale nav, aside nav, .sidebar nav');
    if (!nav) return;

    const profil = obtenirProfilLocal();
    const role = String(profil?.role || 'admin').toLowerCase();
    const pageActuelle = obtenirPageActuelle();

    const menusAutorises = MENUS_COMPLETS.filter((m) => m.roles.includes(role));
    nav.innerHTML = menusAutorises
      .map((m) => {
        const actif = pageActuelle === m.id ? 'active actif' : '';
        const libelle = typeof Trads !== 'undefined' ? Trads.t(m.cle, m.id) : m.id;
        return `
          <a href="${m.fichier}" data-menu-id="${m.id}" class="lien-menu ${actif}">
            <i class="fas ${m.icone}" aria-hidden="true"></i>
            <span>${libelle}</span>
          </a>
        `;
      })
      .join('');
  }

  function appliquerToutesCouleurs() {
    const menu = localStorage.getItem(CLES_COULEURS.menu) || '#2563eb';
    const sidebar = localStorage.getItem(CLES_COULEURS.sidebar) || '#0f172a';
    const topbar = localStorage.getItem(CLES_COULEURS.topbar) || '#ffffff';
    const principal = localStorage.getItem(CLES_COULEURS.principal) || '#f8fafc';

    const root = document.documentElement;
    root.style.setProperty('--couleur-menu', menu);
    root.style.setProperty('--primaire', menu);
    root.style.setProperty('--fond-sidebar', sidebar);
    root.style.setProperty('--fond-topbar', topbar);
    root.style.setProperty('--fond-principal', principal);

    document.querySelectorAll('.barre-laterale, aside, .sidebar').forEach((el) => (el.style.backgroundColor = sidebar));
    document.querySelectorAll('.barre-superieure, header, .topbar').forEach((el) => (el.style.backgroundColor = topbar));
    document.querySelectorAll('body, #app-shell, .zone-principale, main, #contenu-principal').forEach((el) => (el.style.backgroundColor = principal));
    document.querySelectorAll('#menu-navigation a.active, #menu-navigation a.actif').forEach((el) => {
      el.style.backgroundColor = menu;
      el.style.color = '#ffffff';
    });
  }

  function mettreAJourPanneauCouleurs() {
    const panneau = document.querySelector('.panneau-couleurs-zones, #panneau-couleurs, .menu-couleurs');
    if (!panneau || typeof Trads === 'undefined') return;

    const menu = localStorage.getItem(CLES_COULEURS.menu) || '#2563eb';
    const sidebar = localStorage.getItem(CLES_COULEURS.sidebar) || '#0f172a';
    const topbar = localStorage.getItem(CLES_COULEURS.topbar) || '#ffffff';
    const principal = localStorage.getItem(CLES_COULEURS.principal) || '#f8fafc';

    panneau.innerHTML = `
      <div class="ligne-couleur-zone">
        <span>${Trads.t('couleur_menus', 'Menus')}</span>
        <input type="color" data-zone-couleur="menu" value="${menu}" />
      </div>
      <div class="ligne-couleur-zone">
        <span>${Trads.t('couleur_sidebar', 'Barre latérale')}</span>
        <input type="color" data-zone-couleur="sidebar" value="${sidebar}" />
      </div>
      <div class="ligne-couleur-zone">
        <span>${Trads.t('couleur_topbar', 'Fond barre supérieure')}</span>
        <input type="color" data-zone-couleur="topbar" value="${topbar}" />
      </div>
      <div class="ligne-couleur-zone">
        <span>${Trads.t('couleur_principal', 'Fond principal')}</span>
        <input type="color" data-zone-couleur="principal" value="${principal}" />
      </div>
      <button type="button" id="btn-reset-couleurs-zones" style="margin-top:4px;padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;cursor:pointer;font-size:0.78rem;font-weight:600;">
        ${Trads.t('reinitialiser_couleurs', 'Réinitialiser les couleurs')}
      </button>
    `;

    panneau.querySelectorAll('input[data-zone-couleur]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const zone = e.target.getAttribute('data-zone-couleur');
        if (CLES_COULEURS[zone]) {
          localStorage.setItem(CLES_COULEURS[zone], e.target.value);
          appliquerToutesCouleurs();
        }
      });
    });

    panneau.querySelector('#btn-reset-couleurs-zones')?.addEventListener('click', () => {
      Object.values(CLES_COULEURS).forEach((k) => localStorage.removeItem(k));
      appliquerToutesCouleurs();
      mettreAJourPanneauCouleurs();
    });
  }

  function synchroniserInterfaceComplete() {
    construireMenuLateralComplet();
    appliquerToutesCouleurs();
    mettreAJourPanneauCouleurs();

    const titrePage = document.getElementById('titre-page');
    const pageActuelle = obtenirPageActuelle();
    if (titrePage && typeof Trads !== 'undefined') {
      titrePage.textContent = pageActuelle === 'tableau_de_bord'
        ? Trads.t('titre_tableau_de_bord')
        : Trads.t(`menu_${pageActuelle}`, titrePage.textContent);
    }

    const inputRecherche = document.getElementById('recherche-globale') || document.querySelector('input[type="search"]');
    if (inputRecherche && typeof Trads !== 'undefined') {
      inputRecherche.placeholder = Trads.t('rechercher', 'Rechercher...');
    }

    if (typeof PageTableauDeBord !== 'undefined' && typeof PageTableauDeBord.initialiser === 'function') {
      PageTableauDeBord.initialiser(false);
    }
  }

  window.addEventListener('changement-langue', synchroniserInterfaceComplete);
  document.addEventListener('DOMContentLoaded', () => {
    synchroniserInterfaceComplete();
    setTimeout(synchroniserInterfaceComplete, 120);
  });

  window.NavigationComplete = {
    MENUS_COMPLETS,
    synchroniserInterfaceComplete,
    appliquerToutesCouleurs
  };
})();

/* === MODULE PROFIL SIDEBAR & CONTROLES LANGUE COULEURS === */
(() => {
  const CLES_COULEURS = {
    menu: 'tdb_couleur_menu',
    sidebar: 'tdb_fond_sidebar',
    topbar: 'tdb_fond_topbar',
    principal: 'tdb_fond_principal'
  };

  let fluxCameraActif = null;

  function trad(cle, fallback) {
    return (typeof Trads !== 'undefined' && typeof Trads.t === 'function') ? Trads.t(cle, fallback) : fallback;
  }

  function obtenirProfilUtilisateur() {
    const extraireObjet = (val) => {
      if (!val) return null;
      let obj = val;
      if (typeof obj === "string") {
        try { obj = JSON.parse(obj); } catch (_) { return null; }
      }
      if (!obj || typeof obj !== "object") return null;
      const u = obj.utilisateur || obj.user || obj.profil || obj.data || obj;
      if (!u || typeof u !== "object") return null;
      if (u.prenom || u.nom || u.nom_complet || u.nomComplet || u.name || u.email || u.role) {
        return u;
      }
      return null;
    };

    try {
      if (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function") {
        const uAuth = extraireObjet(AuthService.obtenirUtilisateur());
        if (uAuth) return uAuth;
      }
    } catch (_) {}

    try {
      if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
        const uAuthent = extraireObjet(Authentification.obtenirUtilisateur());
        if (uAuthent) return uAuthent;
      }
    } catch (_) {}

    const cles = ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur", "profil_utilisateur", "profil"];
    for (const store of [localStorage, sessionStorage]) {
      for (const cle of cles) {
        try {
          const uStore = extraireObjet(store.getItem(cle));
          if (uStore) return uStore;
        } catch (_) {}
      }
    }

    return null;
  }

  function obtenirCleStoragePhoto(profil) {
    const identifiant = profil?.id || profil?.email || profil?.nom_complet || 'utilisateur_defaut';
    return `photo_profil_${String(identifiant).replace(/\s+/g, '_')}`;
  }

  function obtenirPhotoProfil(profil) {
    return localStorage.getItem(obtenirCleStoragePhoto(profil)) || profil?.photo || profil?.avatar || '';
  }

  function enregistrerPhotoProfil(profil, dataUrl) {
    const cle = obtenirCleStoragePhoto(profil);
    if (dataUrl) {
      localStorage.setItem(cle, dataUrl);
    } else {
      localStorage.removeItem(cle);
    }
    rafraichirBlocProfilSidebar();
    rafraichirApercuModale();
  }

  function obtenirInitiales(nom) {
    const mots = String(nom || 'SA').trim().split(/\s+/);
    return mots.slice(0, 2).map((m) => m[0]?.toUpperCase() || '').join('') || 'SA';
  }

  function arreterFluxCamera() {
    if (fluxCameraActif) {
      fluxCameraActif.getTracks().forEach((t) => t.stop());
      fluxCameraActif = null;
    }
    const zoneCam = document.getElementById('zone-camera-direct');
    if (zoneCam) zoneCam.classList.remove('actif');
  }

  function rafraichirApercuModale() {
    const apercu = document.getElementById('apercu-photo-profil-grand');
    if (!apercu) return;
    const profil = obtenirProfilUtilisateur();
    const photo = obtenirPhotoProfil(profil);
    if (photo) {
      apercu.innerHTML = `<img src="${photo}" alt="Profil" />`;
    } else {
      apercu.textContent = obtenirInitiales(profil.nom_complet || profil.nom);
    }
  }

  function assurerModalePhotoProfil() {
    if (document.getElementById('modale-photo-profil-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'modale-photo-profil-overlay';
    overlay.className = 'modale-photo-profil-overlay';
    overlay.innerHTML = `
      <div class="modale-photo-profil-boite" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong id="titre-modale-photo-profil" style="font-size:1rem;">${trad('photo_profil_titre', 'Photo de profil')}</strong>
          <button type="button" id="btn-fermer-modale-photo" style="border:none;background:transparent;font-size:1.1rem;cursor:pointer;color:inherit;">
            <i class="fas fa-xmark"></i>
          </button>
        </div>

        <div id="apercu-photo-profil-grand" class="apercu-photo-profil-grand"></div>

        <div id="zone-camera-direct" class="zone-camera-direct">
          <video id="video-camera-profil" autoplay playsinline></video>
          <button type="button" id="btn-capturer-camera" class="btn-choix-photo primaire" style="width:100%;">
            <i class="fas fa-camera"></i>
            <span id="txt-capturer-photo">${trad('capturer_photo', 'Capturer')}</span>
          </button>
        </div>

        <input type="file" id="input-photo-galerie" accept="image/*" style="display:none;" />
        <input type="file" id="input-photo-camera-mobile" accept="image/*" capture="user" style="display:none;" />

        <div class="actions-photo-profil">
          <button type="button" id="btn-ouvrir-galerie" class="btn-choix-photo">
            <i class="fas fa-images"></i>
            <span id="txt-choisir-galerie">${trad('choisir_galerie', 'Galerie')}</span>
          </button>
          <button type="button" id="btn-ouvrir-camera" class="btn-choix-photo primaire">
            <i class="fas fa-camera"></i>
            <span id="txt-prendre-camera">${trad('prendre_photo_camera', 'Caméra')}</span>
          </button>
        </div>

        <button type="button" id="btn-supprimer-photo-profil" style="padding:8px;border-radius:8px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:0.8rem;font-weight:600;cursor:pointer;">
          <i class="fas fa-trash-can"></i>
          <span id="txt-supprimer-photo">${trad('supprimer_photo', 'Supprimer la photo')}</span>
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    const fermer = () => {
      arreterFluxCamera();
      overlay.classList.remove('ouvert');
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) fermer();
    });
    overlay.querySelector('#btn-fermer-modale-photo')?.addEventListener('click', fermer);

    const lireFichierImage = (fichier) => {
      if (!fichier) return;
      const lecteur = new FileReader();
      lecteur.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const tailleMax = 320;
          const ratio = Math.min(tailleMax / img.width, tailleMax / img.height, 1);
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          enregistrerPhotoProfil(obtenirProfilUtilisateur(), canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = String(lecteur.result || '');
      };
      lecteur.readAsDataURL(fichier);
    };

    const inputGalerie = overlay.querySelector('#input-photo-galerie');
    const inputCamMobile = overlay.querySelector('#input-photo-camera-mobile');

    overlay.querySelector('#btn-ouvrir-galerie')?.addEventListener('click', () => {
      arreterFluxCamera();
      inputGalerie?.click();
    });

    inputGalerie?.addEventListener('change', (e) => lireFichierImage(e.target.files?.[0]));
    inputCamMobile?.addEventListener('change', (e) => lireFichierImage(e.target.files?.[0]));

    overlay.querySelector('#btn-ouvrir-camera')?.addEventListener('click', async () => {
      const zoneCam = overlay.querySelector('#zone-camera-direct');
      const video = overlay.querySelector('#video-camera-profil');
      if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function' && video) {
        try {
          arreterFluxCamera();
          fluxCameraActif = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
          video.srcObject = fluxCameraActif;
          zoneCam?.classList.add('actif');
          return;
        } catch (_) {
          // Repli vers l'input caméra natif si la webcam est bloquée ou absente
        }
      }
      inputCamMobile?.click();
    });

    overlay.querySelector('#btn-capturer-camera')?.addEventListener('click', () => {
      const video = overlay.querySelector('#video-camera-profil');
      if (!video || !video.videoWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = Math.round((video.videoHeight / video.videoWidth) * 320);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      enregistrerPhotoProfil(obtenirProfilUtilisateur(), canvas.toDataURL('image/jpeg', 0.85));
      arreterFluxCamera();
    });

    overlay.querySelector('#btn-supprimer-photo-profil')?.addEventListener('click', () => {
      enregistrerPhotoProfil(obtenirProfilUtilisateur(), '');
    });
  }

  function ouvrirModalePhotoProfil() {
    assurerModalePhotoProfil();
    const titre = document.getElementById('titre-modale-photo-profil');
    const txtGal = document.getElementById('txt-choisir-galerie');
    const txtCam = document.getElementById('txt-prendre-camera');
    const txtCap = document.getElementById('txt-capturer-photo');
    const txtSup = document.getElementById('txt-supprimer-photo');

    if (titre) titre.textContent = trad('photo_profil_titre', 'Photo de profil');
    if (txtGal) txtGal.textContent = trad('choisir_galerie', 'Galerie');
    if (txtCam) txtCam.textContent = trad('prendre_photo_camera', 'Caméra');
    if (txtCap) txtCap.textContent = trad('capturer_photo', 'Capturer');
    if (txtSup) txtSup.textContent = trad('supprimer_photo', 'Supprimer la photo');

    rafraichirApercuModale();
    document.getElementById('modale-photo-profil-overlay')?.classList.add('ouvert');
  }

  function rafraichirBlocProfilSidebar() {
    if (typeof window !== "undefined" && typeof window.rafraichirProfilBarreLaterale === "function") {
      window.rafraichirProfilBarreLaterale();
    }
  }

  function initialiserBoutonCouleursFonctionnel() {
    const btnCouleur = document.getElementById('bouton-couleur');
    if (!btnCouleur || btnCouleur.dataset.initCouleur === '1') return;
    btnCouleur.dataset.initCouleur = '1';

    let ancre = btnCouleur.closest('.ancre-popup-topbar');
    if (!ancre) {
      ancre = document.createElement('div');
      ancre.className = 'ancre-popup-topbar';
      btnCouleur.parentNode?.insertBefore(ancre, btnCouleur);
      ancre.appendChild(btnCouleur);
    }

    let panneau = document.getElementById('panneau-couleurs-zones');
    if (!panneau) {
      panneau = document.createElement('div');
      panneau.id = 'panneau-couleurs-zones';
      panneau.className = 'panneau-couleurs-zones';
    }
    ancre.appendChild(panneau);

    const remplirPanneau = () => {
      const menu = localStorage.getItem(CLES_COULEURS.menu) || '#2563eb';
      const sidebar = localStorage.getItem(CLES_COULEURS.sidebar) || '#0f172a';
      const topbar = localStorage.getItem(CLES_COULEURS.topbar) || '#ffffff';
      const principal = localStorage.getItem(CLES_COULEURS.principal) || '#f8fafc';

      panneau.innerHTML = `
        <div class="ligne-couleur-zone">
          <span>${trad('couleur_menus', 'Menus')}</span>
          <input type="color" data-zone-couleur="menu" value="${menu}" />
        </div>
        <div class="ligne-couleur-zone">
          <span>${trad('couleur_sidebar', 'Barre latérale')}</span>
          <input type="color" data-zone-couleur="sidebar" value="${sidebar}" />
        </div>
        <div class="ligne-couleur-zone">
          <span>${trad('couleur_topbar', 'Fond barre supérieure')}</span>
          <input type="color" data-zone-couleur="topbar" value="${topbar}" />
        </div>
        <div class="ligne-couleur-zone">
          <span>${trad('couleur_principal', 'Fond principal')}</span>
          <input type="color" data-zone-couleur="principal" value="${principal}" />
        </div>
        <button type="button" id="btn-reset-couleurs-zones-topbar" style="margin-top:4px;padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;cursor:pointer;font-size:0.78rem;font-weight:600;">
          ${trad('reinitialiser_couleurs', 'Réinitialiser les couleurs')}
        </button>
      `;

      panneau.querySelectorAll('input[data-zone-couleur]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const zone = e.target.getAttribute('data-zone-couleur');
          if (CLES_COULEURS[zone]) {
            localStorage.setItem(CLES_COULEURS[zone], e.target.value);
            window.NavigationComplete?.appliquerToutesCouleurs?.();
          }
        });
      });

      panneau.querySelector('#btn-reset-couleurs-zones-topbar')?.addEventListener('click', () => {
        Object.values(CLES_COULEURS).forEach((k) => localStorage.removeItem(k));
        window.NavigationComplete?.appliquerToutesCouleurs?.();
        remplirPanneau();
      });
    };

    remplirPanneau();
    window.addEventListener('changement-langue', remplirPanneau);

    btnCouleur.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('menu-langue-flottant')?.classList.remove('ouvert');
      remplirPanneau();
      panneau.classList.toggle('ouvert');
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ancre-popup-topbar')) {
      document.getElementById('menu-langue-flottant')?.classList.remove('ouvert');
      document.getElementById('panneau-couleurs-zones')?.classList.remove('ouvert');
    }
  });

  function initialiserBoutonLangueFonctionnel() {
    if (typeof window.AjouterIconeLangueTopbar === "function") {
      window.AjouterIconeLangueTopbar();
    }
  }

  function initialiserToutProfilEtControles() {
    rafraichirBlocProfilSidebar();
    initialiserBoutonLangueFonctionnel();
    initialiserBoutonCouleursFonctionnel();
  }

  window.addEventListener('changement-langue', rafraichirBlocProfilSidebar);
  document.addEventListener('DOMContentLoaded', () => {
    initialiserToutProfilEtControles();
    setTimeout(initialiserToutProfilEtControles, 150);
  });
})();

/* === SYNCHRONISATION BARRE SUPERIEURE COMPLETE === */
(() => {
  const TITRE_PRINCIPAL_TDB = "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein d'une Institution.";

  function obtenirBarreSuperieure() {
    let barre = document.querySelector('.barre-superieure, header, .topbar');
    if (!barre) {
      const zonePrincipale = document.querySelector('.zone-principale, main') || document.body;
      barre = document.createElement('header');
      barre.className = 'barre-superieure';
      zonePrincipale.prepend(barre);
    }
    return barre;
  }

  function filtrerContenuRecherche(termeBrut) {
    const terme = String(termeBrut || '').trim().toLowerCase();
    const zone = document.getElementById('contenu-principal') || document.querySelector('main');
    if (!zone) return;

    zone.querySelectorAll('table tbody tr, .stat-carte, .carte-figure-tdb').forEach((el) => {
      const correspond = !terme || el.textContent.toLowerCase().includes(terme);
      el.classList.toggle('resultat-masque-recherche', !correspond);
    });
  }

  function nettoyerDoublonsRecherche(barre) {
    // Supprimer tout ancien groupe/champ de recherche hors de #groupe-recherche-topbar
    barre.querySelectorAll('.groupe-recherche-icone, #bouton-recherche-icone, input[type="search"]').forEach((el) => {
      if (!el.closest('#groupe-recherche-topbar')) {
        el.remove();
      }
    });
  }

  function synchroniserBarreSuperieure() {
    const barre = obtenirBarreSuperieure();
    nettoyerDoublonsRecherche(barre);

    const chemin = (window.location.pathname.split('/').pop() || 'tableau_de_bord.html').replace('.html', '');

    // 1. Titre complet en haut
    let banniere = document.getElementById('banniere-titre-pleine-largeur');
    if (!banniere) {
      banniere = document.createElement('div');
      banniere.id = 'banniere-titre-pleine-largeur';
      banniere.className = 'banniere-titre-pleine-largeur';
    }

    let titreEl = document.getElementById('titre-page');
    if (!titreEl) {
      titreEl = document.createElement('h2');
      titreEl.id = 'titre-page';
    }

    titreEl.textContent = chemin === 'tableau_de_bord'
      ? TITRE_PRINCIPAL_TDB
      : ((typeof Trads !== 'undefined' && typeof Trads.t === 'function')
          ? Trads.t(`menu_${chemin}`, TITRE_PRINCIPAL_TDB)
          : TITRE_PRINCIPAL_TDB);

    if (titreEl.parentElement !== banniere) banniere.appendChild(titreEl);
    if (barre.firstElementChild !== banniere) barre.prepend(banniere);

    // 2. Ligne des contrôles : Champ unique de recherche + Icônes d'action à droite
    let ligneControles = document.getElementById('ligne-controles-barre-superieure');
    if (!ligneControles) {
      ligneControles = document.createElement('div');
      ligneControles.id = 'ligne-controles-barre-superieure';
      ligneControles.className = 'ligne-controles-barre-superieure';
      banniere.insertAdjacentElement('afterend', ligneControles);
    }

    // Champ unique de recherche avec icône loupe intégrée (sans bouton dupliqué)
    let groupeRecherche = document.getElementById('groupe-recherche-topbar');
    if (!groupeRecherche) {
      groupeRecherche = document.createElement('div');
      groupeRecherche.id = 'groupe-recherche-topbar';
      groupeRecherche.className = 'groupe-recherche-topbar';
      groupeRecherche.innerHTML = `
        <i class="fas fa-magnifying-glass icone-dans-input" aria-hidden="true"></i>
        <input type="search" id="recherche-globale" class="champ-recherche-topbar" placeholder="Rechercher..." aria-label="Rechercher" />
      `;
      groupeRecherche.querySelector('#recherche-globale')?.addEventListener('input', (e) => {
        filtrerContenuRecherche(e.target.value);
      });
    }
    const inpRecherche = groupeRecherche.querySelector('#recherche-globale');
    if (inpRecherche && typeof Trads !== 'undefined') {
      inpRecherche.placeholder = Trads.t('rechercher', 'Rechercher...');
    }
    if (groupeRecherche.parentElement !== ligneControles) {
      ligneControles.appendChild(groupeRecherche);
    }

    // Groupe d'actions par icônes : Langue (FR/EN/SW), Couleurs, Mode sombre, Notifications
    let groupeActions = document.getElementById('groupe-actions-topbar');
    if (!groupeActions) {
      groupeActions = document.createElement('div');
      groupeActions.id = 'groupe-actions-topbar';
      groupeActions.className = 'groupe-actions-topbar';
    }
    if (groupeActions.parentElement !== ligneControles) {
      ligneControles.appendChild(groupeActions);
    }

    const langActuelle = (typeof Trads !== 'undefined' && typeof Trads.obtenirLangue === 'function')
      ? Trads.obtenirLangue().toUpperCase()
      : (localStorage.getItem('langue') || 'FR').toUpperCase();

    let btnLangue = document.getElementById('bouton-langue');
    if (!btnLangue) {
      btnLangue = document.createElement('button');
      btnLangue.type = 'button';
      btnLangue.id = 'bouton-langue';
    }
    btnLangue.className = 'btn-icone-topbar';
    btnLangue.title = 'FR / EN / SW';
    btnLangue.setAttribute('aria-label', 'FR / EN / SW');
    btnLangue.innerHTML = `<i class="fas fa-globe" aria-hidden="true"></i><span class="code-langue-mini">${langActuelle}</span>`;

    let btnCouleurs = document.getElementById('bouton-couleur');
    if (!btnCouleurs) {
      btnCouleurs = document.createElement('button');
      btnCouleurs.type = 'button';
      btnCouleurs.id = 'bouton-couleur';
    }
    btnCouleurs.className = 'btn-icone-topbar';
    btnCouleurs.title = (typeof Trads !== 'undefined') ? Trads.t('couleurs', 'Couleurs') : 'Couleurs';
    btnCouleurs.setAttribute('aria-label', btnCouleurs.title);
    btnCouleurs.innerHTML = `<i class="fas fa-palette" aria-hidden="true"></i>`;

    let btnTheme = document.getElementById('bouton-theme');
    if (!btnTheme) {
      btnTheme = document.createElement('button');
      btnTheme.type = 'button';
      btnTheme.id = 'bouton-theme';
      btnTheme.addEventListener('click', () => {
        const sombre = document.documentElement.classList.toggle('mode-sombre');
        document.body.classList.toggle('mode-sombre', sombre);
        localStorage.setItem('theme_sombre', sombre ? '1' : '0');
        synchroniserBarreSuperieure();
      });
    }
    const estSombre = document.documentElement.classList.contains('mode-sombre') || localStorage.getItem('theme_sombre') === '1';
    if (estSombre) {
      document.documentElement.classList.add('mode-sombre');
      document.body.classList.add('mode-sombre');
    }
    btnTheme.className = 'btn-icone-topbar';
    btnTheme.title = (typeof Trads !== 'undefined')
      ? Trads.t(estSombre ? 'mode_clair' : 'mode_sombre', 'Mode sombre')
      : 'Mode sombre';
    btnTheme.setAttribute('aria-label', btnTheme.title);
    btnTheme.innerHTML = `<i class="fas ${estSombre ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`;

    let btnNotif = document.getElementById('bouton-notifications');
    if (!btnNotif) {
      btnNotif = document.createElement('button');
      btnNotif.type = 'button';
      btnNotif.id = 'bouton-notifications';
      btnNotif.addEventListener('click', () => {
        window.location.href = 'notifications.html';
      });
    }
    btnNotif.className = 'btn-icone-topbar';
    btnNotif.title = (typeof Trads !== 'undefined') ? Trads.t('notifications', 'Notifications') : 'Notifications';
    btnNotif.setAttribute('aria-label', btnNotif.title);
    const compteurActuel = document.getElementById('compteur-notif-topbar')?.textContent || '0';
    btnNotif.innerHTML = `<i class="fas fa-bell" aria-hidden="true"></i><span class="badge-notif-topbar" id="compteur-notif-topbar">${compteurActuel}</span>`;

    [btnLangue, btnCouleurs, btnTheme, btnNotif].forEach((btn) => {
      const conteneurCible = btn.closest('.ancre-popup-topbar') || btn;
      if (conteneurCible.parentElement !== groupeActions) {
        groupeActions.appendChild(conteneurCible);
      }
    });
  }

  window.addEventListener('changement-langue', synchroniserBarreSuperieure);
  document.addEventListener('DOMContentLoaded', () => {
    synchroniserBarreSuperieure();
    setTimeout(synchroniserBarreSuperieure, 180);
  });
})();

/* === CORRECTIF COMPLET SIDEBAR SOMBRE NOTIFS RECHERCHE PROFIL === */
(() => {
  const CLES_COULEURS = {
    menu: 'tdb_couleur_menu',
    sidebar: 'tdb_fond_sidebar',
    topbar: 'tdb_fond_topbar',
    principal: 'tdb_fond_principal'
  };

  let notificationsLocales = [
    { id: 1, titre: 'Nouvelle demande de stage', detail: 'Dossier en attente de validation', lue: false },
    { id: 2, titre: 'Mouvement enregistré', detail: 'Affectation mise à jour', lue: false }
  ];

  function tSafe(cle, fallback) {
    return (typeof Trads !== 'undefined' && typeof Trads.t === 'function') ? Trads.t(cle, fallback) : fallback;
  }

  // 1. Ajouter le menu Profil dans la liste des menus latéraux
  function injecterMenuProfil() {
    if (window.NavigationComplete && Array.isArray(window.NavigationComplete.MENUS_COMPLETS)) {
      const existe = window.NavigationComplete.MENUS_COMPLETS.some((m) => m.id === 'profil');
      if (!existe) {
        window.NavigationComplete.MENUS_COMPLETS.push({
          id: 'profil',
          cle: 'menu_profil',
          fichier: 'profil.html',
          icone: 'fa-user-circle',
          roles: ['admin', 'rh', 'encadreur', 'stagiaire']
        });
      }
    }

    const nav = document.getElementById('menu-navigation') || document.querySelector('.barre-laterale nav, aside nav, .sidebar nav');
    if (!nav) return;

    if (!nav.querySelector('a[data-menu-id="profil"], a[href*="profil.html"]')) {
      const pageActuelle = (window.location.pathname.split('/').pop() || '').replace('.html', '');
      const lien = document.createElement('a');
      lien.href = 'profil.html';
      lien.setAttribute('data-menu-id', 'profil');
      lien.className = `lien-menu ${pageActuelle === 'profil' ? 'active actif' : ''}`.trim();
      lien.innerHTML = `<i class="fas fa-user-circle" aria-hidden="true"></i><span>${tSafe('menu_profil', 'Profil')}</span>`;
      nav.appendChild(lien);
    }
  }

  // 2. Forcer l'application de la couleur sur la barre latérale et toutes les zones
  function appliquerCouleursZonesFix() {
    const menu = localStorage.getItem(CLES_COULEURS.menu) || '#2563eb';
    const sidebar = localStorage.getItem(CLES_COULEURS.sidebar) || '#0f172a';
    const topbar = localStorage.getItem(CLES_COULEURS.topbar) || '#ffffff';
    const principal = localStorage.getItem(CLES_COULEURS.principal) || '#f8fafc';

    const root = document.documentElement;
    root.style.setProperty('--couleur-menu', menu);
    root.style.setProperty('--primaire', menu);
    root.style.setProperty('--fond-sidebar', sidebar);
    root.style.setProperty('--fond-topbar', topbar);
    root.style.setProperty('--fond-principal', principal);

    document.querySelectorAll('.barre-laterale, aside, .sidebar').forEach((el) => {
      el.style.setProperty('background', sidebar, 'important');
      el.style.setProperty('background-color', sidebar, 'important');
    });

    document.querySelectorAll('.barre-superieure, header, .topbar').forEach((el) => {
      el.style.setProperty('background-color', topbar, 'important');
    });

    document.querySelectorAll('body, #app-shell, .zone-principale, main, #contenu-principal').forEach((el) => {
      el.style.setProperty('background-color', principal, 'important');
    });

    document.querySelectorAll('#menu-navigation a.active, #menu-navigation a.actif, #menu-navigation .lien-menu.active, #menu-navigation .lien-menu.actif').forEach((el) => {
      el.style.setProperty('background-color', menu, 'important');
      el.style.color = '#ffffff';
    });
  }

  // 3. Mode sombre fonctionnel
  function appliquerModeSombre(activer) {
    const estSombre = Boolean(activer);
    document.documentElement.classList.toggle('mode-sombre', estSombre);
    document.body.classList.toggle('mode-sombre', estSombre);
    localStorage.setItem('theme_sombre', estSombre ? '1' : '0');

    const btnTheme = document.getElementById('bouton-theme');
    if (btnTheme) {
      btnTheme.title = tSafe(estSombre ? 'mode_clair' : 'mode_sombre', 'Mode sombre');
      btnTheme.innerHTML = `<i class="fas ${estSombre ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`;
    }
  }

  function initialiserModeSombreFix() {
    const initialSombre = localStorage.getItem('theme_sombre') === '1' || document.documentElement.classList.contains('mode-sombre');
    appliquerModeSombre(initialSombre);

    const btnTheme = document.getElementById('bouton-theme');
    if (btnTheme && btnTheme.dataset.fixTheme !== '1') {
      btnTheme.dataset.fixTheme = '1';
      btnTheme.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const prochain = !(document.documentElement.classList.contains('mode-sombre') || document.body.classList.contains('mode-sombre'));
        appliquerModeSombre(prochain);
      });
    }
  }

  // 4. Notifications fonctionnelles (panneau interactif + compteur)
  function mettreAJourBadgeNotif() {
    const nonLues = notificationsLocales.filter((n) => !n.lue).length;
    const badge = document.getElementById('compteur-notif-topbar');
    if (badge) badge.textContent = String(nonLues);
  }

  function initialiserNotificationsFix() {
    const btnNotif = document.getElementById('bouton-notifications');
    if (!btnNotif) return;

    let ancre = btnNotif.closest('.ancre-popup-topbar');
    if (!ancre) {
      ancre = document.createElement('div');
      ancre.className = 'ancre-popup-topbar';
      btnNotif.parentNode?.insertBefore(ancre, btnNotif);
      ancre.appendChild(btnNotif);
    }

    let panneau = document.getElementById('panneau-notifications-flottant');
    if (!panneau) {
      panneau = document.createElement('div');
      panneau.id = 'panneau-notifications-flottant';
      panneau.className = 'panneau-notifications-flottant';
      ancre.appendChild(panneau);
    }

    const rendreListeNotifs = () => {
      const itemsHtml = notificationsLocales.length === 0
        ? `<div style="font-size:0.8rem;opacity:0.75;">${tSafe('aucune_notification', 'Aucune notification')}</div>`
        : notificationsLocales
            .map(
              (n) => `
              <div class="item-notification-ligne ${n.lue ? 'lue' : ''}">
                <strong>${n.titre}</strong>
                <span>${n.detail}</span>
              </div>`
            )
            .join('');

      panneau.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:0.85rem;">${tSafe('notifications', 'Notifications')}</strong>
          <button type="button" id="btn-tout-lire-notif" style="border:none;background:transparent;color:var(--couleur-menu,#2563eb);font-size:0.74rem;font-weight:700;cursor:pointer;">
            ${tSafe('tout_marquer_lu', 'Tout marquer comme lu')}
          </button>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">${itemsHtml}</div>
        <a href="notifications.html" style="text-align:center;padding:6px;border-radius:8px;background:var(--couleur-menu,#2563eb);color:#ffffff;font-size:0.78rem;font-weight:700;text-decoration:none;">
          ${tSafe('notifications', 'Notifications')}
        </a>
      `;

      panneau.querySelector('#btn-tout-lire-notif')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        notificationsLocales = notificationsLocales.map((x) => ({ ...x, lue: true }));
        mettreAJourBadgeNotif();
        rendreListeNotifs();
      });
    };

    mettreAJourBadgeNotif();
    rendreListeNotifs();

    if (btnNotif.dataset.fixNotif !== '1') {
      btnNotif.dataset.fixNotif = '1';
      btnNotif.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('menu-langue-flottant')?.classList.remove('ouvert');
        document.getElementById('panneau-couleurs-zones')?.classList.remove('ouvert');
        rendreListeNotifs();
        panneau.classList.toggle('ouvert');
      });
    }
  }

  // 5. Recherche avec icône unique sans doublon
  function initialiserRechercheIconeUnique() {
    const barre = document.querySelector('.barre-superieure, header, .topbar');
    if (!barre) return;

    // Supprimer tout doublon existant hors du conteneur principal
    barre.querySelectorAll('#groupe-recherche-topbar, .groupe-recherche-icone').forEach((grp, index) => {
      if (index > 0) grp.remove();
    });

    let groupe = barre.querySelector('.groupe-recherche-icone');
    if (!groupe) {
      groupe = document.createElement('div');
      groupe.className = 'groupe-recherche-icone';
      groupe.innerHTML = `
        <button type="button" id="btn-loupe-recherche-unique" class="btn-loupe-seule" aria-label="${tSafe('rechercher', 'Rechercher...')}" title="${tSafe('rechercher', 'Rechercher...')}">
          <i class="fas fa-magnifying-glass" aria-hidden="true"></i>
        </button>
        <input type="search" id="recherche-globale" class="champ-recherche-retractable" placeholder="${tSafe('rechercher', 'Rechercher...')}" />
      `;
      const ligneControles = document.getElementById('ligne-controles-barre-superieure');
      if (ligneControles) {
        ligneControles.prepend(groupe);
      } else {
        barre.appendChild(groupe);
      }
    }

    const btnLoupe = groupe.querySelector('button');
    const input = groupe.querySelector('input[type="search"]');

    if (btnLoupe && btnLoupe.dataset.fixLoupe !== '1') {
      btnLoupe.dataset.fixLoupe = '1';
      btnLoupe.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        groupe.classList.toggle('ouvert');
        if (groupe.classList.contains('ouvert') && input) {
          input.focus();
        }
      });
    }

    if (input && input.dataset.fixSearch !== '1') {
      input.dataset.fixSearch = '1';
      input.addEventListener('input', (e) => {
        const terme = String(e.target.value || '').trim().toLowerCase();
        const zone = document.getElementById('contenu-principal') || document.querySelector('main');
        if (!zone) return;
        zone.querySelectorAll('table tbody tr, .stat-carte, .carte-figure-tdb').forEach((el) => {
          const ok = !terme || el.textContent.toLowerCase().includes(terme);
          el.classList.toggle('resultat-masque-recherche', !ok);
        });
      });
    }
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ancre-popup-topbar')) {
      document.getElementById('panneau-notifications-flottant')?.classList.remove('ouvert');
    }
  });

  function appliquerCorrectifsGlobaux() {
    injecterMenuProfil();
    appliquerCouleursZonesFix();
    initialiserModeSombreFix();
    initialiserNotificationsFix();
    initialiserRechercheIconeUnique();
  }

  window.addEventListener('changement-langue', () => {
    setTimeout(appliquerCorrectifsGlobaux, 40);
  });

  document.addEventListener('DOMContentLoaded', () => {
    appliquerCorrectifsGlobaux();
    setTimeout(appliquerCorrectifsGlobaux, 200);
  });
})();

/* === PATCH ICONE RECHERCHE UNIQUE EN FACE DE LANGUE === */
(() => {
  function tSafeRech(cle, fallback) {
    return (typeof Trads !== 'undefined' && typeof Trads.t === 'function') ? Trads.t(cle, fallback) : fallback;
  }

  function executerFiltrageRecherche(valeur) {
    const terme = String(valeur || '').trim().toLowerCase();
    const zone = document.getElementById('contenu-principal') || document.querySelector('main');
    if (!zone) return;
    zone.querySelectorAll('table tbody tr, .stat-carte, .carte-figure-tdb').forEach((el) => {
      const ok = !terme || el.textContent.toLowerCase().includes(terme);
      el.classList.toggle('resultat-masque-recherche', !ok);
    });
  }

  function imposerIconeRechercheUniqueDevantLangue() {

    if (
      document.body?.classList?.contains("page-bienvenue-stagiaire") ||
      /(?:^|\/|\\)index\.html$/i.test(window.location.pathname || "")
    ) {
      return;
    }

    const barre = document.querySelector('.barre-superieure, header, .topbar');
    if (!barre) return;

    // 1. Supprimer tous les doublons de recherche dans la barre supérieure
    barre.querySelectorAll('#groupe-recherche-topbar, #btn-loupe-topbar').forEach((el) => el.remove());
    barre.querySelectorAll('input[type="search"]').forEach((inp) => {
      if (!inp.closest('#conteneur-recherche-unique-topbar')) {
        inp.remove();
      }
    });
    barre.querySelectorAll('.groupe-recherche-icone').forEach((grp) => {
      if (grp.id !== 'conteneur-recherche-unique-topbar') {
        grp.remove();
      }
    });

    // 2. Créer ou récupérer l'unique conteneur icône loupe
    let conteneurRech = document.getElementById('conteneur-recherche-unique-topbar');
    if (!conteneurRech) {
      conteneurRech = document.createElement('div');
      conteneurRech.id = 'conteneur-recherche-unique-topbar';
      conteneurRech.className = 'groupe-recherche-icone';
      conteneurRech.innerHTML = `
        <button type="button" id="btn-loupe-unique" class="btn-loupe-seule" aria-label="${tSafeRech('rechercher', 'Rechercher...')}" title="${tSafeRech('rechercher', 'Rechercher...')}">
          <i class="fas fa-magnifying-glass" aria-hidden="true"></i>
        </button>
        <input type="search" id="recherche-globale" class="champ-recherche-retractable" placeholder="${tSafeRech('rechercher', 'Rechercher...')}" />
      `;

      const btn = conteneurRech.querySelector('#btn-loupe-unique');
      const inp = conteneurRech.querySelector('#recherche-globale');

      btn?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        conteneurRech.classList.toggle('ouvert');
        if (conteneurRech.classList.contains('ouvert')) {
          inp?.focus();
        }
      });

      inp?.addEventListener('input', (e) => {
        executerFiltrageRecherche(e.target.value);
      });
    }

    const inpMaj = conteneurRech.querySelector('#recherche-globale');
    const btnMaj = conteneurRech.querySelector('#btn-loupe-unique');
    if (inpMaj) inpMaj.placeholder = tSafeRech('rechercher', 'Rechercher...');
    if (btnMaj) {
      btnMaj.title = tSafeRech('rechercher', 'Rechercher...');
      btnMaj.setAttribute('aria-label', btnMaj.title);
    }

    // 3. Placer l'icône de recherche juste en face (à gauche) du bouton de langue
    const groupeActions = document.getElementById('groupe-actions-topbar') || document.getElementById('ligne-controles-barre-superieure') || barre;
    const btnLangue = document.getElementById('bouton-langue');
    const ancreLangue = btnLangue ? (btnLangue.closest('.ancre-popup-topbar') || btnLangue) : null;

    if (ancreLangue && ancreLangue.parentElement === groupeActions) {
      if (conteneurRech.nextElementSibling !== ancreLangue) {
        groupeActions.insertBefore(conteneurRech, ancreLangue);
      }
    } else if (conteneurRech.parentElement !== groupeActions) {
      groupeActions.prepend(conteneurRech);
    }
  }

  document.addEventListener('click', (e) => {
    const conteneurRech = document.getElementById('conteneur-recherche-unique-topbar');
    const inp = conteneurRech?.querySelector('#recherche-globale');
    if (conteneurRech && !conteneurRech.contains(e.target) && !(inp && inp.value.trim())) {
      conteneurRech.classList.remove('ouvert');
    }
  });

  window.addEventListener('changement-langue', () => setTimeout(imposerIconeRechercheUniqueDevantLangue, 50));
  document.addEventListener('DOMContentLoaded', () => {
    imposerIconeRechercheUniqueDevantLangue();
    setTimeout(imposerIconeRechercheUniqueDevantLangue, 250);
  });
})();

/* === ORDRE EXACT DU MENU LATERAL AVEC ICONES === */
(() => {
  const ORDRE_MENUS_EXACT = [
    { id: 'tableau_de_bord', cle: 'menu_tableau_de_bord', fallback: 'Tableau de bord', fichier: 'tableau_de_bord.html', icone: 'fa-gauge-high' },
    { id: 'utilisateurs', cle: 'menu_utilisateurs', fallback: 'Utilisateurs', fichier: 'utilisateurs.html', icone: 'fa-users' },
    { id: 'demandes_stage', cle: 'menu_demandes_stage', fallback: 'Demandes de stage', fichier: 'demandes_stage.html', icone: 'fa-file-signature' },
    { id: 'documents', cle: 'menu_documents', fallback: 'Documents', fichier: 'documents.html', icone: 'fa-folder-open' },
    { id: 'services', cle: 'menu_services', fallback: 'Services', fichier: 'services.html', icone: 'fa-building' },
    { id: 'stages', cle: 'menu_stages', fallback: 'Stages', fichier: 'stages.html', icone: 'fa-briefcase' },
    { id: 'affectations', cle: 'menu_affectations', fallback: 'Affectations', fichier: 'affectations.html', icone: 'fa-people-arrows' },
    { id: 'mouvements', cle: 'menu_mouvements', fallback: 'Mouvements', fichier: 'mouvements.html', icone: 'fa-right-left' },
    { id: 'activites', cle: 'menu_activites', fallback: 'Activités et tâches', fichier: 'activites.html', icone: 'fa-list-check' },
    { id: 'presences', cle: 'menu_presences', fallback: 'Présences', fichier: 'presences.html', icone: 'fa-calendar-check' },
    { id: 'evaluations', cle: 'menu_evaluations', fallback: 'Évaluations', fichier: 'evaluations.html', icone: 'fa-star' },
    { id: 'notifications', cle: 'notifications', fallback: 'Notifications', fichier: 'notifications.html', icone: 'fa-bell' },
    { id: 'historique', cle: 'menu_historique', fallback: 'Historique', fichier: 'historique.html', icone: 'fa-clock-rotate-left' },
    { id: 'parametres', cle: 'menu_parametres', fallback: 'Paramètres', fichier: 'parametres.html', icone: 'fa-gear' },
    { id: 'mon_profil', cle: 'menu_mon_profil', fallback: 'Mon profil', fichier: 'profil.html', icone: 'fa-id-badge' },
    { id: 'deconnexion', cle: 'deconnexion', fallback: 'Déconnexion', fichier: 'login.html', icone: 'fa-right-from-bracket', estDeconnexion: true }
  ];

  function tradMenu(cle, fallback) {
    if (typeof Trads !== 'undefined' && typeof Trads.t === 'function') {
      const val = Trads.t(cle, fallback);
      if (val && val !== cle) return val;
    }
    return fallback;
  }

  function executerDeconnexion(e) {
    e.preventDefault();
    try {
      if (typeof AuthService !== 'undefined' && typeof AuthService.deconnecter === 'function') {
        AuthService.deconnecter();
      }
      if (typeof Authentification !== 'undefined' && typeof Authentification.deconnecter === 'function') {
        Authentification.deconnecter();
      }
    } catch (_) {}
    ['bbs_jeton', 'bbs_utilisateur', 'token', 'auth_token', 'utilisateur', 'user'].forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    window.location.href = '/pages/login.html';
  }

  function appliquerOrdreSuccessifMenu() {
    const nav = document.getElementById('menu-navigation') || document.querySelector('.barre-laterale nav, aside nav, .sidebar nav');
    if (!nav) return;

    const pageActuelle = (window.location.pathname.split('/').pop() || 'tableau_de_bord.html').replace('.html', '');
    const menusPermis = ORDRE_MENUS_EXACT.filter((m) => {
      if (m.estDeconnexion) return true;
      if (typeof Permissions !== 'undefined' && typeof Permissions.peutAccederPage === 'function') {
        return Permissions.peutAccederPage(m.id);
      }
      return true;
    });

    if (window.NavigationComplete) {
      window.NavigationComplete.MENUS_COMPLETS = menusPermis.filter((m) => !m.estDeconnexion);
    }

    nav.innerHTML = menusPermis.map((item) => {
      const actif = !item.estDeconnexion && pageActuelle === item.id ? 'active actif' : '';
      const texte = tradMenu(item.cle, item.fallback);
      return `
        <a href="${item.fichier}" data-menu-id="${item.id}" class="lien-menu ${actif}">
          <i class="fas ${item.icone}" aria-hidden="true"></i>
          <span>${texte}</span>
        </a>
      `;
    }).join('');

    const lienDeco = nav.querySelector('a[data-menu-id="deconnexion"]');
    if (lienDeco) {
      lienDeco.addEventListener('click', executerDeconnexion);
    }
  }

  window.addEventListener('changement-langue', () => {
    setTimeout(appliquerOrdreSuccessifMenu, 60);
  });

  document.addEventListener('DOMContentLoaded', () => {
    appliquerOrdreSuccessifMenu();
    setTimeout(appliquerOrdreSuccessifMenu, 220);
  });
})();

/* === FORMATER TITRE GAUCHE 2 LIGNES & ICONES DROITE === */
(() => {
  const TITRE_DEUX_LIGNES = "Tableau de bord De Gestion Des Mouvements\nDes Stagiaires Au Sein d'une Institution.";

  function disposerTitreGaucheEtActionsDroite() {
    const barre = document.querySelector('.barre-superieure, header, .topbar');
    if (!barre) return;

    const chemin = (window.location.pathname.split('/').pop() || 'tableau_de_bord.html').replace('.html', '');

    let banniere = document.getElementById('banniere-titre-pleine-largeur');
    if (!banniere) {
      banniere = document.createElement('div');
      banniere.id = 'banniere-titre-pleine-largeur';
    }
    banniere.className = 'banniere-titre-pleine-largeur bloc-titre-gauche-topbar';

    let titreEl = document.getElementById('titre-page');
    if (!titreEl) {
      titreEl = document.createElement('h2');
      titreEl.id = 'titre-page';
    }

    if (chemin === 'tableau_de_bord') {
      titreEl.textContent = TITRE_DEUX_LIGNES;
    } else if (typeof Trads !== 'undefined' && typeof Trads.t === 'function') {
      titreEl.textContent = Trads.t(`menu_${chemin}`, TITRE_DEUX_LIGNES);
    }

    if (titreEl.parentElement !== banniere) {
      banniere.appendChild(titreEl);
    }
    if (barre.firstElementChild !== banniere) {
      barre.prepend(banniere);
    }

    let ligneControles = document.getElementById('ligne-controles-barre-superieure');
    if (!ligneControles) {
      ligneControles = document.createElement('div');
      ligneControles.id = 'ligne-controles-barre-superieure';
      ligneControles.className = 'ligne-controles-barre-superieure';
      barre.appendChild(ligneControles);
    } else if (ligneControles.parentElement !== barre) {
      barre.appendChild(ligneControles);
    }

    let groupeActions = document.getElementById('groupe-actions-topbar');
    if (groupeActions && groupeActions.parentElement !== ligneControles) {
      ligneControles.appendChild(groupeActions);
    }
  }

  window.addEventListener('changement-langue', () => {
    setTimeout(disposerTitreGaucheEtActionsDroite, 50);
  });

  document.addEventListener('DOMContentLoaded', () => {
    disposerTitreGaucheEtActionsDroite();
    setTimeout(disposerTitreGaucheEtActionsDroite, 220);
  });
})();

/* === INJECTION FOOTER COMPLET 2026 === */
(() => {
  function tradF2026(cle, fallback) {
    return (typeof Trads !== 'undefined' && typeof Trads.t === 'function') ? Trads.t(cle, fallback) : fallback;
  }

  function assurerFooterComplet2026() {
    const zonePrincipale = document.querySelector('.zone-principale') || document.getElementById('contenu-principal')?.parentElement || document.body;
    if (!zonePrincipale) return;

    let footer = document.getElementById('footer-institution-2026');
    if (!footer) {
      footer = document.createElement('footer');
      footer.id = 'footer-institution-2026';
      footer.className = 'footer-institution-2026';
      zonePrincipale.appendChild(footer);
    }

    const droitsTexte = tradF2026(
      'footer_2026_droits',
      '© 2026 — Gestion des Mouvements des Stagiaires au Sein d’une Institution. Tous droits réservés.'
    );
    const mentionsTexte = tradF2026('footer_2026_mentions', 'Suivi institutionnel & conformité');

    footer.innerHTML = `
      <div class="footer-2026-gauche">
        <span class="footer-2026-copyright">${droitsTexte}</span>
        <span>${mentionsTexte}</span>
      </div>
      <div class="footer-2026-liens">
        <a href="tableau_de_bord.html"><i class="fas fa-gauge-high" aria-hidden="true"></i><span>${tradF2026('menu_tableau_de_bord', 'Tableau de bord')}</span></a>
        <a href="mouvements.html"><i class="fas fa-right-left" aria-hidden="true"></i><span>${tradF2026('menu_mouvements', 'Mouvements')}</span></a>
        <a href="stages.html"><i class="fas fa-briefcase" aria-hidden="true"></i><span>${tradF2026('menu_stages', 'Stages')}</span></a>
        <a href="parametres.html"><i class="fas fa-gear" aria-hidden="true"></i><span>${tradF2026('menu_parametres', 'Paramètres')}</span></a>
      </div>
      <div class="footer-2026-droite">
        <span class="badge-annee-2026">2026</span>
        <span>v2026.1</span>
      </div>
    `;
  }

  window.addEventListener('changement-langue', () => setTimeout(assurerFooterComplet2026, 60));
  document.addEventListener('DOMContentLoaded', () => {
    assurerFooterComplet2026();
    setTimeout(assurerFooterComplet2026, 220);
  });
})();

if (typeof window !== "undefined" && !window.__alignementGlobalPropreFinal) {
  window.__alignementGlobalPropreFinal = true;

  function appliquerAlignementPropre() {
    const barres = document.querySelectorAll(".barre-superieure, .topbar, .top-bar, .header-principal");
    barres.forEach((barre) => {
      if (!barre || barre.closest(".barre-laterale, aside, .sidebar")) return;
      barre.style.display = "flex";
      barre.style.flexDirection = "row";
      barre.style.alignItems = "center";
      barre.style.flexWrap = "nowrap";
      barre.style.marginTop = "0";
      barre.style.borderRadius = "0";
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      appliquerAlignementPropre();
      setTimeout(appliquerAlignementPropre, 250);
    });
  } else {
    appliquerAlignementPropre();
    setTimeout(appliquerAlignementPropre, 250);
  }
}

if (typeof window !== "undefined" && !window.__supprimerPetitePlaceFinal) {
  window.__supprimerPetitePlaceFinal = true;

  function nettoyerPetitePlaceEtProfil() {
    const barre = document.querySelector(".barre-superieure, .topbar, .top-bar, .header-principal");
    if (barre && !barre.closest(".barre-laterale, aside, .sidebar")) {
      barre.style.marginTop = "0";
      barre.style.marginBottom = "0";
      barre.style.borderRadius = "0";
      barre.style.flexWrap = "nowrap";
      barre.style.alignItems = "center";

      const actions = barre.querySelector(".actions-header, .topbar-actions, .actions-droite");
      if (actions) {
        actions.style.display = "inline-flex";
        actions.style.flexDirection = "row";
        actions.style.alignItems = "center";
        actions.style.flexWrap = "nowrap";
        actions.style.gap = "6px";
      }
    }
for (const d of [0, 150, 450, 1000]) {
    setTimeout(nettoyerPetitePlaceEtProfil, d);
  }
  window.addEventListener("load", nettoyerPetitePlaceEtProfil);
  }
}




if (typeof window !== "undefined" && !window.__declencheurProfilSidebarPropre) {
  window.__declencheurProfilSidebarPropre = true;
  const majProfil = () => {
    
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", majProfil);
  } else {
    majProfil();
  }
  window.addEventListener("load", majProfil);
  window.addEventListener("storage", majProfil);
}


if (typeof window !== "undefined" && !window.__synchroTradsCouleursHote) {
  window.__synchroTradsCouleursHote = true;

  const CLE_COULEURS_ZONES = "bbs_couleurs_zones";

  window.changerLangueHote = function changerLangueHote(langue) {
    const codeLang = String(langue || "fr").toLowerCase().trim() || "fr";
    try {
      localStorage.setItem("langue", codeLang);
      localStorage.setItem("bbs_langue", codeLang);
    } catch (_) {}

    if (window.Trads && typeof window.Trads.definirLangue === "function") {
      window.Trads.definirLangue(codeLang);
    } else {
      document.documentElement.lang = codeLang;
      window.dispatchEvent(new CustomEvent("changement-langue", { detail: { langue: codeLang } }));
    }
  };

  window.appliquerCouleursZones = function appliquerCouleursZones(zonesOuCouleur) {
    let zones = {};
    try {
      zones = JSON.parse(localStorage.getItem(CLE_COULEURS_ZONES) || "{}");
    } catch (_) {
      zones = {};
    }

    if (typeof zonesOuCouleur === "string") {
      zones.principal = zonesOuCouleur;
    } else if (zonesOuCouleur && typeof zonesOuCouleur === "object") {
      zones = Object.assign({}, zones, zonesOuCouleur);
    }

    try {
      localStorage.setItem(CLE_COULEURS_ZONES, JSON.stringify(zones));
    } catch (_) {}

    const root = document.documentElement;
    if (!root) return;

    if (zones.menus) root.style.setProperty("--couleur-menus", zones.menus);
    if (zones.sidebar) {
      root.style.setProperty("--couleur-sidebar", zones.sidebar);
      const sidebar = document.querySelector(".barre-laterale, aside, .sidebar, #barre-laterale");
      if (sidebar) sidebar.style.backgroundColor = zones.sidebar;
    }
    if (zones.topbar) {
      root.style.setProperty("--couleur-topbar", zones.topbar);
      const topbar = document.querySelector(".barre-superieure, header, .topbar, #barre-superieure");
      if (topbar) topbar.style.backgroundColor = zones.topbar;
    }
    if (zones.principal) {
      root.style.setProperty("--couleur-principal", zones.principal);
      const main = document.querySelector("main, .contenu-principal, #contenu-principal");
      if (main) main.style.backgroundColor = zones.principal;
    }

    window.dispatchEvent(new CustomEvent("couleurs:change", { detail: { zones } }));
    
  };

  window.addEventListener("changement-langue", () => {
    
  });

  const appliquerAuDemarrage = () => {
    try {
      const zonesSauvees = JSON.parse(localStorage.getItem(CLE_COULEURS_ZONES) || "{}");
      if (zonesSauvees && Object.keys(zonesSauvees).length > 0) {
        window.appliquerCouleursZones(zonesSauvees);
      }
    } catch (_) {}
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", appliquerAuDemarrage);
  } else {
    appliquerAuDemarrage();
  }
}


if (typeof window !== "undefined" && !window.__topbarLangueSurvolCouleur) {
  window.__topbarLangueSurvolCouleur = true;

  const LANGUES_DISPOS = [
    { code: "fr", label: "FR" },
    { code: "en", label: "EN" },
    { code: "sw", label: "SW" }
  ];

  function activerLangueDepuisTopbar(codeLang) {
    const lang = String(codeLang || "fr").toLowerCase().trim();
    try {
      localStorage.setItem("langue", lang);
      localStorage.setItem("bbs_langue", lang);
    } catch (_) {}

    if (window.Trads && typeof window.Trads.definirLangue === "function") {
      window.Trads.definirLangue(lang);
    } else if (typeof window.changerLangueHote === "function") {
      window.changerLangueHote(lang);
    } else {
      document.documentElement.lang = lang;
      window.dispatchEvent(new CustomEvent("changement-langue", { detail: { langue: lang } }));
    }

    document.querySelectorAll("[data-topbar-lang-btn]").forEach((btn) => {
      const actif = btn.getAttribute("data-topbar-lang-btn") === lang;
      btn.classList.toggle("actif", actif);
      btn.style.fontWeight = actif ? "700" : "500";
      btn.style.opacity = actif ? "1" : "0.8";
    });
  }

  function construireMenuLangueSurvol(conteneur) {
    if (!conteneur || conteneur.dataset.menuFrEnSwPret === "1") return;
    conteneur.dataset.menuFrEnSwPret = "1";
    conteneur.style.position = conteneur.style.position || "relative";
    conteneur.style.display = "inline-flex";
    conteneur.style.alignItems = "center";

    let popup = conteneur.querySelector(".menu-survol-langues-fr-en-sw");
    if (!popup) {
      popup = document.createElement("div");
      popup.className = "menu-survol-langues-fr-en-sw";
      popup.style.cssText = [
        "display:none",
        "position:absolute",
        "top:100%",
        "right:0",
        "margin-top:6px",
        "background:#1e293b",
        "color:#f8fafc",
        "border:1px solid rgba(255,255,255,0.16)",
        "border-radius:8px",
        "padding:4px",
        "gap:4px",
        "flex-direction:column",
        "min-width:68px",
        "z-index:99995",
        "box-shadow:0 8px 20px rgba(0,0,0,0.3)"
      ].join(";");

      const langCourante = (localStorage.getItem("langue") || localStorage.getItem("bbs_langue") || document.documentElement.lang || "fr").toLowerCase();

      LANGUES_DISPOS.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = item.label;
        btn.setAttribute("data-topbar-lang-btn", item.code);
        btn.style.cssText = [
          "border:none",
          "background:" + (langCourante === item.code ? "rgba(255,255,255,0.18)" : "transparent"),
          "color:#f8fafc",
          "padding:6px 10px",
          "border-radius:6px",
          "cursor:pointer",
          "font-size:0.82rem",
          "text-align:center",
          "font-weight:" + (langCourante === item.code ? "700" : "500")
        ].join(";");
        btn.addEventListener("mouseenter", () => {
          btn.style.background = "rgba(255,255,255,0.22)";
        });
        btn.addEventListener("mouseleave", () => {
          const courante = (localStorage.getItem("langue") || localStorage.getItem("bbs_langue") || "fr").toLowerCase();
          btn.style.background = courante === item.code ? "rgba(255,255,255,0.18)" : "transparent";
        });
        btn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          activerLangueDepuisTopbar(item.code);
          popup.style.display = "none";
        });
        popup.appendChild(btn);
      });

      conteneur.appendChild(popup);
    }

    let timerFermeture = null;
    const ouvrir = () => {
      if (timerFermeture) clearTimeout(timerFermeture);
      popup.style.display = "flex";
    };
    const fermer = () => {
      timerFermeture = setTimeout(() => {
        popup.style.display = "none";
      }, 120);
    };

    conteneur.addEventListener("mouseenter", ouvrir);
    conteneur.addEventListener("mouseleave", fermer);
    popup.addEventListener("mouseenter", ouvrir);
    popup.addEventListener("mouseleave", fermer);
  }

  function initialiserControlesTopbar() {
    const topbar = document.querySelector(".barre-superieure, header, .topbar, #barre-superieure, nav.navbar");
    if (!topbar) return;

    const candidatsLangue = topbar.querySelectorAll(
      "[data-selecteur-langue], [data-langue], .selecteur-langue, .btn-langue, #selecteur-langue, #btn-langue, select[id*='lang' i], select[class*='lang' i], button[id*='lang' i], button[class*='lang' i]"
    );

    if (candidatsLangue.length > 0) {
      candidatsLangue.forEach((el) => {
        if (el.tagName === "SELECT") {
          const optionsExistantes = Array.from(el.options).map((o) => o.value.toLowerCase());
          LANGUES_DISPOS.forEach((l) => {
            if (!optionsExistantes.includes(l.code)) {
              const opt = document.createElement("option");
              opt.value = l.code;
              opt.textContent = l.label;
              el.appendChild(opt);
            }
          });
          if (!el.dataset.syncTradsListener) {
            el.dataset.syncTradsListener = "1";
            el.addEventListener("change", () => activerLangueDepuisTopbar(el.value));
          }
          const hote = el.parentElement || el;
          construireMenuLangueSurvol(hote);
        } else {
          construireMenuLangueSurvol(el);
        }
      });
    } else {
      let zoneDroite = topbar.querySelector(".actions-topbar, .topbar-droite, .header-actions, .droite") || topbar;
      let blocLang = document.getElementById("topbar-survol-langue-fr-en-sw");
      if (!blocLang) {
        blocLang = document.createElement("div");
        blocLang.id = "topbar-survol-langue-fr-en-sw";
        blocLang.className = "topbar-langue-hover";
        blocLang.style.cssText = "display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:8px;cursor:pointer;";
        const langActuelle = (localStorage.getItem("langue") || localStorage.getItem("bbs_langue") || "fr").toUpperCase();
        blocLang.innerHTML = '<i class="fa-solid fa-globe"></i><span id="topbar-langue-courante">' + langActuelle + '</span><i class="fa-solid fa-chevron-down" style="font-size:0.75em;"></i>';
        zoneDroite.appendChild(blocLang);
      }
      construireMenuLangueSurvol(blocLang);
    }

    const selecteursCouleur = topbar.querySelectorAll(
      "input[type='color'], [data-couleur], [data-theme], .selecteur-couleur, .btn-couleur, #selecteur-couleur, #btn-couleur, [id*='couleur' i], [class*='couleur' i], [id*='theme' i], [class*='theme' i]"
    );
    selecteursCouleur.forEach((ctrl) => {
      if (ctrl.dataset.syncCouleurTopbar === "1") return;
      ctrl.dataset.syncCouleurTopbar = "1";
      ctrl.addEventListener("input", () => {
        if (typeof window.appliquerCouleursZones === "function") {
          window.appliquerCouleursZones(ctrl.value);
        }
      });
      ctrl.addEventListener("change", () => {
        if (typeof window.appliquerCouleursZones === "function") {
          window.appliquerCouleursZones(ctrl.value);
        }
      });
    });
  }

  window.addEventListener("changement-langue", (ev) => {
    const lang = ((ev && ev.detail && ev.detail.langue) || localStorage.getItem("langue") || "fr").toUpperCase();
    const spanCourant = document.getElementById("topbar-langue-courante");
    if (spanCourant) spanCourant.textContent = lang;
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initialiserControlesTopbar();
      setTimeout(initialiserControlesTopbar, 200);
    });
  } else {
    initialiserControlesTopbar();
    setTimeout(initialiserControlesTopbar, 200);
  }
  window.addEventListener("load", initialiserControlesTopbar);
}


if (typeof window !== "undefined" && !window.__synchroProfilAuthMe) {
  window.__synchroProfilAuthMe = true;
  const verifierProfilComplet = async () => {
    try {
      if (typeof AuthService !== "undefined" && typeof AuthService.chargerProfil === "function") {
        const u = typeof AuthService.obtenirUtilisateur === "function" ? AuthService.obtenirUtilisateur() : null;
        if (!u || (!u.prenom && !u.nom)) {
          await AuthService.chargerProfil();
          
        }
      }
    } catch (_) {}
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", verifierProfilComplet);
  } else {
    verifierProfilComplet();
  }
}


(() => {
  if (typeof document === "undefined") return;
  let st = document.getElementById("style-menu-langues-survol-fixe");
  if (!st) {
    st = document.createElement("style");
    st.id = "style-menu-langues-survol-fixe";
    (document.head || document.documentElement).appendChild(st);
  }
  st.textContent = `
    .selecteur-langue-survol {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;
    }
    .menu-langues-survol {
      display: none;
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      min-width: 190px;
      padding: 6px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.16);
      z-index: 9999;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 4px;
    }
    .selecteur-langue-survol:hover .menu-langues-survol,
    .menu-langues-survol:hover,
    .menu-langues-survol.ouvert,
    .menu-langues-survol.visible {
      display: flex !important;
    }
    .option-langue-survol {
      display: block !important;
      width: 100% !important;
      padding: 8px 12px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: #0f172a;
      font-size: 13px;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
    }
    .option-langue-survol:hover,
    .option-langue-survol.active {
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 600;
    }
  `;
})();


(() => {
  if (typeof document === "undefined" || window.__fixClicMenuLangue) return;
  window.__fixClicMenuLangue = true;

  const LIBELLES_COURTS = { fr: "FR", en: "EN", sw: "SW" };
  const LIBELLES_LONGS = {
    fr: "FR - Français",
    en: "EN - English",
    sw: "SW - Kiswahili"
  };

  function normaliserCodeLangue(val) {
    const v = String(val || "fr").trim().toLowerCase();
    if (v.startsWith("en")) return "en";
    if (v.startsWith("sw")) return "sw";
    return "fr";
  }

  function obtenirLangueActuelle() {
    try {
      if (typeof Trads !== "undefined" && typeof Trads.obtenirLangue === "function") {
        return normaliserCodeLangue(Trads.obtenirLangue());
      }
      if (typeof Trads !== "undefined" && typeof Trads.langueCourante === "function") {
        return normaliserCodeLangue(Trads.langueCourante());
      }
    } catch (_) {}
    return normaliserCodeLangue(localStorage.getItem("langue") || document.documentElement.lang || "fr");
  }

  function synchroniserAffichageBoutonEtMenu(menu, btn) {
    const courante = obtenirLangueActuelle();
    if (btn) {
      const spanTexte = btn.querySelector("span:not(.fa):not(.fas):not(.far)");
      if (spanTexte) {
        spanTexte.textContent = LIBELLES_COURTS[courante];
      } else {
        const icone = btn.querySelector("i, svg");
        if (icone) {
          btn.innerHTML = "";
          btn.appendChild(icone);
          btn.appendChild(document.createTextNode(" " + LIBELLES_COURTS[courante]));
        } else {
          btn.textContent = LIBELLES_COURTS[courante];
        }
      }
    }
    if (menu) {
      menu.querySelectorAll(".option-langue-survol").forEach((opt) => {
        opt.classList.toggle("active", opt.dataset.langue === courante);
      });
    }
  }

  function appliquerChoixLangue(codeLang, menu, btn) {
    const cible = normaliserCodeLangue(codeLang);
    try { localStorage.setItem("langue", cible); } catch (_) {}
    try { document.documentElement.lang = cible; } catch (_) {}

    try {
      if (typeof Trads !== "undefined" && typeof Trads.definirLangue === "function") {
        Trads.definirLangue(cible);
      }
    } catch (_) {}

    try {
      if (typeof Trads !== "undefined" && typeof Trads.appliquerDom === "function") {
        Trads.appliquerDom(document.body);
      }
    } catch (_) {}

    try {
      window.dispatchEvent(new CustomEvent("changement-langue", { detail: { langue: cible } }));
    } catch (_) {}

    synchroniserAffichageBoutonEtMenu(menu, btn);
    if (menu) menu.classList.remove("ouvert", "visible");
  }

  function assurerMenuVerticalSurClic() {
    const btn = document.getElementById("bouton-langue");
    if (!btn) return;

    let wrap = btn.closest(".selecteur-langue-survol");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "selecteur-langue-survol";
      if (btn.parentNode) {
        btn.parentNode.insertBefore(wrap, btn);
      }
      wrap.appendChild(btn);
    }

    let menu = wrap.querySelector(".menu-langues-survol");
    if (!menu) {
      menu = document.createElement("div");
      menu.className = "menu-langues-survol";
      menu.setAttribute("role", "menu");
      wrap.appendChild(menu);
    }

    // S'assurer que les 3 options FR / EN / SW sont presentes et rangees verticalement
    const codes = ["fr", "en", "sw"];
    const existants = Array.from(menu.querySelectorAll(".option-langue-survol"));
    if (existants.length !== 3) {
      menu.innerHTML = "";
      codes.forEach((codeLang) => {
        const opt = document.createElement("button");
        opt.type = "button";
        opt.className = "option-langue-survol";
        opt.dataset.langue = codeLang;
        opt.textContent = LIBELLES_LONGS[codeLang];
        menu.appendChild(opt);
      });
    } else {
      existants.forEach((opt) => {
        const c = normaliserCodeLangue(opt.dataset.langue);
        opt.dataset.langue = c;
        opt.textContent = LIBELLES_LONGS[c];
      });
    }

    if (!btn.dataset.clicLangueLie) {
      btn.dataset.clicLangueLie = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const estOuvert = menu.classList.contains("ouvert");
        document.querySelectorAll(".menu-langues-survol.ouvert").forEach((m) => {
          if (m !== menu) m.classList.remove("ouvert", "visible");
        });
        menu.classList.toggle("ouvert", !estOuvert);
        menu.classList.toggle("visible", !estOuvert);
        synchroniserAffichageBoutonEtMenu(menu, btn);
      }, true);
    }

    if (!menu.dataset.clicOptionLie) {
      menu.dataset.clicOptionLie = "1";
      menu.addEventListener("click", (e) => {
        const opt = e.target.closest(".option-langue-survol");
        if (!opt) return;
        e.preventDefault();
        e.stopPropagation();
        appliquerChoixLangue(opt.dataset.langue, menu, btn);
      }, true);
    }

    synchroniserAffichageBoutonEtMenu(menu, btn);
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".selecteur-langue-survol")) {
      document.querySelectorAll(".menu-langues-survol.ouvert").forEach((m) => {
        m.classList.remove("ouvert", "visible");
      });
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      assurerMenuVerticalSurClic();
      setTimeout(assurerMenuVerticalSurClic, 200);
    });
  } else {
    assurerMenuVerticalSurClic();
    setTimeout(assurerMenuVerticalSurClic, 200);
  }

  window.addEventListener("changement-langue", () => {
    const btn = document.getElementById("bouton-langue");
    const menu = document.querySelector(".menu-langues-survol");
    synchroniserAffichageBoutonEtMenu(menu, btn);
  });
})();


(() => {
  if (typeof document === "undefined" || window.__fixClicBoutonNotifications) return;
  window.__fixClicBoutonNotifications = true;

  const versPageNotif = true;

  function allerVersNotifications(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const fichierCourant = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (versPageNotif && fichierCourant !== "notifications.html") {
      const cibleHref = window.location.pathname.includes("/pages/")
        ? "notifications.html"
        : "/pages/notifications.html";
      window.location.href = cibleHref;
      return;
    }
    if (typeof Navigation !== "undefined" && typeof Navigation.naviguerVers === "function") {
      Navigation.naviguerVers("notifications");
    }
  }

  function lierBoutonNotifications() {
    const btn = document.getElementById("bouton-notifications")
      || document.querySelector("[data-action='notifications'], [href*='notifications']");
    if (!btn) return;
    if (btn.tagName === "A" && versPageNotif && !btn.getAttribute("href")) {
      btn.setAttribute("href", window.location.pathname.includes("/pages/") ? "notifications.html" : "/pages/notifications.html");
    }
    if (!btn.dataset.notifLie) {
      btn.dataset.notifLie = "1";
      btn.addEventListener("click", allerVersNotifications, true);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      lierBoutonNotifications();
      setTimeout(lierBoutonNotifications, 200);
    });
  } else {
    lierBoutonNotifications();
    setTimeout(lierBoutonNotifications, 200);
  }
})();


(() => {
  if (typeof window === "undefined" || window.__badgeNonLuesTempsReel) return;
  window.__badgeNonLuesTempsReel = true;

  function estNotificationNonLue(n) {
    if (!n || typeof n !== "object") return false;
    if (typeof n.lu === "boolean") return !n.lu;
    if (typeof n.lu === "number") return n.lu === 0;
    if (typeof n.lu === "string") {
      const v = n.lu.trim().toLowerCase();
      if (v === "1" || v === "true" || v === "lu" || v === "read") return false;
      if (v === "0" || v === "false" || v === "" || v === "non_lu" || v === "unread") return true;
    }
    if (typeof n.statut === "string") {
      const s = n.statut.trim().toLowerCase();
      if (s === "lu" || s === "lue" || s === "read") return false;
      if (s === "non_lu" || s === "non_lue" || s === "unread") return true;
    }
    return !Boolean(Number(n.lu));
  }

  function appliquerCompteurNonLues(nb) {
    const count = Math.max(0, Number(nb) || 0);
    const badge = document.getElementById("compteur-notifications");
    if (badge) {
      badge.textContent = String(count);
      badge.style.display = count > 0 ? "inline-flex" : "none";
    }
    const btn = document.getElementById("bouton-notifications");
    if (btn) {
      let badgeSecours = btn.querySelector("#compteur-notifications, .badge-notifications, .notif-badge-count");
      if (!badgeSecours && count > 0) {
        badgeSecours = document.createElement("span");
        badgeSecours.className = "notif-badge-count";
        badgeSecours.style.cssText = "margin-left:4px;padding:1px 6px;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;font-weight:700;line-height:1.2;";
        btn.appendChild(badgeSecours);
      }
      if (badgeSecours && badgeSecours.id !== "compteur-notifications") {
        badgeSecours.textContent = String(count);
        badgeSecours.style.display = count > 0 ? "inline-flex" : "none";
      }
    }
    if (window.PageHote && typeof window.PageHote.mettreAJourBadgeNotifications === "function") {
      try { window.PageHote.mettreAJourBadgeNotifications(count); } catch (_) {}
    }
  }

  function compterEtAfficherDepuisListe(liste) {
    if (!Array.isArray(liste)) return;
    const nonLues = liste.filter(estNotificationNonLue).length;
    appliquerCompteurNonLues(nonLues);
  }

  async function actualiserBadgeDepuisApi() {
    if (typeof document !== "undefined" && document.hidden) return;
    try {
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        const rep = await ApiClient.requete("/notifications").catch(() => null);
        const raw = Array.isArray(rep) ? rep : (rep && Array.isArray(rep.notifications) ? rep.notifications : (rep && Array.isArray(rep.data) ? rep.data : null));
        if (raw) {
          compterEtAfficherDepuisListe(raw);
          return;
        }
      }
      if (typeof cacheNotifs !== "undefined" && Array.isArray(cacheNotifs)) {
        compterEtAfficherDepuisListe(cacheNotifs);
      }
    } catch (_) {}
  }

  window.addEventListener("notifications:mise-a-jour", (ev) => {
    const detail = ev && ev.detail;
    if (detail && typeof detail.nonLues === "number") {
      appliquerCompteurNonLues(detail.nonLues);
    } else if (detail && Array.isArray(detail.notifications)) {
      compterEtAfficherDepuisListe(detail.notifications);
    } else if (typeof cacheNotifs !== "undefined" && Array.isArray(cacheNotifs)) {
      compterEtAfficherDepuisListe(cacheNotifs);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) actualiserBadgeDepuisApi();
  });

  window.addEventListener("focus", actualiserBadgeDepuisApi);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(actualiserBadgeDepuisApi, 250);
      setInterval(actualiserBadgeDepuisApi, 5000);
    });
  } else {
    setTimeout(actualiserBadgeDepuisApi, 250);
    setInterval(actualiserBadgeDepuisApi, 5000);
  }
})();

// === SYNCHRONISATION GLOBALE PARAMETRES & TRADUCTIONS (HOTE) ===
(() => {
  try {
    const CLE_ETAT = "bbs_parametres_ui_etat_v1";
    const PALETTES_HOTE = {
      bleu: { primaire: "#2563eb", fonce: "#1d4ed8", doux: "rgba(37, 99, 235, 0.12)" },
      vert: { primaire: "#16a34a", fonce: "#15803d", doux: "rgba(22, 163, 74, 0.12)" },
      violet: { primaire: "#7c3aed", fonce: "#6d28d9", doux: "rgba(124, 58, 237, 0.12)" },
      ambre: { primaire: "#d97706", fonce: "#b45309", doux: "rgba(217, 119, 6, 0.12)" }
    };

    function lireEtatHote() {
      try {
        const brut = localStorage.getItem(CLE_ETAT);
        return brut ? JSON.parse(brut) : {};
      } catch (_) {
        return {};
      }
    }

    function appliquerPreferencesGlobalesHote() {
      try {
        const etat = lireEtatHote();
        const root = document.documentElement;
        if (!root) return;

        const cleTheme = etat.themeDefaut || localStorage.getItem("bbs_theme_couleur") || "bleu";
        const pal = PALETTES_HOTE[cleTheme] || PALETTES_HOTE.bleu;
        root.style.setProperty("--primaire", pal.primaire);
        root.style.setProperty("--primaire-fonce", pal.fonce);
        root.style.setProperty("--primaire-doux", pal.doux);
        root.style.setProperty("--bouton-principal-bg", pal.primaire);
        root.style.setProperty("--menu-actif-bg", pal.primaire);

        const modeBrut = etat.modeAffichage || localStorage.getItem("bbs_theme_mode") || "clair";
        const estSombre = String(modeBrut).toLowerCase() === "sombre";
        const modeVal = estSombre ? "sombre" : "clair";
        root.setAttribute("data-theme", modeVal);
        root.classList.toggle("theme-sombre", estSombre);
        if (document.body) {
          document.body.setAttribute("data-theme", modeVal);
          document.body.classList.toggle("theme-sombre", estSombre);
        }

        const langBrut = etat.langueDefaut || localStorage.getItem("bbs_langue") || localStorage.getItem("langue") || "fr";
        const langVal = ["fr", "en", "sw"].includes(String(langBrut).toLowerCase()) ? String(langBrut).toLowerCase() : "fr";
        root.setAttribute("lang", langVal);

        if (typeof window.appliquerTraductionsGlobales === "function") {
          window.appliquerTraductionsGlobales(langVal);
        } else if (window.Trads && typeof window.Trads.appliquer === "function") {
          window.Trads.appliquer(langVal);
        }
      } catch (_) {}
    }

    window.appliquerPreferencesGlobalesHote = appliquerPreferencesGlobalesHote;

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", appliquerPreferencesGlobalesHote);
    } else {
      appliquerPreferencesGlobalesHote();
    }

    window.addEventListener("storage", (ev) => {
      try {
        if (!ev || ev.key === CLE_ETAT || ev.key === "bbs_langue" || ev.key === "langue" || ev.key === "bbs_theme_mode") {
          appliquerPreferencesGlobalesHote();
        }
      } catch (_) {}
    });

    window.addEventListener("bbs-preferences-maj", appliquerPreferencesGlobalesHote);
  } catch (_) {}
})();

// === PROPAGATION COULEURS ZONES SUR TOUTES LES PAGES (HOTE) ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS_ZONES = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };

    function appliquerZonesHote() {
      try {
        if (typeof window.appliquerCouleursZonesDOM === "function") {
          window.appliquerCouleursZonesDOM();
          return;
        }
        let cfg = { ...DEFAUTS_ZONES };
        try {
          const brut = localStorage.getItem(CLE_ZONES);
          if (brut) cfg = { ...cfg, ...JSON.parse(brut) };
        } catch (_) {}

        const root = document.documentElement;
        if (root) {
          root.style.setProperty("--menu-actif-bg", cfg.menus);
          root.style.setProperty("--sidebar-bg", cfg.barreLaterale);
          root.style.setProperty("--topbar-bg", cfg.fondBarreSuperieure);
          root.style.setProperty("--fond-page", cfg.fondPrincipal);
        }

        document.querySelectorAll(".barre-laterale, .sidebar").forEach((el) => {
          try { el.style.backgroundColor = cfg.barreLaterale; } catch (_) {}
        });
        document.querySelectorAll(".barre-superieure, .topbar").forEach((el) => {
          try { el.style.backgroundColor = cfg.fondBarreSuperieure; } catch (_) {}
        });
        document.querySelectorAll("#contenu-principal, .contenu-principal, main").forEach((el) => {
          try { el.style.backgroundColor = cfg.fondPrincipal; } catch (_) {}
        });
        document.querySelectorAll(".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active").forEach((el) => {
          try { el.style.backgroundColor = cfg.menus; } catch (_) {}
        });
      } catch (_) {}
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(appliquerZonesHote, 50));
    } else {
      setTimeout(appliquerZonesHote, 50);
    }

    window.addEventListener("load", () => setTimeout(appliquerZonesHote, 100));
    window.addEventListener("storage", (e) => {
      if (!e || e.key === CLE_ZONES) appliquerZonesHote();
    });
    window.addEventListener("bbs-zones-couleurs-maj", appliquerZonesHote);
  } catch (_) {}
})();
// === ECOUTE DIRECTE DES CHANGEMENTS DE ZONES DANS PAGE_HOTE ===
(() => {
  try {
    let verrouHote = false;

    const syncDirecte = (ev) => {
      if (verrouHote) return;
      if (ev && ev.detail && ev.detail._source === "hote") return;
      verrouHote = true;
      try {
        if (typeof window.appliquerZonesDirectement === "function") {
          window.appliquerZonesDirectement(null, { silencieux: true });
        }
      } catch (_) {}
      finally {
        setTimeout(() => { verrouHote = false; }, 20);
      }
    };

    window.addEventListener("bbs-zones-couleurs-maj", syncDirecte);
    window.addEventListener("storage", (e) => {
      if (!e || e.key === "bbs_couleurs_zones_v1") syncDirecte(e);
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(syncDirecte, 30));
    } else {
      setTimeout(syncDirecte, 30);
    }
  } catch (_) {}
})();

// === SYNCHRONISATION ZONES DE COULEUR SUR TOUTES LES PAGES (SANS BOUCLE) ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS_ZONES = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };
    let verrouHote = false;

    function appliquerDepuisHote() {
      if (verrouHote) return;
      verrouHote = true;
      try {
        let cfg = { ...DEFAUTS_ZONES };
        try {
          const brut = localStorage.getItem(CLE_ZONES);
          if (brut) cfg = { ...cfg, ...JSON.parse(brut) };
        } catch (_) {}

        const root = document.documentElement;
        if (root) {
          root.style.setProperty("--couleur-menus", cfg.menus);
          root.style.setProperty("--menu-actif-bg", cfg.menus);
          root.style.setProperty("--couleur-barre-laterale", cfg.barreLaterale);
          root.style.setProperty("--sidebar-bg", cfg.barreLaterale);
          root.style.setProperty("--couleur-fond-barre-superieure", cfg.fondBarreSuperieure);
          root.style.setProperty("--topbar-bg", cfg.fondBarreSuperieure);
          root.style.setProperty("--couleur-fond-principal", cfg.fondPrincipal);
          root.style.setProperty("--fond-page", cfg.fondPrincipal);
        }

        document.querySelectorAll(".barre-laterale, .sidebar").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.barreLaterale, "important");
            el.style.setProperty("background-color", cfg.barreLaterale, "important");
          } catch (_) {}
        });
        document.querySelectorAll(".barre-superieure, .topbar").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.fondBarreSuperieure, "important");
            el.style.setProperty("background-color", cfg.fondBarreSuperieure, "important");
          } catch (_) {}
        });
        document.querySelectorAll("#contenu-principal, .contenu-principal, main").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.fondPrincipal, "important");
            el.style.setProperty("background-color", cfg.fondPrincipal, "important");
          } catch (_) {}
        });
        document.querySelectorAll(".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.menus, "important");
            el.style.setProperty("background-color", cfg.menus, "important");
          } catch (_) {}
        });
      } catch (_) {}
      finally {
        setTimeout(() => { verrouHote = false; }, 20);
      }
    }

    window.addEventListener("bbs-zones-couleurs-maj", appliquerDepuisHote);
    window.addEventListener("storage", (e) => {
      if (!e || e.key === CLE_ZONES) appliquerDepuisHote();
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(appliquerDepuisHote, 40));
    } else {
      setTimeout(appliquerDepuisHote, 40);
    }
  } catch (_) {}
})();

// === SYNCHRONISATION ZONES DE COULEUR SUR TOUTES LES PAGES ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };
    let verrouHote = false;

    function syncZonesHote() {
      if (verrouHote) return;
      verrouHote = true;
      try {
        let cfg = { ...DEFAUTS };
        try {
          const brut = localStorage.getItem(CLE_ZONES);
          if (brut) cfg = { ...cfg, ...JSON.parse(brut) };
        } catch (_) {}

        const root = document.documentElement;
        if (root) {
          root.style.setProperty("--couleur-menus", cfg.menus);
          root.style.setProperty("--menu-actif-bg", cfg.menus);
          root.style.setProperty("--couleur-barre-laterale", cfg.barreLaterale);
          root.style.setProperty("--sidebar-bg", cfg.barreLaterale);
          root.style.setProperty("--couleur-fond-barre-superieure", cfg.fondBarreSuperieure);
          root.style.setProperty("--topbar-bg", cfg.fondBarreSuperieure);
          root.style.setProperty("--couleur-fond-principal", cfg.fondPrincipal);
          root.style.setProperty("--fond-page", cfg.fondPrincipal);
        }

        document.querySelectorAll(".barre-laterale, .sidebar").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.barreLaterale, "important");
            el.style.setProperty("background-color", cfg.barreLaterale, "important");
          } catch (_) {}
        });
        document.querySelectorAll(".barre-superieure, .topbar").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.fondBarreSuperieure, "important");
            el.style.setProperty("background-color", cfg.fondBarreSuperieure, "important");
          } catch (_) {}
        });
        document.querySelectorAll("#contenu-principal, .contenu-principal, main").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.fondPrincipal, "important");
            el.style.setProperty("background-color", cfg.fondPrincipal, "important");
          } catch (_) {}
        });
        document.querySelectorAll(".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.menus, "important");
            el.style.setProperty("background-color", cfg.menus, "important");
          } catch (_) {}
        });
      } catch (_) {}
      finally {
        setTimeout(() => { verrouHote = false; }, 20);
      }
    }

    window.addEventListener("bbs-zones-couleurs-maj", syncZonesHote);
    window.addEventListener("storage", (e) => {
      if (!e || e.key === CLE_ZONES) syncZonesHote();
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(syncZonesHote, 40));
    } else {
      setTimeout(syncZonesHote, 40);
    }
  } catch (_) {}
})();
// === APPLICATION DIRECTE 4 ZONES DANS PAGE_HOTE (SANS BOUCLE) ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS_HOTE = {
      menus: "#5e645e",
      barreLaterale: "#b13e3e",
      fondBarreSuperieure: "#19942e",
      fondPrincipal: "#f1f5f9"
    };
    let verrou = false;

    function appliquerHote4Zones() {
      if (verrou) return;
      verrou = true;
      try {
        let cfg = { ...DEFAUTS_HOTE };
        try {
          const brut = localStorage.getItem(CLE_ZONES);
          if (brut) cfg = { ...cfg, ...JSON.parse(brut) };
        } catch (_) {}

        const root = document.documentElement;
        if (root) {
          root.style.setProperty("--couleur-menus", cfg.menus);
          root.style.setProperty("--menu-actif-bg", cfg.menus);
          root.style.setProperty("--couleur-barre-laterale", cfg.barreLaterale);
          root.style.setProperty("--sidebar-bg", cfg.barreLaterale);
          root.style.setProperty("--couleur-fond-barre-superieure", cfg.fondBarreSuperieure);
          root.style.setProperty("--topbar-bg", cfg.fondBarreSuperieure);
          root.style.setProperty("--couleur-fond-principal", cfg.fondPrincipal);
          root.style.setProperty("--fond-page", cfg.fondPrincipal);
        }

        document.querySelectorAll(".barre-laterale, .sidebar, aside.sidebar").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.barreLaterale, "important");
            el.style.setProperty("background-color", cfg.barreLaterale, "important");
          } catch (_) {}
        });

        document.querySelectorAll(".barre-superieure, .topbar, header.topbar").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.fondBarreSuperieure, "important");
            el.style.setProperty("background-color", cfg.fondBarreSuperieure, "important");
          } catch (_) {}
        });

        document.querySelectorAll("#contenu-principal, .contenu-principal, main").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.fondPrincipal, "important");
            el.style.setProperty("background-color", cfg.fondPrincipal, "important");
          } catch (_) {}
        });

        document.querySelectorAll(".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active").forEach((el) => {
          try {
            el.style.setProperty("background", cfg.menus, "important");
            el.style.setProperty("background-color", cfg.menus, "important");
          } catch (_) {}
        });
      } catch (_) {}
      finally {
        setTimeout(() => { verrou = false; }, 20);
      }
    }

    window.addEventListener("bbs-zones-couleurs-maj", appliquerHote4Zones);
    window.addEventListener("storage", (e) => {
      if (!e || e.key === CLE_ZONES) appliquerHote4Zones();
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(appliquerHote4Zones, 50));
    } else {
      setTimeout(appliquerHote4Zones, 50);
    }
  } catch (_) {}
})();

// === SYNCHRONISATION PHOTO DE PROFIL SUR PAGE_HOTE ===
(() => {
  try {
    const CLE_PHOTO = "bbs_photo_profil";
    function appliquerPhotoHote() {
      try {
        const photo = String(localStorage.getItem(CLE_PHOTO) || "").trim();
        document.querySelectorAll(".barre-laterale .avatar-sidebar-img, .sidebar .avatar-sidebar-img, aside .avatar-sidebar-img").forEach((img) => {
          try {
            if (photo) {
              img.src = photo;
              img.style.display = "block";
              if (img.nextElementSibling && img.nextElementSibling.classList && img.nextElementSibling.classList.contains("avatar-sidebar-initiales")) {
                img.nextElementSibling.style.display = "none";
              }
            } else {
              img.removeAttribute("src");
              img.style.display = "none";
              if (img.nextElementSibling && img.nextElementSibling.classList && img.nextElementSibling.classList.contains("avatar-sidebar-initiales")) {
                img.nextElementSibling.style.display = "flex";
              }
            }
          } catch (_) {}
        });
      } catch (_) {}
    }

    window.addEventListener("bbs-photo-profil-maj", appliquerPhotoHote);
    window.addEventListener("storage", (e) => {
      if (!e || e.key === CLE_PHOTO) appliquerPhotoHote();
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(appliquerPhotoHote, 60));
    } else {
      setTimeout(appliquerPhotoHote, 60);
    }
  } catch (_) {}
})();
