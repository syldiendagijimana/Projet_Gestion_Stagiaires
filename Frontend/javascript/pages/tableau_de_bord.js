// Tableau de bord complet - Aligné sur Backend/routes/statistiques.routes.js et Backend/application.js
const PageTableauDeBord = (() => {
  const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

  const MODULES = [
    { id: "utilisateurs", label: "Utilisateurs", icon: "fa-users", href: "utilisateurs.html", roles: ["admin"] },
    { id: "demandes", label: "Demandes de stage", icon: "fa-file-lines", href: "demandes_stage.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
    { id: "documents", label: "Documents", icon: "fa-folder-open", href: "documents.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
    { id: "services", label: "Services", icon: "fa-building-columns", href: "services.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable"] },
    { id: "stages", label: "Stages", icon: "fa-briefcase", href: "stages.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
    { id: "affectations", label: "Affectations", icon: "fa-link", href: "affectations.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable"] },
    { id: "mouvements", label: "Mouvements", icon: "fa-arrows-rotate", href: "mouvements.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable"] },
    { id: "activites", label: "Activités et tâches", icon: "fa-clipboard-check", href: "activites.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
    { id: "presences", label: "Présences", icon: "fa-calendar-check", href: "presences.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
    { id: "evaluations", label: "Évaluations", icon: "fa-star", href: "evaluations.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
    { id: "historique", label: "Historique", icon: "fa-clock-rotate-left", href: "historique.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable"] },
    { id: "parametres", label: "Paramètres", icon: "fa-gear", href: "parametres.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },,
  { id: "profil", label: "Profil", icon: "fa-user", href: "profil.html", roles: ["admin", "directeur", "responsable_stage", "encadreur", "rh", "responsable", "stagiaire"] },
  { id: "profils", label: "Profils", icon: "fa-users-cog", href: "utilisateurs.html?vue=profils", roles: ["admin"] },
  { id: "profils", label: "Profils", icon: "fa-users-cog", href: "utilisateurs.html?vue=profils", roles: ["admin"] },
  ];

  let conteneurActif = null;
  let filtreStatut = "tous";
  let recherche = "";
  let enChargement = false;
  let promesseChargement = null;
  let etatApiMsg = "";

  let etat = {
    role: "admin",
    utilisateurNom: "Utilisateur",
    stats: {
      totalStagiaires: 0,
      demandesEnAttente: 0,
      stagesActifs: 0,
      stagesTotal: 0,
      demandesRefusees: 0,
      services: 0,
      encadreurs: 0,
      statutActif: 0,
      statutEnAttente: 0,
      statutRefuse: 0
    },
    serieMensuelle: MOIS.map((mois) => ({ mois, mouvements: 0, stagesActifs: 0 })),
    servicesRepartition: [],
    historique: []
  };

  function echap(v) {
    if (typeof Formatage !== "undefined" && typeof Formatage.echapper === "function") return Formatage.echapper(v ?? "");
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function dateAujourdhuiStr() {
    try {
      const d = new Date();
      const j = String(d.getDate()).padStart(2, "0");
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const a = d.getFullYear();
      return `${j}/${m}/${a}`;
    } catch (_) {
      return "02/12/2026";
    }
  }

  function detecterActeur() {
    let role = "admin";
    let nom = "Utilisateur";

    try {
      if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
        const u = Authentification.obtenirUtilisateur();
        if (u && typeof u === "object") {
          if (u.role) role = String(u.role).trim().toLowerCase();
          const full = [u.prenom, u.nom].filter(Boolean).join(" ").trim() || u.nomComplet || u.name;
          if (full) nom = full;
        }
      }
    } catch (_) {}

    for (const k of ["bbs_utilisateur", "bbs_profil_utilisateur", "utilisateur", "user", "profil", "bbs_utilisateur"]) {
      for (const store of [localStorage, sessionStorage]) {
        try {
          const raw = store.getItem(k);
          if (!raw || !raw.trim().startsWith("{")) continue;
          const obj = JSON.parse(raw);
          const u = obj && (obj.utilisateur || obj.user || obj.profil || obj);
          if (u && typeof u === "object") {
            if (u.role) role = String(u.role).trim().toLowerCase();
            const full = [u.prenom, u.nom].filter(Boolean).join(" ").trim() || u.nomComplet || u.name;
            if (full) nom = full;
          }
        } catch (_) {}
      }
    }

    try {
      if (typeof Permissions !== "undefined" && typeof Permissions.roleActuel === "function") {
        const r = Permissions.roleActuel();
        if (r) role = String(r).trim().toLowerCase();
      }
    } catch (_) {}

    return { role: role || "admin", nom };
  }

  function lireToken() {
    try {
      if (typeof ApiClient !== "undefined" && typeof ApiClient.obtenirJeton === "function") {
        const jt = ApiClient.obtenirJeton();
        if (jt) return String(jt).trim();
      }
    } catch (_) {}
    for (const k of ["bbs_jeton", "token", "bbs_token", "access_token", "jwt", "auth_token"]) {
      for (const store of [localStorage, sessionStorage]) {
        try {
          const v = store.getItem(k);
          if (v && v.trim()) return v.trim().replace(/^Bearer\s+/i, "");
        } catch (_) {}
      }
    }
    return "";
  }

  async function appelSecurise(route) {
    const cheminApi = route.startsWith("/api/") ? route.slice(4) : route;
    const token = lireToken();

    if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
      try {
        return await Promise.race([
          ApiClient.requete(cheminApi, { methode: "GET" }),
          new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500))
        ]);
      } catch (err) {
        const msg = String(err && err.message ? err.message : "");
        if (/401|authentification|jeton|session|expir/i.test(msg)) {
          const alerte401 = token
            ? "Session expirée ou jeton invalide (401) : reconnectez-vous pour actualiser l&#39;historique."
            : "Non connecté (401) : connectez-vous pour charger les données protégées.";
          if (!etatApiMsg.includes(alerte401)) {
            etatApiMsg = etatApiMsg ? (etatApiMsg + " | " + alerte401) : alerte401;
          }
        }
        return null;
      }
    }

    try {
      const headers = { Accept: "application/json" };
      if (token) headers.Authorization = "Bearer " + token;
      const urlFetch = route.startsWith("/api") ? route : "/api" + (cheminApi.startsWith("/") ? "" : "/") + cheminApi;
      const res = await fetch(urlFetch, { headers });
      if (res.status === 401 || res.status === 403) {
        const alerte401 = "Accès refusé (" + res.status + ") sur " + urlFetch + " : vérifiez votre connexion ou votre rôle.";
        if (!etatApiMsg.includes(alerte401)) {
          etatApiMsg = etatApiMsg ? (etatApiMsg + " | " + alerte401) : alerte401;
        }
        return null;
      }
      if (!res.ok) return null;
      return await res.json().catch(() => null);
    } catch (_) {
      return null;
    }
  }

  function extraireResume(obj) {
    if (!obj || typeof obj !== "object") return {};
    if (obj.donnees && typeof obj.donnees === "object" && !Array.isArray(obj.donnees)) return obj.donnees;
    if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) return extraireResume(obj.data);
    if (obj.stats && typeof obj.stats === "object" && !Array.isArray(obj.stats)) return obj.stats;
    return obj;
  }

    function normaliserListe(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];
    for (const cle of ["donnees", "data", "items", "resultats", "results", "rows", "liste", "demandes", "mouvements", "stages", "services", "utilisateurs", "presences", "evaluations", "historique"]) {
      if (Array.isArray(payload[cle])) return payload[cle];
    }
    if (payload.data && typeof payload.data === "object") {
      return normaliserListe(payload.data);
    }
    if (payload.donnees && typeof payload.donnees === "object") {
      return normaliserListe(payload.donnees);
    }
    return [];
  }

  function extraireResume(obj) {
    if (!obj || typeof obj !== "object") return {};
    if (obj.donnees && typeof obj.donnees === "object" && !Array.isArray(obj.donnees)) return obj.donnees;
    if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) return extraireResume(obj.data);
    if (obj.stats && typeof obj.stats === "object" && !Array.isArray(obj.stats)) return obj.stats;
    return obj;
  }

  async function chargerDonneesReelles() {
    if (promesseChargement) return promesseChargement;
    enChargement = true;
    promesseChargement = (async () => {
    etatApiMsg = "";
    const acteur = detecterActeur();
    etat.role = acteur.role;
    etat.utilisateurNom = acteur.nom;

    const [
      rResume,
      rDemandes,
      rStages,
      rServices,
      rUtilisateurs,
      rMouvements,
      rPresences,
      rEvaluations,
      rHistorique
    ] = await Promise.all([
      appelSecurise("/api/statistiques/resume"),
      appelSecurise("/api/demandes"),
      appelSecurise("/api/stages"),
      appelSecurise("/api/services"),
      appelSecurise("/api/utilisateurs"),
      appelSecurise("/api/mouvements"),
      appelSecurise("/api/presences"),
      appelSecurise("/api/evaluations"),
      appelSecurise("/api/historique")
    ]);

    const resData = extraireResume(rResume);
    const demandes = normaliserListe(rDemandes);
    const stages = normaliserListe(rStages);
    const services = normaliserListe(rServices);
    const utilisateurs = normaliserListe(rUtilisateurs);
    const mouvements = normaliserListe(rMouvements);
    const presences = normaliserListe(rPresences);
    const evaluations = normaliserListe(rEvaluations);
    const histApi = normaliserListe(rHistorique);

    const encadreursCount = utilisateurs.filter((u) => {
      const rl = String(u.role || u.fonction || "").toLowerCase();
      return rl.includes("encadreur") || rl.includes("tuteur") || rl.includes("rh") || rl.includes("responsable");
    }).length;

    const stagiairesCount = utilisateurs.filter((u) => {
      const rl = String(u.role || "").toLowerCase();
      return rl.includes("stagiaire");
    }).length;

    const demandesAttenteCount = demandes.filter((d) => {
      const s = String(d.statut || "").toLowerCase();
      return ["en_attente", "en attente", "soumise", "en_cours_examen", "avis_favorable"].includes(s);
    }).length;

    const demandesRefuseesCount = demandes.filter((d) => {
      const s = String(d.statut || "").toLowerCase();
      return ["refuse", "refusee", "refusé", "refusée", "avis_defavorable"].includes(s);
    }).length;

    const demandesApprouveesCount = demandes.filter((d) => {
      const s = String(d.statut || "").toLowerCase();
      return ["approuvee", "approuvée", "validee", "validée"].includes(s);
    }).length;

    const stagesActifsCount = stages.filter((sg) => {
      const s = String(sg.statut || "").toLowerCase();
      return ["actif", "active", "en_cours", "prolonge", "prolongé", "valide", "validee", "approuvee"].includes(s);
    }).length;

    const totalStagiaires = Number(resData.stages_total ?? resData.total_stagiaires ?? (stages.length || stagiairesCount || 0)) || 0;
    const demandesTotal = Number(resData.demandes_total ?? demandes.length) || 0;
    const demandesApprouvees = Number(resData.demandes_approuvees ?? demandesApprouveesCount) || 0;
    const demandesEnAttente = Number(resData.demandes_en_attente ?? (demandesAttenteCount || Math.max(0, demandesTotal - demandesApprouvees - demandesRefuseesCount))) || 0;
    const stagesActifs = Number(resData.stages_en_cours ?? stagesActifsCount) || 0;
    const stagesTotal = Number(resData.stages_total ?? stages.length) || 0;
    const demandesRefusees = Number(resData.demandes_refusees ?? demandesRefuseesCount) || 0;
    const nbServices = Number(resData.services_total ?? (Array.isArray(resData.repartition_par_service) ? resData.repartition_par_service.length : services.length)) || 0;
    const nbEncadreurs = Number(resData.encadreurs_total ?? encadreursCount) || 0;

    const statutActif = Number(resData.affectations_validees ?? resData.mouvements_valides ?? stagesActifs) || 0;
    const statutEnAttente = demandesEnAttente;
    const statutRefuse = demandesRefusees;

    const r = etat.role;
    if (r.includes("stagiaire")) {
      etat.stats = {
        totalStagiaires: totalStagiaires > 0 ? 1 : 0,
        demandesEnAttente,
        stagesActifs,
        stagesTotal: stagesTotal > 0 ? Math.min(stagesTotal, 1) : 0,
        demandesRefusees,
        services: nbServices > 0 ? 1 : 0,
        encadreurs: nbEncadreurs > 0 ? 1 : 0,
        statutActif,
        statutEnAttente,
        statutRefuse
      };
    } else {
      etat.stats = {
        totalStagiaires,
        demandesEnAttente,
        stagesActifs,
        stagesTotal,
        demandesRefusees,
        services: nbServices,
        encadreurs: nbEncadreurs,
        statutActif,
        statutEnAttente,
        statutRefuse
      };
    }

    // Série mensuelle Jan -> Déc à partir des mouvements et stages
    const serie = MOIS.map((mois, idx) => {
      const mNum = idx + 1;
      const mvMois = mouvements.filter((m) => {
        const dt = new Date(m.date_mouvement || m.date_effet || m.date || m.created_at || "");
        return !Number.isNaN(dt.getTime()) && (dt.getMonth() + 1) === mNum;
      }).length;
      const stMois = stages.filter((sg) => {
        const dt = new Date(sg.date_debut || sg.date || sg.created_at || "");
        return !Number.isNaN(dt.getTime()) && (dt.getMonth() + 1) === mNum;
      }).length;
      return { mois, mouvements: mvMois, stagesActifs: stMois };
    });
    etat.serieMensuelle = serie;

    // Répartition par service depuis /api/statistiques/resume -> repartition_par_service
    if (Array.isArray(resData.repartition_par_service) && resData.repartition_par_service.length) {
      etat.servicesRepartition = resData.repartition_par_service.map((srv) => ({
        service: srv.nom_service || srv.code_service || srv.nom || "Service",
        total: Number(srv.stagiaires_actifs ?? srv.total ?? 0) || 0
      }));
    } else if (services.length) {
      etat.servicesRepartition = services.map((sv) => ({
        service: sv.nom_service || sv.nom || sv.code_service || "Service",
        total: Number(sv.stagiaires_actifs ?? sv.total ?? 0) || 0
      }));
    } else {
      etat.servicesRepartition = [];
    }

    // Historique depuis /api/historique ou agrégation des modules
    let hist = [];
    if (histApi.length) {
      hist = histApi.map((h, i) => ({
        id: h.id_historique || h.id || i,
        date: h.date_action || h.date || h.created_at || "-",
        type: h.type_action || h.type || h.entite || "Activité",
        acteur: h.utilisateur_nom || h.acteur || h.utilisateur || etat.utilisateurNom,
        detail: h.description || h.detail || h.action || "-",
        statut: h.statut || "Enregistré"
      }));
    } else {
      mouvements.slice(0, 8).forEach((m, i) => hist.push({
        id: `mv-${i}`,
        date: m.date_mouvement || m.date_effet || m.date || "-",
        type: "Mouvement",
        acteur: m.stagiaire_nom || m.utilisateur || etat.utilisateurNom,
        detail: m.type_mouvement || m.motif || m.reference_mouvement || "Mouvement enregistré",
        statut: m.statut || "Validé"
      }));
      demandes.slice(0, 8).forEach((d, i) => hist.push({
        id: `dm-${i}`,
        date: d.date_demande || d.date || "-",
        type: "Demande",
        acteur: d.nom_complet || d.stagiaire || d.email || "Candidat",
        detail: d.sujet || d.filiere || d.domaine || "Demande de stage",
        statut: d.statut || "En attente"
      }));
      presences.slice(0, 5).forEach((p, i) => hist.push({
        id: `pr-${i}`,
        date: p.date || "-",
        type: "Présence",
        acteur: p.stagiaire || etat.utilisateurNom,
        detail: p.observation || p.statut || "Pointage",
        statut: p.statut || "Présent"
      }));
      evaluations.slice(0, 5).forEach((ev, i) => hist.push({
        id: `ev-${i}`,
        date: ev.date_evaluation || ev.date || "-",
        type: "Évaluation",
        acteur: ev.stagiaire || etat.utilisateurNom,
        detail: ev.commentaire || `Note: ${ev.note ?? ev.score ?? "-"}`,
        statut: "Enregistré"
      }));
    }

    if (r.includes("stagiaire")) {
      hist = hist.filter((it) => ["présence", "presence", "évaluation", "evaluation", "demande", "activité", "activite"].includes(String(it.type || "").toLowerCase()));
    }

    etat.historique = hist;
    enChargement = false;
    promesseChargement = null;
    })();
    return promesseChargement;
  }

  function configEspaceRole() {
    const r = String(etat.role || "admin").toLowerCase();
    if (r.includes("stagiaire")) {
      return {
        titre: `Espace Stagiaire — ${etat.utilisateurNom}`,
        serviceLbl: "Suivi Personnel du Stage",
        description: "Consultez l'état de votre demande de stage, vos présences quotidiennes, vos activités assignées et vos évaluations.",
        btnText: "Mes présences & tâches",
        btnHref: "presences.html"
      };
    }
    if (r.includes("encadreur") || r.includes("rh") || r.includes("responsable") || r.includes("service") || r.includes("directeur")) {
      return {
        titre: `Espace Encadreur / Direction — ${etat.utilisateurNom}`,
        serviceLbl: "Encadrement & Validation",
        description: "Suivez les stagiaires affectés, validez les présences et évaluations, et accompagnez l'avancement des missions.",
        btnText: "Suivre les stagiaires",
        btnHref: "stages.html"
      };
    }
    return {
      titre: `Espace Administrateur — ${etat.utilisateurNom}`,
      serviceLbl: "Administration Générale",
      description: "Pilotage centralisé du circuit de gestion des stagiaires : suivi des dossiers, validations hiérarchiques, activités, présences et évaluations.",
      btnText: "Gérer les utilisateurs",
      btnHref: "utilisateurs.html"
    };
  }

  function rendreCourbeMensuelleSvg() {
    const serie = Array.isArray(etat.serieMensuelle) && etat.serieMensuelle.length
      ? etat.serieMensuelle
      : MOIS.map((mois) => ({ mois, mouvements: 0, stagesActifs: 0 }));

    const w = 640;
    const h = 230;
    const padL = 36;
    const padR = 16;
    const padT = 16;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxBrut = Math.max(5, ...serie.map((p) => Math.max(Number(p.mouvements) || 0, Number(p.stagesActifs) || 0)));
    const maxVal = Math.ceil(maxBrut / 5) * 5 || 5;

    const pts = serie.map((p, idx) => {
      const x = serie.length <= 1 ? padL + plotW / 2 : padL + (idx / (serie.length - 1)) * plotW;
      const yMouv = padT + plotH - ((Number(p.mouvements) || 0) / maxVal) * plotH;
      const yStg = padT + plotH - ((Number(p.stagesActifs) || 0) / maxVal) * plotH;
      return { x, yMouv, yStg, p };
    });

    const grilles = [0, 0.2, 0.4, 0.6, 0.8, 1].map((frac) => {
      const y = (padT + plotH - frac * plotH).toFixed(1);
      const val = Math.round(maxVal * frac);
      return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1" /><text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="#475569" font-weight="600">${val}</text>`;
    }).join("");

    const pathMouv = pts.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.yMouv.toFixed(1)}`).join(" ");
    const pathStg = pts.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.yStg.toFixed(1)}`).join(" ");

    const noeuds = pts.map((c) => {
      const info = `${c.p.mois} — Mouvements: ${c.p.mouvements || 0} | Stages actifs: ${c.p.stagesActifs || 0}`;
      return `<g><circle cx="${c.x.toFixed(1)}" cy="${c.yMouv.toFixed(1)}" r="4" fill="#ffffff" stroke="#2563eb" stroke-width="2.2"><title>${echap(info)}</title></circle><circle cx="${c.x.toFixed(1)}" cy="${c.yStg.toFixed(1)}" r="4" fill="#ffffff" stroke="#16a34a" stroke-width="2.2"><title>${echap(info)}</title></circle><text x="${c.x.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="11" fill="#334155" font-weight="600">${echap(c.p.mois)}</text></g>`;
    }).join("");

    return `<svg viewBox="0 0 ${w} ${h}" class="tdb-ui-svg" role="img" aria-label="Courbe d&#39;évolution mensuelle">${grilles}<path d="${pathMouv}" fill="none" stroke="#2563eb" stroke-width="2.2" /><path d="${pathStg}" fill="none" stroke="#16a34a" stroke-width="2.2" />${noeuds}</svg>`;
  }

  function rendreDonutStatutsSvg() {
    const s = etat.stats || {};
    const actif = Number(s.statutActif ?? s.stagesActifs ?? 0) || 0;
    const attente = Number(s.statutEnAttente ?? s.demandesEnAttente ?? 0) || 0;
    const refuse = Number(s.statutRefuse ?? s.demandesRefusees ?? 0) || 0;
    const somme = actif + attente + refuse;

    const r = 56;
    const circ = 2 * Math.PI * r;
    let segmentsHtml = "";

    if (somme > 0) {
      let offset = 0;
      const parts = [
        { val: actif, couleur: "#16a34a", lbl: "Actif" },
        { val: attente, couleur: "#f59e0b", lbl: "En attente" },
        { val: refuse, couleur: "#ef4444", lbl: "Refusé" }
      ];
      segmentsHtml = parts.map((pt) => {
        if (!pt.val) return "";
        const len = (pt.val / somme) * circ;
        const el = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${pt.couleur}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 80 80)"><title>${echap(`${pt.lbl}: ${pt.val}`)}</title></circle>`;
        offset += len;
        return el;
      }).join("");
    }

    return `<div class="tdb-ui-donut-box"><svg viewBox="0 0 160 160" class="tdb-ui-donut" role="img" aria-label="Répartition des dossiers par statut"><circle cx="80" cy="80" r="${r}" fill="none" stroke="#16a34a" stroke-width="18" opacity="${somme > 0 ? "0.18" : "1"}" />${segmentsHtml}<text x="80" y="77" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a">${echap(somme)}</text><text x="80" y="96" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">Total</text></svg><div class="tdb-ui-donut-legend"><div class="tdb-ui-leg-row"><span><i class="tdb-ui-dot" style="background:#16a34a"></i> Actif</span><strong>${echap(actif)}</strong></div><div class="tdb-ui-leg-row"><span><i class="tdb-ui-dot" style="background:#f59e0b"></i> En attente</span><strong>${echap(attente)}</strong></div><div class="tdb-ui-leg-row"><span><i class="tdb-ui-dot" style="background:#ef4444"></i> Refusé</span><strong>${echap(refuse)}</strong></div></div></div>`;
  }

  function rendreServicesBloc() {
    const liste = Array.isArray(etat.servicesRepartition) ? etat.servicesRepartition : [];
    if (!liste.length) {
      return `<div class="tdb-ui-empty"><div class="tdb-ui-empty-ico"><i class="fas fa-users-viewfinder"></i></div><div class="tdb-ui-empty-txt">Aucune donnée de service en base.</div><button type="button" class="tdb-ui-btn-primary" id="tdb-btn-actualiser-srv"><i class="fas fa-rotate"></i> Actualiser</button></div>`;
    }
    const maxSrv = Math.max(1, ...liste.map((x) => Number(x.total) || 0));
    return `<div class="tdb-ui-srv-list">${liste.map((srv) => {
      const val = Number(srv.total) || 0;
      const pct = Math.min(100, Math.round((val / maxSrv) * 100));
      return `<div class="tdb-ui-srv-row"><div class="tdb-ui-srv-meta"><span>${echap(srv.service)}</span><strong>${echap(val)}</strong></div><div class="tdb-ui-srv-bar"><div class="tdb-ui-srv-fill" style="width:${pct}%"></div></div></div>`;
    }).join("")}</div>`;
  }

  function normaliserListe(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];
    for (const cle of ["donnees", "data", "items", "resultats", "results", "rows", "liste", "demandes", "mouvements", "stages", "services", "utilisateurs", "presences", "evaluations", "historique"]) {
      if (Array.isArray(payload[cle])) return payload[cle];
    }
    if (payload.data && typeof payload.data === "object") {
      return normaliserListe(payload.data);
    }
    if (payload.donnees && typeof payload.donnees === "object") {
      return normaliserListe(payload.donnees);
    }
    return [];
  }

  function extraireResume(obj) {
    if (!obj || typeof obj !== "object") return {};
    if (obj.donnees && typeof obj.donnees === "object" && !Array.isArray(obj.donnees)) return obj.donnees;
    if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) return extraireResume(obj.data);
    if (obj.stats && typeof obj.stats === "object" && !Array.isArray(obj.stats)) return obj.stats;
    return obj;
  }

  function historiqueFiltre() {
    const q = recherche.trim().toLowerCase();
    return (etat.historique || []).filter((h) => {
      const st = String(h.statut || "").toLowerCase();
      const okStatut = filtreStatut === "tous" ||
        (filtreStatut === "actif" && (st.includes("valid") || st.includes("actif") || st.includes("présent") || st.includes("present") || st.includes("approuv") || st.includes("ok"))) ||
        (filtreStatut === "en_attente" && (st.includes("attente") || st.includes("soumis") || st.includes("examen"))) ||
        (filtreStatut === "refuse" && st.includes("refus"));
      const okQ = !q ||
        String(h.acteur || "").toLowerCase().includes(q) ||
        String(h.detail || "").toLowerCase().includes(q) ||
        String(h.type || "").toLowerCase().includes(q) ||
        String(h.date || "").toLowerCase().includes(q) ||
        String(h.statut || "").toLowerCase().includes(q);
      return okStatut && okQ;
    });
  }

  function injecterStyles() {
    const id = "style-tdb-ui-institutionnel";
    const old = document.getElementById(id);
    if (old) old.remove();
    const st = document.createElement("style");
    st.id = id;
    st.textContent = [
      ".tdb-ui-page { padding: 14px 18px 24px; display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 100%; box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; }",
      ".tdb-ui-hero { position: relative; border-radius: 14px; padding: 18px 22px; color: #fff; background: linear-gradient(95deg, #1d4ed8 0%, #2563eb 48%, #38bdf8 100%); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; box-shadow: 0 8px 22px rgba(29, 78, 216, 0.22); }",
      ".tdb-ui-hero-left { display: flex; align-items: center; gap: 14px; }",
      ".tdb-ui-hero-badge-ico { width: 54px; height: 54px; border-radius: 50%; background: #fff; color: #1d4ed8; display: flex; align-items: center; justify-content: center; font-size: 23px; flex-shrink: 0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15); }",
      ".tdb-ui-hero h1 { margin: 0 0 3px; font-size: 24px; font-weight: 800; color: #fff; letter-spacing: -0.02em; }",
      ".tdb-ui-hero p { margin: 0; font-size: 13px; color: rgba(255, 255, 255, 0.94); }",
      ".tdb-ui-date-box { background: #fff; color: #0f172a; border-radius: 12px; padding: 10px 14px; display: flex; align-items: center; gap: 10px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12); font-size: 12px; }",
      ".tdb-ui-date-box i { color: #2563eb; font-size: 18px; }",
      ".tdb-ui-date-sub { color: #64748b; font-weight: 600; font-size: 11px; }",
      ".tdb-ui-date-val { color: #0f172a; font-weight: 800; font-size: 13px; }",
      ".tdb-ui-kpis { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }",
      "@media (max-width: 1280px) { .tdb-ui-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); } }",
      "@media (max-width: 680px) { .tdb-ui-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".tdb-ui-kpi { border-radius: 12px; padding: 14px; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; border: 1px solid transparent; transition: transform 0.15s ease, box-shadow 0.15s ease; }",
      ".tdb-ui-kpi:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08); }",
      ".tdb-ui-kpi-top { display: flex; align-items: center; gap: 10px; }",
      ".tdb-ui-kpi-ico { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; background: rgba(255,255,255,0.75); }",
      ".tdb-ui-kpi-val { font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.1; }",
      ".tdb-ui-kpi-lbl { font-size: 11.5px; font-weight: 600; color: #475569; margin-top: 2px; }",
      ".tdb-ui-kpi-foot { display: flex; justify-content: flex-end; font-size: 11px; opacity: 0.75; }",
      ".tdb-ui-grid-2 { display: grid; grid-template-columns: 1.55fr 1fr; gap: 14px; }",
      "@media (max-width: 980px) { .tdb-ui-grid-2 { grid-template-columns: 1fr; } }",
      ".tdb-ui-card { background: #fff; border: 1px solid #dbeafe; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05); display: flex; flex-direction: column; }",
      ".tdb-ui-card-hd { background: linear-gradient(90deg, #1d4ed8 0%, #3b82f6 100%); color: #fff; padding: 10px 16px; font-size: 13.5px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".tdb-ui-card-hd-soft { background: linear-gradient(90deg, #2563eb 0%, #93c5fd 100%); }",
      ".tdb-ui-card-bd { padding: 14px 16px; flex: 1; }",
      ".tdb-ui-legend-top { display: flex; align-items: center; gap: 14px; font-size: 11.5px; font-weight: 600; }",
      ".tdb-ui-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 4px; }",
      ".tdb-ui-svg { width: 100%; height: auto; display: block; }",
      ".tdb-ui-donut-box { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-around; gap: 12px; padding: 6px 0; }",
      ".tdb-ui-donut { width: 152px; height: 152px; flex-shrink: 0; }",
      ".tdb-ui-donut-legend { display: flex; flex-direction: column; gap: 10px; min-width: 125px; }",
      ".tdb-ui-leg-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; font-size: 12.5px; color: #334155; }",
      ".tdb-ui-empty { padding: 24px 12px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }",
      ".tdb-ui-empty-ico { font-size: 32px; color: #3b82f6; opacity: 0.75; }",
      ".tdb-ui-empty-txt { font-size: 13px; font-weight: 700; color: #334155; }",
      ".tdb-ui-btn-primary { background: #2563eb; color: #fff; border: none; border-radius: 8px; padding: 7px 14px; font-size: 12px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; }",
      ".tdb-ui-srv-list { display: flex; flex-direction: column; gap: 10px; }",
      ".tdb-ui-srv-row { display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; }",
      ".tdb-ui-srv-meta { display: flex; justify-content: space-between; color: #1e293b; font-weight: 600; }",
      ".tdb-ui-srv-bar { height: 8px; background: #eff6ff; border-radius: 999px; overflow: hidden; }",
      ".tdb-ui-srv-fill { height: 100%; background: #2563eb; border-radius: 999px; }",
      ".tdb-ui-role-box { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }",
      ".tdb-ui-shield { width: 64px; height: 72px; border-radius: 14px; background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%); border: 2px solid #93c5fd; color: #1d4ed8; display: flex; align-items: center; justify-content: center; font-size: 28px; flex-shrink: 0; }",
      ".tdb-ui-role-info { flex: 1; min-width: 220px; }",
      ".tdb-ui-role-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".tdb-ui-role-title { font-size: 15px; font-weight: 800; color: #0f172a; margin: 0; }",
      ".tdb-ui-role-desc { font-size: 12.5px; color: #475569; margin: 6px 0 0; line-height: 1.45; }",
      ".tdb-ui-modules-card { background: #fff; border: 1px solid #dbeafe; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05); }",
      ".tdb-ui-modules-grid { padding: 12px 14px; display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 10px; }",
      ".tdb-ui-mod-tile { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 8px; text-decoration: none; color: #1e293b; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; font-size: 11.5px; font-weight: 700; transition: all 0.15s ease; }",
      ".tdb-ui-mod-tile:hover { background: #eff6ff; border-color: #3b82f6; color: #1d4ed8; }",
      ".tdb-ui-mod-tile i { font-size: 18px; color: #2563eb; }",
      ".tdb-ui-select, .tdb-ui-input { height: 32px; padding: 0 10px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 12px; color: #0f172a; background: #fff; }",
      ".tdb-ui-table-wrap { width: 100%; overflow-x: auto; }",
      ".tdb-ui-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }",
      ".tdb-ui-table th, .tdb-ui-table td { padding: 8px 10px; border-bottom: 1px solid #f1f5f9; text-align: left; }",
      ".tdb-ui-table th { background: #f8fafc; color: #334155; font-weight: 700; }",
      ".tdb-ui-warn { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; padding: 10px 14px; border-radius: 10px; font-size: 12.5px; font-weight: 600; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function rendreVue(conteneur) {
    if (!conteneur) return;
    injecterStyles();
    const s = etat.stats || {};
    const roleCfg = configEspaceRole();
    const modulesAutorises = MODULES.filter((m) => {
      const r = String(etat.role || "admin").toLowerCase();
      if (r.includes("admin")) return true;
      if (r.includes("encadreur") || r.includes("rh") || r.includes("responsable") || r.includes("service") || r.includes("directeur")) {
        return m.roles.some((x) => ["encadreur", "rh", "responsable", "directeur", "responsable_stage"].includes(x));
      }
      return m.roles.includes("stagiaire");
    });
const __estAdminTdb = /admin/i.test(String(etat.role || ""));
const __vusTdb = new Set();
const modulesUniques = modulesAutorises.filter((m) => {
  if (!m) return false;
  if (m.id === "profils" && !__estAdminTdb) return false;
  const cle = ((m.id || "") + "|" + (m.href || "")).toLowerCase();
  if (__vusTdb.has(cle)) return false;
  __vusTdb.add(cle);
  return true;
});

    const kpisHtml = [
      { bg: "#eff6ff", border: "#bfdbfe", ico: "fa-users", icoColor: "#2563eb", val: s.totalStagiaires ?? 0, lbl: "Total Stagiaires", href: "stages.html" },
      { bg: "#ecfdf5", border: "#bbf7d0", ico: "fa-hourglass-half", icoColor: "#16a34a", val: s.demandesEnAttente ?? 0, lbl: "Demandes en attente", href: "demandes_stage.html" },
      { bg: "#fffbeb", border: "#fde68a", ico: "fa-briefcase", icoColor: "#d97706", val: `${s.stagesActifs ?? 0} / ${s.stagesTotal ?? 0}`, lbl: "Stages actifs", href: "stages.html" },
      { bg: "#fef2f2", border: "#fecaca", ico: "fa-circle-xmark", icoColor: "#dc2626", val: s.demandesRefusees ?? 0, lbl: "Demandes refusées", href: "demandes_stage.html" },
      { bg: "#f5f3ff", border: "#ddd6fe", ico: "fa-building-columns", icoColor: "#7c3aed", val: s.services ?? 0, lbl: "Services", href: "services.html" },
      { bg: "#ecfeff", border: "#a5f3fc", ico: "fa-user-check", icoColor: "#0891b2", val: s.encadreurs ?? 0, lbl: "Encadreurs", href: "affectations.html" }
    ].map((k) => `<a href="${echap(k.href)}" class="tdb-ui-kpi" style="background:${k.bg};border-color:${k.border};"><div class="tdb-ui-kpi-top"><div class="tdb-ui-kpi-ico" style="color:${k.icoColor};"><i class="fas ${k.ico}"></i></div><div><div class="tdb-ui-kpi-val">${echap(k.val)}</div><div class="tdb-ui-kpi-lbl">${echap(k.lbl)}</div></div></div><div class="tdb-ui-kpi-foot" style="color:${k.icoColor};"><i class="fas fa-arrow-right"></i></div></a>`).join("");

    const modsHtml = modulesUniques.map((m) => `<a href="${echap(m.href)}" class="tdb-ui-mod-tile"><i class="fas ${echap(m.icon)}"></i><span>${echap(m.label)}</span></a>`).join("");

    const lignesHist = historiqueFiltre();
    const histBody = lignesHist.length
      ? lignesHist.map((h) => `<tr><td>${echap(h.date)}</td><td><strong>${echap(h.type)}</strong></td><td>${echap(h.acteur)}</td><td>${echap(h.detail)}</td><td>${echap(h.statut)}</td></tr>`).join("")
      : `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:14px;">Aucune activité enregistrée.</td></tr>`;

    const warnHtml = etatApiMsg
      ? `<div class="tdb-ui-warn"><i class="fas fa-triangle-exclamation"></i> ${echap(etatApiMsg)}</div>`
      : "";

    Array.from(conteneur.querySelectorAll(".tdb-ui-warn")).forEach((el, idx) => { if (idx > 0) el.remove(); });
    conteneur.innerHTML = [
      '<div class="tdb-ui-page">',
      `<div class="tdb-ui-hero"><div class="tdb-ui-hero-left"><div class="tdb-ui-hero-badge-ico"><i class="fas fa-landmark"></i></div><div><h1>Tableau de bord</h1><p>De Gestion Des Mouvements des Stagiaires Au Sein De GLOBAL TECHNOLOGY.</p></div></div><div class="tdb-ui-date-box"><i class="fas fa-calendar-days"></i><div><div class="tdb-ui-date-sub">Aujourd'hui</div><div class="tdb-ui-date-val">${echap(dateAujourdhuiStr())}</div></div></div></div>`,
      warnHtml,
      `<div class="tdb-ui-kpis">${kpisHtml}</div>`,
      '<div class="tdb-ui-grid-2">',
      `<div class="tdb-ui-card"><div class="tdb-ui-card-hd"><span><i class="fas fa-chart-line"></i> Courbe d'évolution mensuelle (Mouvements &amp; Stages)</span><div class="tdb-ui-legend-top"><span><i class="tdb-ui-dot" style="background:#93c5fd"></i> Mouvements</span><span><i class="tdb-ui-dot" style="background:#4ade80"></i> Stages actifs</span></div></div><div class="tdb-ui-card-bd">${rendreCourbeMensuelleSvg()}</div></div>`,
      `<div class="tdb-ui-card"><div class="tdb-ui-card-hd"><span><i class="fas fa-chart-pie"></i> Répartition des dossiers par statut</span></div><div class="tdb-ui-card-bd">${rendreDonutStatutsSvg()}</div></div>`,
      '</div>',
      '<div class="tdb-ui-grid-2">',
      `<div class="tdb-ui-card"><div class="tdb-ui-card-hd tdb-ui-card-hd-soft"><span><i class="fas fa-users"></i> Stagiaires par service / département</span></div><div class="tdb-ui-card-bd">${rendreServicesBloc()}</div></div>`,
      `<div class="tdb-ui-card"><div class="tdb-ui-card-hd tdb-ui-card-hd-soft"><span><i class="fas fa-star"></i> ${echap(roleCfg.titre)}</span></div><div class="tdb-ui-card-bd"><div class="tdb-ui-role-box"><div class="tdb-ui-shield"><i class="fas fa-shield-halved"></i></div><div class="tdb-ui-role-info"><div class="tdb-ui-role-head"><h3 class="tdb-ui-role-title">${echap(roleCfg.serviceLbl)}</h3><a href="${echap(roleCfg.btnHref)}" class="tdb-ui-btn-primary"><i class="fas fa-users"></i> ${echap(roleCfg.btnText)}</a></div><p class="tdb-ui-role-desc">${echap(roleCfg.description)}</p></div></div></div></div>`,
      '</div>',
      `<div class="tdb-ui-modules-card"><div class="tdb-ui-card-hd"><span><i class="fas fa-bolt"></i> Accès rapide aux modules (${echap(etat.role)})</span></div><div class="tdb-ui-modules-grid">${modsHtml}</div></div>`,
      '</div>'
    ].join("\n");

    attacherEvenements(conteneur);
  }

  function attacherEvenements(conteneur) {
    const refreshHandler = async () => {
      if (enChargement) return;
      await chargerDonneesReelles();
      rendreVue(conteneur);
    };
    conteneur.querySelector("#tdb-btn-actualiser-srv")?.addEventListener("click", refreshHandler);
    conteneur.querySelector("#tdb-btn-actualiser-hist")?.addEventListener("click", refreshHandler);

    conteneur.querySelector("#tdb-select-statut")?.addEventListener("change", (e) => {
      filtreStatut = e.target.value || "tous";
      rendreVue(conteneur);
    });

    conteneur.querySelector("#tdb-input-hist")?.addEventListener("input", (e) => {
      recherche = e.target.value || "";
      rendreVue(conteneur);
    });
  }

  async function initialiser(cible) {
    const zone = (cible && typeof cible === "object" && cible.nodeType === 1)
      ? cible
      : (typeof cible === "string" && cible ? document.querySelector(cible) : null)
      || (conteneurActif && document.body && document.body.contains(conteneurActif) ? conteneurActif : null)
      || document.getElementById("contenu-principal")
      || document.body;
    conteneurActif = zone;
    await chargerDonneesReelles();
    rendreVue(zone);
  }

  function ouvrirSurPage(cibleSelector) {
    let zone = null;
    if (cibleSelector && typeof cibleSelector === "object" && cibleSelector.nodeType === 1) {
      zone = cibleSelector;
    } else if (typeof cibleSelector === "string" && cibleSelector) {
      zone = document.querySelector(cibleSelector);
    }

    if (!zone) {
      let overlay = document.getElementById("tdb-overlay-global");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "tdb-overlay-global";
        overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.55);display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow:auto;";
        overlay.innerHTML = '<div style="background:#f8fafc;border-radius:16px;width:min(1320px,97vw);max-height:92vh;overflow:auto;position:relative;box-shadow:0 24px 60px rgba(0,0,0,0.3);"><button type="button" id="tdb-close-global" aria-label="Fermer" style="position:sticky;top:10px;float:right;margin:10px 12px 0 0;z-index:10;width:34px;height:34px;border-radius:50%;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;font-size:18px;font-weight:800;cursor:pointer;">&times;</button><div id="tdb-body-global"></div></div>';
        document.body.appendChild(overlay);
        overlay.querySelector("#tdb-close-global").addEventListener("click", () => {
          overlay.style.display = "none";
        });
        overlay.addEventListener("click", (ev) => {
          if (ev.target === overlay) overlay.style.display = "none";
        });
      }
      overlay.style.display = "flex";
      zone = overlay.querySelector("#tdb-body-global");
    }

    initialiser(zone);
  }

  return { initialiser, rendre: rendreVue, ouvrirSurPage, obtenirRole: () => detecterActeur().role };
})();

