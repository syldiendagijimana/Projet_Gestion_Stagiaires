const BarreLaterale = (() => {
  const ICONES = {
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
    mon_profil: 'fa-id-badge',
    inscription: 'fa-user-plus'
  };

  function attacherDeconnexion() {
    const btnDeconnexion = document.getElementById('bouton-deconnexion');
    if (!btnDeconnexion || btnDeconnexion.dataset.lieDeconnexion === '1') return;
    btnDeconnexion.dataset.lieDeconnexion = '1';

    btnDeconnexion.addEventListener('click', (ev) => {
      ev.preventDefault();
      try {
        if (typeof AuthService !== 'undefined' && typeof AuthService.deconnecter === 'function') {
          AuthService.deconnecter();
        } else if (typeof ApiClient !== 'undefined' && typeof ApiClient.definirJeton === 'function') {
          ApiClient.definirJeton(null);
          localStorage.removeItem('bbs_utilisateur');
        }

      window.location.href = '/pages/login.html';
    } catch (_) {}
      });
  }

  
  function lireUtilisateurDepuisLocalStorage() {
    const clesCandidates = [
      "bbs_utilisateur",
      "utilisateur",
      "user",
      "bbs_profil_utilisateur",
      "profil_utilisateur",
      "profil"
    ];
        for (const cle of clesCandidates) {
      try {
        const brut = localStorage.getItem(cle);
        if (!brut) continue;
        const parsed = JSON.parse(brut);
        const u = parsed && (parsed.utilisateur || parsed.user || parsed.profil || parsed.data || parsed);
        if (u && typeof u === "object" && (u.nom || u.prenom || u.email || u.role)) {
          return u;
        }
      } catch (_) {}
    }
    return null;
  }

  

  
  
  function formaterIdentiteProfil(user) {
    const candidats = [];
    const empiler = (obj) => {
      if (!obj || typeof obj !== "object" || candidats.includes(obj)) return;
      candidats.push(obj);
      for (const k of ["utilisateur", "user", "profil", "data", "donnees", "stagiaire", "candidat", "encadreur", "compte", "membre"]) {
        if (obj[k] && typeof obj[k] === "object") candidats.push(obj[k]);
      }
    };
    empiler(user);

    let prenom = "";
    let nom = "";
    let nomCompletBrut = "";
    let email = "";
    let telephone = "";
    let ville = "";
    let role = "";
    let photo = "";

    for (const c of candidats) {
      if (!prenom) prenom = String(c.prenom || c.candidat_prenom || c.prenoms || c.firstName || c.first_name || "").trim();
      if (!nom) nom = String(c.nom || c.candidat_nom || c.postnom || c.lastName || c.last_name || "").trim();
      if (!nomCompletBrut) nomCompletBrut = String(c.nom_complet || c.nomComplet || c.fullName || c.name || "").trim();
      if (!email) email = String(c.email || c.candidat_email || c.courriel || c.mail || c.identifiant || "").trim();
      if (!telephone) telephone = String(c.telephone || c.tel || c.phone || c.numero_telephone || "").trim();
      if (!ville) ville = String(c.ville || c.commune || c.province || c.adresse || "").trim();
      if (!role) role = String(c.role || c.role_libelle || c.profil_libelle || c.type_utilisateur || "").trim();
      if (!photo) photo = String(c.photo || c.photo_profil || c.photoProfil || c.avatar || c.photoUrl || c.photo_url || "").trim();
    }

    if (!prenom && !nom && nomCompletBrut && !nomCompletBrut.includes("@")) {
      const parts = nomCompletBrut.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        prenom = parts[0];
        nom = parts.slice(1).join(" ");
      } else if (parts.length === 1) {
        nom = parts[0];
      }
    }

    if (!role) role = "Utilisateur";
    if (!photo && typeof trouverPhotoUtilisateurLocal === "function") {
      try { photo = String(trouverPhotoUtilisateurLocal(user) || "").trim(); } catch (_) {}
    }
    if (!photo) {
      try { photo = String(localStorage.getItem("bbs_photo_profil") || "").trim(); } catch (_) {}
    }

    const nomComplet = [prenom, nom].filter(Boolean).join(" ").trim() || nomCompletBrut || email || role;
    const initiales = (prenom || nom)
      ? [prenom.charAt(0) || "", nom.charAt(0) || ""].join("").toUpperCase()
      : nomComplet.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "U";

    const sousTitre = email || [telephone, ville].filter(Boolean).join(" · ") || role;

    return { prenom, nom, nomComplet, email, telephone, ville, role, sousTitre, initiales, photo };
  }

  function enregistrerPhotoProfilLocale(user, dataUrl) {
    if (!dataUrl) return;
    try {
      localStorage.setItem("bbs_photo_profil", dataUrl);
      const u = (user && (user.utilisateur || user.user || user.profil || user.data)) || user || {};
      const idActeur = u.id_utilisateur ?? u.id ?? "";
      if (idActeur !== "") {
        localStorage.setItem("bbs_photo_utilisateur_" + idActeur, dataUrl);
      }
      const clesUser = ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur", "profil_utilisateur"];
      for (const cle of clesUser) {
        const brut = localStorage.getItem(cle);
        if (!brut) continue;
        try {
          const parsed = JSON.parse(brut);
          const cible = parsed && (parsed.utilisateur || parsed.user || parsed.profil || parsed.data || parsed);
          if (cible && typeof cible === "object") {
            cible.photo = dataUrl;
            localStorage.setItem(cle, JSON.stringify(parsed));
          }
        } catch (_) {}
      }
      if (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function") {
        const courant = AuthService.obtenirUtilisateur();
        if (courant && typeof courant === "object") {
          const cibleAuth = courant.utilisateur || courant.user || courant.profil || courant.data || courant;
          if (cibleAuth && typeof cibleAuth === "object") {
            cibleAuth.photo = dataUrl;
          }
        }
      }
    } catch (_) {}
  }

  function lireFichierEnDataUrl(fichier, callback) {
    if (!fichier) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const maxTaille = 320;
        let largeur = img.width || maxTaille;
        let hauteur = img.height || maxTaille;
        if (largeur > hauteur && largeur > maxTaille) {
          hauteur = Math.round((hauteur * maxTaille) / largeur);
          largeur = maxTaille;
        } else if (hauteur >= largeur && hauteur > maxTaille) {
          largeur = Math.round((largeur * maxTaille) / hauteur);
          hauteur = maxTaille;
        }
        const canvas = document.createElement("canvas");
        canvas.width = largeur;
        canvas.height = hauteur;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, largeur, hauteur);
        callback(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = function () {
        callback(String(ev.target && ev.target.result || ""));
      };
      img.src = String(ev.target && ev.target.result || "");
    };
    reader.readAsDataURL(fichier);
  }

  window.ouvrirSelecteurPhotoProfil = function ouvrirSelecteurPhotoProfil(ancrageEl, rawUser) {
    const existant = document.getElementById("menu-choix-photo-profil");
    if (existant) existant.remove();

    const menu = document.createElement("div");
    menu.id = "menu-choix-photo-profil";
    menu.style.cssText = "position:fixed;z-index:9999;background:#1e293b;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:6px;box-shadow:0 10px 25px rgba(0,0,0,0.35);display:flex;flex-direction:column;gap:4px;min-width:160px;";

    const rect = ancrageEl && typeof ancrageEl.getBoundingClientRect === "function" ? ancrageEl.getBoundingClientRect() : null;
    menu.style.left = (rect ? Math.max(12, rect.left) : 24) + "px";
    menu.style.top = (rect ? Math.min(window.innerHeight - 100, rect.bottom + 6) : 90) + "px";

    const ouvrirGalerie = () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = () => {
        const f = input.files && input.files[0];
        if (!f) return;
        lireFichierEnDataUrl(f, (dataUrl) => {
          enregistrerPhotoProfilLocale(rawUser, dataUrl);
          if (typeof window.rafraichirProfilBarreLaterale === "function") {
            window.rafraichirProfilBarreLaterale();
          }
        });
      };
      input.click();
    };

    const ouvrirCamera = () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        ouvrirGalerie();
        return;
      }
      const modale = document.createElement("div");
      modale.id = "modale-camera-profil-sidebar";
      modale.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;padding:16px;";
      modale.innerHTML = '<div style="background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,0.15);border-radius:14px;padding:16px;max-width:360px;width:100%;display:flex;flex-direction:column;gap:12px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;"><span>Caméra</span><button type="button" id="fermer-cam-sidebar" style="background:none;border:none;color:#cbd5e1;font-size:18px;cursor:pointer;">&times;</button></div>' +
        '<video id="video-cam-sidebar" autoplay playsinline style="width:100%;border-radius:10px;background:#000;max-height:240px;object-fit:cover;"></video>' +
        '<button type="button" id="capturer-cam-sidebar" style="padding:9px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:600;cursor:pointer;">Capturer la photo</button>' +
        '</div>';
      document.body.appendChild(modale);

      let flux = null;
      const nettoyer = () => {
        if (flux && flux.getTracks) flux.getTracks().forEach((t) => t.stop());
        modale.remove();
      };

      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
        .then((stream) => {
          flux = stream;
          const vid = modale.querySelector("#video-cam-sidebar");
          if (vid) vid.srcObject = stream;
        })
        .catch(() => {
          nettoyer();
          ouvrirGalerie();
        });

      modale.querySelector("#fermer-cam-sidebar").onclick = nettoyer;
      modale.querySelector("#capturer-cam-sidebar").onclick = () => {
        const vid = modale.querySelector("#video-cam-sidebar");
        if (vid) {
          const c = document.createElement("canvas");
          c.width = vid.videoWidth || 320;
          c.height = vid.videoHeight || 240;
          c.getContext("2d").drawImage(vid, 0, 0, c.width, c.height);
          enregistrerPhotoProfilLocale(rawUser, c.toDataURL("image/jpeg", 0.85));
          if (typeof window.rafraichirProfilBarreLaterale === "function") {
            window.rafraichirProfilBarreLaterale();
          }
        }
        nettoyer();
      };
    };

    const creerOption = (libelle, icone, action) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.cssText = "display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:none;border-radius:7px;background:transparent;color:inherit;font-size:13px;cursor:pointer;text-align:left;";
      btn.onmouseenter = () => { btn.style.background = "rgba(255,255,255,0.1)"; };
      btn.onmouseleave = () => { btn.style.background = "transparent"; };
      btn.innerHTML = '<i class="' + icone + '"></i><span>' + libelle + '</span>';
      btn.onclick = (e) => {
        e.stopPropagation();
        menu.remove();
        action();
      };
      return btn;
    };

    menu.appendChild(creerOption("Caméra", "fa-solid fa-camera", ouvrirCamera));
    menu.appendChild(creerOption("Galerie", "fa-solid fa-images", ouvrirGalerie));
    document.body.appendChild(menu);

    const fermerAuClicExterieur = (ev) => {
      if (!menu.contains(ev.target) && (!ancrageEl || !ancrageEl.contains(ev.target))) {
        menu.remove();
        document.removeEventListener("click", fermerAuClicExterieur);
      }
    };
    setTimeout(() => document.addEventListener("click", fermerAuClicExterieur), 0);
  };

  window.rafraichirProfilBarreLaterale = function rafraichirProfilBarreLaterale() {
    const sidebar = document.querySelector("aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar, [class*='barre-laterale'], [class*='sidebar']");
if (sidebar) {
    const rawUser = (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function"
      ? AuthService.obtenirUtilisateur()
      : null) || (typeof lireUtilisateurDepuisLocalStorage === "function" ? lireUtilisateurDepuisLocalStorage() : null);

    const identite = formaterIdentiteProfil(rawUser);
    const { nomComplet, role, sousTitre, initiales, photo } = identite;

    const esc = (typeof Formatage !== "undefined" && typeof Formatage.echapper === "function")
      ? Formatage.echapper
      : (v) => String(v || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

    let carte = document.getElementById("carte-profil-sidebar");
    if (!carte) {
      carte = document.createElement("div");
      carte.id = "carte-profil-sidebar";
      carte.className = "carte-profil-sidebar";
      const nav = sidebar.querySelector("#menu-navigation, nav");
      if (nav) {
        sidebar.insertBefore(carte, nav);
      } else {
        sidebar.prepend(carte);
      }
    }

    const avatarVisuel = photo
      ? '<img src="' + esc(photo) + '" alt="' + esc(nomComplet) + '" class="avatar-sidebar-img" style="width:40px;height:40px;border-radius:50%;object-fit:cover;display:block;" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27flex\x27;" /><span class="avatar-sidebar-initiales" style="display:none;width:40px;height:40px;border-radius:50%;align-items:center;justify-content:center;font-weight:700;background:#22c55e;color:#052e16;">' + esc(initiales) + '</span>'
      : '<span class="avatar-sidebar-initiales" style="display:flex;width:40px;height:40px;border-radius:50%;align-items:center;justify-content:center;font-weight:700;background:#22c55e;color:#052e16;">' + esc(initiales) + '</span>';

    carte.style.cssText = "display:flex;align-items:center;gap:10px;padding:12px;margin:10px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);";
    carte.innerHTML =
      '<button type="button" id="btn-photo-profil-sidebar" title="Changer la photo" style="position:relative;width:40px;height:40px;border-radius:50%;border:none;padding:0;background:transparent;cursor:pointer;flex-shrink:0;">' +
        avatarVisuel +
        '<span style="position:absolute;right:-2px;bottom:-2px;width:16px;height:16px;border-radius:50%;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:9px;border:1px solid rgba(255,255,255,0.25);"><i class="fa-solid fa-camera"></i></span>' +
      '</button>' +
      '<div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;">' +
        '<div id="nom-utilisateur-sidebar" style="font-size:13.5px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(nomComplet) + '</div>' +
        '<div id="sous-titre-utilisateur-sidebar" style="font-size:11.5px;color:rgba(255,255,255,0.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sousTitre) + '</div>' +
        '<div id="role-utilisateur-sidebar" style="font-size:11px;color:rgba(255,255,255,0.58);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Rôle : ' + esc(role) + '</div>' +
      '</div>';

    const btnPhoto = carte.querySelector("#btn-photo-profil-sidebar");
    if (btnPhoto) {
      btnPhoto.onclick = (e) => {
        e.stopPropagation();
        window.ouvrirSelecteurPhotoProfil(btnPhoto, rawUser);
      };
    }
  };

  function rendre(routes, routeCourante, onSelectRoute) {
    if (typeof window.rafraichirProfilBarreLaterale === "function") { window.rafraichirProfilBarreLaterale(); }
    const nav = document.getElementById('menu-navigation');
    const roleEl = document.getElementById('role-utilisateur');
    const userEl = document.getElementById('infos-utilisateur');
    const user = (typeof AuthService !== 'undefined' && typeof AuthService.obtenirUtilisateur === 'function' ? AuthService.obtenirUtilisateur() : null) || lireUtilisateurDepuisLocalStorage();

    attacherDeconnexion();

    rendreProfilBarreLaterale(user);
    if (!nav) return;

    const ordre = Array.isArray(Permissions?.ORDRE_MENUS) ? Permissions.ORDRE_MENUS : [];
    const visibles = (Array.isArray(routes) ? routes : [])
      .filter((r) => Permissions.peutAccederPage(r.id))
      .sort((a, b) => {
        const ia = ordre.indexOf(a.id);
        const ib = ordre.indexOf(b.id);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      });

    nav.innerHTML = visibles.map((r) => {
      const icone = ICONES[r.id] || 'fa-circle-dot';
      const libelle = (typeof Trads !== 'undefined' && typeof Trads.t === 'function')
        ? Trads.t(r.cle)
        : (r.titre || r.id);
      return `
        <button type="button" class="bouton-nav ${r.id === routeCourante ? 'actif' : ''}" data-route="${Formatage.echapper(r.id)}">
          <i class="fas ${Formatage.echapper(icone)}" aria-hidden="true"></i>
          <span>${Formatage.echapper(libelle)}</span>
        </button>
      `;
    }).join('');

    nav.onclick = (e) => {
      const btn = e.target.closest('[data-route]');
      if (btn && typeof onSelectRoute === 'function') {
        onSelectRoute(btn.dataset.route);
      }
    };
  }

  return { rendre };

function masqMarqueProfilDemandes() {
  if (!/demandes_stage/i.test(window.location.pathname)) return;
  document.querySelectorAll(".barre-laterale .marque, #app-shell .barre-laterale .marque").forEach((el) => {
    el.style.setProperty("display", "none", "important");
  });
}
document.addEventListener("DOMContentLoaded", () => setTimeout(masqMarqueProfilDemandes, 50));

window.addEventListener("changement-langue", () => setTimeout(masqMarqueProfilDemandes, 60));

// __fixProfilEtDoubleDeconnexion : Garantit "Mon profil" et une unique "Déconnexion"
(function () {
  if (typeof window === "undefined" || window.__menuProfilUniqueDeconnReady) return;
  window.__menuProfilUniqueDeconnReady = true;

  function normaliserMenuEtDeconnexion() {
    const zones = document.querySelectorAll("#menu-navigation, aside, .barre-laterale, .sidebar, nav");
    zones.forEach((zone) => {
      if (!zone || !zone.querySelectorAll) return;

      // 1. Garder un seul bouton / lien "Déconnexion"
      const elems = [...zone.querySelectorAll("a, button, li")];
      const deconnList = elems.filter((el) => {
        if (el.tagName === "LI" && el.querySelector("a, button")) return false;
        const txt = String(el.textContent || "").trim().toLowerCase();
        return txt === "déconnexion" || txt === "deconnexion";
      });

      for (let i = 1; i < deconnList.length; i++) {
        const cible = deconnList[i].closest("li") || deconnList[i];
        if (cible && cible.parentNode) {
          cible.parentNode.removeChild(cible);
        }
      }

      // 2. Ajouter "Mon profil" après "Paramètres" si absent
      const liens = [...zone.querySelectorAll("a, button")];
      const existeProfil = liens.some((el) => {
        const href = String(el.getAttribute("href") || "").toLowerCase();
        const page = String(el.getAttribute("data-page") || el.dataset?.page || "").toLowerCase();
        const txt = String(el.textContent || "").trim().toLowerCase();
        return href.includes("profil") || page.includes("profil") || txt === "mon profil";
      });

      if (!existeProfil) {
        const refParam = liens.find((el) => {
          const href = String(el.getAttribute("href") || "").toLowerCase();
          const page = String(el.getAttribute("data-page") || el.dataset?.page || "").toLowerCase();
          const txt = String(el.textContent || "").trim().toLowerCase();
          return href.includes("parametres") || page.includes("parametres") || txt === "paramètres" || txt === "parametres";
        });

        if (refParam) {
          const conteneurLi = refParam.closest("li");
          const nouveauLien = document.createElement("a");
          nouveauLien.href = "profil.html";
          nouveauLien.className = refParam.className || "lien-menu";
          nouveauLien.setAttribute("data-page", "mon_profil");
          nouveauLien.innerHTML = '<i class="fas fa-user-circle"></i> <span>Mon profil</span>';

          if (conteneurLi && conteneurLi.parentElement) {
            const nouveauLi = document.createElement("li");
            nouveauLi.className = conteneurLi.className || "";
            nouveauLi.appendChild(nouveauLien);
            conteneurLi.insertAdjacentElement("afterend", nouveauLi);
          } else if (refParam.parentElement) {
            refParam.insertAdjacentElement("afterend", nouveauLien);
          }
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    normaliserMenuEtDeconnexion();
    setTimeout(normaliserMenuEtDeconnexion, 120);
    setTimeout(normaliserMenuEtDeconnexion, 500);
  });

  if (typeof MutationObserver !== "undefined") {
    let planifie = false;
    const obs = new MutationObserver(() => {
      if (planifie) return;
      planifie = true;
      requestAnimationFrame(() => {
        planifie = false;
        normaliserMenuEtDeconnexion();
      });
    });
    document.addEventListener("DOMContentLoaded", () => {
      const root = document.body || document.documentElement;
      if (root) obs.observe(root, { childList: true, subtree: true });
    });
  }
})();

if (typeof window !== "undefined") {
  const appliquerTitresBarreSuperieure = () => {
    const page = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (page && !page.includes("tableau_de_bord")) return;

    const barreSup = document.querySelector(
      "header, nav.topbar, .topbar, .barre-superieure, .barre_superieure, .entete-page, .page-header, [class*='topbar'], [class*='superieur']"
    );
    if (!barreSup) return;

    // 1. Mettre "Tableau de bord" sur la barre supérieure
    const titreEl = barreSup.querySelector("h1, h2, .titre, .topbar-title, .page-title");
    if (titreEl && titreEl.textContent.trim() !== "Tableau de bord") {
      titreEl.textContent = "Tableau de bord";
    }

    // 2. Placer le texte complet juste en bas de la barre supérieure (sans doublon)
    const sousTitreId = "banniere-sous-barre-superieure";
    let sousBloc = document.getElementById(sousTitreId);
    if (!sousBloc) {
      sousBloc = document.createElement("div");
      sousBloc.id = sousTitreId;
      barreSup.insertAdjacentElement("afterend", sousBloc);
    }

    sousBloc.style.cssText = [
      "margin: 10px 0 14px 0",
      "padding: 10px 16px",
      "border-radius: 10px",
      "background: #ffffff",
      "border: 1px solid #dbeafe",
      "color: #0f172a",
      "font-size: 13.5px",
      "font-weight: 600",
      "box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04)"
    ].join("; ");

    if (sousBloc.textContent !== "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein d'une Institution.") {
      sousBloc.textContent = "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein d'une Institution.";
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", appliquerTitresBarreSuperieure);
  } else {
    appliquerTitresBarreSuperieure();
  }
  setTimeout(appliquerTitresBarreSuperieure, 180);
  setTimeout(appliquerTitresBarreSuperieure, 650);
}

// --- Suppression définitive du doublon de profil dans la barre latérale ---
if (typeof window !== "undefined") {
      const nettoyerDoublonProfilSidebar = () => {
    const sidebar = document.querySelector(
      "aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar, [class*='barre-laterale'], [class*='sidebar']"
    );
    if (!sidebar) return;

    const blocsProfil = Array.from(  sidebar.querySelectorAll("div, section, header, li")).filter((el) => {
      if (el.closest("ul.nav, .menu-liste, .nav-links") && !el.textContent.includes("Gestion des Stagiaires")) {
        return false;
      }
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      const aGestionStagiaires = /Gestion des Stagiaires/i.test(txt);
      const aRole = /(Rôle|Role|Wajibu)\s*:|\b(admin|administrateur|stagiaire|encadreur)\b/i.test(txt);
      const h = el.offsetHeight;
      return (aGestionStagiaires && aRole && h > 30 && h < 160);
    });

    for (const bloc of blocsProfil) {
      const autresProfils = Array.from(sidebar.querySelectorAll("div, section, header")).filter((autre) => {
        return autre !== bloc && !bloc.contains(autre) && !autre.contains(bloc);
      });
      if (autresProfils.length > 0 || blocsProfil.length > 1) {
        bloc.remove();
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      nettoyerDoublonProfilSidebar();
      setTimeout(nettoyerDoublonProfilSidebar, 150);
      setTimeout(nettoyerDoublonProfilSidebar, 500);
    });
  } else {
    nettoyerDoublonProfilSidebar();
    setTimeout(nettoyerDoublonProfilSidebar, 150);
    setTimeout(nettoyerDoublonProfilSidebar, 500);
  }

  if (!window.__obsDoublonProfilSidebar && document.body) {
    window.__obsDoublonProfilSidebar = true;
    let raf = false;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        raf = false;
        nettoyerDoublonProfilSidebar();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
}

// --- Restauration de l'affichage normal de la barre latérale ---
if (typeof window !== "undefined") {
  const restaurerBarreLaterale = () => {
    const ancienStyle = document.getElementById("style-sidebar-sans-espace-topbar-fixe");
    if (ancienStyle) ancienStyle.remove();

    const sidebar = document.querySelector(
      "aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar, [class*='barre-laterale'], [class*='sidebar']"
    );
    if (!sidebar) return;

    sidebar.style.removeProperty("padding-top");
    sidebar.style.removeProperty("margin-top");
    sidebar.style.visibility = "visible";
    sidebar.style.opacity = "1";
    sidebar.style.display = "";
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", restaurerBarreLaterale);
  } else {
    restaurerBarreLaterale();
  }
}



/* suppr-texte-gestion-utilisateurs */
(() => {
  function retirerGestionUtilisateurs() {
    const candidats = Array.from(
      document.querySelectorAll("h1, h2, h3, h4, h5, p, span, div, small, label, a, button, li")
    );
    for (const el of candidats) {
      if (el.id === "titre-page") continue;
      const txt = (el.textContent || "").trim();
      if (!/^gestion des utilisateurs$/i.test(txt)) continue;

      // Si l'element ne contient pas d'autres enfants significatifs, on le masque/vide
      if (el.children.length === 0) {
        el.textContent = "";
        el.style.setProperty("display", "none", "important");
      } else {
        // Sinon on ne masque que les noeuds feuilles contenant ce texte
        Array.from(el.querySelectorAll("*")).forEach((child) => {
          if (child.children.length === 0 && /^gestion des utilisateurs$/i.test((child.textContent || "").trim())) {
            child.textContent = "";
            child.style.setProperty("display", "none", "important");
          }
        });
      }
    }
  }

  const obs = new MutationObserver(() => retirerGestionUtilisateurs());
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(retirerGestionUtilisateurs, 40);
})();

      const sidebarCible = document.querySelector("aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar, [class*='barre-laterale'], [class*='sidebar']");
      if (sidebarCible) {
      const elements = Array.from(sidebarCible.querySelectorAll("div, section, article, li"));
      for (const el of elements) {
        if (el === premierBloc || (premierBloc && (premierBloc.contains(el) || el.contains(premierBloc)))) continue;
        if (el.id === "menu-navigation" || el.querySelector("#menu-navigation")) continue;

        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        const aGestion = /Gestion des Stagiaires/i.test(txt);
        const aRole = /Responsable de stage|responsable_stage|administrateur|admin|stagiaire|encadreur|directeur/i.test(txt);
        const aAvatar = Boolean(el.querySelector("img, [class*='avatar'], [class*='photo']"));

        if (aGestion && aRole && (aAvatar || txt.length < 180)) {
          el.remove();
      }
      }

  }
;
    if (!window.__secondBlocSidebarObs) {
      window.__secondBlocSidebarObs = true;
      document.addEventListener("DOMContentLoaded", lancerNettoyageSecondBloc);
      window.addEventListener("load", lancerNettoyageSecondBloc);
      const obs = new MutationObserver(() => supprimerBlocSecondaireSandrineSidebar());
      obs.observe(document.documentElement || document.body, { childList: true, subtree: true });
  }


function nettoyerSecondBlocProfilBarreLaterale() {
  try {
    const sidebar = document.querySelector(
      "aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar, [class*='barre-laterale'], [class*='sidebar']"
    );
    if (!sidebar) return;

    const premierBloc = sidebar.querySelector("#bloc-profil-nom");
    const carteSecond = sidebar.querySelector("#carte-profil-sidebar, .carte-profil-sidebar");
    if (carteSecond && carteSecond !== premierBloc) {
      carteSecond.remove();
    }

    const elements = Array.from(sidebar.querySelectorAll("div, section, article, li"));
    for (const el of elements) {
      if (el === premierBloc || (premierBloc && (premierBloc.contains(el) || el.contains(premierBloc)))) continue;
      if (el.id === "menu-navigation" || el.querySelector("#menu-navigation")) continue;

      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      const aGestion = /Gestion des Stagiaires/i.test(txt);
      const aRole = /Responsable de stage|responsable_stage|administrateur|admin|stagiaire|encadreur|directeur/i.test(txt);
      const aAvatar = Boolean(el.querySelector("img, [class*='avatar'], [class*='photo']"));

      if (aGestion && aRole && (aAvatar || txt.length < 180)) {
        el.remove();
      }
    }
  } catch (_) {}
}

if (typeof window !== "undefined" && !window.__nettoyageSecondBlocSidebarActif) {
  window.__nettoyageSecondBlocSidebarActif = true;
  const execNettoyage = () => {
    nettoyerSecondBlocProfilBarreLaterale();
    setTimeout(nettoyerSecondBlocProfilBarreLaterale, 80);
    setTimeout(nettoyerSecondBlocProfilBarreLaterale, 250);
  };
  document.addEventListener("DOMContentLoaded", execNettoyage);
  window.addEventListener("load", execNettoyage);
  const obsSecondBloc = new MutationObserver(() => nettoyerSecondBlocProfilBarreLaterale());
  obsSecondBloc.observe(document.documentElement || document.body, { childList: true, subtree: true });
}


function supprimerDefinitivementBlocGestionStagiaires() {
  try {
    const zones = Array.from(document.querySelectorAll(
      "aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar, [class*='barre-laterale'], [class*='sidebar'], nav"
    ));
    const ciblesZones = zones.length ? zones : [document.body];

    for (const zone of ciblesZones) {
      if (!zone) continue;
      const noeuds = Array.from(zone.querySelectorAll("div, section, article, li, header, aside"))
        .filter((el) => {
          if (!el || !el.parentElement) return false;
          // Ne jamais toucher au menu de navigation ni a la racine de la sidebar
          if (el === zone || el.id === "menu-navigation" || el.querySelector("ul.nav, .menu-liste, .nav-links, a[href*='utilisateur']")) {
            return false;
          }
          const txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
          if (!txt) return false;
          // Garder le bloc principal qui affiche l'email ou le bouton photo/camera
          if (txt.includes("@") || el.querySelector(".fa-camera, [data-action*='photo']")) {
            return false;
          }
          const aGestion = /Gestion des Stagiaires/i.test(txt);
          const aRole = /Responsable de stage|responsable_stage|administrateur|admin|stagiaire|encadreur|directeur/i.test(txt);
          return aGestion && aRole && txt.length < 400;
        });

      // Supprimer du plus petit au plus grand
      noeuds.sort((a, b) => (a.textContent || "").length - (b.textContent || "").length);
      for (const el of noeuds) {
        if (el && el.parentElement) {
          el.remove();
        }
      }
    }
  } catch (_) {}
}

if (typeof window !== "undefined") {
  const execNettoyageComplet = () => {
    if (typeof lancerNettoyageSecondBloc === "function") {
      try { lancerNettoyageSecondBloc(); } catch (_) {}
    }
    if (typeof nettoyerSecondBlocProfilBarreLaterale === "function") {
      try { nettoyerSecondBlocProfilBarreLaterale(); } catch (_) {}
    }
    supprimerDefinitivementBlocGestionStagiaires();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", execNettoyageComplet, { once: true });
  } else {
    execNettoyageComplet();
  }
  window.addEventListener("load", () => {
    execNettoyageComplet();
    setTimeout(execNettoyageComplet, 120);
    setTimeout(execNettoyageComplet, 500);
  });

  if (!window.__obsDefinitifGestionStagiaires) {
    window.__obsDefinitifGestionStagiaires = true;
    const obs = new MutationObserver(() => supprimerDefinitivementBlocGestionStagiaires());
    obs.observe(document.documentElement || document.body, { childList: true, subtree: true });
  }
}
}
}
);

// --- Menus Profil (tous acteurs) & Profils (admin uniquement) ---
if (typeof window !== "undefined") {
  const synchroniserMenusProfilEtAdmin = () => {
    const estAdmin = typeof window.estUtilisateurAdminProfil === "function"
      ? window.estUtilisateurAdminProfil()
      : false;

    const listesMenu = Array.from(document.querySelectorAll(
      "aside ul.nav, .barre-laterale ul.nav, .sidebar ul.nav, #menu-navigation ul, .menu-liste, .nav-links, nav ul"
    ));

    for (const liste of listesMenu) {
      if (!liste || !liste.parentElement) continue;
      if (liste.closest("header, .topbar, .navbar")) continue;

      const items = Array.from(liste.children);
      const aLienProfil = items.some((li) => {
        const txt = (li.textContent || "").trim().toLowerCase();
        const href = (li.querySelector("a") && li.querySelector("a").getAttribute("href")) || "";
        return /^profil$/i.test(txt) || /^mon profil$/i.test(txt) || href.includes("profil.html");
      });

      if (!aLienProfil) {
        const liProfil = document.createElement("li");
        liProfil.setAttribute("data-menu-auto", "profil-acteur");
        const aProfil = document.createElement("a");
        aProfil.href = "profil.html";
        aProfil.setAttribute("data-page", "profil");
        aProfil.innerHTML = '<i class="fas fa-user"></i> <span>Profil</span>';
        liProfil.appendChild(aProfil);

        const liDeconn = items.find((li) => /déconnexion|deconnexion|logout/i.test(li.textContent || ""));
        if (liDeconn) {
          liste.insertBefore(liProfil, liDeconn);
        } else {
          liste.appendChild(liProfil);
        }
      }

      const existantsAdmin = Array.from(liste.children).filter((li) => {
        const txt = (li.textContent || "").trim().toLowerCase();
        return txt === "profils" || txt === "gestion des profils" || li.getAttribute("data-menu-auto") === "profils-admin";
      });

      if (estAdmin) {
        if (existantsAdmin.length === 0) {
          const liProfils = document.createElement("li");
          liProfils.setAttribute("data-menu-auto", "profils-admin");
          const aProfils = document.createElement("a");
          aProfils.href = "utilisateurs.html?vue=profils";
          aProfils.setAttribute("data-page", "profils");
          aProfils.innerHTML = '<i class="fas fa-users-cog"></i> <span>Profils</span>';

          const liProfilActeur = Array.from(liste.children).find((li) => {
            const txt = (li.textContent || "").trim().toLowerCase();
            return txt === "profil" || txt === "mon profil";
          });
          if (liProfilActeur && liProfilActeur.nextSibling) {
            liste.insertBefore(liProfils, liProfilActeur.nextSibling);
          } else {
            liste.appendChild(liProfils);
          }
        }
      } else {
        for (const liAdmin of existantsAdmin) {
          liAdmin.remove();
        }
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(synchroniserMenusProfilEtAdmin, 60), { once: true });
  } else {
    setTimeout(synchroniserMenusProfilEtAdmin, 60);
  }
  window.addEventListener("load", () => {
    synchroniserMenusProfilEtAdmin();
    setTimeout(synchroniserMenusProfilEtAdmin, 250);
  });
}

// --- Forcage affichage photo profil barre laterale ---
if (typeof window !== "undefined") {
  const lirePhotoActuelleSidebar = () => {
    try {
      const pLs = String(localStorage.getItem("bbs_photo_profil") || "").trim();
      if (pLs) return pLs;
    } catch (_) {}
    for (const cle of ["bbs_profil_utilisateur", "bbs_utilisateur", "utilisateur", "user", "profil"]) {
      try {
        const raw = localStorage.getItem(cle);
        if (!raw) continue;
        const obj = JSON.parse(raw);
        const u = (obj && (obj.utilisateur || obj.user || obj.profil || obj.data)) || obj || {};
        const ph = String(u.photo || u.photo_profil || u.photoProfil || u.avatar || u.photo_url || u.avatar_url || "").trim();
        if (ph) return ph;
      } catch (_) {}
    }
    return "";
  };

  const appliquerPhotoSidebar = () => {
    const photo = lirePhotoActuelleSidebar();
    const sidebar = document.querySelector("aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar");
    if (!sidebar) return;

    let carte = document.getElementById("carte-profil-sidebar");
    if (!carte && typeof window.rafraichirProfilBarreLaterale === "function") {
      try { window.rafraichirProfilBarreLaterale(); } catch (_) {}
      carte = document.getElementById("carte-profil-sidebar");
    }
    if (!carte) return;

    carte.style.display = "flex";
    carte.style.visibility = "visible";
    carte.style.opacity = "1";
    carte.style.flexShrink = "0";

    const btnPhoto = carte.querySelector("#btn-photo-profil-sidebar");
    if (!btnPhoto) return;

    if (photo) {
      btnPhoto.innerHTML = '<img src="' + photo.replace(/"/g, "&quot;") + '" alt="Photo profil" style="width:40px;height:40px;border-radius:50%;object-fit:cover;display:block;border:2px solid rgba(255,255,255,0.45);" />';
    } else if (!btnPhoto.querySelector("img")) {
      const nomTxt = (carte.querySelector("#nom-utilisateur-sidebar")?.textContent || "U").trim();
      const parts = nomTxt.split(/\s+/).filter(Boolean);
      const init = ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase() || "U";
      btnPhoto.innerHTML = '<span style="display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,0.18);color:#fff;font-weight:700;font-size:13px;">' + init + '</span>';
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(appliquerPhotoSidebar, 100), { once: true });
  } else {
    setTimeout(appliquerPhotoSidebar, 100);
  }
  window.addEventListener("load", () => {
    appliquerPhotoSidebar();
    setTimeout(appliquerPhotoSidebar, 300);
  });
  window.addEventListener("storage", appliquerPhotoSidebar);
}

// --- Photo de profil globale dans la barre laterale ---
if (typeof window !== "undefined") {
  const lireUtilisateurActuelPourPhoto = () => {
    for (const cle of ["bbs_utilisateur", "bbs_profil_utilisateur", "utilisateur", "user", "profil"]) {
      for (const store of [localStorage, sessionStorage]) {
        try {
          const raw = store && store.getItem(cle);
          if (!raw) continue;
          const obj = JSON.parse(raw);
          const u = (obj && (obj.utilisateur || obj.user || obj.profil || obj.data)) || obj;
          if (u && typeof u === "object" && (u.nom || u.prenom || u.email || u.role)) {
            return u;
          }
        } catch (_) {}
      }
    }
    return { nom: "Utilisateur", role: "utilisateur" };
  };

  const lirePhotoEnregistree = (u) => {
    try {
      const pLs = String(localStorage.getItem("bbs_photo_profil") || "").trim();
      if (pLs) return pLs;
    } catch (_) {}
    if (u && typeof u === "object") {
      const ph = String(u.photo || u.photo_profil || u.photoProfil || u.avatar || u.photo_url || u.avatar_url || "").trim();
      if (ph) return ph;
    }
    return "";
  };

  const calculerInitialesPhoto = (u) => {
    const prenom = String((u && (u.prenom || u.firstName)) || "").trim();
    const nom = String((u && (u.nom || u.lastName || u.nom_complet || u.nomComplet)) || "").trim();
    const a = prenom ? prenom[0] : (nom ? nom[0] : "");
    const b = prenom && nom ? nom[0] : (!prenom && nom.length > 1 ? nom[1] : "");
    return ((a + b).toUpperCase()) || "U";
  };

  const assurerBlocPhotoBarreLaterale = () => {
    const sidebar = document.querySelector("aside, #barre-laterale, .barre-laterale, .sidebar, nav.sidebar");
    if (!sidebar) return;

    const u = lireUtilisateurActuelPourPhoto();
    const photo = lirePhotoEnregistree(u);
    const nomComplet = [u.prenom, u.nom].filter(Boolean).join(" ").trim() || u.nom_complet || u.nomComplet || u.email || "Utilisateur";
    const roleTxt = String(u.role || u.type_utilisateur || u.profil || "utilisateur").trim();

    let carte = document.getElementById("carte-profil-sidebar");
    if (!carte) {
      carte = document.createElement("div");
      carte.id = "carte-profil-sidebar";
      carte.className = "carte-profil-sidebar";
      carte.style.cssText = "display:flex;align-items:center;gap:10px;padding:12px 14px;margin:8px;border-radius:12px;background:rgba(15,23,42,0.22);border:1px solid rgba(255,255,255,0.14);color:#fff;flex-shrink:0;";
      carte.innerHTML =
        '<button type="button" id="btn-photo-profil-sidebar" title="Changer la photo de profil" style="position:relative;width:42px;height:42px;border-radius:50%;border:2px solid rgba(255,255,255,0.45);padding:0;background:rgba(255,255,255,0.15);color:#fff;cursor:pointer;flex-shrink:0;overflow:hidden;display:flex;align-items:center;justify-content:center;"></button>' +
        '<div style="min-width:0;flex:1;">' +
          '<div id="nom-utilisateur-sidebar" style="font-size:13px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>' +
          '<div id="role-utilisateur-sidebar" style="font-size:11px;color:rgba(255,255,255,0.75);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>' +
        '</div>';

      const premierEnfant = Array.from(sidebar.children).find((el) => el.tagName !== "SCRIPT" && el.tagName !== "STYLE");
      if (premierEnfant) {
        sidebar.insertBefore(carte, premierEnfant);
      } else {
        sidebar.appendChild(carte);
      }
    }

    const nomEl = carte.querySelector("#nom-utilisateur-sidebar");
    const roleEl = carte.querySelector("#role-utilisateur-sidebar");
    if (nomEl) nomEl.textContent = nomComplet;
    if (roleEl) roleEl.textContent = "Rôle : " + roleTxt;

    const btnPhoto = carte.querySelector("#btn-photo-profil-sidebar");
    if (btnPhoto) {
      if (photo) {
        btnPhoto.innerHTML = '<img src="' + photo.replace(/"/g, "&quot;") + '" alt="Photo de profil" style="width:100%;height:100%;object-fit:cover;display:block;" />';
      } else {
        btnPhoto.innerHTML = '<span style="font-weight:700;font-size:14px;color:#fff;">' + calculerInitialesPhoto(u) + '</span>';
      }
      if (!btnPhoto.dataset.liePhotoGlobale) {
        btnPhoto.dataset.liePhotoGlobale = "1";
        btnPhoto.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          if (typeof window.ouvrirSelecteurPhotoProfil === "function") {
            window.ouvrirSelecteurPhotoProfil(btnPhoto, u);
          } else {
            const inp = document.createElement("input");
            inp.type = "file";
            inp.accept = "image/*";
            inp.onchange = () => {
              const f = inp.files && inp.files[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                const dataUrl = String(reader.result || "");
                if (!dataUrl) return;
                try { localStorage.setItem("bbs_photo_profil", dataUrl); } catch (_) {}
                assurerBlocPhotoBarreLaterale();
                if (typeof window.hydraterAffichageProfil === "function") {
                  window.hydraterAffichageProfil();
                }
              };
              reader.readAsDataURL(f);
            };
            inp.click();
          }
        });
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(assurerBlocPhotoBarreLaterale, 80), { once: true });
  } else {
    setTimeout(assurerBlocPhotoBarreLaterale, 80);
  }
  window.addEventListener("load", () => {
    assurerBlocPhotoBarreLaterale();
    setTimeout(assurerBlocPhotoBarreLaterale, 250);
  });
  window.addEventListener("storage", assurerBlocPhotoBarreLaterale);
}

// --- Gestion complete photo profil : Galerie, Camera et Suppression ---
if (typeof window !== "undefined") {
  window.supprimerPhotoProfilGlobale = function supprimerPhotoProfilGlobale() {
    try { localStorage.removeItem("bbs_photo_profil"); } catch (_) {}
    for (const cle of ["bbs_profil_utilisateur", "bbs_utilisateur", "utilisateur", "user", "profil"]) {
      for (const store of [localStorage, sessionStorage]) {
        try {
          const raw = store && store.getItem(cle);
          if (!raw) continue;
          const obj = JSON.parse(raw);
          if (obj && typeof obj === "object") {
            for (const champ of ["photo", "photo_profil", "photoProfil", "photo_url", "avatar", "avatar_url"]) {
              if (champ in obj) obj[champ] = "";
            }
            for (const sousCle of ["utilisateur", "user", "profil", "data"]) {
              if (obj[sousCle] && typeof obj[sousCle] === "object") {
                for (const champ of ["photo", "photo_profil", "photoProfil", "photo_url", "avatar", "avatar_url"]) {
                  if (champ in obj[sousCle]) obj[sousCle][champ] = "";
                }
              }
            }
            store.setItem(cle, JSON.stringify(obj));
          }
        } catch (_) {}
      }
    }
    if (window.__utilisateurCourant && typeof window.__utilisateurCourant === "object") {
      for (const champ of ["photo", "photo_profil", "photoProfil", "photo_url", "avatar", "avatar_url"]) {
        if (champ in window.__utilisateurCourant) window.__utilisateurCourant[champ] = "";
      }
    }
    if (typeof Api !== "undefined" && typeof Api.put === "function") {
      try { Api.put("/profil", { photo: "", avatar: "" }).catch(() => {}); } catch (_) {}
    }
    if (typeof window.assurerBlocPhotoBarreLaterale === "function") {
      try { window.assurerBlocPhotoBarreLaterale(); } catch (_) {}
    }
    if (typeof window.rafraichirProfilBarreLaterale === "function") {
      try { window.rafraichirProfilBarreLaterale(); } catch (_) {}
    }
    if (typeof window.PageProfil !== "undefined" && typeof window.PageProfil.recharger === "function") {
      try { window.PageProfil.recharger(); } catch (_) {}
    }
  };

  window.appliquerNouvellePhotoProfilGlobale = function appliquerNouvellePhotoProfilGlobale(dataUrl) {
    const propre = String(dataUrl || "").trim();
    if (!propre) return;
    try { localStorage.setItem("bbs_photo_profil", propre); } catch (_) {}
    for (const cle of ["bbs_profil_utilisateur", "bbs_utilisateur", "utilisateur", "user", "profil"]) {
      try {
        const raw = localStorage.getItem(cle);
        if (!raw) continue;
        const obj = JSON.parse(raw);
        if (obj && typeof obj === "object") {
          if (obj.utilisateur && typeof obj.utilisateur === "object") obj.utilisateur.photo = propre;
          else if (obj.user && typeof obj.user === "object") obj.user.photo = propre;
          else obj.photo = propre;
          localStorage.setItem(cle, JSON.stringify(obj));
        }
      } catch (_) {}
    }
    if (typeof Api !== "undefined" && typeof Api.put === "function") {
      try { Api.put("/profil", { photo: propre, avatar: propre }).catch(() => {}); } catch (_) {}
    }
    if (typeof window.assurerBlocPhotoBarreLaterale === "function") {
      try { window.assurerBlocPhotoBarreLaterale(); } catch (_) {}
    }
    if (typeof window.rafraichirProfilBarreLaterale === "function") {
      try { window.rafraichirProfilBarreLaterale(); } catch (_) {}
    }
    if (typeof window.PageProfil !== "undefined" && typeof window.PageProfil.recharger === "function") {
      try { window.PageProfil.recharger(); } catch (_) {}
    }
  };

  window.ouvrirSelecteurPhotoProfil = function ouvrirSelecteurPhotoProfil(ancrageEl) {
    const existant = document.getElementById("menu-choix-photo-profil");
    if (existant) existant.remove();

    const menu = document.createElement("div");
    menu.id = "menu-choix-photo-profil";
    menu.style.cssText = "position:fixed;z-index:99999;background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,0.18);border-radius:10px;padding:6px;box-shadow:0 12px 28px rgba(0,0,0,0.4);display:flex;flex-direction:column;gap:4px;min-width:190px;";

    const rect = ancrageEl && typeof ancrageEl.getBoundingClientRect === "function" ? ancrageEl.getBoundingClientRect() : null;
    menu.style.left = (rect ? Math.max(12, Math.min(window.innerWidth - 210, rect.left)) : 24) + "px";
    menu.style.top = (rect ? Math.max(12, Math.min(window.innerHeight - 140, rect.bottom + 6)) : 90) + "px";

    const ajouterBouton = (texte, icone, couleur, action) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.cssText = "display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:none;border-radius:7px;background:transparent;color:" + (couleur || "#f8fafc") + ";font-size:13px;cursor:pointer;text-align:left;";
      btn.innerHTML = '<i class="' + icone + '"></i><span>' + texte + '</span>';
      btn.onmouseenter = () => { btn.style.background = "rgba(255,255,255,0.1)"; };
      btn.onmouseleave = () => { btn.style.background = "transparent"; };
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        menu.remove();
        action();
      };
      menu.appendChild(btn);
    };

    const ouvrirGalerie = () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) window.appliquerNouvellePhotoProfilGlobale(String(reader.result));
        };
        reader.readAsDataURL(f);
      };
      inp.click();
    };

    const ouvrirCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          ouvrirGalerie();
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        const modale = document.createElement("div");
        modale.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.72);display:flex;align-items:center;justify-content:center;padding:16px;";
        modale.innerHTML =
          '<div style="background:#0f172a;color:#fff;padding:16px;border-radius:12px;max-width:380px;width:100%;display:flex;flex-direction:column;gap:12px;">' +
            '<div style="font-weight:700;font-size:15px;">Prendre une photo</div>' +
            '<video autoplay playsinline style="width:100%;border-radius:8px;background:#000;max-height:260px;"></video>' +
            '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
              '<button type="button" data-act="annuler" style="padding:7px 12px;border-radius:8px;border:1px solid #475569;background:transparent;color:#fff;cursor:pointer;">Annuler</button>' +
              '<button type="button" data-act="capturer" style="padding:7px 12px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;">Capturer</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(modale);
        const video = modale.querySelector("video");
        video.srcObject = stream;

        const fermer = () => {
          stream.getTracks().forEach((t) => t.stop());
          modale.remove();
        };

        modale.querySelector('[data-act="annuler"]').onclick = fermer;
        modale.querySelector('[data-act="capturer"]').onclick = () => {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth || 320;
          canvas.height = video.videoHeight || 240;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const url = canvas.toDataURL("image/jpeg", 0.85);
          fermer();
          window.appliquerNouvellePhotoProfilGlobale(url);
        };
      } catch (_) {
        ouvrirGalerie();
      }
    };

    const supprimerPhoto = () => {
      window.supprimerPhotoProfilGlobale();
    };

    ajouterBouton("Galerie", "fas fa-images", "#f8fafc", ouvrirGalerie);
    ajouterBouton("Caméra", "fas fa-camera", "#f8fafc", ouvrirCamera);
    ajouterBouton("Supprimer la photo", "fas fa-trash-alt", "#fca5a5", supprimerPhoto);

    document.body.appendChild(menu);

    setTimeout(() => {
      const fermerHors = (ev) => {
        if (!menu.contains(ev.target) && (!ancrageEl || !ancrageEl.contains(ev.target))) {
          menu.remove();
          document.removeEventListener("click", fermerHors);
        }
      };
      document.addEventListener("click", fermerHors);
    }, 10);
  };
}

