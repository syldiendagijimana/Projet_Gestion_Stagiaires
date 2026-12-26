(() => {
  function detecterPageId() {
    const attrBody = document.body && document.body.getAttribute("data-page");
    if (attrBody && attrBody.trim()) return attrBody.trim();
    const nomFichier = (window.location.pathname.split("/").pop() || "").replace(/\.html$/i, "");
    return nomFichier || "tableau_de_bord";
  }

  function gererLoginReset() {
    if (detecterPageId() !== "login") return;
    const params = new URLSearchParams(window.location.search || "");
    const jeton = params.get("reset_token");
    if (jeton) {
      const bloc = document.getElementById("bloc-reinitialisation") || document.querySelector("[data-reset-token]");
      if (bloc) bloc.classList.remove("hidden");
      const champJeton = document.querySelector('input[name="token"], input[name="reset_token"], #reset-token');
      if (champJeton) champJeton.value = jeton;
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    gererLoginReset();
    const pageId = detecterPageId();
    
async function verifierDemandeObligatoireStagiaire(pageId) {
  try {
    if (!pageId || ["login", "inscription", "demandes_stage"].includes(pageId)) return;
    const profil = typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function"
      ? AuthService.obtenirUtilisateur()
      : null;
    const role = String(profil?.role || "").toLowerCase();
    if (role !== "stagiaire") return;

    const jeton = localStorage.getItem("token") || localStorage.getItem("jwt") || localStorage.getItem("auth_token") || sessionStorage.getItem("token") || "";
    if (!jeton) return;

    let demandes = [];
    if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
      const rep = await ApiClient.requete("/demandes").catch(() => null);
      demandes = Array.isArray(rep?.data) ? rep.data : (Array.isArray(rep?.demandes) ? rep.demandes : (Array.isArray(rep) ? rep : []));
    }

    if (!Array.isArray(demandes) || demandes.length === 0) {
      if (!window.location.pathname.endsWith("/pages/demandes_stage.html")) {
        window.location.href = "/pages/demandes_stage.html";
      }
    }
  } catch (_) {}
}

  verifierDemandeObligatoireStagiaire(pageId);
  if (pageId !== "login" && window.PageHote && typeof window.PageHote.demarrerPage === "function") {
      try {
        await window.PageHote.demarrerPage(pageId);
      } catch (err) {
        console.error("[AmorcagePage] Erreur demarrerPage(" + pageId + "):", err);
      }
    }
  });
})();

// Gardien zone principale 0s
(function () {
  if (typeof window === "undefined" || window.__gardienZonePrincipale0s) return;
  window.__gardienZonePrincipale0s = true;

  function obtenirZonePrincipale() {
    return document.getElementById("contenu-principal")
      || document.querySelector("#contenu_principal, .contenu-principal, .zone-principale, main")
      || null;
  }

  function obtenirNomPage() {
    const p = (window.location.pathname.split("/").pop() || "").replace(/\.html$/i, "").toLowerCase();
    if (p && p !== "index") return p;
    const actif = document.querySelector("#menu-navigation a.active, #menu-navigation a.actif, .lien-menu.active, .lien-menu.actif");
    if (actif) {
      const href = String(actif.getAttribute("href") || "").toLowerCase();
      for (const k of ["parametres", "notifications", "historique", "services", "stages"]) {
        if (href.includes(k)) return k;
      }
    }
    return "";
  }

  function obtenirModulePage(nom) {
    const carte = {
      parametres: typeof PageParametres !== "undefined" ? PageParametres : window.PageParametres,
      notifications: typeof PageNotifications !== "undefined" ? PageNotifications : window.PageNotifications,
      historique: typeof PageHistorique !== "undefined" ? PageHistorique : window.PageHistorique,
      services: typeof PageServices !== "undefined" ? PageServices : window.PageServices,
      stages: typeof PageStages !== "undefined" ? PageStages : window.PageStages
    };
    return carte[nom] || null;
  }

  function assurerAffichageImmediat() {
    const zone = obtenirZonePrincipale();
    if (!zone) return;

    zone.style.display = "block";
    zone.style.visibility = "visible";
    zone.style.opacity = "1";

    const texte = (zone.textContent || "").trim();
    const htmlLen = (zone.innerHTML || "").trim().length;
    if (htmlLen > 40 && texte.length > 0) return;

    const nom = obtenirNomPage();
    if (!nom || nom === "login" || nom === "inscription") return;

    const mod = obtenirModulePage(nom);
    if (mod && typeof mod.initialiser === "function" && !mod.__gardeEnCours) {
      mod.__gardeEnCours = true;
      Promise.resolve(mod.initialiser(zone))
        .catch(function (err) {
          console.warn("[Gardien0s] erreur sur", nom, err);
        })
        .finally(function () {
          setTimeout(function () { mod.__gardeEnCours = false; }, 150);
        });
    }
  }

  document.addEventListener("DOMContentLoaded", assurerAffichageImmediat);
  window.addEventListener("load", assurerAffichageImmediat);
  document.addEventListener("click", function () {
    setTimeout(assurerAffichageImmediat, 0);
  }, true);

  setInterval(assurerAffichageImmediat, 400);
})();


