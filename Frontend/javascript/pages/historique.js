const PageHistorique = (() => {
  let toutesLignes = [];
  let lignesFiltrees = [];
  let actionSelectionnee = null;
  let timerTempsReel = null;
  let derniereSignatureHist = "";
  let pageCourante = 1;
  const taillePage = 10;
  let triColonne = "date_action";
  let triAsc = false;

  let filtreRecherche = "";
  let filtreType = "";
  let filtreTable = "";
  let filtrePeriode = "toute";
  let dateDebut = "";
  let dateFin = "";

  function echap(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function obtenirConteneur() {
    return (
      document.getElementById("contenu-principal") ||
      document.querySelector("main") ||
      document.body
    );
  }

  function parserJsonSafe(valeur) {
    if (valeur === null || valeur === undefined || valeur === "" || valeur === "—") {
      return null;
    }
    if (typeof valeur === "object") return valeur;
    try {
      return JSON.parse(String(valeur));
    } catch (_) {
      return String(valeur);
    }
  }

  function traduireValeurHistorique(val) {
      if (val === null || val === undefined) return "";
      const s = String(val).trim();
      if (!s || s.toLowerCase() === "null" || s.toLowerCase() === "undefined") return "";
      const map = {
        propose: "Proposé",
        en_attente_validation: "En attente de validation",
        valide: "Validé",
        refuse: "Refusé",
        annule: "Annulé",
        affectation_initiale: "Affectation initiale",
        changement_service: "Changement de service",
        changement_encadreur: "Changement d'encadreur",
        transfert_temporaire: "Transfert temporaire",
        transfert_definitif: "Transfert définitif",
        deplacement_temporaire: "Déplacement temporaire"
      };
      return map[s.toLowerCase()] || s.replace(/_/g, " ");
    }

    function extraireListeMessagesHistorique(valeur) {
      const parsed = parserJsonSafe(valeur);
      if (parsed === null || parsed === undefined) return [];
      if (typeof parsed !== "object") {
        const trad = traduireValeurHistorique(parsed);
        return trad ? [trad] : [];
      }
      const entrees = Array.isArray(parsed)
        ? parsed.map((v) => v)
        : Object.values(parsed);

      const resultat = [];
      for (const item of entrees) {
        if (item === null || item === undefined) continue;
        if (typeof item === "object") {
          resultat.push(...extraireListeMessagesHistorique(item));
        } else {
          const trad = traduireValeurHistorique(item);
          if (trad && !resultat.includes(trad)) {
            resultat.push(trad);
          }
        }
      }
      return resultat;
    }

    function formaterApercuCompact(valeur) {
      const messages = extraireListeMessagesHistorique(valeur);
      if (!messages.length) return "—";
      const out = messages.join(" · ");
      return out.length > 85 ? out.slice(0, 85) + "…" : out;
    }

    function formaterJsonJoli(valeur) {
      const messages = extraireListeMessagesHistorique(valeur);
      if (!messages.length) return "Aucune";
      return messages.join("\n");
    }

    function formaterDateHeure(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    const jj = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const aaaa = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${jj}/${mm}/${aaaa} ${hh}:${min}`;
  }

  function estAujourdHui(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }

  function normaliserCategorieAction(typeAction) {
    const t = String(typeAction || "").toLowerCase();
    if (t.includes("suppr") || t.includes("delete") || t.includes("desactiv")) return "suppression";
    if (t.includes("modif") || t.includes("maj") || t.includes("update") || t.includes("chang")) return "modification";
    if (t.includes("crea") || t.includes("ajout") || t.includes("insert") || t.includes("inscript")) return "creation";
    if (t.includes("conn") || t.includes("login") || t.includes("auth")) return "connexion";
    return "autre";
  }

  function libelleBadgeAction(typeAction) {
    const raw = String(typeAction || "Action").replace(/_/g, " ");
    const cat = normaliserCategorieAction(typeAction);
    if (cat === "creation" && raw.toUpperCase().includes("CREAT")) return "Création";
    if (cat === "modification" && raw.toUpperCase().includes("MODIF")) return "Modification";
    if (cat === "suppression" && raw.toUpperCase().includes("SUPPR")) return "Suppression";
    if (cat === "connexion" && raw.toUpperCase().includes("CONN")) return "Connexion";
    return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
  }

  function normaliserLigne(item, index) {
    const nomComplet =
      item.nom_utilisateur ||
      item.utilisateur_nom ||
      [item.prenom, item.nom].filter(Boolean).join(" ").trim() ||
      item.email ||
      (item.id_utilisateur ? `Utilisateur #${item.id_utilisateur}` : "Système");

    return {
      id_historique: item.id_historique ?? item.id ?? index + 1,
      id_utilisateur: item.id_utilisateur ?? null,
      nom_utilisateur: nomComplet,
      type_action: item.type_action || "ACTION",
      table_concernee: item.table_concernee || "—",
      id_enregistrement: item.id_enregistrement ?? "—",
      description: item.description || "Action enregistrée",
      anciennes_valeurs: item.anciennes_valeurs ?? null,
      nouvelles_valeurs: item.nouvelles_valeurs ?? null,
      adresse_ip: (!item.adresse_ip || item.adresse_ip === "::1") ? (item.adresse_ip === "::1" ? "127.0.0.1 (Local)" : "—") : String(item.adresse_ip).replace(/^::ffff:/, ""),
      date_action: item.date_action || item.created_at || new Date().toISOString()
    };
  }

  
  function calculerSignature(lignes) {
    if (!Array.isArray(lignes) || lignes.length === 0) return "0";
    const premier = lignes[0];
    const dernier = lignes[lignes.length - 1];
    return [
      lignes.length,
      premier && (premier.id_historique ?? premier.date_action ?? ""),
      dernier && (dernier.id_historique ?? dernier.date_action ?? "")
    ].join("|");
  }

  async function chargerHistorique(silencieux = false) {
    if (silencieux && (actionSelectionnee || document.activeElement?.id === "hist-recherche")) {
      return;
    }
    try {
      let rep = null;
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        rep = await ApiClient.requete("/historique").catch(() => null);
        if (!rep) {
          rep = await ApiClient.requete("/historique-actions").catch(() => null);
        }
      }
      const rawListe = Array.isArray(rep)
        ? rep
        : Array.isArray(rep?.donnees?.historique)
          ? rep.donnees.historique
          : Array.isArray(rep?.donnees?.actions)
            ? rep.donnees.actions
            : Array.isArray(rep?.donnees)
              ? rep.donnees
              : Array.isArray(rep?.data)
                ? rep.data
                : [];

      toutesLignes = rawListe.map((it, idx) => normaliserLigne(it, idx));
    } catch (_) {
      toutesLignes = [];
    }
    appliquerFiltres(true);
  }

  function calculerStats() {
    let creations = 0;
    let modifications = 0;
    let suppressions = 0;
    let aujourdHui = 0;

    for (const l of toutesLignes) {
      const cat = normaliserCategorieAction(l.type_action);
      if (cat === "creation") creations += 1;
      else if (cat === "modification") modifications += 1;
      else if (cat === "suppression") suppressions += 1;
      if (estAujourdHui(l.date_action)) aujourdHui += 1;
    }

    return {
      total: toutesLignes.length,
      creations,
      modifications,
      suppressions,
      aujourdHui
    };
  }

  function appliquerFiltres(resetPage = false) {
    if (resetPage) pageCourante = 1;
    const q = filtreRecherche.trim().toLowerCase();

    lignesFiltrees = toutesLignes.filter((l) => {
      if (filtreType) {
        const cat = normaliserCategorieAction(l.type_action);
        const typeNorm = String(l.type_action || "").toLowerCase();
        if (filtreType !== cat && filtreType !== typeNorm) return false;
      }
      if (filtreTable && String(l.table_concernee || "").toLowerCase() !== filtreTable.toLowerCase()) {
        return false;
      }
      if (filtrePeriode === "aujourd_hui" && !estAujourdHui(l.date_action)) {
        return false;
      }
      if (filtrePeriode === "7_jours") {
        const dt = new Date(l.date_action).getTime();
        if (!Number.isNaN(dt) && Date.now() - dt > 7 * 86400000) return false;
      }
      if (filtrePeriode === "30_jours") {
        const dt = new Date(l.date_action).getTime();
        if (!Number.isNaN(dt) && Date.now() - dt > 30 * 86400000) return false;
      }
      if (dateDebut) {
        const dMin = new Date(dateDebut + "T00:00:00").getTime();
        const dt = new Date(l.date_action).getTime();
        if (!Number.isNaN(dMin) && !Number.isNaN(dt) && dt < dMin) return false;
      }
      if (dateFin) {
        const dMax = new Date(dateFin + "T23:59:59").getTime();
        const dt = new Date(l.date_action).getTime();
        if (!Number.isNaN(dMax) && !Number.isNaN(dt) && dt > dMax) return false;
      }
      if (q) {
        const texte = [
          l.id_historique,
          l.nom_utilisateur,
          l.type_action,
          l.table_concernee,
          l.id_enregistrement,
          l.description,
          l.adresse_ip
        ]
          .join(" ")
          .toLowerCase();
        if (!texte.includes(q)) return false;
      }
      return true;
    });

    lignesFiltrees.sort((a, b) => {
      let cmp = 0;
      if (triColonne === "date_action") {
        cmp = new Date(a.date_action || 0) - new Date(b.date_action || 0);
      } else if (triColonne === "adresse_ip") {
        cmp = String(a.adresse_ip || "").localeCompare(String(b.adresse_ip || ""));
      } else {
        cmp = String(a[triColonne] || "").localeCompare(String(b[triColonne] || ""));
      }
      return triAsc ? cmp : -cmp;
    });

    rendreVue();
  }

  function rendreStyles() {
    if (document.getElementById("hist-ui-styles")) return;
    const style = document.createElement("style");
    style.id = "hist-ui-styles";
    style.textContent = `
      .hist-wrap { display: flex; flex-direction: column; gap: 18px; padding: 6px 0 24px; font-family: inherit; }
      .hist-banner {
        display: flex; align-items: center; gap: 18px; padding: 22px 26px; border-radius: 14px;
        background: linear-gradient(95deg, #1d6fe8 0%, #2c88f5 52%, #6ab3f8 100%);
        color: #fff; box-shadow: 0 8px 22px rgba(29, 111, 232, 0.18);
      }
      .hist-banner-icon {
        width: 56px; height: 56px; border-radius: 50%; border: 2.5px solid rgba(255,255,255,0.85);
        display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;
        background: rgba(255,255,255,0.14);
      }
      .hist-banner h1 { margin: 0; font-size: 26px; font-weight: 700; color: #fff; }
      .hist-banner p { margin: 4px 0 0; font-size: 14px; color: rgba(255,255,255,0.92); }
      .hist-stats { display: grid; grid-template-columns: repeat(5, minmax(150px, 1fr)); gap: 14px; }
      @media (max-width: 1100px) { .hist-stats { grid-template-columns: repeat(2, 1fr); } }
      .hist-stat-card {
        display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 12px;
        border: 1px solid #e3eaf3; background: #f8fbff;
      }
      .hist-stat-card.vert { background: #effaf3; border-color: #cdeed9; }
      .hist-stat-card.orange { background: #fff7ed; border-color: #fed7aa; }
      .hist-stat-card.violet { background: #f5f3ff; border-color: #ddd6fe; }
      .hist-stat-card.bleu { background: #f0f7ff; border-color: #bae6fd; }
      .hist-stat-badge {
        width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
        font-size: 18px; font-weight: 700; background: #e0edff; color: #1d4ed8; flex-shrink: 0;
      }
      .hist-stat-card.vert .hist-stat-badge { background: #dcfce7; color: #15803d; }
      .hist-stat-card.orange .hist-stat-badge { background: #ffedd5; color: #c2410c; }
      .hist-stat-card.violet .hist-stat-badge { background: #ede9fe; color: #6d28d9; }
      .hist-stat-card.bleu .hist-stat-badge { background: #dbeafe; color: #1d4ed8; }
      .hist-stat-val { font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.15; }
      .hist-stat-lbl { font-size: 12.5px; color: #475569; margin-top: 2px; }
      .hist-filtres {
        display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
        background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px;
      }
      .hist-input, .hist-select {
        height: 38px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 8px;
        background: #fff; color: #1e293b; font-size: 13px;
      }
      .hist-input.recherche { flex: 1; min-width: 210px; }
      .hist-btn {
        height: 38px; padding: 0 16px; border-radius: 8px; border: 1px solid transparent;
        font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      }
      .hist-btn-primary { background: #1d6fe8; color: #fff; }
      .hist-btn-primary:hover { background: #1659bc; }
      .hist-btn-secondary { background: #f1f5f9; color: #1e293b; border-color: #cbd5e1; }
      .hist-table-card {
        background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;
      }
      .hist-table-scroll {
        max-height: 520px;
        overflow-y: auto;
        overflow-x: auto;
      }
      table.hist-table thead th {
        position: sticky;
        top: 0;
        z-index: 2;
        box-shadow: inset 0 -1px 0 #e2e8f0;
      }
      table.hist-table { width: 100%; border-collapse: collapse; font-size: 13px; }
      table.hist-table th {
        background: #f8fafc; color: #334155; font-weight: 700; text-align: left;
        padding: 11px 12px; border-bottom: 1px solid #e2e8f0; white-space: nowrap; cursor: pointer;
      }
      table.hist-table td {
        padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #1e293b; vertical-align: middle;
      }
      table.hist-table td code {
        display: inline-block;
        max-width: 280px;
        white-space: normal;
        word-break: normal;
        overflow-wrap: break-word;
        font-family: inherit;
        font-size: 12px;
        color: #334155;
        line-height: 1.4;
      }
      table.hist-table td.hist-col-ip {
        white-space: nowrap;
      }

      table.hist-table tr:hover td { background: #f8fbff; }
      table.hist-table tr.active td { background: #eff6ff; }
      .hist-pill {
        display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700;
      }
      .hist-pill.creation { background: #dcfce7; color: #15803d; }
      .hist-pill.modification { background: #dbeafe; color: #1d4ed8; }
      .hist-pill.connexion { background: #ede9fe; color: #6d28d9; }
      .hist-pill.suppression { background: #fee2e2; color: #b91c1c; }
      .hist-pill.autre { background: #f1f5f9; color: #475569; }
      .hist-btn-oeil {
        background: #1d6fe8; color: #fff; border: none; border-radius: 6px;
        width: 30px; height: 26px; cursor: pointer; font-size: 13px;
      }
      .hist-footer-bar {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
        gap: 12px; padding: 12px 16px; background: #fff; border-top: 1px solid #e2e8f0; font-size: 12.5px; color: #475569;
      }
      .hist-pages { display: flex; gap: 4px; align-items: center; }
      .hist-page-btn {
        min-width: 28px; height: 28px; padding: 0 7px; border-radius: 6px;
        border: 1px solid #cbd5e1; background: #fff; color: #334155; font-size: 12px; cursor: pointer;
      }
      .hist-page-btn.actif { background: #1d6fe8; color: #fff; border-color: #1d6fe8; font-weight: 700; }
      .hist-detail-box {
        background: #fff; border: 1px solid #dbeafe; border-radius: 12px; padding: 16px 18px;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
      }

      #hist-panneau-detail {
        position: fixed;
        top: 64px;
        left: 260px;
        right: 0;
        bottom: 0;
        z-index: 900;
        background: rgba(15, 23, 42, 0.35);
        backdrop-filter: blur(1px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        margin: 0;
        border: none;
        border-radius: 0;
        box-shadow: none;
      }
      @media (max-width: 900px) {
        #hist-panneau-detail {
          top: 56px;
          left: 0;
          padding: 14px;
        }
      }
      #hist-panneau-detail .hist-modal-carte {
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 14px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
        width: 100%;
        max-width: 960px;
        max-height: calc(100vh - 110px);
        overflow-y: auto;
        padding: 22px 24px;
      }

      .hist-detail-head {
        display: flex; justify-content: space-between; align-items: center;
        padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1px solid #e2e8f0;
      }
      .hist-detail-head h2 { margin: 0; font-size: 16px; color: #1e3a8a; }
      .hist-detail-grid { display: grid; grid-template-columns: 1.1fr 1.3fr 1fr; gap: 18px; }
      @media (max-width: 1000px) { .hist-detail-grid { grid-template-columns: 1fr; } }
      .hist-meta-row { display: flex; justify-content: space-between; gap: 10px; padding: 5px 0; font-size: 13px; border-bottom: 1px dashed #f1f5f9; }
      .hist-meta-lbl { color: #64748b; font-weight: 600; }
      .hist-json-pre {
        background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px;
        font-family: Consolas, monospace; font-size: 12px; color: #0f172a;
        max-height: 150px; overflow: auto; white-space: pre-wrap; margin: 6px 0 0;
      }
      .hist-infos-list { list-style: none; padding: 0; margin: 8px 0 14px; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
      .hist-infos-list li { display: flex; align-items: center; gap: 8px; color: #1e293b; }
      .hist-check { color: #16a34a; font-weight: 700; }
      @media print {
        .hist-filtres, .hist-table-card, .hist-banner, .hist-stats, #hist-btn-imprimer, #hist-btn-fermer-detail { display: none !important; }
        .hist-detail-box { border: none; box-shadow: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function rendreVue() {
    const conteneur = obtenirConteneur();
    if (!conteneur) return;
    rendreStyles();

    const stats = calculerStats();
    const debutIdx = 0;
    const pageItems = lignesFiltrees;

    const tablesDisponibles = Array.from(
      new Set(toutesLignes.map((l) => l.table_concernee).filter((t) => t && t !== "—"))
    ).sort();

    const sel = actionSelectionnee;

    conteneur.innerHTML = `
      <div class="hist-wrap" id="page-historique-root">
        <div class="hist-banner">
          <div class="hist-banner-icon">↺</div>
          <div>
            <h1>Historique des actions</h1>
            <p>Suivi de toutes les actions effectuées dans le système</p>
          </div>
        </div>

        <div class="hist-stats">
          <div class="hist-stat-card">
            <div class="hist-stat-badge">👥</div>
            <div>
              <div class="hist-stat-val">${stats.total}</div>
              <div class="hist-stat-lbl">Actions totales</div>
            </div>
          </div>
          <div class="hist-stat-card vert">
            <div class="hist-stat-badge">✓</div>
            <div>
              <div class="hist-stat-val">${stats.creations}</div>
              <div class="hist-stat-lbl">Créations</div>
            </div>
          </div>
          <div class="hist-stat-card orange">
            <div class="hist-stat-badge">✎</div>
            <div>
              <div class="hist-stat-val">${stats.modifications}</div>
              <div class="hist-stat-lbl">Modifications</div>
            </div>
          </div>
          <div class="hist-stat-card violet">
            <div class="hist-stat-badge">🗑</div>
            <div>
              <div class="hist-stat-val">${stats.suppressions}</div>
              <div class="hist-stat-lbl">Suppressions</div>
            </div>
          </div>
          <div class="hist-stat-card bleu">
            <div class="hist-stat-badge">📅</div>
            <div>
              <div class="hist-stat-val">Aujourd'hui</div>
              <div class="hist-stat-lbl">${stats.aujourdHui} action${stats.aujourdHui > 1 ? "s" : ""}</div>
            </div>
          </div>
        </div>

        <div class="hist-filtres">
          <input type="text" id="hist-recherche" class="hist-input recherche" placeholder="Rechercher une action, un utilisateur..." value="${echap(filtreRecherche)}" />
          <select id="hist-filtre-type" class="hist-select">
            <option value="">Toutes les actions</option>
            <option value="creation" ${filtreType === "creation" ? "selected" : ""}>Créations</option>
            <option value="modification" ${filtreType === "modification" ? "selected" : ""}>Modifications</option>
            <option value="suppression" ${filtreType === "suppression" ? "selected" : ""}>Suppressions</option>
            <option value="connexion" ${filtreType === "connexion" ? "selected" : ""}>Connexions</option>
          </select>
          <select id="hist-filtre-table" class="hist-select">
            <option value="">Toutes les tables</option>
            ${tablesDisponibles.map((t) => `<option value="${echap(t)}" ${filtreTable === t ? "selected" : ""}>${echap(t)}</option>`).join("")}
          </select>
          <select id="hist-filtre-periode" class="hist-select">
            <option value="toute" ${filtrePeriode === "toute" ? "selected" : ""}>Toutes les périodes</option>
            <option value="aujourd_hui" ${filtrePeriode === "aujourd_hui" ? "selected" : ""}>Aujourd'hui</option>
            <option value="7_jours" ${filtrePeriode === "7_jours" ? "selected" : ""}>7 derniers jours</option>
            <option value="30_jours" ${filtrePeriode === "30_jours" ? "selected" : ""}>30 derniers jours</option>
          </select>
          <input type="date" id="hist-date-debut" class="hist-input" value="${echap(dateDebut)}" title="Date de début" />
          <input type="date" id="hist-date-fin" class="hist-input" value="${echap(dateFin)}" title="Date de fin" />
          <button type="button" id="hist-btn-rechercher" class="hist-btn hist-btn-primary">🔍 Rechercher</button>
          <button type="button" id="hist-btn-reset" class="hist-btn hist-btn-secondary">↻ Réinitialiser</button>
        </div>

        <div class="hist-table-card">
          <div class="hist-table-scroll">
            <table class="hist-table">
              <thead>
                <tr>
                  <th data-tri="id_historique">#</th>
                  <th data-tri="date_action">Date / Heure ▾</th>
                  <th data-tri="nom_utilisateur">Utilisateur</th>
                  <th data-tri="type_action">Type d'action</th>
                  <th data-tri="table_concernee">Table concernée</th>
                  <th data-tri="id_enregistrement">Enregistrement</th>
                  <th data-tri="description">Description</th>
                  <th>Anciennes valeurs</th>
                  <th>Nouvelles valeurs</th>
                  <th data-tri="adresse_ip">IP</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${
                  pageItems.length === 0
                    ? `<tr><td colspan="11" style="text-align:center;padding:24px;color:#64748b;">Aucune action trouvée dans l'historique.</td></tr>`
                    : pageItems
                        .map((l, idx) => {
                          const cat = normaliserCategorieAction(l.type_action);
                          const cleLigne = String(l.id_historique ?? (debutIdx + idx + 1));
                          const estSel = sel && String(sel.id_historique ?? "") === cleLigne;
                          return `
                            <tr class="${estSel ? "active" : ""}" data-id-hist="${echap(cleLigne)}">
                              <td>${debutIdx + idx + 1}</td>
                              <td>${echap(formaterDateHeure(l.date_action))}</td>
                              <td>${echap(l.nom_utilisateur)}</td>
                              <td><span class="hist-pill ${cat}">${echap(libelleBadgeAction(l.type_action))}</span></td>
                              <td>${echap(l.table_concernee)}</td>
                              <td>${echap(l.id_enregistrement)}</td>
                              <td>${echap(l.description)}</td>
                              <td><code>${echap(formaterApercuCompact(l.anciennes_valeurs))}</code></td>
                              <td><code>${echap(formaterApercuCompact(l.nouvelles_valeurs))}</code></td>
                              <td class="hist-col-ip">${echap(l.adresse_ip)}</td>
                              <td><button type="button" class="hist-btn-oeil" data-voir-id="${echap(cleLigne)}" title="Voir le détail">👁</button></td>
                            </tr>
                          `;
    // __appelZonePrincipaleTrads
    try { if (typeof window !== "undefined" && window.Trads && typeof window.Trads.appliquerZonePrincipale === "function") { window.Trads.appliquerZonePrincipale(conteneur); } } catch (_) {}
    // __appliquerFormulairesPage
    try { if (typeof window !== "undefined" && window.Trads && typeof window.Trads.appliquerFormulaires === "function") { window.Trads.appliquerFormulaires(conteneur); } } catch (_) {}
                        })
                        .join("")
                }
              </tbody>
            </table>
          </div>
          <div class="hist-footer-bar">
            <div>
              Total affiché : ${lignesFiltrees.length} action${lignesFiltrees.length > 1 ? "s" : ""} (défilement vertical activé)
            </div>
          </div>
        </div>
        </div>

        ${
          sel
            ? `
          <div class="hist-detail-box" id="hist-panneau-detail">
            <div class="hist-modal-carte">
            <div class="hist-detail-head">
              <h2>ⓘ Détails de l'action sélectionnée</h2>
              <button type="button" id="hist-btn-fermer-detail" style="background:none;border:none;font-size:18px;cursor:pointer;color:#475569;" title="Fermer">✕</button>
            </div>
            <div class="hist-detail-grid">
              <div>
                <div class="hist-meta-row"><span class="hist-meta-lbl">Date / Heure :</span><span>${echap(formaterDateHeure(sel.date_action))}</span></div>
                <div class="hist-meta-row"><span class="hist-meta-lbl">Utilisateur :</span><span>${echap(sel.nom_utilisateur)}</span></div>
                <div class="hist-meta-row"><span class="hist-meta-lbl">Type d'action :</span><span class="hist-pill ${normaliserCategorieAction(sel.type_action)}">${echap(libelleBadgeAction(sel.type_action))}</span></div>
                <div class="hist-meta-row"><span class="hist-meta-lbl">Table concernée :</span><span>${echap(sel.table_concernee)}</span></div>
                <div class="hist-meta-row"><span class="hist-meta-lbl">Enregistrement :</span><span>${echap(sel.id_enregistrement)}</span></div>
                <div class="hist-meta-row"><span class="hist-meta-lbl">Adresse IP :</span><span>${echap(sel.adresse_ip)}</span></div>
              </div>
              <div>
                <div style="font-weight:700;font-size:13px;color:#1e293b;">Description :</div>
                <div style="font-size:13px;color:#334155;margin:4px 0 10px;">${echap(sel.description)}</div>
                <div style="font-weight:700;font-size:13px;color:#1e293b;">Anciennes valeurs :</div>
                <pre class="hist-json-pre">${echap(formaterJsonJoli(sel.anciennes_valeurs))}</pre>
                <div style="font-weight:700;font-size:13px;color:#1e293b;margin-top:10px;">Nouvelles valeurs :</div>
                <pre class="hist-json-pre">${echap(formaterJsonJoli(sel.nouvelles_valeurs))}</pre>
              </div>
              <div>
                <div style="font-weight:700;font-size:14px;color:#1e3a8a;">💡 Informations complémentaires</div>
                <ul class="hist-infos-list">
                  <li><span class="hist-check">✓</span> Action enregistrée dans l'historique (#${echap(sel.id_historique)})</li>
                  <li><span class="hist-check">✓</span> Enregistrement lié : ${echap(sel.table_concernee)} (${echap(sel.id_enregistrement)})</li>
                  <li><span class="hist-check">✓</span> Effectuée par : ${echap(sel.nom_utilisateur)}</li>
                </ul>
                <button type="button" id="hist-btn-imprimer" class="hist-btn hist-btn-primary" style="width:100%;justify-content:center;">🖨 Imprimer le détail</button>
              </div>
            </div>
            </div>
          </div>
        `
            : ""
        }
      </div>
    `;

    attacherEvenements(conteneur);
  }

  function attacherEvenements(conteneur) {
    const inputRecherche = conteneur.querySelector("#hist-recherche");
    const selectType = conteneur.querySelector("#hist-filtre-type");
    const selectTable = conteneur.querySelector("#hist-filtre-table");
    const selectPeriode = conteneur.querySelector("#hist-filtre-periode");
    const inputDebut = conteneur.querySelector("#hist-date-debut");
    const inputFin = conteneur.querySelector("#hist-date-fin");
    const btnRechercher = conteneur.querySelector("#hist-btn-rechercher");
    const btnReset = conteneur.querySelector("#hist-btn-reset");

    const synchroniserFiltres = () => {
      filtreRecherche = inputRecherche ? inputRecherche.value : "";
      filtreType = selectType ? selectType.value : "";
      filtreTable = selectTable ? selectTable.value : "";
      filtrePeriode = selectPeriode ? selectPeriode.value : "toute";
      dateDebut = inputDebut ? inputDebut.value : "";
      dateFin = inputFin ? inputFin.value : "";
      appliquerFiltres(true);
    };

    if (btnRechercher) btnRechercher.addEventListener("click", synchroniserFiltres);
    if (inputRecherche) {
      inputRecherche.addEventListener("keydown", (e) => {
        if (e.key === "Enter") synchroniserFiltres();
      });
    }
    if (selectType) selectType.addEventListener("change", synchroniserFiltres);
    if (selectTable) selectTable.addEventListener("change", synchroniserFiltres);
    if (selectPeriode) selectPeriode.addEventListener("change", synchroniserFiltres);
    if (inputDebut) inputDebut.addEventListener("change", synchroniserFiltres);
    if (inputFin) inputFin.addEventListener("change", synchroniserFiltres);

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        filtreRecherche = "";
        filtreType = "";
        filtreTable = "";
        filtrePeriode = "toute";
        dateDebut = "";
        dateFin = "";
        appliquerFiltres(true);
      });
    }

    conteneur.querySelectorAll("th[data-tri]").forEach((th) => {
      th.addEventListener("click", () => {
        const col = th.getAttribute("data-tri");
        if (triColonne === col) {
          triAsc = !triAsc;
        } else {
          triColonne = col;
          triAsc = true;
        }
        appliquerFiltres(false);
      });
    });

    if (!conteneur.__histVoirDelegationAttachee) {
      conteneur.__histVoirDelegationAttachee = true;
      conteneur.addEventListener("click", (e) => {
        if (e.isTrusted === false) return;
        const cible = e.target && e.target.closest ? e.target.closest("[data-voir-id]") : null;
        if (!cible || !conteneur.contains(cible)) return;
        if (e.target.closest("#hist-btn-fermer-detail, #hist-btn-imprimer")) return;

        const idCible = String(
          cible.getAttribute("data-voir-id") || cible.getAttribute("data-id-hist") || ""
        ).trim();
        if (!idCible) return;

        const trouvee =
          toutesLignes.find((l, i) => String(l.id_historique ?? (i + 1)) === idCible) ||
          lignesFiltrees.find((l, i) => String(l.id_historique ?? (i + 1)) === idCible);

        if (trouvee) {
          e.stopPropagation();
          actionSelectionnee = Object.assign({}, trouvee);
          rendreVue();
          requestAnimationFrame(() => {
            const panneau = document.getElementById("hist-panneau-detail");
            if (panneau && typeof panneau.scrollIntoView === "function") {
              panneau.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          });
        }
      });
    }

    const panneauDetail = document.getElementById("hist-panneau-detail");
    if (panneauDetail) {
      panneauDetail.addEventListener("click", (e) => {
        if (!e.target.closest(".hist-modal-carte")) {
          actionSelectionnee = null;
          rendreVue();
        }
      });
    }

    const btnFermer = conteneur.querySelector("#hist-btn-fermer-detail");
    if (btnFermer) {
      btnFermer.addEventListener("click", () => {
        actionSelectionnee = null;
        rendreVue();
      });
    }

    const btnImprimer = conteneur.querySelector("#hist-btn-imprimer");
    if (btnImprimer) {
      btnImprimer.addEventListener("click", () => {
        window.print();
      });
    }
  }

  async function initialiser() {
    actionSelectionnee = null;
    rendreVue();
    await chargerHistorique(false);
    if (timerTempsReel) clearInterval(timerTempsReel);
    timerTempsReel = setInterval(() => {
      if (document.visibilityState === "visible") {
        chargerHistorique(true);
      }
    }, 5000);
    window.addEventListener("beforeunload", () => {
      if (timerTempsReel) clearInterval(timerTempsReel);
    }, { once: true });
  }

  return { initialiser, chargerHistorique, rendreVue };
})();

if (typeof window !== "undefined") {
  window.PageHistorique = PageHistorique;
}


/* hist-btn-supprimer-ligne */
(() => {
  function trouverIdLigneHistorique(tr, btnVoir) {
    for (const el of [btnVoir, tr]) {
      if (!el) continue;
      for (const attr of ["data-id-hist", "data-id", "data-id-historique", "data-id_historique"]) {
        const val = el.getAttribute?.(attr);
        if (val && /^\d+$/.test(String(val).trim())) {
          return String(val).trim();
        }
      }
    }
    return "";
  }

  function injecterBoutonSupprimerApresVoir() {
    const root = document.getElementById("page-historique-root") || document.getElementById("contenu-principal") || document;
    const lignes = root.querySelectorAll("table tbody tr");
    if (!lignes.length) return;

    lignes.forEach((tr) => {
      if (tr.querySelector(".hist-btn-supprimer-ligne")) return;

      const iconeVoir = tr.querySelector("i.fa-eye, .fa-eye, [title*='Voir' i], [aria-label*='Voir' i], .hist-btn-voir, .btn-voir");
      const btnVoir = iconeVoir ? (iconeVoir.closest("button, a") || iconeVoir) : null;
      const id = trouverIdLigneHistorique(tr, btnVoir);
      if (!id) return;

      const btnSup = document.createElement("button");
      btnSup.type = "button";
      btnSup.className = "hist-btn-supprimer-ligne";
      btnSup.setAttribute("data-id", id);
      btnSup.setAttribute("title", "Supprimer");
      btnSup.setAttribute("aria-label", "Supprimer");
      btnSup.style.cssText = "width:28px;height:28px;border-radius:6px;border:none;background:#fee2e2;color:#b91c1c;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;margin-left:5px;vertical-align:middle;font-size:13px;";
      btnSup.innerHTML = '<i class="fas fa-trash"></i>';

      if (btnVoir && btnVoir.parentNode) {
        btnVoir.parentNode.insertBefore(btnSup, btnVoir.nextSibling);
      } else {
        const tdAction = tr.querySelector("td:last-child");
        if (tdAction) tdAction.appendChild(btnSup);
      }
    });
  }

  let suppressionEnCours = false;
  document.addEventListener("click", async (ev) => {
    const btn = ev.target.closest?.(".hist-btn-supprimer-ligne");
    if (!btn || suppressionEnCours) return;
    ev.preventDefault();
    ev.stopPropagation();

    const id = btn.getAttribute("data-id");
    if (!id) return;
    if (!window.confirm("Confirmer la suppression de cette entrée d'historique ?")) return;

    suppressionEnCours = true;
    btn.disabled = true;
    btn.style.opacity = "0.55";

    try {
      await window.ApiClient.requete("/historique/" + id, { methode: "DELETE" });
      const tr = btn.closest("tr");
      if (tr) tr.remove();
      if (typeof window.Alertes?.afficher === "function") {
        window.Alertes.afficher("Entrée d'historique supprimée.", "succes");
      }
      const btnActu = document.getElementById("hist-btn-actualiser") || document.getElementById("hist-btn-reset-filtres");
      if (btnActu) btnActu.click();
      setTimeout(injecterBoutonSupprimerApresVoir, 40);
    } catch (err) {
      if (typeof window.Alertes?.afficher === "function") {
        window.Alertes.afficher(err?.message || "Impossible de supprimer l'entrée d'historique.", "erreur");
      }
    } finally {
      btn.disabled = false;
      btn.style.opacity = "1";
      suppressionEnCours = false;
    }
  });

  const obs = new MutationObserver(() => injecterBoutonSupprimerApresVoir());
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(injecterBoutonSupprimerApresVoir, 80);
})();


/* hist-valeurs-lisibles-sans-braces */
(() => {
  const LIBELLES_CHAMPS = {
    statut: "Statut",
    observation: "Observation",
    motif: "Motif",
    type_mouvement: "Type de mouvement",
    ancien_service: "Ancien service",
    nouveau_service: "Nouveau service",
    ancien_encadreur: "Ancien encadreur",
    nouvel_encadreur: "Nouvel encadreur",
    date_mouvement: "Date mouvement",
    date_effet: "Date d'effet",
    nouvelle_date_fin: "Nouvelle date de fin",
    reference_mouvement: "Référence"
  };

  const LIBELLES_STATUTS = {
    propose: "Proposé",
    en_attente_validation: "En attente de validation",
    valide: "Validé",
    refuse: "Refusé",
    annule: "Annulé"
  };

  function echapHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parserObjet(val) {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "object") return val;
    try {
      return JSON.parse(String(val));
    } catch (_) {
      return String(val);
    }
  }

  function formaterValeurSimple(cle, val) {
    if (val === null || val === undefined || String(val).trim() === "") return null;
    const texte = String(val).trim();
    if (cle === "statut" && LIBELLES_STATUTS[texte.toLowerCase()]) {
      return LIBELLES_STATUTS[texte.toLowerCase()];
    }
    if (typeof val === "boolean") return val ? "Oui" : "Non";
    return texte;
  }

  function extrairePaires(valeurBrute) {
    const parsed = parserObjet(valeurBrute);
    if (parsed === null || parsed === undefined) return [];
    if (typeof parsed !== "object") {
      const propre = String(parsed).replace(/[{}"]/g, "").trim();
      return propre ? [["Valeur", propre]] : [];
    }
    const entrees = Array.isArray(parsed)
      ? parsed.map((item, i) => ["Élément " + (i + 1), item])
      : Object.entries(parsed);

    const paires = [];
    for (const [cle, val] of entrees) {
      if (val === null || val === undefined || String(val).trim() === "") continue;
      const labelCle = LIBELLES_CHAMPS[cle] || String(cle).replace(/_/g, " ");
      if (typeof val === "object") {
        const sousTexte = Object.entries(val)
          .filter(([, sv]) => sv !== null && sv !== undefined && String(sv).trim() !== "")
          .map(([sk, sv]) => formaterValeurSimple(sk, sv))
          .filter(Boolean)
          .join(" · ");
        if (sousTexte) paires.push([labelCle, sousTexte]);
      } else {
        const valFormatee = formaterValeurSimple(cle, val);
        if (valFormatee !== null) paires.push([labelCle, valFormatee]);
      }
    }
    return paires;
  }

  function formaterLigneCompacte(texteBrut) {
    const paires = extrairePaires(texteBrut);
    if (!paires.length) return "—";
    return paires.map(([k, v]) => k + " : " + v).join(" | ");
  }

  function construireHtmlDetail(texteBrut) {
    const paires = extrairePaires(texteBrute);
    if (!paires.length) {
      return '<div style="color:#64748b;font-style:italic;">Aucune valeur renseignée</div>';
    }
    return (
      '<div style="display:flex;flex-direction:column;gap:4px;">' +
      paires
        .map(
          ([k, v]) =>
            '<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px dashed #e2e8f0;">' +
            '<span style="color:#475569;font-weight:600;">' + echapHtml(k) + ' :</span>' +
            '<span style="color:#0f172a;font-weight:700;text-align:right;">' + echapHtml(v) + '</span>' +
            '</div>'
        )
        .join("") +
      '</div>'
    );
  }

  function transformerAffichageHistorique() {
    const root = document.getElementById("page-historique-root") || document.getElementById("contenu-principal") || document;

    root.querySelectorAll("table tbody tr td code").forEach((codeEl) => {
      if (codeEl.dataset.histFormate === "1") return;
      const txt = (codeEl.textContent || "").trim();
      if (!txt || txt === "—") return;
      codeEl.dataset.histFormate = "1";
      codeEl.textContent = formaterLigneCompacte(txt);
    });

    const panneau = document.getElementById("hist-panneau-detail") || root;
    panneau.querySelectorAll("pre.hist-json-pre, pre").forEach((preEl) => {
      if (preEl.dataset.histFormate === "1") return;
      const txt = (preEl.textContent || "").trim();
      if (!txt) return;
      preEl.dataset.histFormate = "1";
      preEl.style.whiteSpace = "normal";
      preEl.style.fontFamily = "inherit";
      preEl.style.background = "#f8fafc";
      preEl.innerHTML = construireHtmlDetail(txt);
    });
  }

  const obs = new MutationObserver(() => transformerAffichageHistorique());
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(transformerAffichageHistorique, 60);
})();


/* hist-actions-horizontales */
(() => {
  function alignerActionsHorizontalement() {
    const root = document.getElementById("page-historique-root") || document.getElementById("contenu-principal") || document;
    const lignes = root.querySelectorAll("table tbody tr");
    if (!lignes.length) return;

    lignes.forEach((tr) => {
      const tdAction = tr.querySelector("td:last-child");
      if (!tdAction) return;

      tdAction.style.whiteSpace = "nowrap";
      tdAction.style.verticalAlign = "middle";

      const boutons = Array.from(tdAction.querySelectorAll("button, a"));
      if (boutons.length < 2) return;

      let conteneur = tdAction.querySelector(".hist-actions-groupe-h");
      if (!conteneur) {
        conteneur = document.createElement("div");
        conteneur.className = "hist-actions-groupe-h";
        tdAction.appendChild(conteneur);
      }

      conteneur.style.cssText = [
        "display:inline-flex",
        "flex-direction:row",
        "align-items:center",
        "justify-content:flex-start",
        "gap:6px",
        "flex-wrap:nowrap",
        "white-space:nowrap"
      ].join(";");

      boutons.forEach((btn) => {
        btn.style.marginLeft = "0";
        btn.style.marginRight = "0";
        btn.style.marginTop = "0";
        btn.style.marginBottom = "0";
        btn.style.flexShrink = "0";
        if (btn.parentElement !== conteneur) {
          conteneur.appendChild(btn);
        }
      });
    });
  }

  const obs = new MutationObserver(() => alignerActionsHorizontalement());
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(alignerActionsHorizontalement, 60);
})();