// --- Fonctionnement complet Camera profil ---
if (typeof window !== "undefined") {
  window.ouvrirCameraProfilGlobale = async function ouvrirCameraProfilGlobale() {
    const choisirFichierGalerie = () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result && typeof window.appliquerNouvellePhotoProfilGlobale === "function") {
            window.appliquerNouvellePhotoProfilGlobale(String(reader.result));
          }
        };
        reader.readAsDataURL(f);
      };
      inp.click();
    };

    const afficherErreurCamera = (message) => {
      const exist = document.getElementById("modale-erreur-camera-profil");
      if (exist) exist.remove();
      const box = document.createElement("div");
      box.id = "modale-erreur-camera-profil";
      box.style.cssText = "position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;padding:16px;";
      box.innerHTML =
        '<div style="background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:18px;max-width:400px;width:100%;display:flex;flex-direction:column;gap:12px;">' +
          '<div style="font-weight:700;font-size:15px;"><i class="fas fa-camera"></i> Caméra indisponible</div>' +
          '<div style="font-size:13px;color:#cbd5e1;line-height:1.45;">' + String(message || "Impossible d'accéder à la caméra.") + '</div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">' +
            '<button type="button" data-act="galerie" style="padding:7px 12px;border-radius:8px;border:1px solid #38bdf8;background:rgba(56,189,248,0.15);color:#7dd3fc;font-weight:600;cursor:pointer;">Choisir depuis la galerie</button>' +
            '<button type="button" data-act="fermer" style="padding:7px 12px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;">Fermer</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(box);
      box.querySelector('[data-act="fermer"]').onclick = () => box.remove();
      box.querySelector('[data-act="galerie"]').onclick = () => {
        box.remove();
        choisirFichierGalerie();
      };
    };

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      afficherErreurCamera("Votre navigateur ou le contexte actuel ne supporte pas l'accès direct à la caméra.");
      return;
    }

    try {
      if (typeof navigator.mediaDevices.enumerateDevices === "function") {
        const devs = await navigator.mediaDevices.enumerateDevices();
        const videos = devs.filter((d) => d.kind === "videoinput");
        if (videos.length === 0) {
          afficherErreurCamera("Aucune caméra détectée sur cet appareil (Requested device not found). Vous pouvez importer une photo depuis la galerie.");
          return;
        }
      }
    } catch (_) {}

    let modeCamera = "user";
    let fluxActuel = null;

    const arreterFlux = () => {
      if (fluxActuel) {
        try { fluxActuel.getTracks().forEach((t) => t.stop()); } catch (_) {}
        fluxActuel = null;
      }
    };

    const demarrerFlux = async (videoEl, facingMode) => {
      arreterFlux();
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode || "user" } },
          audio: false
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      fluxActuel = stream;
      videoEl.srcObject = stream;
      await videoEl.play().catch(() => {});
    };

    const ancienneModale = document.getElementById("modale-camera-profil-globale");
    if (ancienneModale) ancienneModale.remove();

    const modale = document.createElement("div");
    modale.id = "modale-camera-profil-globale";
    modale.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.75);display:flex;align-items:center;justify-content:center;padding:16px;";
    modale.innerHTML =
      '<div style="background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,0.16);border-radius:14px;padding:16px;max-width:420px;width:100%;display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 45px rgba(0,0,0,0.5);">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<div style="font-weight:700;font-size:15px;"><i class="fas fa-camera"></i> Photo via caméra</div>' +
          '<button type="button" data-act="basculer" title="Changer de caméra" style="padding:5px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#f8fafc;font-size:12px;cursor:pointer;"><i class="fas fa-sync-alt"></i> Inverser</button>' +
        '</div>' +
        '<div style="position:relative;border-radius:10px;overflow:hidden;background:#020617;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;">' +
          '<video autoplay playsinline muted style="width:100%;height:100%;object-fit:cover;display:block;"></video>' +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
          '<button type="button" data-act="annuler" style="padding:8px 14px;border-radius:8px;border:1px solid #475569;background:transparent;color:#e2e8f0;cursor:pointer;">Annuler</button>' +
          '<button type="button" data-act="capturer" style="padding:8px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:700;cursor:pointer;"><i class="fas fa-circle-dot"></i> Capturer</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modale);
    const videoEl = modale.querySelector("video");

    const fermerModale = () => {
      arreterFlux();
      modale.remove();
    };

    try {
      await demarrerFlux(videoEl, modeCamera);
    } catch (err) {
      fermerModale();
      const raison = err && err.name === "NotAllowedError"
        ? "L'accès à la caméra a été refusé dans le navigateur."
        : (err && (err.message || err.name)) || "Aucune caméra détectée sur cet appareil.";
      afficherErreurCamera(raison);
      return;
    }

    modale.querySelector('[data-act="annuler"]').onclick = fermerModale;

    modale.querySelector('[data-act="basculer"]').onclick = async () => {
      modeCamera = modeCamera === "user" ? "environment" : "user";
      try {
        await demarrerFlux(videoEl, modeCamera);
      } catch (_) {
        modeCamera = modeCamera === "user" ? "environment" : "user";
        await demarrerFlux(videoEl, modeCamera).catch(() => {});
      }
    };

    modale.querySelector('[data-act="capturer"]').onclick = () => {
      const w = videoEl.videoWidth || 640;
      const h = videoEl.videoHeight || 480;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoEl, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      fermerModale();
      if (dataUrl && typeof window.appliquerNouvellePhotoProfilGlobale === "function") {
        window.appliquerNouvellePhotoProfilGlobale(dataUrl);
      }
    };
  };

  document.addEventListener("click", (ev) => {
    const btn = ev.target && ev.target.closest && ev.target.closest("#menu-choix-photo-profil button");
    if (!btn) return;
    if (/cam[eé]ra/i.test(btn.textContent || "")) {
      ev.preventDefault();
      ev.stopPropagation();
      const menu = document.getElementById("menu-choix-photo-profil");
      if (menu) menu.remove();
      window.ouvrirCameraProfilGlobale();
    }
  }, true);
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