if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const fichier = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (fichier && fichier !== "tableau_de_bord.html" && fichier !== "index.html") {
      const headerActions = document.querySelector(".actions-header");
      if (headerActions && !document.getElementById("btn-tdb-role-rapide") && window.PageTableauDeBord) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "btn-tdb-role-rapide";
        btn.className = "bouton contour";
        const roleTxt = typeof window.PageTableauDeBord.obtenirRoleActeur === "function"
          ? window.PageTableauDeBord.obtenirRoleActeur()
          : "";
        btn.title = roleTxt ? ("Tableau de bord (" + roleTxt + ")") : "Tableau de bord";
        btn.innerHTML = '<i class="fas fa-chart-pie"></i> <span>Tableau de bord</span>';
        btn.addEventListener("click", () => window.PageTableauDeBord.ouvrirSurPage());
        headerActions.prepend(btn);
      }
    }
  });
}


if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const fichier = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (fichier && fichier !== "tableau_de_bord.html" && fichier !== "index.html") {
      const barreActions = document.querySelector(".actions-header");
      if (barreActions && !document.getElementById("btn-tdb-toutes-pages") && window.PageTableauDeBord) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "btn-tdb-toutes-pages";
        btn.className = "bouton contour";
        const rActeur = typeof window.PageTableauDeBord.obtenirRole === "function" ? window.PageTableauDeBord.obtenirRole() : "admin";
        btn.title = "Tableau de bord (" + rActeur + ")";
        btn.innerHTML = '<i class="fas fa-chart-pie"></i> <span>Tableau de bord</span>';
        btn.addEventListener("click", () => window.PageTableauDeBord.ouvrirSurPage());
        barreActions.prepend(btn);
      }
    }
  });
}