if (typeof window !== "undefined") {
  window.PageTableauDeBord = PageTableauDeBord;
  window.TableauDeBord = PageTableauDeBord;
  document.addEventListener("DOMContentLoaded", () => {
    const fichier = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (!fichier || fichier === "tableau_de_bord.html" || fichier === "index.html") {
      PageTableauDeBord.initialiser(document.getElementById("contenu-principal") || document.body);
    }
  });
}

if (typeof window !== "undefined") {
  const masquerEnTeteDoublon = () => {
    const topbarGlobale = document.querySelector("header, .barre-superieure, .topbar, [class*='topbar'], [class*='superieur']");
    if (!topbarGlobale) return;
    document.querySelectorAll(".tdb-ui-page *").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (txt.includes("Aujourd'hui") && el.offsetHeight > 40 && el.offsetHeight < 220 && el.offsetWidth > 300) {
        el.style.setProperty("display", "none", "important");
      }
    });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", masquerEnTeteDoublon);
  } else {
    masquerEnTeteDoublon();
  }
  setTimeout(masquerEnTeteDoublon, 200);
  setTimeout(masquerEnTeteDoublon, 700);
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


// --- Traduction FR / EN / SW de la zone principale du tableau de bord ---
if (typeof window !== "undefined") {
  const DICT_TDB_ZONE_PRINCIPALE = {
    fr: {
      "Total Stagiaires": "Total Stagiaires",
      "Demandes en attente": "Demandes en attente",
      "Stages actifs": "Stages actifs",
      "Demandes refusées": "Demandes refusées",
      "Services": "Services",
      "Encadreurs": "Encadreurs",
      "Courbe d'évolution mensuelle (Mouvements & Stages)": "Courbe d'évolution mensuelle (Mouvements & Stages)",
      "Mouvements": "Mouvements",
      "Répartition des dossiers par statut": "Répartition des dossiers par statut",
      "Total": "Total",
      "Actif": "Actif",
      "En attente": "En attente",
      "Refusé": "Refusé",
      "Stagiaires par service / département": "Stagiaires par service / département",
      "Service Informatique": "Service Informatique",
      "Administration Générale": "Administration Générale",
      "Gérer les utilisateurs": "Gérer les utilisateurs",
      "Pilotage centralisé du circuit de gestion des stagiaires : suivi des dossiers, validations hiérarchiques, activités, présences et évaluations.": "Pilotage centralisé du circuit de gestion des stagiaires : suivi des dossiers, validations hiérarchiques, activités, présences et évaluations.",
      "Accès rapide aux modules (admin)": "Accès rapide aux modules (admin)",
      "Utilisateurs": "Utilisateurs",
      "Demandes de stage": "Demandes de stage",
      "Documents": "Documents",
      "Stages": "Stages",
      "Affectations": "Affectations",
      "Activités et tâches": "Activités et tâches",
      "Présences": "Présences",
      "Évaluations": "Évaluations",
      "Historique": "Historique",
      "Paramètres": "Paramètres",
      "Jan": "Jan",
      "Fév": "Fév",
      "Mar": "Mar",
      "Avr": "Avr",
      "Mai": "Mai",
      "Juin": "Juin",
      "Juil": "Juil",
      "Août": "Août",
      "Sep": "Sep",
      "Oct": "Oct",
      "Nov": "Nov",
      "Déc": "Déc"
    },
    en: {
      "Total Stagiaires": "Total Interns",
      "Demandes en attente": "Pending Applications",
      "Stages actifs": "Active Internships",
      "Demandes refusées": "Rejected Applications",
      "Services": "Departments",
      "Encadreurs": "Supervisors",
      "Courbe d'évolution mensuelle (Mouvements & Stages)": "Monthly Trend Chart (Movements & Internships)",
      "Mouvements": "Movements",
      "Répartition des dossiers par statut": "Breakdown of Files by Status",
      "Total": "Total",
      "Actif": "Active",
      "En attente": "Pending",
      "Refusé": "Rejected",
      "Stagiaires par service / département": "Interns by Department / Service",
      "Service Informatique": "IT Department",
      "Administration Générale": "General Administration",
      "Gérer les utilisateurs": "Manage Users",
      "Pilotage centralisé du circuit de gestion des stagiaires : suivi des dossiers, validations hiérarchiques, activités, présences et évaluations.": "Centralized management of the internship workflow: application tracking, hierarchical approvals, activities, attendance, and evaluations.",
      "Accès rapide aux modules (admin)": "Quick Access to Modules (Admin)",
      "Utilisateurs": "Users",
      "Demandes de stage": "Internship Applications",
      "Documents": "Documents",
      "Stages": "Internships",
      "Affectations": "Assignments",
      "Activités et tâches": "Activities & Tasks",
      "Présences": "Attendance",
      "Évaluations": "Evaluations",
      "Historique": "History",
      "Paramètres": "Settings",
      "Jan": "Jan",
      "Fév": "Feb",
      "Mar": "Mar",
      "Avr": "Apr",
      "Mai": "May",
      "Juin": "Jun",
      "Juil": "Jul",
      "Août": "Aug",
      "Sep": "Sep",
      "Oct": "Oct",
      "Nov": "Nov",
      "Déc": "Dec"
    },
    sw: {
      "Total Stagiaires": "Jumla ya Wanafunzi wa Mafunzo",
      "Demandes en attente": "Maombi Yanayosubiri",
      "Stages actifs": "Mafunzo Yanayoendelea",
      "Demandes refusées": "Maombi Yaliyokataliwa",
      "Services": "Idara / Huduma",
      "Encadreurs": "Wasimamizi",
      "Courbe d'évolution mensuelle (Mouvements & Stages)": "Grafu ya Mwenendo wa Kila Mwezi (Mienendo na Mafunzo)",
      "Mouvements": "Mienendo",
      "Répartition des dossiers par statut": "Mgawanyo wa Mafaili kwa Hali",
      "Total": "Jumla",
      "Actif": "Hai",
      "En attente": "Inasubiri",
      "Refusé": "Imekataliwa",
      "Stagiaires par service / département": "Wanafunzi wa Mafunzo kwa Idara / Huduma",
      "Service Informatique": "Idara ya TEHAMA",
      "Administration Générale": "Utawala Mkuu",
      "Gérer les utilisateurs": "Simamia Watumiaji",
      "Pilotage centralisé du circuit de gestion des stagiaires : suivi des dossiers, validations hiérarchiques, activités, présences et évaluations.": "Usimamizi wa kati wa mzunguko wa wanafunzi wa mafunzo ya vitendo: ufuatiliaji wa maombi, uidhinishaji, shughuli, mahudhurio na tathmini.",
      "Accès rapide aux modules (admin)": "Ufikiaji wa Haraka wa Moduli (Msimamizi)",
      "Utilisateurs": "Watumiaji",
      "Demandes de stage": "Maombi ya Mafunzo",
      "Documents": "Nyaraka",
      "Stages": "Mafunzo ya Vitendo",
      "Affectations": "Mgawo",
      "Activités et tâches": "Shughuli na Majukumu",
      "Présences": "Mahudhurio",
      "Évaluations": "Tathmini",
      "Historique": "Historia",
      "Paramètres": "Mipangilio",
      "Jan": "Jan",
      "Fév": "Feb",
      "Mar": "Mac",
      "Avr": "Apr",
      "Mai": "Mei",
      "Juin": "Jun",
      "Juil": "Jul",
      "Août": "Ago",
      "Sep": "Sep",
      "Oct": "Okt",
      "Nov": "Nov",
      "Déc": "Des"
    }
  };

  // Index inversé depuis FR ou EN ou SW vers la clé canonique FR
  const VERS_CLE_FR = {};
  Object.keys(DICT_TDB_ZONE_PRINCIPALE).forEach((langCode) => {
    const table = DICT_TDB_ZONE_PRINCIPALE[langCode];
    Object.entries(table).forEach(([frKey, val]) => {
      VERS_CLE_FR[String(frKey).trim()] = frKey;
      VERS_CLE_FR[String(val).trim()] = frKey;
    });
  });

  const obtenirLangueTdbZone = () => {
    const raw = String(
      (window.Trads && typeof window.Trads.obtenirLangue === "function" ? window.Trads.obtenirLangue() : "") ||
      localStorage.getItem("langue") ||
      localStorage.getItem("bbs_langue") ||
      document.documentElement.lang ||
      "fr"
    ).trim().toLowerCase();
    if (raw.startsWith("en")) return "en";
    if (raw.startsWith("sw")) return "sw";
    return "fr";
  };

  const traduireZonePrincipaleTableauDeBord = () => {
    if (!document.body) return;
    if (window.__enCoursTradTdbZone) return;
    window.__enCoursTradTdbZone = true;
    try {
      const lang = obtenirLangueTdbZone();
      const dico = DICT_TDB_ZONE_PRINCIPALE[lang] || DICT_TDB_ZONE_PRINCIPALE.fr;
      const racine = document.getElementById("contenu-principal") || document.querySelector("main") || document.body;

      // Traduire le titre "Espace Administrateur — Nom"
      const walker = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
      let noeud;
      while ((noeud = walker.nextNode())) {
        const parentTag = noeud.parentElement ? noeud.parentElement.tagName : "";
        if (parentTag === "SCRIPT" || parentTag === "STYLE") continue;
        const orig = noeud.nodeValue;
        if (!orig) continue;
        const trim = orig.trim();
        if (!trim) continue;

        if (trim.startsWith("Espace Administrateur")) {
          const suffixe = trim.replace(/^Espace Administrateur/, "");
          const prefixeTrad = lang === "en" ? "Administrator Space" : lang === "sw" ? "Eneo la Msimamizi" : "Espace Administrateur";
          const nouveau = orig.replace(trim, prefixeTrad + suffixe);
          if (nouveau !== orig) noeud.nodeValue = nouveau;
          continue;
        }

        const cleFr = VERS_CLE_FR[trim];
        if (cleFr && Object.prototype.hasOwnProperty.call(dico, cleFr)) {
          const cible = dico[cleFr];
          if (cible && cible !== trim) {
            noeud.nodeValue = orig.replace(trim, cible);
          }
        }
      }
    } finally {
      window.__enCoursTradTdbZone = false;
    }
  };

  window.Trads = window.Trads || {};
  window.Trads.traduireZonePrincipaleTableauDeBord = traduireZonePrincipaleTableauDeBord;

  window.addEventListener("changement-langue", () => {
    traduireZonePrincipaleTableauDeBord();
    setTimeout(traduireZonePrincipaleTableauDeBord, 80);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      traduireZonePrincipaleTableauDeBord();
      setTimeout(traduireZonePrincipaleTableauDeBord, 250);
    });
  } else {
    traduireZonePrincipaleTableauDeBord();
    setTimeout(traduireZonePrincipaleTableauDeBord, 250);
  }

  if (!window.__obsTradTdbZone && document.body) {
    window.__obsTradTdbZone = true;
    let planif = false;
    const obs = new MutationObserver(() => {
      if (planif) return;
      planif = true;
      requestAnimationFrame(() => {
        planif = false;
        traduireZonePrincipaleTableauDeBord();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
}


// --- Maintenir le titre principal dans la zone principale ---
if (typeof window !== "undefined") {
  const TITRE_ZONE_PRINCIPALE_FR = "Tableau de bord De Gestion Des Mouvements Des Stagiaires Au Sein De GLOBAL TECHNOLOGY.";
  const TITRE_ZONE_PRINCIPALE_EN = "Internship Movements Management Dashboard Within GLOBAL TECHNOLOGY.";
  const TITRE_ZONE_PRINCIPALE_SW = "Dashibodi ya Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo ya Vitendo Katika GLOBAL TECHNOLOGY.";

  const lireLangueZone = () => {
    const raw = String(
      (window.Trads && typeof window.Trads.obtenirLangue === "function" ? window.Trads.obtenirLangue() : "") ||
      localStorage.getItem("langue") ||
      localStorage.getItem("bbs_langue") ||
      document.documentElement.lang ||
      "fr"
    ).trim().toLowerCase();
    if (raw.startsWith("en")) return "en";
    if (raw.startsWith("sw")) return "sw";
    return "fr";
  };

  const texteTitreZone = () => {
    const lang = lireLangueZone();
    if (lang === "en") return TITRE_ZONE_PRINCIPALE_EN;
    if (lang === "sw") return TITRE_ZONE_PRINCIPALE_SW;
    return TITRE_ZONE_PRINCIPALE_FR;
  };

  const assurerTitreZonePrincipale = () => {
    if (!document.body) return;
    const zone = document.getElementById("contenu-principal") || document.querySelector("main");
    if (!zone) return;

    const idBandeau = "titre-fixe-zone-principale";
    let bandeau = document.getElementById(idBandeau);
    if (!bandeau) {
      bandeau = document.createElement("div");
      bandeau.id = idBandeau;
      bandeau.style.cssText = [
        "margin: 0 0 14px 0",
        "padding: 12px 18px",
        "border-radius: 12px",
        "background: #ffffff",
        "border: 1px solid #e2e8f0",
        "color: #0f172a",
        "font-size: 16px",
        "font-weight: 700",
        "line-height: 1.4",
        "box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04)"
      ].join("; ");
      zone.insertBefore(bandeau, zone.firstChild);
    } else if (zone.firstChild !== bandeau) {
      zone.insertBefore(bandeau, zone.firstChild);
    }

    const cible = texteTitreZone();
    if (bandeau.textContent !== cible) {
      bandeau.textContent = cible;
    }
  };

  window.addEventListener("changement-langue", () => {
    assurerTitreZonePrincipale();
    setTimeout(assurerTitreZonePrincipale, 80);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      assurerTitreZonePrincipale();
      setTimeout(assurerTitreZonePrincipale, 250);
    });
  } else {
    assurerTitreZonePrincipale();
    setTimeout(assurerTitreZonePrincipale, 250);
  }

  if (!window.__obsTitreZonePrincipale && document.body) {
    window.__obsTitreZonePrincipale = true;
    let raf = false;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        raf = false;
        assurerTitreZonePrincipale();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
}


// --- Suppression définitive du bandeau zone principale + traduction titre barre supérieure (FR/EN/SW) ---
if (typeof window !== "undefined") {
  const TITRES_TOPBAR_MOUVEMENTS = {
    fr: "Tableau de bord De Gestion Des Mouvements Des Stagiaires Au Sein De GLOBAL TECHNOLOGY.",
    en: "Internship Movements Management Dashboard Within GLOBAL TECHNOLOGY.",
    sw: "Dashibodi ya Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo ya Vitendo Katika GLOBAL TECHNOLOGY."
  };

  const VARIANTES_TITRE_MOUVEMENTS = new Set([
    "Tableau de bord De Gestion Des Mouvements Des Stagiaires Au Sein De GLOBAL TECHNOLOGY.",
    "Tableau de bord De Gestion Des Mouvements des Stagiaires Au Sein De GLOBAL TECHNOLOGY.",
    "Internship Movements Management Dashboard Within GLOBAL TECHNOLOGY.",
    "Dashibodi ya Usimamizi wa Mienendo ya Wanafunzi wa Mafunzo ya Vitendo Katika GLOBAL TECHNOLOGY."
  ]);

  const lireLangueTopbar = () => {
    const raw = String(
      (window.Trads && typeof window.Trads.obtenirLangue === "function" ? window.Trads.obtenirLangue() : "") ||
      localStorage.getItem("langue") ||
      localStorage.getItem("bbs_langue") ||
      document.documentElement.lang ||
      "fr"
    ).trim().toLowerCase();
    if (raw.startsWith("en")) return "en";
    if (raw.startsWith("sw")) return "sw";
    return "fr";
  };

  const appliquerTitreBarreSuperieureTraduit = () => {
    if (!document.body) return;

    // 1. Supprimer définitivement le bandeau ajouté dans la zone principale
    const bandeauZone = document.getElementById("titre-fixe-zone-principale");
    if (bandeauZone) bandeauZone.remove();
    const bandeauSousBar = document.getElementById("banniere-sous-barre-superieure");
    if (bandeauSousBar) bandeauSousBar.remove();

    // 2. Traduire le titre dans la barre supérieure selon la langue active
    const lang = lireLangueTopbar();
    const texteCible = TITRES_TOPBAR_MOUVEMENTS[lang] || TITRES_TOPBAR_MOUVEMENTS.fr;

    const barreSup = document.querySelector(
      "header, nav.topbar, .topbar, .barre-superieure, .barre_superieure, .entete-page, .page-header, [class*='topbar'], [class*='superieur']"
    );
    if (!barreSup) return;

    const walker = document.createTreeWalker(barreSup, NodeFilter.SHOW_TEXT);
    let noeud;
    let traduit = false;
    while ((noeud = walker.nextNode())) {
      const parentTag = noeud.parentElement ? noeud.parentElement.tagName : "";
      if (parentTag === "SCRIPT" || parentTag === "STYLE") continue;
      const orig = noeud.nodeValue;
      if (!orig) continue;
      const trim = orig.trim();
      if (VARIANTES_TITRE_MOUVEMENTS.has(trim)) {
        const nouveau = orig.replace(trim, texteCible);
        if (nouveau !== orig) noeud.nodeValue = nouveau;
        traduit = true;
      }
    }

    if (!traduit) {
      const cibleEl = barreSup.querySelector("h1, h2, .titre, .topbar-title, .page-title");
      if (cibleEl && cibleEl.textContent.trim() !== texteCible) {
        cibleEl.textContent = texteCible;
      }
    }
  };

  window.addEventListener("changement-langue", () => {
    appliquerTitreBarreSuperieureTraduit();
    setTimeout(appliquerTitreBarreSuperieureTraduit, 80);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      appliquerTitreBarreSuperieureTraduit();
      setTimeout(appliquerTitreBarreSuperieureTraduit, 250);
    });
  } else {
    appliquerTitreBarreSuperieureTraduit();
    setTimeout(appliquerTitreBarreSuperieureTraduit, 250);
  }

  if (!window.__obsTitreTopbarMouvements && document.body) {
    window.__obsTitreTopbarMouvements = true;
    let raf = false;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        raf = false;
        appliquerTitreBarreSuperieureTraduit();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
}

// --- Anti-doublon tuiles Profil / Profils sur le tableau de bord ---
if (typeof window !== "undefined") {
  const dedoublonnerTuilesProfilTdb = () => {
    const estAdmin = /admin/i.test(String((window.__utilisateurCourant && window.__utilisateurCourant.role) || localStorage.getItem("bbs_role") || ""));
    document.querySelectorAll(".tdb-ui-modules-grid").forEach((grille) => {
      const vus = new Set();
      Array.from(grille.children).forEach((tuile) => {
        const href = (tuile.getAttribute("href") || "").toLowerCase();
        const libelle = (tuile.textContent || "").trim().toLowerCase();
        if ((libelle === "profils" || href.includes("vue=profils")) && !estAdmin) {
          tuile.remove();
          return;
        }
        const cle = href || libelle;
        if (!cle) return;
        if (vus.has(cle)) {
          tuile.remove();
        } else {
          vus.add(cle);
        }
      });
    });
  };
  document.addEventListener("DOMContentLoaded", () => setTimeout(dedoublonnerTuilesProfilTdb, 80), { once: true });
  window.addEventListener("load", () => {
    dedoublonnerTuilesProfilTdb();
    setTimeout(dedoublonnerTuilesProfilTdb, 250);
  });
}

// --- Garantie tuiles Profil & Profils sans doublon ---
if (typeof window !== "undefined") {
  const estAdminConnecteTdb = () => {
    try {
      if (typeof Permissions !== "undefined" && typeof Permissions.estAdmin === "function" && Permissions.estAdmin()) {
        return true;
      }
    } catch (_) {}
    const r = String(
      (window.PageTableauDeBord && typeof window.PageTableauDeBord.obtenirRole === "function" && window.PageTableauDeBord.obtenirRole()) ||
      (window.__utilisateurCourant && window.__utilisateurCourant.role) ||
      localStorage.getItem("bbs_role") ||
      ""
    ).toLowerCase();
    return ["admin", "administrateur", "super_admin", "superadmin", "root"].includes(r.trim());
  };

  const synchroniserTuilesProfilTableauDeBord = () => {
    const estAdmin = estAdminConnecteTdb();
    const grilles = Array.from(document.querySelectorAll(".tdb-ui-modules-grid, #grille-modules, .modules-grid"));
    for (const grille of grilles) {
      if (!grille || !grille.parentElement) continue;
      const tuiles = Array.from(grille.children);
      const vus = new Set();
      let aProfil = false;

      for (const tuile of tuiles) {
        const href = String(tuile.getAttribute("href") || "").toLowerCase();
        const libelle = String(tuile.textContent || "").trim().toLowerCase();
        const estTuileProfils = libelle === "profils" || href.includes("vue=profils");
        const estTuileProfil = libelle === "profil" || href === "profil.html" || href.endsWith("/profil.html");

        if (estTuileProfils && !estAdmin) {
          tuile.remove();
          continue;
        }

        const cle = estTuileProfil ? "profil.html" : (estTuileProfils ? "profils" : (href || libelle));
        if (!cle) continue;
        if (vus.has(cle)) {
          tuile.remove();
          continue;
        }
        vus.add(cle);
        if (estTuileProfil) aProfil = true;
      }

      if (!aProfil) {
        const lienProfil = document.createElement("a");
        lienProfil.href = "profil.html";
        lienProfil.className = "tdb-ui-mod-tile";
        lienProfil.setAttribute("data-tuile-auto", "profil");
        lienProfil.innerHTML = '<i class="fas fa-user"></i><span>Profil</span>';
        grille.appendChild(lienProfil);
      }

      if (estAdmin) {
        const existeProfils = Array.from(grille.children).some((el) => {
          const h = String(el.getAttribute("href") || "").toLowerCase();
          const t = String(el.textContent || "").trim().toLowerCase();
          return t === "profils" || h.includes("vue=profils");
        });
        if (!existeProfils) {
          const lienProfils = document.createElement("a");
          lienProfils.href = "utilisateurs.html?vue=profils";
          lienProfils.className = "tdb-ui-mod-tile";
          lienProfils.setAttribute("data-tuile-auto", "profils-admin");
          lienProfils.innerHTML = '<i class="fas fa-users-cog"></i><span>Profils</span>';
          grille.appendChild(lienProfils);
        }
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(synchroniserTuilesProfilTableauDeBord, 100), { once: true });
  } else {
    setTimeout(synchroniserTuilesProfilTableauDeBord, 100);
  }
  window.addEventListener("load", () => {
    synchroniserTuilesProfilTableauDeBord();
    setTimeout(synchroniserTuilesProfilTableauDeBord, 300);
  });
}