// === FONCTIONNALITES AJOUTER / CHANGER ET SUPPRIMER LA PHOTO DE PROFIL (BARRE LATERALE) ===
(() => {
  try {
    const CLE_PHOTO = "bbs_photo_profil";

    function lirePhotoStockee() {
      try {
        return String(localStorage.getItem(CLE_PHOTO) || "").trim();
      } catch (_) {
        return "";
      }
    }

    function rafraichirAffichagePhotoSidebar(dataUrl) {
      try {
        const photo = typeof dataUrl === "string" ? dataUrl.trim() : lirePhotoStockee();
        const sidebar = document.querySelector(".barre-laterale, .sidebar, aside.sidebar, aside");
        if (!sidebar) return;

        sidebar.querySelectorAll("#btn-photo-profil-sidebar, [id^='btn-photo-profil-sidebar']").forEach((btn) => {
          try {
            btn.removeAttribute("aria-disabled");
            btn.removeAttribute("tabindex");
            btn.setAttribute("title", "Ajouter ou supprimer la photo de profil");
            btn.style.removeProperty("pointer-events");
            btn.style.setProperty("cursor", "pointer", "important");

            let img = btn.querySelector("img.avatar-sidebar-img");
            let init = btn.querySelector("span.avatar-sidebar-initiales");

            if (photo) {
              if (!img) {
                img = document.createElement("img");
                img.className = "avatar-sidebar-img";
                img.style.cssText = "width:40px;height:40px;border-radius:50%;object-fit:cover;display:block;";
                btn.insertBefore(img, btn.firstChild);
              }
              img.src = photo;
              img.style.display = "block";
              if (init) init.style.display = "none";
            } else {
              if (img) {
                img.removeAttribute("src");
                img.style.display = "none";
              }
              if (init) {
                init.style.display = "flex";
              }
            }
          } catch (_) {}
        });
      } catch (_) {}
    }

    function enregistrerPhotoSidebar(dataUrl) {
      try {
        const propre = String(dataUrl || "").trim();
        if (!propre) return false;
        localStorage.setItem(CLE_PHOTO, propre);
        rafraichirAffichagePhotoSidebar(propre);
        try {
          window.dispatchEvent(new CustomEvent("bbs-photo-profil-maj", { detail: { photo: propre } }));
        } catch (_) {}
        return true;
      } catch (_) {
        return false;
      }
    }

    function supprimerPhotoSidebar() {
      try {
        localStorage.removeItem(CLE_PHOTO);
        rafraichirAffichagePhotoSidebar("");
        try {
          window.dispatchEvent(new CustomEvent("bbs-photo-profil-maj", { detail: { photo: "" } }));
        } catch (_) {}
        return true;
      } catch (_) {
        return false;
      }
    }

    function ouvrirMenuPhotoSidebar(ancrageEl) {
      try {
        const existant = document.getElementById("menu-choix-photo-profil");
        if (existant) existant.remove();

        const menu = document.createElement("div");
        menu.id = "menu-choix-photo-profil";
        menu.style.cssText = [
          "position:fixed",
          "z-index:99999",
          "background:#0f172a",
          "color:#f8fafc",
          "border:1px solid rgba(148,163,184,0.35)",
          "border-radius:10px",
          "padding:8px",
          "box-shadow:0 12px 28px rgba(0,0,0,0.35)",
          "display:flex",
          "flex-direction:column",
          "gap:6px",
          "min-width:190px",
          "font-size:12.5px"
        ].join(";");

        const rect = ancrageEl && ancrageEl.getBoundingClientRect
          ? ancrageEl.getBoundingClientRect()
          : { left: 20, bottom: 120 };

        const topPos = Math.min(window.innerHeight - 110, Math.max(12, rect.top));
        const leftPos = Math.min(window.innerWidth - 210, Math.max(12, rect.right + 10));
        menu.style.top = topPos + "px";
        menu.style.left = leftPos + "px";

        const btnAjouter = document.createElement("button");
        btnAjouter.type = "button";
        btnAjouter.innerHTML = '<i class="fas fa-camera" style="margin-right:7px;"></i>' + (lirePhotoStockee() ? "Changer la photo" : "Ajouter une photo");
        btnAjouter.style.cssText = "width:100%;text-align:left;padding:7px 10px;border:none;border-radius:7px;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;";

        const btnSupprimer = document.createElement("button");
        btnSupprimer.type = "button";
        btnSupprimer.innerHTML = '<i class="fas fa-trash-alt" style="margin-right:7px;"></i>Supprimer la photo';
        btnSupprimer.style.cssText = "width:100%;text-align:left;padding:7px 10px;border:1px solid rgba(248,113,113,0.45);border-radius:7px;background:rgba(239,68,68,0.16);color:#fca5a5;font-weight:600;cursor:pointer;";

        const inputFichier = document.createElement("input");
        inputFichier.type = "file";
        inputFichier.accept = "image/*";
        inputFichier.style.display = "none";

        btnAjouter.addEventListener("click", (ev) => {
          ev.stopPropagation();
          inputFichier.click();
        });

        inputFichier.addEventListener("change", () => {
          try {
            const fichier = inputFichier.files && inputFichier.files[0];
            if (!fichier) return;
            const lecteur = new FileReader();
            lecteur.onload = () => {
              try {
                if (lecteur.result) {
                  enregistrerPhotoSidebar(String(lecteur.result));
                }
              } catch (_) {}
              menu.remove();
            };
            lecteur.readAsDataURL(fichier);
          } catch (_) {
            menu.remove();
          }
        });

        btnSupprimer.addEventListener("click", (ev) => {
          ev.stopPropagation();
          supprimerPhotoSidebar();
          menu.remove();
        });

        menu.appendChild(btnAjouter);
        menu.appendChild(btnSupprimer);
        menu.appendChild(inputFichier);
        document.body.appendChild(menu);

        setTimeout(() => {
          const fermerDehors = (ev) => {
            try {
              if (!menu.contains(ev.target) && !(ancrageEl && ancrageEl.contains(ev.target))) {
                menu.remove();
                document.removeEventListener("click", fermerDehors, true);
              }
            } catch (_) {}
          };
          document.addEventListener("click", fermerDehors, true);
        }, 0);
      } catch (_) {}
    }

    window.ouvrirSelecteurPhotoProfil = ouvrirMenuPhotoSidebar;
    window.supprimerPhotoProfilGlobale = supprimerPhotoSidebar;
    window.appliquerNouvellePhotoProfilGlobale = enregistrerPhotoSidebar;

    document.addEventListener("click", (e) => {
      try {
        const cible = e && e.target;
        if (!cible || !cible.closest) return;
        const btn = cible.closest(".barre-laterale #btn-photo-profil-sidebar, .sidebar #btn-photo-profil-sidebar, aside #btn-photo-profil-sidebar");
        if (btn) {
          e.preventDefault();
          e.stopPropagation();
          ouvrirMenuPhotoSidebar(btn);
        }
      } catch (_) {}
    }, true);

    window.addEventListener("bbs-photo-profil-maj", (ev) => {
      rafraichirAffichagePhotoSidebar(ev && ev.detail ? ev.detail.photo : undefined);
    });

    window.addEventListener("storage", (ev) => {
      if (!ev || ev.key === CLE_PHOTO) {
        rafraichirAffichagePhotoSidebar();
      }
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(() => rafraichirAffichagePhotoSidebar(), 60));
    } else {
      setTimeout(() => rafraichirAffichagePhotoSidebar(), 60);
    }
  } catch (_) {}
})();