if (typeof window !== "undefined") {
  const appliquerTitresBarreSuperieure = () => {

    if (
      document.body?.classList?.contains("page-bienvenue-stagiaire") ||
      /(?:^|\/|\\)index\.html$/i.test(window.location.pathname || "")
    ) {
      return;
    }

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


if (typeof window !== "undefined") {
  const nettoyerDoublonsEntete = () => {
    // 1. Retirer la boîte blanche ajoutée sous la barre supérieure
    const extra = document.getElementById("banniere-sous-barre-superieure");
    if (extra) extra.remove();

    // 2. Masquer la bannière bleue interne ("Aujourd'hui") si une barre supérieure globale existe déjà
    const barreSup = document.querySelector(
      "header, nav.topbar, .topbar, .barre-superieure, .barre_superieure, .entete-page, .page-header, [class*='topbar'], [class*='superieur']"
    );
    if (!barreSup) return;

    document.querySelectorAll("div, section").forEach((el) => {
      if (el === barreSup || el.contains(barreSup) || barreSup.contains(el)) return;
      const txt = (el.textContent || "").trim();
      const aAujourdhui = txt.includes("Aujourd'hui") || txt.includes("02/12/2026");
      const aSousTitre = txt.includes("Gestion Des Mouvements") || txt.includes("Gestion des Mouvements");
      if (aAujourdhui && aSousTitre && el.offsetHeight > 50 && el.offsetHeight < 240 && el.offsetWidth > 350) {
        el.style.setProperty("display", "none", "important");
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", nettoyerDoublonsEntete);
  } else {
    nettoyerDoublonsEntete();
  }
  setTimeout(nettoyerDoublonsEntete, 200);
  setTimeout(nettoyerDoublonsEntete, 700);
}


if (typeof window !== "undefined") {
  const supprimerSecondDivGarderDate = () => {
    const barreSup = document.querySelector(
      "header, nav.topbar, .topbar, .barre-superieure, .barre_superieure, .entete-page, .page-header, [class*='topbar'], [class*='superieur']"
    );
    if (!barreSup) return;

    let dateTexte = "";
    const candidats = Array.from(document.querySelectorAll("div, section"));
    for (const el of candidats) {
      if (el === barreSup || el.contains(barreSup) || barreSup.contains(el)) continue;
      const txt = (el.textContent || "").trim();
      const matchDate = txt.match(/Aujourd'hui\s*\d{2}\/\d{2}\/\d{4}/i) || txt.match(/\d{2}\/\d{2}\/\d{4}/);
      const estBanniereDouble =
        (txt.includes("Aujourd'hui") || txt.includes("Gestion Des Mouvements") || txt.includes("Gestion des Mouvements")) &&
        el.offsetHeight > 45 &&
        el.offsetHeight < 250 &&
        el.offsetWidth > 300;

      if (estBanniereDouble) {
        if (!dateTexte && matchDate) {
          dateTexte = matchDate[0].replace(/Aujourd'hui/i, "Aujourd'hui ").replace(/\s+/g, " ").trim();
        }
        el.style.setProperty("display", "none", "important");
      }
    }

    if (dateTexte) {
      let badgeDate = document.getElementById("topbar-date-conservee");
      if (!badgeDate) {
        badgeDate = document.createElement("span");
        badgeDate.id = "topbar-date-conservee";
        badgeDate.style.cssText = [
          "margin-left:auto",
          "margin-right:10px",
          "padding:5px 12px",
          "border-radius:999px",
          "background:rgba(255,255,255,0.18)",
          "color:#ffffff",
          "font-size:12.5px",
          "font-weight:700",
          "white-space:nowrap"
        ].join("; ");
        barreSup.appendChild(badgeDate);
      }
      badgeDate.textContent = dateTexte;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", supprimerSecondDivGarderDate);
  } else {
    supprimerSecondDivGarderDate();
  }
  setTimeout(supprimerSecondDivGarderDate, 200);
  setTimeout(supprimerSecondDivGarderDate, 700);
}


if (typeof window !== "undefined") {
  const appliquerEtatStabilise = () => {
    const barreSup = document.querySelector(
      "header, nav.topbar, .topbar, .barre-superieure, .barre_superieure, .entete-page, .page-header, [class*='topbar'], [class*='superieur']"
    );
    if (!barreSup) return;

    const extra = document.getElementById("banniere-sous-barre-superieure");
    if (extra) extra.remove();

    let dateTexte = "";
    const candidats = Array.from(document.querySelectorAll("div, section"));
    for (const el of candidats) {
      if (el === barreSup || el.contains(barreSup) || barreSup.contains(el)) continue;
      if (el.id === "topbar-date-conservee") continue;
      const txt = (el.textContent || "").trim();
      const matchDate = txt.match(/Aujourd'hui\s*\d{2}\/\d{2}\/\d{4}/i) || txt.match(/\d{2}\/\d{2}\/\d{4}/);
      const estDoublon =
        (txt.includes("Aujourd'hui") || txt.includes("Gestion Des Mouvements") || txt.includes("Gestion des Mouvements")) &&
        el.offsetHeight > 40 &&
        el.offsetHeight < 260 &&
        el.offsetWidth > 280;

      if (estDoublon) {
        if (!dateTexte && matchDate) {
          dateTexte = matchDate[0].replace(/Aujourd'hui/i, "Aujourd'hui ").replace(/\s+/g, " ").trim();
        }
        if (el.style.display !== "none") {
          el.style.setProperty("display", "none", "important");
        }
      }
    }

    if (dateTexte) {
      let badgeDate = document.getElementById("topbar-date-conservee");
      if (!badgeDate) {
        badgeDate = document.createElement("span");
        badgeDate.id = "topbar-date-conservee";
        badgeDate.style.cssText = [
          "margin-left:auto",
          "margin-right:10px",
          "padding:5px 12px",
          "border-radius:999px",
          "background:rgba(255,255,255,0.18)",
          "color:#ffffff",
          "font-size:12.5px",
          "font-weight:700",
          "white-space:nowrap"
        ].join("; ");
        barreSup.appendChild(badgeDate);
      }
      if (badgeDate.textContent !== dateTexte) {
        badgeDate.textContent = dateTexte;
      }
    }
  };

  const activerSurveillanceContinue = () => {
    appliquerEtatStabilise();
    if (!window.__obsEtatStabilise && document.body) {
      window.__obsEtatStabilise = true;
      let rafPending = false;
      const obs = new MutationObserver(() => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          appliquerEtatStabilise();
        });
      });
      obs.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"]
      });
    }
    if (!window.__timerEtatStabilise) {
      window.__timerEtatStabilise = setInterval(appliquerEtatStabilise, 1500);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", activerSurveillanceContinue);
  } else {
    activerSurveillanceContinue();
  }
  window.addEventListener("load", appliquerEtatStabilise);
}


if (typeof window !== "undefined") {
  window.DICTIONNAIRE_UI_FR_EN_SW = Object.assign({}, window.DICTIONNAIRE_UI_FR_EN_SW || {}, {
    fr: {
      tableau_de_bord: "Tableau de bord",
      titre_mouvements_institution: "Pages d Accueil  De Gestion Des Mouvements Des Stagiaires Au Sein d'une Institution.",
      sous_titre_mouvements: "De Gestion Des Mouvements des Stagiaires Au Sein d'une Institution.",
      aujourd_hui: "Aujourd'hui",
      utilisateurs: "Utilisateurs",
      demandes_stage: "Demandes de stage",
      documents: "Documents",
      services: "Services",
      stages: "Stages",
      affectations: "Affectations",
      mouvements: "Mouvements",
      activites_taches: "Activités et tâches",
      total_stagiaires: "Total Stagiaires",
      demandes_en_attente: "Demandes en attente",
      stages_actifs: "Stages actifs",
      demandes_refusees: "Demandes refusées",
      encadreurs: "Encadreurs",
      courbe_mensuelle: "Courbe d'évolution mensuelle (Mouvements & Stages)",
      repartition_statut: "Répartition des dossiers par statut",
      actif: "Actif",
      en_attente: "En attente",
      refuse: "Refusé"
    },
    en: {
      tableau_de_bord: "Dashboard",
      titre_mouvements_institution: "Internship Movements Management Dashboard Within an Institution.",
      sous_titre_mouvements: "Internship Movements Management Within an Institution.",
      aujourd_hui: "Today",
      utilisateurs: "Users",
      demandes_stage: "Internship Applications",
      documents: "Documents",
      services: "Departments",
      stages: "Internships",
      affectations: "Assignments",
      mouvements: "Movements",
      activites_taches: "Activities & Tasks",
      total_stagiaires: "Total Interns",
      demandes_en_attente: "Pending Applications",
      stages_actifs: "Active Internships",
      demandes_refusees: "Rejected Applications",
      encadreurs: "Supervisors",
      courbe_mensuelle: "Monthly Trend Chart (Movements & Internships)",
      repartition_statut: "Breakdown of Files by Status",
      actif: "Active",
      en_attente: "Pending",
      refuse: "Rejected"
    },
    sw: {
      tableau_de_bord: "Dashibodi",
      titre_mouvements_institution: "Dashibodi ya Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo ya Vitendo Ndani ya Taasisi.",
      sous_titre_mouvements: "Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo ya Vitendo Ndani ya Taasisi.",
      aujourd_hui: "Leo",
      utilisateurs: "Watumiaji",
      demandes_stage: "Maombi ya Mafunzo",
      documents: "Nyaraka",
      services: "Idara / Huduma",
      stages: "Mafunzo ya Vitendo",
      affectations: "Mgawo",
      mouvements: "Mienendo",
      activites_taches: "Shughuli na Majukumu",
      total_stagiaires: "Jumla ya Wanafunzi wa Mafunzo",
      demandes_en_attente: "Maombi Yanayosubiri",
      stages_actifs: "Mafunzo Yanayoendelea",
      demandes_refusees: "Maombi Yaliyokataliwa",
      encadreurs: "Wasimamizi",
      courbe_mensuelle: "Grafu ya Mwenendo wa Kila Mwezi (Mienendo na Mafunzo)",
      repartition_statut: "Mgawanyo wa Mafaili kwa Hali",
      actif: "Hai",
      en_attente: "Inasubiri",
      refuse: "Imekataliwa"
    }
  });
}


// --- Contrôle unifié et persistant du Mode Sombre et Mode Clair ---
if (typeof window !== "undefined") {
  const CLES_THEME = ["bbs_theme", "theme", "mode_affichage"];

  const lireThemeActif = () => {
    try {
      for (const cle of CLES_THEME) {
        const val = (localStorage.getItem(cle) || "").trim().toLowerCase();
        if (val === "dark" || val === "sombre" || val === "night") return "dark";
        if (val === "light" || val === "clair" || val === "day") return "light";
      }
    } catch (_) {}
    const attrTheme = (document.documentElement.getAttribute("data-theme") || document.body?.getAttribute("data-theme") || "").toLowerCase();
    return attrTheme === "dark" || document.body?.classList.contains("dark-mode") ? "dark" : "light";
  };

  const sauvegarderTheme = (mode) => {
    const cible = mode === "dark" ? "dark" : "light";
    try {
      localStorage.setItem("bbs_theme", cible);
      localStorage.setItem("theme", cible);
    } catch (_) {}
    return cible;
  };

  const injecterCssTheme = () => {
    const idStyle = "style-mode-sombre-clair-unifie";
    const css = [
      "/* Mode Clair (par défaut propre) */",
      ":root, :root[data-theme='light'] {",
      "  --surface-card: #ffffff;",
      "  --surface-muted: #f8fafc;",
      "  --text-main: #0f172a;",
      "  --text-muted: #475569;",
      "  --border-subtle: #e2e8f0;",
      "}",
      "/* Mode Sombre */",
      ":root[data-theme='dark'], body.dark-mode, body.theme-sombre, html.dark-mode {",
      "  --surface-card: #111827;",
      "  --surface-muted: #1f2937;",
      "  --text-main: #f1f5f9;",
      "  --text-muted: #94a3b8;",
      "  --border-subtle: #334155;",
      "}",
      ":root[data-theme='dark'] #contenu-principal,",
      ":root[data-theme='dark'] main,",
      "body.dark-mode #contenu-principal,",
      "body.dark-mode main {",
      "  background-color: #0b1120 !important;",
      "  color: #f1f5f9 !important;",
      "}",
      ":root[data-theme='dark'] .card,",
      ":root[data-theme='dark'] .carte,",
      ":root[data-theme='dark'] .panel,",
      ":root[data-theme='dark'] .box,",
      ":root[data-theme='dark'] [class*='card'],",
      ":root[data-theme='dark'] [class*='stat'],",
      "body.dark-mode .card,",
      "body.dark-mode .carte,",
      "body.dark-mode [class*='card'] {",
      "  background-color: #111827 !important;",
      "  color: #f1f5f9 !important;",
      "  border-color: #1e293b !important;",
      "}",
      ":root[data-theme='dark'] table,",
      ":root[data-theme='dark'] th,",
      ":root[data-theme='dark'] td,",
      "body.dark-mode table,",
      "body.dark-mode th,",
      "body.dark-mode td {",
      "  color: #e2e8f0 !important;",
      "  border-color: #334155 !important;",
      "}",
      ":root[data-theme='dark'] input,",
      ":root[data-theme='dark'] select,",
      ":root[data-theme='dark'] textarea,",
      "body.dark-mode input,",
      "body.dark-mode select,",
      "body.dark-mode textarea {",
      "  background-color: #1e293b !important;",
      "  color: #f8fafc !important;",
      "  border-color: #475569 !important;",
      "}"
    ].join("\n");

    let styleEl = document.getElementById(idStyle);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = idStyle;
      document.head.appendChild(styleEl);
    }
    if (styleEl.textContent !== css) {
      styleEl.textContent = css;
    }
  };

  const synchroniserBoutonTheme = (mode) => {
    const estSombre = mode === "dark";
    const selecteurs = [
      "[data-action='toggle-theme']",
      "[data-theme-toggle]",
      "#btn-theme",
      "#toggle-theme",
      ".btn-theme",
      ".theme-toggle",
      "button[aria-label*='sombre' i]",
      "button[aria-label*='clair' i]",
      "button[aria-label*='dark' i]",
      "button[aria-label*='light' i]",
      "button[title*='sombre' i]",
      "button[title*='clair' i]",
      "button[title*='dark' i]",
      "button[title*='light' i]"
    ];
    document.querySelectorAll(selecteurs.join(",")).forEach((btn) => {
      btn.setAttribute("data-theme-state", mode);
      btn.setAttribute("aria-pressed", estSombre ? "true" : "false");
    });
  };

  const appliquerTheme = (modeSouhaite, persister = true) => {
    if (!document.body) return;
    if (window.__enCoursAppliquerTheme) return;
    window.__enCoursAppliquerTheme = true;
    try {
      injecterCssTheme();
      const mode = persister ? sauvegarderTheme(modeSouhaite) : (modeSouhaite === "dark" ? "dark" : "light");
      const estSombre = mode === "dark";

      document.documentElement.setAttribute("data-theme", mode);
      document.documentElement.setAttribute("theme", mode);
      document.body.setAttribute("data-theme", mode);
      document.body.setAttribute("theme", mode);

      document.documentElement.classList.toggle("dark-mode", estSombre);
      document.documentElement.classList.toggle("theme-sombre", estSombre);
      document.documentElement.classList.toggle("light-mode", !estSombre);

      document.body.classList.toggle("dark-mode", estSombre);
      document.body.classList.toggle("theme-sombre", estSombre);
      document.body.classList.toggle("light-mode", !estSombre);

      synchroniserBoutonTheme(mode);

      try {
        window.dispatchEvent(new CustomEvent("changement-theme", { detail: { theme: mode, dark: estSombre } }));
      } catch (_) {}
    } finally {
      window.__enCoursAppliquerTheme = false;
    }
  };

  const basculerTheme = () => {
    const actuel = lireThemeActif();
    const suivant = actuel === "dark" ? "light" : "dark";
    appliquerTheme(suivant, true);
  };

  window.DefinirThemeUI = (mode) => appliquerTheme(mode, true);
  window.BasculerThemeUI = basculerTheme;
  window.LireThemeUI = lireThemeActif;

  if (!window.__delegationClicTheme) {
    window.__delegationClicTheme = true;
    document.addEventListener("click", (ev) => {
      const cible = ev.target && ev.target.closest ? ev.target.closest(
        "[data-action='toggle-theme'], [data-theme-toggle], #btn-theme, #toggle-theme, .btn-theme, .theme-toggle, button[aria-label*='sombre' i], button[aria-label*='clair' i], button[aria-label*='dark' i], button[aria-label*='light' i], button[title*='sombre' i], button[title*='clair' i], button[title*='dark' i], button[title*='light' i]"
      ) : null;
      if (!cible) return;
      if (cible.dataset.themeHandledByApp === "1") return;
      ev.preventDefault();
      basculerTheme();
    }, true);
  }

  const initTheme = () => appliquerTheme(lireThemeActif(), false);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initTheme();
      setTimeout(initTheme, 200);
    });
  } else {
    initTheme();
    setTimeout(initTheme, 200);
  }

  if (!window.__obsThemeUnifie && document.body) {
    window.__obsThemeUnifie = true;
    let raf = false;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        raf = false;
        const attendu = lireThemeActif();
        const courantAttr = document.documentElement.getAttribute("data-theme");
        if (courantAttr !== attendu) {
          appliquerTheme(attendu, false);
        } else {
          injecterCssTheme();
        }
      });
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "theme", "class"] });
    obs.observe(document.body, { attributes: true, attributeFilter: ["data-theme", "theme", "class"] });
  }
}
