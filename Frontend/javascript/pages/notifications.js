const PageNotifications = (() => {
  let cacheNotifs = [];
  let filtreType = "";
  let filtreStatut = "toutes";
  let filtrePeriode = "toute";
  let filtreRecherche = "";
  let pageCourante = 1;
  const PAR_PAGE = 7;
  let conteneurActif = null;
  let hookInstalle = false;

  function obtenirLangueCourante() {
    const l = (window.Trads && typeof window.Trads.obtenirLangue === "function"
      ? window.Trads.obtenirLangue()
      : (document.documentElement.lang || localStorage.getItem("langue") || "fr")).toLowerCase();
    return ["fr", "en", "sw"].includes(l) ? l : "fr";
  }

  function t(cle, params) {
    if (typeof window.tNotifPage === "function") return window.tNotifPage(cle, params);
    return cle;
  }

  function notifier(msg, type = "succes") {
    if (typeof Notifications !== "undefined" && typeof Notifications[type] === "function") {
      Notifications[type](msg);
    } else if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") {
      Alertes.afficher(msg, type);
    }
  }

  async function requeteApi(url, options = {}) {
    const client = (typeof window !== "undefined" && window.ApiClient) || ApiClient;
    const opts = Object.assign({}, options);
    if (opts.methode && !opts.method) opts.method = opts.methode;
    return client.requete(url, opts);
  }

  async function appelerApiNotifications(chemin, options = {}) {
    if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
      return await ApiClient.requete(chemin, options);
    }
    if (typeof requeteApi === "function") {
      return await requeteApi(chemin, options);
    }
    const token = localStorage.getItem("bbs_jeton") || localStorage.getItem("token") || sessionStorage.getItem("token") || "";
    const headers = Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: "Bearer " + token } : {}, options.headers || {});
    const res = await fetch("/api" + chemin, Object.assign({}, options, { headers }));
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  }

  function synchroniserCompteurGlobal(notifications) {
    const liste = Array.isArray(notifications) ? notifications : [];
    const nonLues = liste.filter((n) => !Boolean(Number(n.lu))).length;
    const badge = document.getElementById("compteur-notifications");
    if (badge) {
      badge.textContent = String(nonLues);
      badge.style.display = nonLues > 0 ? "" : "none";
    }
    if (window.PageHote && typeof window.PageHote.mettreAJourBadgeNotifications === "function") {
      try { window.PageHote.mettreAJourBadgeNotifications(nonLues); } catch (_) {}
    }
    try {
      window.dispatchEvent(new CustomEvent("notifications:mise-a-jour", { detail: { nonLues, count: nonLues, notifications: liste } }));
    } catch (_) {}
  }

  async function chargerNotifications() {
    const rep = await appelerApiNotifications("/notifications").catch(() => null);
    if (Array.isArray(rep)) {
      cacheNotifs = rep;
    } else if (Array.isArray(rep?.donnees?.notifications)) {
      cacheNotifs = rep.donnees.notifications;
    } else if (Array.isArray(rep?.data?.notifications)) {
      cacheNotifs = rep.data.notifications;
    } else if (Array.isArray(rep?.donnees)) {
      cacheNotifs = rep.donnees;
    } else if (Array.isArray(rep?.notifications)) {
      cacheNotifs = rep.notifications;
    } else {
      cacheNotifs = [];
    }
    cacheNotifs = cacheNotifs.slice().sort((a, b) => {
      const luA = Number(a.lu) ? 1 : 0;
      const luB = Number(b.lu) ? 1 : 0;
      if (luA !== luB) return luA - luB;
      return new Date(b.date_creation || 0) - new Date(a.date_creation || 0);
    });
    synchroniserCompteurGlobal(cacheNotifs);
  }

  function estAujourdhui(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    return d.getFullYear() === now.getFullYear() &&
           d.getMonth() === now.getMonth() &&
           d.getDate() === now.getDate();
  }

  function normaliserTexteNotif(v) {
    return String(v || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function filtrerNotifications() {
    const q = normaliserTexteNotif(filtreRecherche);
    const typeCible = normaliserTexteNotif(filtreType);
    const maintenant = new Date();

    return cacheNotifs.filter((n) => {
      // Filtre recherche texte (titre, message, type)
      if (q) {
        const bloc = normaliserTexteNotif(
          `${n.titre || ""} ${n.message || ""} ${n.type_notification || ""}`
        );
        if (!bloc.includes(q)) return false;
      }

      // Filtre type
      if (typeCible && typeCible !== "tous" && typeCible !== "toutes") {
        const typeNorm = normaliserTexteNotif(n.type_notification);
        if (typeNorm !== typeCible && !typeNorm.includes(typeCible)) return false;
      }

      // Filtre statut
      const estLu = Boolean(Number(n.lu));
      if (filtreStatut === "non_lues" && estLu) return false;
      if (filtreStatut === "lues" && !estLu) return false;

      // Filtre période
      if (filtrePeriode && filtrePeriode !== "toute") {
        const d = new Date(n.date_creation);
        if (Number.isNaN(d.getTime())) return false;
        const diffMs = maintenant.getTime() - d.getTime();
        const diffJours = diffMs / (1000 * 60 * 60 * 24);
        if (filtrePeriode === "aujourdhui") {
          if (
            d.getFullYear() !== maintenant.getFullYear() ||
            d.getMonth() !== maintenant.getMonth() ||
            d.getDate() !== maintenant.getDate()
          ) {
            return false;
          }
        } else if (filtrePeriode === "7j" || filtrePeriode === "7_jours" || filtrePeriode === "semaine") {
          if (diffJours > 7) return false;
        } else if (filtrePeriode === "30j" || filtrePeriode === "30_jours" || filtrePeriode === "mois") {
          if (diffJours > 30) return false;
        }
      }

      return true;
    });
  }

  function styleType(typeRaw) {
    const k = String(typeRaw || "systeme").toLowerCase().trim();
    const map = {
      affectation: { cle: "type_affectation", icone: "fa-check", col: "#16a34a", bg: "#dcfce7", badgeBg: "#dcfce7", badgeCol: "#15803d" },
      activite: { cle: "type_activite", icone: "fa-calendar-days", col: "#2563eb", bg: "#dbeafe", badgeBg: "#dbeafe", badgeCol: "#1d4ed8" },
      demande: { cle: "type_demande", icone: "fa-exclamation", col: "#ea580c", bg: "#ffedd5", badgeBg: "#ffedd5", badgeCol: "#c2410c" },
      rapport: { cle: "type_rapport", icone: "fa-info", col: "#7c3aed", bg: "#ede9fe", badgeBg: "#ede9fe", badgeCol: "#6d28d9" },
      rappel: { cle: "type_rappel", icone: "fa-bell", col: "#0284c7", bg: "#e0f2fe", badgeBg: "#dcfce7", badgeCol: "#15803d" },
      evaluation: { cle: "type_evaluation", icone: "fa-trophy", col: "#9333ea", bg: "#f3e8ff", badgeBg: "#f3e8ff", badgeCol: "#7e22ce" },
      mouvement: { cle: "type_mouvement", icone: "fa-arrows-rotate", col: "#d97706", bg: "#fef3c7", badgeBg: "#d1fae5", badgeCol: "#047857" },
      presence: { cle: "type_presence", icone: "fa-clock", col: "#0d9488", bg: "#ccfbf1", badgeBg: "#ccfbf1", badgeCol: "#0f766e" },
      stage: { cle: "type_stage", icone: "fa-briefcase", col: "#4f46e5", bg: "#e0e7ff", badgeBg: "#e0e7ff", badgeCol: "#4338ca" }
    };
    const info = map[k] || {
      cle: null,
      icone: "fa-bell",
      col: "#2563eb",
      bg: "#eff6ff",
      badgeBg: "#e2e8f0",
      badgeCol: "#334155"
    };
    const libelle = info.cle ? t(info.cle) : (typeRaw || t("type_systeme"));
    return Object.assign({}, info, { libelle });
  }

  function formaterDateHeure(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return Formatage.echapper(String(dateStr));
    const localeMap = { fr: "fr-FR", en: "en-GB", sw: "sw-KE" };
    const loc = localeMap[obtenirLangueCourante()] || "fr-FR";
    const jour = String(d.getDate()).padStart(2, "0");
    const mois = String(d.getMonth() + 1).padStart(2, "0");
    const annee = d.getFullYear();
    const heure = d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
    return { dateCourte: jour + "/" + mois + "/" + annee, heure };
  }

  function injecterStyles() {
    if (document.getElementById("styles-page-notifications")) return;
    const style = document.createElement("style");
    style.id = "styles-page-notifications";
    style.textContent = `
      .notif-page-wrap { display: flex; flex-direction: column; gap: 18px; }
      .notif-banner {
        position: relative;
        overflow: hidden;
        border-radius: 14px;
        background: linear-gradient(95deg, #1d4ed8 0%, #2563eb 48%, #38bdf8 100%);
        color: #ffffff;
        padding: 20px 26px;
        display: flex;
        align-items: center;
        gap: 18px;
        box-shadow: 0 8px 24px rgba(37, 99, 235, 0.18);
      }
      .notif-banner::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, rgba(29, 78, 216, 0.92) 0%, rgba(37, 99, 235, 0.65) 55%, rgba(255, 255, 255, 0.12) 100%);
        pointer-events: none;
      }
      .notif-banner > * { position: relative; z-index: 1; }
      .notif-banner-icon {
        width: 52px; height: 52px; border-radius: 14px;
        background: rgba(255, 255, 255, 0.18);
        display: flex; align-items: center; justify-content: center;
        font-size: 24px; flex-shrink: 0;
      }
      .notif-banner h1 { margin: 0; font-size: 24px; font-weight: 700; color: #ffffff; line-height: 1.2; }
      .notif-banner p { margin: 4px 0 0; font-size: 13.5px; color: rgba(255, 255, 255, 0.92); }

      .notif-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 14px;
      }
      @media (max-width: 1024px) { .notif-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 560px) { .notif-kpis { grid-template-columns: 1fr; } }

      .notif-kpi-card {
        position: relative;
        border-radius: 12px;
        padding: 16px 18px;
        display: flex;
        align-items: center;
        gap: 14px;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background: var(--surface-carte, #ffffff);
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .notif-kpi-card:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08); }
      .notif-kpi-card.kpi-total { background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-color: #bfdbfe; }
      .notif-kpi-card.kpi-non-lues { background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-color: #bae6fd; }
      .notif-kpi-card.kpi-lues { background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border-color: #bbf7d0; }
      .notif-kpi-card.kpi-aujourdhui { background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%); border-color: #e9d5ff; }

      .notif-kpi-ico {
        width: 44px; height: 44px; border-radius: 11px;
        display: flex; align-items: center; justify-content: center;
        font-size: 19px; flex-shrink: 0;
      }
      .kpi-total .notif-kpi-ico { background: #2563eb; color: #fff; }
      .kpi-non-lues .notif-kpi-ico { background: #3b82f6; color: #fff; }
      .kpi-lues .notif-kpi-ico { background: #16a34a; color: #fff; }
      .kpi-aujourdhui .notif-kpi-ico { background: #9333ea; color: #fff; }

      .notif-kpi-val { font-size: 24px; font-weight: 800; line-height: 1.1; color: #0f172a; }
      .notif-kpi-lbl { font-size: 13px; font-weight: 600; color: #334155; margin-top: 2px; }
      .notif-kpi-sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
      .notif-kpi-pill {
        position: absolute; top: -8px; right: 10px;
        background: #ef4444; color: #fff; font-size: 11px; font-weight: 700;
        padding: 2px 7px; border-radius: 999px; box-shadow: 0 2px 6px rgba(239, 68, 68, 0.35);
      }

      .notif-grid-main {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 295px;
        gap: 18px;
        align-items: start;
      }
      @media (max-width: 980px) { .notif-grid-main { grid-template-columns: 1fr; } }

      .notif-panel {
        background: var(--surface-carte, #ffffff);
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
      }
      .notif-panel-hd {
        padding: 14px 18px;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .notif-panel-title {
        display: flex; align-items: center; gap: 10px;
        font-size: 16px; font-weight: 700; color: #0f172a; margin: 0;
      }
      .notif-panel-title i { color: #2563eb; }
      .notif-toolbar-btns { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

      .notif-btn-outline-blue {
        background: #eff6ff; color: #1d4ed8; border: 1px solid #93c5fd;
        border-radius: 8px; padding: 7px 12px; font-size: 12.5px; font-weight: 600;
        cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      }
      .notif-btn-outline-blue:hover { background: #dbeafe; }

      .notif-btn-outline-red {
        background: #fef2f2; color: #dc2626; border: 1px solid #fca5a5;
        border-radius: 8px; padding: 7px 12px; font-size: 12.5px; font-weight: 600;
        cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      }
      .notif-btn-outline-red:hover { background: #fee2e2; }

      .notif-row {
        display: grid;
        grid-template-columns: 14px 40px minmax(0, 1fr) auto auto auto auto;
        align-items: center;
        gap: 12px;
        padding: 12px 18px;
        border-bottom: 1px solid #f1f5f9;
        transition: background 0.15s ease;
      }
      .notif-row:last-child { border-bottom: none; }
      .notif-row.non-lue { background: #f8fbff; }
      .notif-row:hover { background: #f1f5f9; }
      @media (max-width: 760px) {
        .notif-row { grid-template-columns: 12px 36px minmax(0, 1fr); gap: 8px; }
      }

      .notif-dot { width: 8px; height: 8px; border-radius: 50%; background: transparent; justify-self: center; }
      .notif-row.non-lue .notif-dot { background: #2563eb; }

      .notif-type-ico {
        width: 36px; height: 36px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 14px; flex-shrink: 0;
      }
      .notif-titre { font-size: 14px; font-weight: 700; color: #0f172a; margin: 0; }
      .notif-msg { font-size: 12.5px; color: #475569; margin: 2px 0 0; }

      .notif-badge-type {
        font-size: 11.5px; font-weight: 600; padding: 3px 10px;
        border-radius: 999px; white-space: nowrap;
      }
      .notif-date-box {
        font-size: 11.5px; color: #64748b; line-height: 1.3;
        min-width: 76px; text-align: left;
      }
      .notif-btn-voir {
        background: #ffffff; color: #2563eb; border: 1px solid #93c5fd;
        border-radius: 7px; padding: 5px 12px; font-size: 12px; font-weight: 600;
        cursor: pointer; white-space: nowrap;
      }
      .notif-btn-voir:hover { background: #2563eb; color: #ffffff; }

      .notif-btn-lu {
        width: 24px; height: 24px; border-radius: 50%;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; font-size: 11px; border: 1.5px solid #cbd5e1;
        background: #ffffff; color: transparent; padding: 0;
      }
      .notif-btn-lu.est-lu {
        background: #2563eb; border-color: #2563eb; color: #ffffff;
      }

      .notif-btn-suppr {
        background: transparent; border: none; color: #94a3b8;
        cursor: pointer; padding: 4px 6px; border-radius: 6px; font-size: 12.5px;
      }
      .notif-btn-suppr:hover { color: #dc2626; background: #fef2f2; }

      .notif-footer-bar {
        padding: 12px 18px;
        border-top: 1px solid #e2e8f0;
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px; flex-wrap: wrap; font-size: 12.5px; color: #475569;
      }
      .notif-pagination { display: flex; align-items: center; gap: 4px; }
      .notif-page-btn {
        min-width: 28px; height: 28px; padding: 0 7px;
        border-radius: 6px; border: 1px solid #cbd5e1;
        background: #ffffff; color: #334155; font-size: 12px; font-weight: 600;
        cursor: pointer;
      }
      .notif-page-btn.active { background: #2563eb; color: #ffffff; border-color: #2563eb; }
      .notif-page-btn:disabled { opacity: 0.45; cursor: not-allowed; }

      .notif-side-stack { display: flex; flex-direction: column; gap: 16px; }
      .notif-filter-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
      .notif-field label { display: block; font-size: 12px; font-weight: 600; color: #334155; margin-bottom: 5px; }
      .notif-field select {
        width: 100%; padding: 8px 10px; border-radius: 8px;
        border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; font-size: 13px;
      }
      .notif-btn-apply {
        width: 100%; background: #2563eb; color: #ffffff; border: none;
        border-radius: 8px; padding: 9px 12px; font-size: 13px; font-weight: 600;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      }
      .notif-btn-apply:hover { background: #1d4ed8; }
      .notif-btn-reset {
        width: 100%; background: #f8fafc; color: #475569; border: 1px solid #cbd5e1;
        border-radius: 8px; padding: 7px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
      }

      .notif-info-box { padding: 14px 16px; }
      .notif-info-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
      .notif-info-texte { font-size: 13px; color: #334155; font-weight: 500; flex: 1; }
      .notif-bell-badge-wrap { position: relative; font-size: 32px; color: #f59e0b; flex-shrink: 0; }
      .notif-bell-badge-num {
        position: absolute; top: -4px; right: -6px;
        background: #ef4444; color: #fff; font-size: 10.5px; font-weight: 700;
        min-width: 18px; height: 18px; border-radius: 999px;
        display: flex; align-items: center; justify-content: center; padding: 0 4px;
      }
      .notif-btn-all {
        width: 100%; background: #2563eb; color: #ffffff; border: none;
        border-radius: 8px; padding: 9px 12px; font-size: 13px; font-weight: 600;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      }
      .notif-btn-all:hover { background: #1d4ed8; }
      .notif-empty { padding: 36px 20px; text-align: center; color: #64748b; font-size: 13.5px; }
      #zone-liste-notifs::-webkit-scrollbar { width: 7px; }
      #zone-liste-notifs::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 999px; }
      #zone-liste-notifs::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 999px; }
      #zone-liste-notifs::-webkit-scrollbar-thumb:hover { background: #64748b; }
    `;
    document.head.appendChild(style);
  }

  function ouvrirModalDetail(n) {
    const st = styleType(n.type_notification);
    const dt = formaterDateHeure(n.date_creation);
    const estLu = Boolean(Number(n.lu));
    const html = `
      <div style="display:flex;flex-direction:column;gap:12px;font-size:13.5px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="notif-badge-type" style="background:${st.badgeBg};color:${st.badgeCol};">${Formatage.echapper(st.libelle)}</span>
          <span style="color:#64748b;font-size:12.5px;">${dt.dateCourte} ${dt.heure}</span>
          <span style="margin-left:auto;font-weight:600;color:${estLu ? "#16a34a" : "#2563eb"};">${estLu ? t("etat_lu") : t("etat_non_lu")}</span>
        </div>
        <div style="padding:12px 14px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;color:#1e293b;line-height:1.5;">
          ${Formatage.echapper(n.message || "")}
        </div>
        ${n.reference_type ? `<div style="font-size:12.5px;color:#475569;"><strong>${t("detail_ref")} :</strong> ${Formatage.echapper(n.reference_type)}${n.reference_id ? " #" + Formatage.echapper(String(n.reference_id)) : ""}</div>` : ""}
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button type="button" class="bouton contour petit" id="btn-fermer-notif-detail">${t("btn_fermer")}</button>
        </div>
      </div>
    `;

    if (typeof ouvrirModaleFormulaire === "function") {
      ouvrirModaleFormulaire(n.titre || t("detail_titre"), html, (body) => {
        body.querySelector("#btn-fermer-notif-detail")?.addEventListener("click", () => {
          if (typeof fermerModaleFormulaire === "function") fermerModaleFormulaire();
        });
      });
    } else {
      window.alert((n.titre || t("detail_titre")) + "\n\n" + (n.message || ""));
    }
  }

  async function marquerLueSiBesoin(n) {
    if (!n || Number(n.lu)) return;
    n.lu = 1;
    await requeteApi("/notifications/" + n.id_notification + "/lire", { methode: "PATCH", corps: {} }).catch(() => null);
    if (typeof NotifService !== "undefined" && typeof NotifService.actualiserCompteur === "function") {
      await NotifService.actualiserCompteur();
    }
  }

  async function basculerLecture(n) {
    const prochainLu = Number(n.lu) ? 0 : 1;
    n.lu = prochainLu;
    if (prochainLu === 1) {
      await requeteApi("/notifications/" + n.id_notification + "/lire", { methode: "PATCH", corps: {} }).catch(() => null);
      notifier(t("msg_etat_lu"), "succes");
    } else {
      await requeteApi("/notifications/" + n.id_notification + "/non-lu", { methode: "PATCH", corps: {} }).catch(() => null);
      notifier(t("msg_etat_non_lu"), "info");
    }
    if (typeof NotifService !== "undefined" && typeof NotifService.actualiserCompteur === "function") {
      await NotifService.actualiserCompteur();
    }
    rendreVue(conteneurActif);
  }

  async function supprimerUne(id) {
    if (!window.confirm(t("confirm_suppr_une"))) return;
    await requeteApi("/notifications/" + id, { methode: "DELETE" }).catch(() => null);
    cacheNotifs = cacheNotifs.filter((x) => Number(x.id_notification) !== Number(id));
    notifier(t("msg_suppr_ok"), "succes");
    if (typeof NotifService !== "undefined" && typeof NotifService.actualiserCompteur === "function") {
      await NotifService.actualiserCompteur();
    }
    rendreVue(conteneurActif);
  }

  function rendreVue(conteneur) {
    if (!conteneur) return;
    injecterStyles();

    const total = cacheNotifs.length;
    const nonLues = cacheNotifs.filter((n) => !Number(n.lu)).length;
    const lues = total - nonLues;
    const aujourdHui = cacheNotifs.filter((n) => estAujourdhui(n.date_creation)).length;

    const typesUniques = Array.from(new Set(
      cacheNotifs.map((n) => String(n.type_notification || "").trim()).filter(Boolean)
    ));

    const filtrees = filtrerNotifications();
    const totalPages = Math.max(1, Math.ceil(filtrees.length / PAR_PAGE));
    if (pageCourante > totalPages) pageCourante = totalPages;
    const debutIdx = (pageCourante - 1) * PAR_PAGE;
    const pageItems = filtrees.slice(debutIdx, debutIdx + PAR_PAGE);
    const debutAff = filtrees.length ? debutIdx + 1 : 0;
    const finAff = debutIdx + pageItems.length;

    conteneur.innerHTML = `
      <div class="notif-page-wrap">
        <div class="notif-banner">
          <div class="notif-banner-icon"><i class="fas fa-bell"></i></div>
          <div>
            <h1>${Formatage.echapper(t("titre_page"))}</h1>
            <p>${Formatage.echapper(t("sous_titre"))}</p>
          </div>
        </div>

        <div class="notif-kpis">
          <div class="notif-kpi-card kpi-total" data-kpi-filtre="toutes">
            <div class="notif-kpi-ico"><i class="fas fa-bell"></i></div>
            <div>
              <div class="notif-kpi-val">${total}</div>
              <div class="notif-kpi-lbl">${Formatage.echapper(t("kpi_total"))}</div>
            </div>
          </div>

          <div class="notif-kpi-card kpi-non-lues" data-kpi-filtre="non_lues">
            ${nonLues > 0 ? `<span class="notif-kpi-pill">${nonLues}</span>` : ""}
            <div class="notif-kpi-ico"><i class="fas fa-envelope"></i></div>
            <div>
              <div class="notif-kpi-val">${nonLues}</div>
              <div class="notif-kpi-lbl">${Formatage.echapper(t("kpi_non_lues"))}</div>
            </div>
          </div>

          <div class="notif-kpi-card kpi-lues" data-kpi-filtre="lues">
            <div class="notif-kpi-ico"><i class="fas fa-check"></i></div>
            <div>
              <div class="notif-kpi-val">${lues}</div>
              <div class="notif-kpi-lbl">${Formatage.echapper(t("kpi_lues"))}</div>
            </div>
          </div>

          <div class="notif-kpi-card kpi-aujourdhui" data-kpi-periode="aujourdhui">
            <div class="notif-kpi-ico"><i class="fas fa-calendar-day"></i></div>
            <div>
              <div class="notif-kpi-val">${Formatage.echapper(t("kpi_aujourd_hui"))}</div>
              <div class="notif-kpi-sub">${Formatage.echapper(t("kpi_aujourd_hui_sub", { n: aujourdHui }))}</div>
            </div>
          </div>
        </div>

        <div class="notif-grid-main">
          <div class="notif-panel">
            <div class="notif-panel-hd">
              <h2 class="notif-panel-title">
                <i class="fas fa-list-ul"></i>
                <span>${Formatage.echapper(t("liste_titre"))}</span>
              </h2>
              <div class="notif-toolbar-btns">
                <button type="button" class="notif-btn-outline-blue" id="btn-tout-lire">
                  <i class="fas fa-check-double"></i>
                  <span>${Formatage.echapper(t("btn_tout_lire"))}</span>
                </button>
                <button type="button" class="notif-btn-outline-red" id="btn-supprimer-tout">
                  <i class="fas fa-trash"></i>
                  <span>${Formatage.echapper(t("btn_supprimer_tout"))}</span>
                </button>
              </div>
            </div>

            <div id="zone-liste-notifs" style="max-height:460px;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#94a3b8 #f1f5f9;">
              ${pageItems.length ? pageItems.map((n) => {
                const estLu = Boolean(Number(n.lu));
                const st = styleType(n.type_notification);
                const dt = formaterDateHeure(n.date_creation);
                return `
                  <div class="notif-row ${estLu ? "" : "non-lue"}" data-notif-id="${n.id_notification}">
                    <span class="notif-dot"></span>
                    <div class="notif-type-ico" style="background:${st.bg};color:${st.col};">
                      <i class="fas ${st.icone}"></i>
                    </div>
                    <div>
                      <div class="notif-titre">${Formatage.echapper(n.titre || "")}</div>
                      <div class="notif-msg">${Formatage.echapper(n.message || "")}</div>
                    </div>
                    <span class="notif-badge-type" style="background:${st.badgeBg};color:${st.badgeCol};">${Formatage.echapper(st.libelle)}</span>
                    <div class="notif-date-box">
                      <div><i class="far fa-calendar"></i> ${dt.dateCourte}</div>
                      <div>${dt.heure}</div>
                    </div>
                    <button type="button" class="notif-btn-voir" data-action="voir" data-id="${n.id_notification}">${Formatage.echapper(t("btn_voir"))}</button>
                    <button type="button" class="notif-btn-lu ${estLu ? "est-lu" : ""}" data-action="toggle-lu" data-id="${n.id_notification}" title="${Formatage.echapper(estLu ? t("marquer_non_lu") : t("marquer_lu"))}">
                      <i class="fas fa-check"></i>
                    </button>
                    <button type="button" class="notif-btn-suppr" data-action="supprimer" data-id="${n.id_notification}" title="${Formatage.echapper(t("btn_supprimer"))}">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </div>
                `;
    // __appelZonePrincipaleTrads
    try { if (typeof window !== "undefined" && window.Trads && typeof window.Trads.appliquerZonePrincipale === "function") { window.Trads.appliquerZonePrincipale(conteneur); } } catch (_) {}
    // __appliquerFormulairesPage
    try { if (typeof window !== "undefined" && window.Trads && typeof window.Trads.appliquerFormulaires === "function") { window.Trads.appliquerFormulaires(conteneur); } } catch (_) {}
              }).join("") : `<div class="notif-empty">${Formatage.echapper(t("aucune_notif"))}</div>`}
            </div>

            <div class="notif-footer-bar">
              <div>${Formatage.echapper(t("affichage_range", { debut: debutAff, fin: finAff, total: filtrees.length }))}</div>
              <div class="notif-pagination" style="font-size:12px;color:#64748b;">${finAff} notification(s)</div>
            </div>
          </div>

          <div class="notif-side-stack">
            <div class="notif-panel">
              <div class="notif-panel-hd">
                <h3 class="notif-panel-title">
                  <i class="fas fa-filter"></i>
                  <span>${Formatage.echapper(t("filtres_titre"))}</span>
                </h3>
              </div>
              <div class="notif-filter-body">
                <div class="notif-field">
                  <label for="notif-filtre-recherche">Recherche</label>
                  <input type="search" id="notif-filtre-recherche" value="${Formatage.echapper(filtreRecherche)}" placeholder="Titre, message, utilisateur..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;color:#0f172a;" />
                </div>
                <div class="notif-field">
                  <label for="notif-filtre-type">${Formatage.echapper(t("lbl_type"))}</label>
                  <select id="notif-filtre-type">
                    <option value="">Tous les types</option>
                    ${Array.from(new Set([
                      "utilisateur",
                      "demande",
                      "affectation",
                      "mouvement",
                      "activite",
                      "presence",
                      "evaluation",
                      "parametre",
                      "info",
                      ...typesUniques
                    ])).map((tp) => `<option value="${Formatage.echapper(tp)}" ${normaliserTexteNotif(filtreType) === normaliserTexteNotif(tp) ? "selected" : ""}>${Formatage.echapper(tp.charAt(0).toUpperCase() + tp.slice(1))}</option>`).join("")}
                  </select>
                </div>

                <div class="notif-field">
                  <label for="notif-filtre-statut">${Formatage.echapper(t("lbl_statut"))}</label>
                  <select id="notif-filtre-statut">
                    <option value="toutes" ${filtreStatut === "toutes" ? "selected" : ""}>${Formatage.echapper(t("tous_statuts"))}</option>
                    <option value="non_lues" ${filtreStatut === "non_lues" ? "selected" : ""}>${Formatage.echapper(t("statut_non_lues"))}</option>
                    <option value="lues" ${filtreStatut === "lues" ? "selected" : ""}>${Formatage.echapper(t("statut_lues"))}</option>
                  </select>
                </div>

                <div class="notif-field">
                  <label for="notif-filtre-periode">${Formatage.echapper(t("lbl_periode"))}</label>
                  <select id="notif-filtre-periode">
                    <option value="toute" ${filtrePeriode === "toute" ? "selected" : ""}>${Formatage.echapper(t("periode_toute"))}</option>
                    <option value="7j" ${filtrePeriode === "7j" ? "selected" : ""}>${Formatage.echapper(t("periode_7j"))}</option>
                    <option value="30j" ${filtrePeriode === "30j" ? "selected" : ""}>${Formatage.echapper(t("periode_30j"))}</option>
                    <option value="aujourdhui" ${filtrePeriode === "aujourdhui" ? "selected" : ""}>${Formatage.echapper(t("periode_aujourdhui"))}</option>
                  </select>
                </div>

                <button type="button" class="notif-btn-apply" id="btn-appliquer-filtres">
                  <i class="fas fa-search"></i>
                  <span>${Formatage.echapper(t("btn_appliquer"))}</span>
                </button>
                <button type="button" class="notif-btn-reset" id="btn-reinitialiser-filtres">
                  ${Formatage.echapper(t("btn_reinitialiser"))}
                </button>
              </div>
            </div>

            <div class="notif-panel">
              <div class="notif-panel-hd">
                <h3 class="notif-panel-title">
                  <i class="fas fa-circle-info"></i>
                  <span>${Formatage.echapper(t("info_titre"))}</span>
                </h3>
              </div>
              <div class="notif-info-box">
                <div class="notif-info-top">
                  <div class="notif-info-texte">
                    ${Formatage.echapper(nonLues > 0 ? t("info_non_lues", { n: nonLues }) : t("info_aucune_non_lue"))}
                  </div>
                  <div class="notif-bell-badge-wrap">
                    <i class="fas fa-bell"></i>
                    ${nonLues > 0 ? `<span class="notif-bell-badge-num">${nonLues}</span>` : ""}
                  </div>
                </div>
                <button type="button" class="notif-btn-all" id="btn-voir-toutes-notifs">
                  <i class="fas fa-eye"></i>
                  <span>${Formatage.echapper(t("btn_voir_toutes"))}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Événements KPI
    conteneur.querySelectorAll("[data-kpi-filtre]").forEach((el) => {
      el.addEventListener("click", () => {
        filtreStatut = el.getAttribute("data-kpi-filtre") || "toutes";
        filtrePeriode = "toute";
        pageCourante = 1;
        rendreVue(conteneur);
      });
    });
    conteneur.querySelector("[data-kpi-periode]")?.addEventListener("click", () => {
      filtrePeriode = "aujourdhui";
      pageCourante = 1;
      rendreVue(conteneur);
    });

    // Filtres
// Tout marquer comme lu
    conteneur.querySelector("#btn-tout-lire")?.addEventListener("click", async () => {
      await requeteApi("/notifications/tout-lire", { methode: "PATCH", corps: {} }).catch(() => null);
      cacheNotifs = cacheNotifs.map((x) => Object.assign({}, x, { lu: 1 }));
      notifier(t("msg_tout_lu"), "succes");
      if (typeof NotifService !== "undefined" && typeof NotifService.actualiserCompteur === "function") {
        await NotifService.actualiserCompteur();
      }
      rendreVue(conteneur);
    });

    // Supprimer tout
    conteneur.querySelector("#btn-supprimer-tout")?.addEventListener("click", async () => {
      if (!cacheNotifs.length) return;
      if (!window.confirm(t("confirm_suppr_tout"))) return;
      await requeteApi("/notifications/tout", { methode: "DELETE" }).catch(() => null);
      cacheNotifs = [];
      pageCourante = 1;
      notifier(t("msg_suppr_tout"), "succes");
      if (typeof NotifService !== "undefined" && typeof NotifService.actualiserCompteur === "function") {
        await NotifService.actualiserCompteur();
      }
      rendreVue(conteneur);
    });

    // Actions ligne : Voir / Bascule lu / Supprimer
    conteneur.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const id = Number(btn.getAttribute("data-id"));
        const action = btn.getAttribute("data-action");
        const item = cacheNotifs.find((x) => Number(x.id_notification) === id);
        if (!item) return;

        if (action === "voir") {
          await marquerLueSiBesoin(item);
          rendreVue(conteneur);
          ouvrirModalDetail(item);
        } else if (action === "toggle-lu") {
          await basculerLecture(item);
        } else if (action === "supprimer") {
          await supprimerUne(id);
        }
      });
    });

    // Pagination
    conteneur.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-page");
        if (p === "first") pageCourante = 1;
        else if (p === "prev") pageCourante = Math.max(1, pageCourante - 1);
        else if (p === "next") pageCourante = Math.min(totalPages, pageCourante + 1);
        else if (p === "last") pageCourante = totalPages;
        else pageCourante = Number(p) || 1;
        rendreVue(conteneur);
      });
    });
  }

  function installerHookLangue() {
    if (hookInstalle || typeof window === "undefined") return;
    hookInstalle = true;
    const relancerSiActif = () => {
      if (conteneurActif && conteneurActif.querySelector(".notif-page-wrap")) {
        rendreVue(conteneurActif);
      }
    };
    window.addEventListener("langueChangee", relancerSiActif);
    window.addEventListener("changement-langue", relancerSiActif);
    if (window.Trads && typeof window.Trads.definirLangue === "function" && !window.Trads.__notifWrapped) {
      const orig = window.Trads.definirLangue.bind(window.Trads);
      window.Trads.definirLangue = function(lang) {
        const res = orig(lang);
        relancerSiActif();
        return res;
      };
      window.Trads.__notifWrapped = true;
    }
  }

  async function initialiser(conteneur = document.getElementById("contenu-principal") || document.body) {
    conteneurActif = conteneur;
    installerHookLangue();
    try {
      await chargerNotifications();
    } catch (err) {
      console.warn("[PageNotifications] chargement partiel:", err);
      cacheNotifs = [];
    }
    rendreVue(conteneur);
  }

  return { initialiser, recharger: () => initialiser(conteneurActif) };


if (typeof window !== "undefined") {
  window.addEventListener("notifications:rafraichir", () => {
    if (conteneurActif && document.body.contains(conteneurActif)) {
      initialiser(conteneurActif);
    }
  });
}


  function afficherRetourFiltre(message, type = "succes") {
    try {
      if (typeof notifier === "function") {
        notifier(message, type);
      } else if (typeof Notifications !== "undefined" && typeof Notifications[type] === "function") {
        Notifications[type](message);
      } else if (typeof Notifications !== "undefined" && typeof Notifications.afficher === "function") {
        Notifications.afficher(message, type);
      }
    } catch (_) {}

    try {
      let banniere = document.getElementById("notif-filtre-feedback");
      if (!banniere) {
        banniere = document.createElement("div");
        banniere.id = "notif-filtre-feedback";
        banniere.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:3000;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(15,23,42,0.18);max-width:380px;";
        document.body.appendChild(banniere);
      }
      const estErreur = type === "erreur" || type === "error";
      banniere.style.background = estErreur ? "#fef2f2" : "#f0fdf4";
      banniere.style.color = estErreur ? "#b91c1c" : "#15803d";
      banniere.style.border = estErreur ? "1px solid #fecaca" : "1px solid #bbf7d0";
      banniere.textContent = (estErreur ? "Erreur : " : "Succès : ") + message;
      banniere.style.display = "block";
      clearTimeout(window.__notifFeedbackTimer);
      window.__notifFeedbackTimer = setTimeout(() => {
        banniere.style.display = "none";
      }, 3500);
    } catch (_) {}
  }

  function forcerMiseAJourListeFiltree(racine) {
    const scope = racine || conteneurActif || document.getElementById("contenu") || document.body;
    const liste = typeof filtrerNotifications === "function" ? filtrerNotifications() : [];

    if (typeof rendreVue === "function") {
      rendreVue(scope);
      return liste;
    }
    if (typeof rendrePage === "function") {
      rendrePage(scope);
      return liste;
    }
    if (typeof rendreListe === "function") {
      rendreListe(scope);
      return liste;
    }
    if (typeof initialiser === "function") {
      initialiser(true);
      return liste;
    }
    return liste;
  }

  function installerDelegationFiltresGlobale() {
    if (window.__notifFiltresDelegationCapture) return;
    window.__notifFiltresDelegationCapture = true;

    document.addEventListener("click", (e) => {
      const btnAppliquer = e.target.closest && e.target.closest("#btn-appliquer-filtres");
      const btnToutes = e.target.closest && e.target.closest("#btn-voir-toutes-notifs");
      const btnReset = e.target.closest && e.target.closest("#btn-reinitialiser-filtres");

      if (!btnAppliquer && !btnToutes && !btnReset) return;

      const racine = conteneurActif || document.getElementById("contenu") || document.getElementById("app") || document.body;
      if (!racine) {
        afficherRetourFiltre("Conteneur des notifications introuvable.", "erreur");
        return;
      }

      try {
        if (btnAppliquer) {
          e.preventDefault();
          const elRech = document.getElementById("notif-filtre-recherche") || racine.querySelector("#notif-filtre-recherche");
          const elType = document.getElementById("notif-filtre-type") || racine.querySelector("#notif-filtre-type");
          const elStatut = document.getElementById("notif-filtre-statut") || racine.querySelector("#notif-filtre-statut");
          const elPeriode = document.getElementById("notif-filtre-periode") || racine.querySelector("#notif-filtre-periode");

          filtreRecherche = elRech ? (elRech.value || "") : "";
          filtreType = elType ? (elType.value || "") : "";
          filtreStatut = elStatut ? (elStatut.value || "toutes") : "toutes";
          filtrePeriode = elPeriode ? (elPeriode.value || "toute") : "toute";
          pageCourante = 1;

          const resultats = forcerMiseAJourListeFiltree(racine);
          afficherRetourFiltre(`Filtrage appliqué (${resultats.length} résultat(s)).`, "succes");
          return;
        }

        if (btnToutes || btnReset) {
          e.preventDefault();
          filtreRecherche = "";
          filtreType = "";
          filtreStatut = "toutes";
          filtrePeriode = "toute";
          pageCourante = 1;

          const resultats = forcerMiseAJourListeFiltree(racine);
          afficherRetourFiltre(`Toutes les notifications affichées (${resultats.length}).`, "succes");
          return;
        }
      } catch (err) {
        afficherRetourFiltre(err && err.message ? err.message : "Impossible d'appliquer le filtre.", "erreur");
      }
    }, true);
  }

  installerDelegationFiltresGlobale();
})();

// Affichage en 0 seconde dès le clic sur le menu Notifications
(function () {
  if (typeof window === "undefined" || window.__clicMenuNotifsZeroSec) return;
  window.__clicMenuNotifsZeroSec = true;

  function estLienNotifications(cible) {
    if (!cible || !cible.closest) return false;
    const el = cible.closest("a, button, [role='menuitem'], [data-page], [data-menu], .lien-menu, .bouton-nav, li");
    if (!el) return false;
    const href = String(el.getAttribute("href") || el.dataset?.href || "").toLowerCase();
    const pageAttr = String(el.getAttribute("data-page") || el.getAttribute("data-cle") || el.dataset?.page || "").toLowerCase();
    const texte = String(el.textContent || "").trim().toLowerCase();
    return href.includes("notifications") || pageAttr.includes("notifications") || texte.includes("notification");
  }

  function declencherNotifsImmediat(e) {
    if (!estLienNotifications(e.target)) return;
    const zone = document.getElementById("contenu-principal");
    if (!zone) return;
    if (typeof PageNotifications !== "undefined" && typeof PageNotifications.initialiser === "function") {
      try {
        PageNotifications.initialiser(zone);
      } catch (err) {
        console.warn("[PageNotifications] rendu clic 0s:", err);
      }
    }
  }

  document.addEventListener("pointerdown", declencherNotifsImmediat, true);
  document.addEventListener("click", declencherNotifsImmediat, true);
})();
if (typeof window !== "undefined" && typeof PageNotifications !== "undefined") { window.PageNotifications = PageNotifications; }


(() => {
  if (typeof window === "undefined" || window.__notifTempsReelActif) return;
  window.__notifTempsReelActif = true;

  let timerPolling = null;
  let enCours = false;

  async function rafraichirTempsReel() {
    if (enCours) return;
    if (typeof document !== "undefined" && document.hidden) return;
    enCours = true;
    try {
      if (typeof chargerNotifications === "function") {
        await chargerNotifications();
      }
      if (typeof synchroniserCompteurGlobal === "function" && Array.isArray(cacheNotifs)) {
        synchroniserCompteurGlobal(cacheNotifs);
      }
      const cible = (typeof conteneurActif !== "undefined" && conteneurActif)
        ? conteneurActif
        : (document.getElementById("zone-principale") || document.getElementById("contenu-page") || document.body);
      if (typeof rendreVue === "function" && cible) {
        rendreVue(cible);
      }
    } catch (_) {
    } finally {
      enCours = false;
    }
  }

  function demarrerPolling() {
    if (timerPolling) clearInterval(timerPolling);
    timerPolling = setInterval(rafraichirTempsReel, 5000);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) rafraichirTempsReel();
  });

  window.addEventListener("focus", rafraichirTempsReel);
  window.addEventListener("notifications:mise-a-jour", () => {
    if (typeof synchroniserCompteurGlobal === "function" && Array.isArray(cacheNotifs)) {
      const badge = document.getElementById("compteur-notifications");
      const nonLues = cacheNotifs.filter((n) => !Boolean(Number(n.lu))).length;
      if (badge) {
        badge.textContent = String(nonLues);
        badge.style.display = nonLues > 0 ? "" : "none";
      }
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(rafraichirTempsReel, 300);
      demarrerPolling();
    });
  } else {
    setTimeout(rafraichirTempsReel, 300);
    demarrerPolling();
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


(() => {
  if (typeof window === "undefined" || window.__recuperationNonLuesUnifiee) return;
  window.__recuperationNonLuesUnifiee = true;

  function estNonLuUnifie(n) {
    if (!n || typeof n !== "object") return false;
    const valLu = (n.lu !== undefined) ? n.lu : (n.est_lu !== undefined ? n.est_lu : (n.lue !== undefined ? n.lue : n.read));
    if (typeof valLu === "boolean") return !valLu;
    if (typeof valLu === "number") return valLu === 0;
    if (typeof valLu === "string") {
      const s = valLu.trim().toLowerCase();
      if (s === "1" || s === "true" || s === "lu" || s === "lue" || s === "read") return false;
      if (s === "0" || s === "false" || s === "" || s === "non_lu" || s === "non_lue" || s === "unread") return true;
    }
    if (typeof n.statut === "string") {
      const st = n.statut.trim().toLowerCase();
      if (st === "lu" || st === "lue" || st === "read" || st === "traitee") return false;
      if (st === "non_lu" || st === "non_lue" || st === "unread" || st === "nouveau" || st === "nouvelle") return true;
    }
    if (valLu === undefined || valLu === null) return true;
    return !Boolean(Number(valLu));
  }

  window.estNotificationNonLue = estNotificationNonLue;

  async function synchroniserNonLuesReelles() {
    if (typeof document !== "undefined" && document.hidden) return;
    try {
      let rep = null;
      if (typeof appelerApiNotifications === "function") {
        rep = await appelerApiNotifications("/notifications").catch(() => null);
      } else if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        rep = await ApiClient.requete("/notifications").catch(() => null);
      }

      let liste = null;
      if (Array.isArray(rep)) liste = rep;
      else if (Array.isArray(rep?.donnees?.notifications)) liste = rep.donnees.notifications;
      else if (Array.isArray(rep?.data?.notifications)) liste = rep.data.notifications;
      else if (Array.isArray(rep?.donnees)) liste = rep.donnees;
      else if (Array.isArray(rep?.data)) liste = rep.data;
      else if (Array.isArray(rep?.notifications)) liste = rep.notifications;
      else if (Array.isArray(rep?.non_lues)) liste = rep.non_lues;
      else if (Array.isArray(rep?.items)) liste = rep.items;
      else if (Array.isArray(rep?.resultats)) liste = rep.resultats;

      if (Array.isArray(liste) && typeof cacheNotifs !== "undefined") {
        cacheNotifs = liste.slice().sort((a, b) => {
          const nonLuA = estNonLuUnifie(a) ? 0 : 1;
          const nonLuB = estNonLuUnifie(b) ? 0 : 1;
          if (nonLuA !== nonLuB) return nonLuA - nonLuB;
          return new Date(b.date_creation || 0) - new Date(a.date_creation || 0);
        });

        const nonLues = cacheNotifs.filter(estNonLuUnifie);
        const badge = document.getElementById("compteur-notifications");
        if (badge) {
          badge.textContent = String(nonLues.length);
          badge.style.display = nonLues.length > 0 ? "inline-flex" : "none";
        }
        window.dispatchEvent(new CustomEvent("notifications:mise-a-jour", {
          detail: { nonLues: nonLues.length, count: nonLues.length, notifications: cacheNotifs }
        }));

        const cible = (typeof conteneurActif !== "undefined" && conteneurActif)
          ? conteneurActif
          : (document.getElementById("zone-principale") || document.getElementById("contenu-page"));
        if (typeof rendreVue === "function" && cible) {
          rendreVue(cible);
        }
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(synchroniserNonLuesReelles, 200));
  } else {
    setTimeout(synchroniserNonLuesReelles, 200);
  }
})();