// === PHOTO DE PROFIL BARRE LATERALE : CAMERA, GALERIE & SUPPRIMER ===
(() => {
  try {
    const CLE_PHOTO = "bbs_photo_profil";

    function lirePhoto() {
      try {
        return String(localStorage.getItem(CLE_PHOTO) || "").trim();
      } catch (_) {
        return "";
      }
    }

    function mettreAJourAvatarSidebar(dataUrl) {
      try {
        const photo = typeof dataUrl === "string" ? dataUrl.trim() : lirePhoto();
        const sidebar = document.querySelector(".barre-laterale, .sidebar, aside.sidebar, aside");
        if (!sidebar) return;

        sidebar.querySelectorAll("#btn-photo-profil-sidebar, [id^='btn-photo-profil-sidebar']").forEach((btn) => {
          try {
            btn.removeAttribute("aria-disabled");
            btn.removeAttribute("tabindex");
            btn.style.removeProperty("pointer-events");
            btn.style.setProperty("cursor", "pointer", "important");

            let img = btn.querySelector("img.avatar-sidebar-img");
            const init = btn.querySelector("span.avatar-sidebar-initiales");

            if (photo) {
              if (!img) {
                img = document.createElement("img");
                img.className = "avatar-sidebar-img";
                img.style.cssText = "width:40px;height:40px;border-radius:50%;object-fit:cover;display:block;";
                btn.insertBefore(img, btn.firstChild);
              }
              img.src = photo;
              img.style.display = "block";
              if (init) init.style.display = "none";
            } else {
              if (img) {
                img.removeAttribute("src");
                img.style.display = "none";
              }
              if (init) {
                init.style.display = "flex";
              }
            }
          } catch (_) {}
        });
      } catch (_) {}
    }

    function sauvegarderPhoto(dataUrl) {
      try {
        const propre = String(dataUrl || "").trim();
        if (!propre) return false;
        localStorage.setItem(CLE_PHOTO, propre);
        mettreAJourAvatarSidebar(propre);
        try {
          window.dispatchEvent(new CustomEvent("bbs-photo-profil-maj", { detail: { photo: propre } }));
        } catch (_) {}
        return true;
      } catch (_) {
        return false;
      }
    }

    function effacerPhoto() {
      try {
        localStorage.removeItem(CLE_PHOTO);
        mettreAJourAvatarSidebar("");
        try {
          window.dispatchEvent(new CustomEvent("bbs-photo-profil-maj", { detail: { photo: "" } }));
        } catch (_) {}
        return true;
      } catch (_) {
        return false;
      }
    }

    function ouvrirModalCamera() {
      try {
        const existant = document.getElementById("modal-camera-photo-profil");
        if (existant) existant.remove();

        const modal = document.createElement("div");
        modal.id = "modal-camera-photo-profil";
        modal.style.cssText = [
          "position:fixed",
          "inset:0",
          "z-index:100000",
          "background:rgba(2,6,23,0.75)",
          "display:flex",
          "align-items:center",
          "justify-content:center",
          "padding:16px"
        ].join(";");

        const carte = document.createElement("div");
        carte.style.cssText = [
          "background:#0f172a",
          "color:#f8fafc",
          "border:1px solid rgba(148,163,184,0.35)",
          "border-radius:14px",
          "padding:14px",
          "width:100%",
          "max-width:380px",
          "display:flex",
          "flex-direction:column",
          "gap:10px",
          "box-shadow:0 20px 40px rgba(0,0,0,0.45)"
        ].join(";");

        carte.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <strong style="font-size:13.5px;"><i class="fas fa-camera" style="margin-right:7px;"></i>Caméra</strong>
            <button type="button" id="cam-fermer-btn" style="border:none;background:transparent;color:#cbd5e1;font-size:16px;cursor:pointer;">✕</button>
          </div>
          <video id="cam-video-flux" autoplay playsinline style="width:100%;aspect-ratio:4/3;border-radius:10px;background:#020617;object-fit:cover;"></video>
          <div id="cam-message-err" style="font-size:12px;color:#fca5a5;display:none;"></div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" id="cam-fallback-btn" style="padding:7px 11px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-size:12px;cursor:pointer;">Fichier caméra</button>
            <button type="button" id="cam-capturer-btn" style="padding:7px 13px;border-radius:8px;border:none;background:#16a34a;color:#ffffff;font-size:12px;font-weight:700;cursor:pointer;">Capturer</button>
          </div>
        `;

        modal.appendChild(carte);
        document.body.appendChild(modal);

        let fluxMedia = null;
        const fermerModal = () => {
          try {
            if (fluxMedia && fluxMedia.getTracks) {
              fluxMedia.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
            }
          } catch (_) {}
          modal.remove();
        };

        const videoEl = carte.querySelector("#cam-video-flux");
        const errEl = carte.querySelector("#cam-message-err");
        const btnFermer = carte.querySelector("#cam-fermer-btn");
        const btnCapturer = carte.querySelector("#cam-capturer-btn");
        const btnFallback = carte.querySelector("#cam-fallback-btn");

        btnFermer.addEventListener("click", fermerModal);
        modal.addEventListener("click", (ev) => {
          if (ev.target === modal) fermerModal();
        });

        const inputCamFallback = document.createElement("input");
        inputCamFallback.type = "file";
        inputCamFallback.accept = "image/*";
        inputCamFallback.setAttribute("capture", "environment");
        inputCamFallback.style.display = "none";
        carte.appendChild(inputCamFallback);

        btnFallback.addEventListener("click", () => inputCamFallback.click());
        inputCamFallback.addEventListener("change", () => {
          try {
            const f = inputCamFallback.files && inputCamFallback.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => {
              if (r.result) sauvegarderPhoto(String(r.result));
              fermerModal();
            };
            r.readAsDataURL(f);
          } catch (_) {
            fermerModal();
          }
        });

        btnCapturer.addEventListener("click", () => {
          try {
            if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) {
              inputCamFallback.click();
              return;
            }
            const canvas = document.createElement("canvas");
            canvas.width = videoEl.videoWidth;
            canvas.height = videoEl.videoHeight;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
            sauvegarderPhoto(dataUrl);
            fermerModal();
          } catch (_) {
            inputCamFallback.click();
          }
        });

        if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function") {
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
            .then((stream) => {
              fluxMedia = stream;
              if (videoEl) {
                videoEl.srcObject = stream;
                videoEl.play().catch(() => {});
              }
            })
            .catch(() => {
              if (errEl) {
                errEl.textContent = "Caméra directe indisponible ou refusée : utilisez « Fichier caméra » ou la galerie.";
                errEl.style.display = "block";
              }
            });
        } else if (errEl) {
          errEl.textContent = "API caméra indisponible : utilisez « Fichier caméra » ou la galerie.";
          errEl.style.display = "block";
        }
      } catch (_) {}
    }

    function ouvrirMenuPhotoComplet(ancrageEl) {
      try {
        const existant = document.getElementById("menu-choix-photo-profil");
        if (existant) existant.remove();

        const menu = document.createElement("div");
        menu.id = "menu-choix-photo-profil";
        menu.style.cssText = [
          "position:fixed",
          "z-index:99999",
          "background:#0f172a",
          "color:#f8fafc",
          "border:1px solid rgba(148,163,184,0.35)",
          "border-radius:10px",
          "padding:8px",
          "box-shadow:0 12px 28px rgba(0,0,0,0.35)",
          "display:flex",
          "flex-direction:column",
          "gap:6px",
          "min-width:205px",
          "font-size:12.5px"
        ].join(";");

        const rect = ancrageEl && ancrageEl.getBoundingClientRect
          ? ancrageEl.getBoundingClientRect()
          : { left: 20, top: 120, right: 60 };

        menu.style.top = Math.min(window.innerHeight - 150, Math.max(12, rect.top)) + "px";
        menu.style.left = Math.min(window.innerWidth - 225, Math.max(12, rect.right + 10)) + "px";

        const btnCamera = document.createElement("button");
        btnCamera.type = "button";
        btnCamera.innerHTML = '<i class="fas fa-camera" style="margin-right:7px;"></i>Caméra';
        btnCamera.style.cssText = "width:100%;text-align:left;padding:7px 10px;border:none;border-radius:7px;background:#16a34a;color:#ffffff;font-weight:600;cursor:pointer;";

        const btnGalerie = document.createElement("button");
        btnGalerie.type = "button";
        btnGalerie.innerHTML = '<i class="fas fa-images" style="margin-right:7px;"></i>Galerie';
        btnGalerie.style.cssText = "width:100%;text-align:left;padding:7px 10px;border:none;border-radius:7px;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;";

        const btnSupprimer = document.createElement("button");
        btnSupprimer.type = "button";
        btnSupprimer.innerHTML = '<i class="fas fa-trash-alt" style="margin-right:7px;"></i>Supprimer la photo';
        btnSupprimer.style.cssText = "width:100%;text-align:left;padding:7px 10px;border:1px solid rgba(248,113,113,0.45);border-radius:7px;background:rgba(239,68,68,0.16);color:#fca5a5;font-weight:600;cursor:pointer;";

        const inputGalerie = document.createElement("input");
        inputGalerie.type = "file";
        inputGalerie.accept = "image/*";
        inputGalerie.style.display = "none";

        btnCamera.addEventListener("click", (ev) => {
          ev.stopPropagation();
          menu.remove();
          ouvrirModalCamera();
        });

        btnGalerie.addEventListener("click", (ev) => {
          ev.stopPropagation();
          inputGalerie.click();
        });

        inputGalerie.addEventListener("change", () => {
          try {
            const fichier = inputGalerie.files && inputGalerie.files[0];
            if (!fichier) return;
            const lecteur = new FileReader();
            lecteur.onload = () => {
              try {
                if (lecteur.result) sauvegarderPhoto(String(lecteur.result));
              } catch (_) {}
              menu.remove();
            };
            lecteur.readAsDataURL(fichier);
          } catch (_) {
            menu.remove();
          }
        });

        btnSupprimer.addEventListener("click", (ev) => {
          ev.stopPropagation();
          effacerPhoto();
          menu.remove();
        });

        menu.appendChild(btnCamera);
        menu.appendChild(btnGalerie);
        menu.appendChild(btnSupprimer);
        menu.appendChild(inputGalerie);
        document.body.appendChild(menu);

        setTimeout(() => {
          const fermerDehors = (ev) => {
            try {
              if (!menu.contains(ev.target) && !(ancrageEl && ancrageEl.contains(ev.target))) {
                menu.remove();
                document.removeEventListener("click", fermerDehors, true);
              }
            } catch (_) {}
          };
          document.addEventListener("click", fermerDehors, true);
        }, 0);
      } catch (_) {}
    }

    window.ouvrirSelecteurPhotoProfil = ouvrirMenuPhotoComplet;
    window.supprimerPhotoProfilGlobale = effacerPhoto;
    window.appliquerNouvellePhotoProfilGlobale = sauvegarderPhoto;

    document.addEventListener("click", (e) => {
      try {
        const cible = e && e.target;
        if (!cible || !cible.closest) return;
        const btn = cible.closest(".barre-laterale #btn-photo-profil-sidebar, .sidebar #btn-photo-profil-sidebar, aside #btn-photo-profil-sidebar");
        if (btn) {
          e.preventDefault();
          e.stopPropagation();
          ouvrirMenuPhotoComplet(btn);
        }
      } catch (_) {}
    }, true);

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(() => mettreAJourAvatarSidebar(), 60));
    } else {
      setTimeout(() => mettreAJourAvatarSidebar(), 60);
    }
  } catch (_) {}
})();
