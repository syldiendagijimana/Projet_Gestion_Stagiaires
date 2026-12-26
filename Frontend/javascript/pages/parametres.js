(() => {
  const CLE_STOCKAGE = "bbs_parametres_ui_etat_v1";

  const DEFAUTS = {
    categorie: "Général",
    onglet: "generaux",
    nomEtablissement: "Gestion des Stagiaires",
    devise: "FC (BIF)",
    dureeStage: 6,
    maxStagiaires: 50,
    themeDefaut: "bleu",
    langueDefaut: "fr",
    notificationsActivees: true,
    modeAffichage: "clair",
    descriptionApp: "Plateforme de gestion des mouvements et du suivi des stagiaires...",
    dureeSession: 120,
    longueurMdp: 8,
    complexiteMdp: "activee",
    derniereModif: "28/11/2026 à 16:45"
  };

  const PALETTES = {
    bleu: { primaire: "#2563eb", fonce: "#1d4ed8", doux: "rgba(37, 99, 235, 0.12)" },
    vert: { primaire: "#16a34a", fonce: "#15803d", doux: "rgba(22, 163, 74, 0.12)" },
    violet: { primaire: "#7c3aed", fonce: "#6d28d9", doux: "rgba(124, 58, 237, 0.12)" },
    ambre: { primaire: "#d97706", fonce: "#b45309", doux: "rgba(217, 119, 6, 0.12)" }
  };

  const CATEGORIES = [
    { nom: "Général", icone: "fa-home", nb: 5 },
    { nom: "Notifications", icone: "fa-bell", nb: 3 },
    { nom: "Apparence", icone: "fa-palette", nb: 4 },
    { nom: "Sécurité", icone: "fa-shield-halved", nb: 3 },
    { nom: "Langues", icone: "fa-globe", nb: 2 },
    { nom: "Rapports", icone: "fa-chart-bar", nb: 3 },
    { nom: "Sauvegarde", icone: "fa-database", nb: 2 },
    { nom: "Divers", icone: "fa-ellipsis", nb: 2 }
  ];

  const TITRES_ONGLETS = {
    generaux: "Paramètres généraux de l'application",
    personnels: "Paramètres personnels de l'utilisateur",
    avances: "Paramètres avancés du système"
  };

  function chargerEtat() {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (!brut) return { ...DEFAUTS };
      return { ...DEFAUTS, ...JSON.parse(brut) };
    } catch (_) {
      return { ...DEFAUTS };
    }
  }

  function sauvegarderEtat(etat) {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
    } catch (_) {}
  }

  function notifierToast(msg) {
    try {
      if (typeof window.afficherAlerte === "function") {
        window.afficherAlerte(msg, "succes");
        return;
      }
      let toast = document.getElementById("pm-toast-ui");
      if (!toast) {
        toast = document.createElement("div");
        toast.id = "pm-toast-ui";
        toast.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:99999;background:#0f172a;color:#fff;padding:9px 14px;border-radius:8px;font-size:12px;font-weight:600;box-shadow:0 8px 20px rgba(0,0,0,.22);display:none;";
        if (document.body) document.body.appendChild(toast);
      }
      toast.textContent = msg;
      toast.style.display = "block";
      clearTimeout(notifierToast._t);
      notifierToast._t = setTimeout(() => {
        try { toast.style.display = "none"; } catch (_) {}
      }, 2400);
    } catch (_) {}
  }

  function appliquerTheme(cle) {
    try {
      const pCfg = PALETTES[cle] || PALETTES.bleu;
      const root = document.documentElement;
      if (!root) return;
      root.style.setProperty("--primaire", pCfg.primaire);
      root.style.setProperty("--primaire-fonce", pCfg.fonce);
      root.style.setProperty("--primaire-doux", pCfg.doux);
      root.style.setProperty("--bouton-principal-bg", pCfg.primaire);
      root.style.setProperty("--menu-actif-bg", pCfg.primaire);
    } catch (_) {}
  }

  function appliquerMode(mode) {
    try {
      const estSombre = mode === "sombre";
      const val = estSombre ? "sombre" : "clair";
      if (document.documentElement) {
        document.documentElement.setAttribute("data-theme", val);
        document.documentElement.classList.toggle("theme-sombre", estSombre);
      }
      if (document.body) {
        document.body.setAttribute("data-theme", val);
        document.body.classList.toggle("theme-sombre", estSombre);
      }
      const ico = document.getElementById("pm-icone-mode");
      if (ico) ico.className = estSombre ? "fas fa-moon" : "fas fa-sun";
    } catch (_) {}
  }

  function rendrePage(conteneur, etat) {
    try {
      if (!conteneur) return;

      conteneur.innerHTML = `
        <style>
          .pm-ui-wrap { display:flex; flex-direction:column; gap:14px; }
          .pm-ui-banner {
            border-radius:14px; padding:18px 22px; color:#fff;
            background:
              linear-gradient(90deg, rgba(15,118,224,0.92) 0%, rgba(37,99,235,0.78) 52%, rgba(15,23,42,0.32) 100%),
              url("https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=60") center/cover no-repeat;
            display:flex; align-items:center; gap:16px;
          }
          .pm-ui-banner-ico {
            width:54px; height:54px; border-radius:14px;
            background:rgba(255,255,255,0.18); border:1px solid rgba(255,255,255,0.35);
            display:flex; align-items:center; justify-content:center; font-size:26px; flex-shrink:0;
          }
          .pm-ui-banner h1 { font-size:24px; font-weight:800; margin:0; color:#fff; }
          .pm-ui-banner p { font-size:13px; margin:2px 0 0; opacity:0.95; color:#fff; }

          .pm-ui-kpis { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:14px; }
          .pm-ui-kpi { border-radius:12px; padding:14px 16px; border:1px solid #e2e8f0; display:flex; align-items:center; gap:14px; }
          .pm-ui-kpi-bleu { background:#eff6ff; border-color:#bfdbfe; }
          .pm-ui-kpi-vert { background:#f0fdf4; border-color:#bbf7d0; }
          .pm-ui-kpi-violet { background:#f5f3ff; border-color:#ddd6fe; }
          .pm-ui-kpi-orange { background:#fff7ed; border-color:#fed7aa; }
          .pm-ui-kpi-ico { width:44px; height:44px; border-radius:11px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:18px; flex-shrink:0; }
          .pm-ui-kpi-bleu .pm-ui-kpi-ico { background:#2563eb; }
          .pm-ui-kpi-vert .pm-ui-kpi-ico { background:#22c55e; }
          .pm-ui-kpi-violet .pm-ui-kpi-ico { background:#9333ea; }
          .pm-ui-kpi-orange .pm-ui-kpi-ico { background:#f97316; }
          .pm-ui-kpi-val { font-size:20px; font-weight:800; color:#0f172a; line-height:1.2; }
          .pm-ui-kpi-lbl { font-size:12px; font-weight:600; color:#475569; }
          .pm-ui-kpi-sub { font-size:11px; color:#64748b; }

          .pm-ui-grid { display:grid; grid-template-columns:224px minmax(0,1fr); gap:16px; align-items:start; }
          .pm-ui-col-g { display:flex; flex-direction:column; gap:14px; }
          .pm-ui-col-d { display:flex; flex-direction:column; gap:14px; }
          .pm-ui-carte { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; }

          .pm-ui-cat-entete { display:flex; align-items:center; gap:8px; font-size:14px; font-weight:700; color:var(--primaire,#2563eb); padding:4px 6px 10px; border-bottom:1px solid #e2e8f0; margin-bottom:8px; }
          .pm-ui-cat-liste { display:flex; flex-direction:column; gap:3px; }
          .pm-ui-cat-btn {
            width:100%; border:none; background:transparent; color:#0f172a;
            padding:8px 10px; border-radius:8px; display:flex; align-items:center; justify-content:space-between;
            font-size:12.5px; font-weight:600; cursor:pointer;
          }
          .pm-ui-cat-btn:hover { background:#f1f5f9; }
          .pm-ui-cat-btn.actif { background:var(--primaire,#2563eb); color:#fff; }
          .pm-ui-cat-g { display:flex; align-items:center; gap:9px; }
          .pm-ui-cat-badge { font-size:11px; font-weight:700; padding:1px 7px; border-radius:999px; background:#e2e8f0; color:#334155; }
          .pm-ui-cat-btn.actif .pm-ui-cat-badge { background:rgba(255,255,255,0.25); color:#fff; }

          .pm-ui-astuce { background:#eff6ff; border:1px solid #bfdbfe; border-radius:12px; padding:12px; display:flex; gap:10px; align-items:flex-start; }
          .pm-ui-astuce i { color:#2563eb; font-size:15px; margin-top:2px; }
          .pm-ui-astuce-titre { font-size:12.5px; font-weight:700; color:#1e40af; margin-bottom:3px; }
          .pm-ui-astuce-txt { font-size:11.5px; color:#334155; line-height:1.4; margin:0; }

          .pm-ui-onglets { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:6px 12px 0; display:flex; gap:22px; overflow-x:auto; }
          .pm-ui-onglet {
            border:none; background:transparent; color:#475569; padding:10px 4px 12px;
            font-size:13px; font-weight:600; display:inline-flex; align-items:center; gap:7px;
            cursor:pointer; border-bottom:2px solid transparent; white-space:nowrap;
          }
          .pm-ui-onglet.actif { color:var(--primaire,#2563eb); border-bottom-color:var(--primaire,#2563eb); }

          .pm-ui-sec-entete { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; }
          .pm-ui-sec-titre { display:flex; align-items:center; gap:8px; font-size:15px; font-weight:700; color:var(--primaire,#2563eb); }

          .pm-ui-form-grid { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:12px 14px; }
          .pm-ui-champ { display:flex; flex-direction:column; gap:5px; }
          .pm-ui-champ-full { grid-column:1 / -1; }
          .pm-ui-champ label { font-size:12px; font-weight:700; color:#0f172a; }
          .pm-ui-req { color:#dc2626; }
          .pm-ui-input-wrap { position:relative; display:flex; align-items:center; }
          .pm-ui-input-wrap i { position:absolute; left:10px; color:#64748b; font-size:12px; pointer-events:none; }
          .pm-ui-champ input, .pm-ui-champ select, .pm-ui-champ textarea {
            width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1;
            background:#fff; color:#0f172a; font-size:12.5px; outline:none;
          }
          .pm-ui-input-wrap input, .pm-ui-input-wrap select { padding-left:30px; }
          .pm-ui-champ textarea { min-height:58px; resize:vertical; font-family:inherit; }

          .pm-ui-switch-box { height:33px; display:flex; align-items:center; gap:8px; }
          .pm-ui-switch {
            width:40px; height:22px; border-radius:999px; border:none;
            background:var(--primaire,#2563eb); position:relative; cursor:pointer;
          }
          .pm-ui-switch[aria-checked="false"] { background:#94a3b8; }
          .pm-ui-switch::after {
            content:""; position:absolute; top:3px; left:21px; width:16px; height:16px;
            border-radius:50%; background:#fff; transition:left 0.15s ease;
          }
          .pm-ui-switch[aria-checked="false"]::after { left:3px; }

          .pm-ui-pied { margin-top:14px; display:flex; justify-content:flex-end; gap:8px; }
          .pm-ui-btn {
            border-radius:8px; padding:7px 14px; font-size:12.5px; font-weight:600;
            display:inline-flex; align-items:center; gap:6px; cursor:pointer; border:1px solid transparent;
          }
          .pm-ui-btn-primaire { background:var(--primaire,#2563eb); color:#fff; }
          .pm-ui-btn-contour { background:#fff; color:#0f172a; border-color:#cbd5e1; }

          .pm-ui-secu-grid { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)) 1.15fr; gap:12px; align-items:stretch; }
          .pm-ui-secu-ok {
            background:#dcfce7; border:1px solid #86efac; border-radius:10px;
            padding:10px 12px; display:flex; gap:10px; align-items:flex-start;
          }
          .pm-ui-secu-ok i { color:#16a34a; font-size:16px; margin-top:2px; }
          .pm-ui-secu-titre { font-size:12px; font-weight:700; color:#14532d; }
          .pm-ui-secu-txt { font-size:11px; color:#166534; margin:2px 0 0; line-height:1.35; }

          @media (max-width:1100px) {
            .pm-ui-kpis { grid-template-columns:repeat(2,1fr); }
            .pm-ui-form-grid { grid-template-columns:repeat(2,1fr); }
            .pm-ui-secu-grid { grid-template-columns:repeat(2,1fr); }
          }
          @media (max-width:820px) {
            .pm-ui-grid { grid-template-columns:1fr; }
          }
          @media (max-width:560px) {
            .pm-ui-kpis, .pm-ui-form-grid, .pm-ui-secu-grid { grid-template-columns:1fr; }
          }
        </style>

        <div class="pm-ui-wrap">
          <section class="pm-ui-banner">
            <div class="pm-ui-banner-ico"><i class="fas fa-gear"></i></div>
            <div>
              <h1>Paramètres</h1>
              <p>Configurez l'application selon vos besoins</p>
            </div>
          </section>

          <section class="pm-ui-kpis">
            <div class="pm-ui-kpi pm-ui-kpi-bleu">
              <div class="pm-ui-kpi-ico"><i class="fas fa-gear"></i></div>
              <div>
                <div class="pm-ui-kpi-val">8</div>
                <div class="pm-ui-kpi-lbl">Catégories</div>
              </div>
            </div>
            <div class="pm-ui-kpi pm-ui-kpi-vert">
              <div class="pm-ui-kpi-ico"><i class="fas fa-sliders"></i></div>
              <div>
                <div class="pm-ui-kpi-val">24</div>
                <div class="pm-ui-kpi-lbl">Paramètres</div>
              </div>
            </div>
            <div class="pm-ui-kpi pm-ui-kpi-violet">
              <div class="pm-ui-kpi-ico"><i class="fas fa-users"></i></div>
              <div>
                <div class="pm-ui-kpi-val">2</div>
                <div class="pm-ui-kpi-lbl">Portées</div>
              </div>
            </div>
            <div class="pm-ui-kpi pm-ui-kpi-orange">
              <div class="pm-ui-kpi-ico"><i class="fas fa-clock"></i></div>
              <div>
                <div class="pm-ui-kpi-val" style="font-size:14px;">Dernière modification</div>
                <div class="pm-ui-kpi-sub" id="pm-ui-date">${etat.derniereModif}</div>
              </div>
            </div>
          </section>

          <div class="pm-ui-grid">
            <div class="pm-ui-col-g">
              <div class="pm-ui-carte">
                <div class="pm-ui-cat-entete"><i class="fas fa-list-ul"></i><span>Catégories</span></div>
                <div class="pm-ui-cat-liste" id="pm-ui-categories">
                  ${CATEGORIES.map((c) => `
                    <button type="button" class="pm-ui-cat-btn ${etat.categorie === c.nom ? "actif" : ""}" data-pm-cat="${c.nom}">
                      <span class="pm-ui-cat-g"><i class="fas ${c.icone}"></i>${c.nom}</span>
                      <span class="pm-ui-cat-badge">${c.nb}</span>
                    </button>
                  `).join("")}
                </div>
              </div>

              <div class="pm-ui-astuce">
                <i class="fas fa-circle-info"></i>
                <div>
                  <div class="pm-ui-astuce-titre">Astuce</div>
                  <p class="pm-ui-astuce-txt">Les paramètres globaux s'appliquent à tous les utilisateurs de l'application.</p>
                </div>
              </div>
            </div>

            <div class="pm-ui-col-d">
              <div class="pm-ui-onglets" id="pm-ui-onglets">
                <button type="button" class="pm-ui-onglet ${etat.onglet === "generaux" ? "actif" : ""}" data-pm-onglet="generaux"><i class="fas fa-gear"></i>Paramètres généraux</button>
                <button type="button" class="pm-ui-onglet ${etat.onglet === "personnels" ? "actif" : ""}" data-pm-onglet="personnels"><i class="fas fa-user"></i>Paramètres personnels</button>
                <button type="button" class="pm-ui-onglet ${etat.onglet === "avances" ? "actif" : ""}" data-pm-onglet="avances"><i class="fas fa-wrench"></i>Avancés</button>
              </div>

              <form class="pm-ui-carte" id="pm-ui-form">
                <div class="pm-ui-sec-entete">
                  <div class="pm-ui-sec-titre"><i class="fas fa-gear"></i><span>${TITRES_ONGLETS[etat.onglet] || TITRES_ONGLETS.generaux}</span></div>
                  <button type="button" class="pm-ui-btn pm-ui-btn-contour" id="pm-ui-reset-haut"><i class="fas fa-rotate"></i>Réinitialiser</button>
                </div>

                <div class="pm-ui-form-grid">
                  <div class="pm-ui-champ">
                    <label for="pm-nom-etablissement">Nom de l'établissement <span class="pm-ui-req">*</span></label>
                    <input type="text" id="pm-nom-etablissement" value="${etat.nomEtablissement.replace(/"/g, "&quot;")}" required />
                  </div>

<div class="pm-ui-champ">
                    <label for="pm-duree-stage">Durée de stage (mois) <span class="pm-ui-req">*</span></label>
                    <input type="number" id="pm-duree-stage" min="1" max="36" value="${etat.dureeStage}" required />
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-max-stagiaires">Nombre max de stagiaires</label>
                    <input type="number" id="pm-max-stagiaires" min="1" max="5000" value="${etat.maxStagiaires}" />
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-theme-defaut">Thème par défaut</label>
                    <div class="pm-ui-input-wrap">
                      <i class="fas fa-palette"></i>
                      <select id="pm-theme-defaut">
                        <option value="bleu" ${etat.themeDefaut === "bleu" ? "selected" : ""}>Bleu Moderne</option>
                        <option value="vert" ${etat.themeDefaut === "vert" ? "selected" : ""}>Vert Émeraude</option>
                        <option value="violet" ${etat.themeDefaut === "violet" ? "selected" : ""}>Violet Royal</option>
                        <option value="ambre" ${etat.themeDefaut === "ambre" ? "selected" : ""}>Ambre Doré</option>
                      </select>
                    </div>
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-langue-defaut">Langue par défaut</label>
                    <div class="pm-ui-input-wrap">
                      <i class="fas fa-globe"></i>
                      <select id="pm-langue-defaut">
                        <option value="fr" ${etat.langueDefaut === "fr" ? "selected" : ""}>Français (FR)</option>
                        <option value="en" ${etat.langueDefaut === "en" ? "selected" : ""}>English (EN)</option>
                        <option value="sw" ${etat.langueDefaut === "sw" ? "selected" : ""}>Kiswahili (SW)</option>
                      </select>
                    </div>
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-switch-notifs">Activer les notifications</label>
                    <div class="pm-ui-switch-box">
                      <button type="button" class="pm-ui-switch" id="pm-switch-notifs" role="switch" aria-checked="${etat.notificationsActivees ? "true" : "false"}"></button>
                      <span id="pm-lbl-notifs" style="font-size:12.5px;font-weight:600;">${etat.notificationsActivees ? "Activé" : "Désactivé"}</span>
                    </div>
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-mode-affichage">Mode d'affichage</label>
                    <div class="pm-ui-input-wrap">
                      <i class="fas fa-sun" id="pm-icone-mode"></i>
                      <select id="pm-mode-affichage">
                        <option value="clair" ${etat.modeAffichage === "clair" ? "selected" : ""}>Clair</option>
                        <option value="sombre" ${etat.modeAffichage === "sombre" ? "selected" : ""}>Sombre</option>
                      </select>
                    </div>
                  </div>

                  <div class="pm-ui-champ pm-ui-champ-full">
                    <label for="pm-description-app">Description de l'application</label>
                    <textarea id="pm-description-app">${etat.descriptionApp}</textarea>
                  </div>
                </div>

                <div class="pm-ui-pied">
                  <button type="submit" class="pm-ui-btn pm-ui-btn-primaire"><i class="fas fa-floppy-disk"></i>Enregistrer les paramètres</button>
                  <button type="button" class="pm-ui-btn pm-ui-btn-contour" id="pm-ui-reset-bas"><i class="fas fa-rotate"></i>Réinitialiser</button>
                </div>
              </form>

              <section class="pm-ui-carte">
                <div class="pm-ui-sec-entete" style="margin-bottom:10px;">
                  <div class="pm-ui-sec-titre"><i class="fas fa-circle-exclamation"></i><span>Paramètres de sécurité</span></div>
                </div>

                <div class="pm-ui-secu-grid">
                  <div class="pm-ui-champ">
                    <label for="pm-duree-session">Durée d'expiration de session (minutes)</label>
                    <div class="pm-ui-input-wrap">
                      <i class="fas fa-clock"></i>
                      <input type="number" id="pm-duree-session" min="5" max="1440" value="${etat.dureeSession}" />
                    </div>
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-longueur-mdp">Longueur minimale du mot de passe</label>
                    <div class="pm-ui-input-wrap">
                      <i class="fas fa-lock"></i>
                      <input type="number" id="pm-longueur-mdp" min="6" max="64" value="${etat.longueurMdp}" />
                    </div>
                  </div>

                  <div class="pm-ui-champ">
                    <label for="pm-complexite-mdp">Complexité du mot de passe</label>
                    <select id="pm-complexite-mdp">
                      <option value="activee" ${etat.complexiteMdp === "activee" ? "selected" : ""}>Activée</option>
                      <option value="standard" ${etat.complexiteMdp === "standard" ? "selected" : ""}>Standard</option>
                      <option value="elevee" ${etat.complexiteMdp === "elevee" ? "selected" : ""}>Élevée</option>
                    </select>
                  </div>

                  <div class="pm-ui-secu-ok">
                    <i class="fas fa-circle-check"></i>
                    <div>
                      <div class="pm-ui-secu-titre">Votre application est sécurisée</div>
                      <p class="pm-ui-secu-txt">Les paramètres de sécurité sont conformes aux bonnes pratiques.</p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      `;

      appliquerTheme(etat.themeDefaut);
      appliquerMode(etat.modeAffichage);

      conteneur.querySelectorAll("[data-pm-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          etat.categorie = btn.getAttribute("data-pm-cat") || "Général";
          sauvegarderEtat(etat);
          rendrePage(conteneur, etat);
        });
      });

      conteneur.querySelectorAll("[data-pm-onglet]").forEach((btn) => {
        btn.addEventListener("click", () => {
          etat.onglet = btn.getAttribute("data-pm-onglet") || "generaux";
          sauvegarderEtat(etat);
          rendrePage(conteneur, etat);
        });
      });

      const sw = conteneur.querySelector("#pm-switch-notifs");
      if (sw) {
        sw.addEventListener("click", () => {
          etat.notificationsActivees = !etat.notificationsActivees;
          sauvegarderEtat(etat);
          rendrePage(conteneur, etat);
        });
      }

      const selTheme = conteneur.querySelector("#pm-theme-defaut");
      if (selTheme) {
        selTheme.addEventListener("change", () => {
          etat.themeDefaut = selTheme.value;
          appliquerTheme(etat.themeDefaut);
          sauvegarderEtat(etat);
        });
      }

      const selMode = conteneur.querySelector("#pm-mode-affichage");
      if (selMode) {
        selMode.addEventListener("change", () => {
          etat.modeAffichage = selMode.value;
          appliquerMode(etat.modeAffichage);
          sauvegarderEtat(etat);
        });
      }

      const selLang = conteneur.querySelector("#pm-langue-defaut");
      if (selLang) {
        selLang.addEventListener("change", () => {
          etat.langueDefaut = selLang.value;
          try { document.documentElement.setAttribute("lang", etat.langueDefaut); } catch (_) {}
          sauvegarderEtat(etat);
        });
      }

      const reinit = () => {
        etat = { ...DEFAUTS };
        sauvegarderEtat(etat);
        rendrePage(conteneur, etat);
        notifierToast("Paramètres réinitialisés par défaut.");
      };

      const r1 = conteneur.querySelector("#pm-ui-reset-haut");
      const r2 = conteneur.querySelector("#pm-ui-reset-bas");
      if (r1) r1.addEventListener("click", reinit);
      if (r2) r2.addEventListener("click", reinit);

      const form = conteneur.querySelector("#pm-ui-form");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          etat.nomEtablissement = (conteneur.querySelector("#pm-nom-etablissement")?.value || "").trim() || DEFAUTS.nomEtablissement;
          etat.dureeStage = Number(conteneur.querySelector("#pm-duree-stage")?.value) || DEFAUTS.dureeStage;
          etat.maxStagiaires = Number(conteneur.querySelector("#pm-max-stagiaires")?.value) || DEFAUTS.maxStagiaires;
          etat.themeDefaut = conteneur.querySelector("#pm-theme-defaut")?.value || DEFAUTS.themeDefaut;
          etat.langueDefaut = conteneur.querySelector("#pm-langue-defaut")?.value || DEFAUTS.langueDefaut;
          etat.modeAffichage = conteneur.querySelector("#pm-mode-affichage")?.value || DEFAUTS.modeAffichage;
          etat.descriptionApp = conteneur.querySelector("#pm-description-app")?.value || "";
          etat.dureeSession = Number(conteneur.querySelector("#pm-duree-session")?.value) || DEFAUTS.dureeSession;
          etat.longueurMdp = Number(conteneur.querySelector("#pm-longueur-mdp")?.value) || DEFAUTS.longueurMdp;
          etat.complexiteMdp = conteneur.querySelector("#pm-complexite-mdp")?.value || DEFAUTS.complexiteMdp;

          const now = new Date();
          const pad = (n) => String(n).padStart(2, "0");
          etat.derniereModif = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} à ${pad(now.getHours())}:${pad(now.getMinutes())}`;

          sauvegarderEtat(etat);
          rendrePage(conteneur, etat);
          notifierToast("Paramètres enregistrés avec succès.");
        });
      }
    } catch (_) {}
  }

  function monterSiPageParametres() {
    try {
      const estPageParam =
        (document.body && document.body.getAttribute("data-page") === "parametres") ||
        /parametres/i.test(window.location.pathname || "");
      if (!estPageParam) return;
      const conteneur = document.getElementById("contenu-principal");
      if (!conteneur) return;
      rendrePage(conteneur, chargerEtat());
    } catch (_) {}
  }

  window.PageParametres = {
    rendre: monterSiPageParametres,
    initialiser: monterSiPageParametres
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", monterSiPageParametres);
  } else {
    monterSiPageParametres();
  }
})();


// === LIAISON OFFICIELLE TRADS & HOTE ===
(() => {
  try {
    function synchroniserLangueOfficielle(codeLangue) {
      try {
        const lang = String(codeLangue || "fr").trim().toLowerCase();
        const codeValide = ["fr", "en", "sw"].includes(lang) ? lang : "fr";

        try { localStorage.setItem("langue", codeValide); } catch (_) {}
        try {
          if (document.documentElement) {
            document.documentElement.setAttribute("lang", codeValide);
          }
        } catch (_) {}

        if (typeof Trads !== "undefined" && Trads) {
          try {
            if (typeof Trads.definirLangue === "function") {
              Trads.definirLangue(codeValide);
            }
          } catch (_) {}
          try {
            if (typeof Trads.appliquerDom === "function" && document.body) {
              Trads.appliquerDom(document.body);
            }
          } catch (_) {}
        }

        const btnLangueTop = document.getElementById("bouton-langue");
        if (btnLangueTop) {
          try {
            const labelCourt = codeValide.toUpperCase();
            if (btnLangueTop.tagName === "SELECT") {
              btnLangueTop.value = codeValide;
            } else if (btnLangueTop.textContent && btnLangueTop.textContent.trim().length <= 4) {
              btnLangueTop.textContent = labelCourt;
            }
          } catch (_) {}
        }
      } catch (_) {}
    }

    document.addEventListener("change", (e) => {
      try {
        const cible = e && e.target;
        if (!cible) return;
        if (cible.id === "pm-langue-defaut") {
          synchroniserLangueOfficielle(cible.value);
          setTimeout(() => synchroniserLangueOfficielle(cible.value), 50);
        }
      } catch (_) {}
    }, true);

    document.addEventListener("submit", (e) => {
      try {
        const form = e && e.target;
        if (!form || form.id !== "pm-ui-form") return;
        const sel = document.getElementById("pm-langue-defaut");
        if (sel && sel.value) {
          synchroniserLangueOfficielle(sel.value);
          setTimeout(() => synchroniserLangueOfficielle(sel.value), 60);
        }
      } catch (_) {}
    }, true);

    window.addEventListener("changement-langue", (e) => {
      try {
        const lang = e && e.detail && e.detail.langue;
        if (!lang) return;
        const sel = document.getElementById("pm-langue-defaut");
        if (sel && sel.value !== lang) {
          sel.value = lang;
        }
      } catch (_) {}
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        try {
          const sel = document.getElementById("pm-langue-defaut");
          const courante = (sel && sel.value) || localStorage.getItem("langue") || "fr";
          synchroniserLangueOfficielle(courante);
        } catch (_) {}
      });
    } else {
      try {
        const sel = document.getElementById("pm-langue-defaut");
        const courante = (sel && sel.value) || localStorage.getItem("langue") || "fr";
        synchroniserLangueOfficielle(courante);
      } catch (_) {}
    }
  } catch (_) {}
})();

// === COULEURS ZONES (MENUS, BARRE LATERALE, BARRE SUPERIEURE, FOND PRINCIPAL) ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS_ZONES = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };

    function lireCouleursZones() {
      try {
        const brut = localStorage.getItem(CLE_ZONES);
        if (!brut) return { ...DEFAUTS_ZONES };
        return { ...DEFAUTS_ZONES, ...JSON.parse(brut) };
      } catch (_) {
        return { ...DEFAUTS_ZONES };
      }
    }

    function sauverCouleursZones(cfg) {
      try {
        localStorage.setItem(CLE_ZONES, JSON.stringify(cfg));
      } catch (_) {}
    }

    function appliquerCouleursZonesDOM(cfg) {
      try {
        const c = { ...DEFAUTS_ZONES, ...(cfg || lireCouleursZones()) };
        const root = document.documentElement;
        if (root) {
          root.style.setProperty("--couleur-menus", c.menus);
          root.style.setProperty("--menu-actif-bg", c.menus);
          root.style.setProperty("--couleur-barre-laterale", c.barreLaterale);
          root.style.setProperty("--sidebar-bg", c.barreLaterale);
          root.style.setProperty("--couleur-fond-barre-superieure", c.fondBarreSuperieure);
          root.style.setProperty("--topbar-bg", c.fondBarreSuperieure);
          root.style.setProperty("--couleur-fond-principal", c.fondPrincipal);
          root.style.setProperty("--fond-page", c.fondPrincipal);
        }

        document.querySelectorAll(".barre-laterale, .sidebar").forEach((el) => {
          try { el.style.backgroundColor = c.barreLaterale; } catch (_) {}
        });

        document.querySelectorAll(".barre-superieure, .topbar").forEach((el) => {
          try { el.style.backgroundColor = c.fondBarreSuperieure; } catch (_) {}
        });

        document.querySelectorAll("#contenu-principal, .contenu-principal, main").forEach((el) => {
          try { el.style.backgroundColor = c.fondPrincipal; } catch (_) {}
        });

        document.querySelectorAll(".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active").forEach((el) => {
          try { el.style.backgroundColor = c.menus; } catch (_) {}
        });
      } catch (_) {}
    }

    function injecterCarteCouleursZones() {
      try {
        const conteneur = document.getElementById("contenu-principal");
        if (!conteneur) return;
        const wrap = conteneur.querySelector(".pm-ui-wrap");
        if (!wrap) return;
        if (wrap.querySelector("#pm-zones-couleurs-carte")) return;

        const cfg = lireCouleursZones();
        const carte = document.createElement("section");
        carte.id = "pm-zones-couleurs-carte";
        carte.className = "pm-ui-carte";
        carte.style.marginTop = "2px";

        carte.innerHTML = `
          <div class="pm-ui-sec-entete" style="margin-bottom:12px;">
            <div class="pm-ui-sec-titre"><i class="fas fa-fill-drip"></i><span>Couleurs de l'interface</span></div>
            <button type="button" class="pm-ui-btn pm-ui-btn-contour" id="pm-zones-reset"><i class="fas fa-rotate"></i>Réinitialiser</button>
          </div>
          <div class="pm-ui-form-grid">
            <div class="pm-ui-champ">
              <label for="pm-zone-menus">Menus</label>
              <input type="color" id="pm-zone-menus" value="${cfg.menus}" style="height:36px;padding:3px;cursor:pointer;" />
            </div>
            <div class="pm-ui-champ">
              <label for="pm-zone-sidebar">Barre latérale</label>
              <input type="color" id="pm-zone-sidebar" value="${cfg.barreLaterale}" style="height:36px;padding:3px;cursor:pointer;" />
            </div>
            <div class="pm-ui-champ">
              <label for="pm-zone-topbar">Fond barre supérieure</label>
              <input type="color" id="pm-zone-topbar" value="${cfg.fondBarreSuperieure}" style="height:36px;padding:3px;cursor:pointer;" />
            </div>
            <div class="pm-ui-champ">
              <label for="pm-zone-principal">Fond principal</label>
              <input type="color" id="pm-zone-principal" value="${cfg.fondPrincipal}" style="height:36px;padding:3px;cursor:pointer;" />
            </div>
          </div>
        `;

        wrap.appendChild(carte);

        const synchroniserDepuisChamps = () => {
          try {
            const next = {
              menus: carte.querySelector("#pm-zone-menus")?.value || DEFAUTS_ZONES.menus,
              barreLaterale: carte.querySelector("#pm-zone-sidebar")?.value || DEFAUTS_ZONES.barreLaterale,
              fondBarreSuperieure: carte.querySelector("#pm-zone-topbar")?.value || DEFAUTS_ZONES.fondBarreSuperieure,
              fondPrincipal: carte.querySelector("#pm-zone-principal")?.value || DEFAUTS_ZONES.fondPrincipal
            };
            sauverCouleursZones(next);
            appliquerCouleursZonesDOM(next);
            try {
              window.dispatchEvent(new CustomEvent("bbs-zones-couleurs-maj", { detail: next }));
            } catch (_) {}
          } catch (_) {}
        };

        ["#pm-zone-menus", "#pm-zone-sidebar", "#pm-zone-topbar", "#pm-zone-principal"].forEach((sel) => {
          const inp = carte.querySelector(sel);
          if (inp) {
            inp.addEventListener("input", synchroniserDepuisChamps);
            inp.addEventListener("change", synchroniserDepuisChamps);
          }
        });

        const btnReset = carte.querySelector("#pm-zones-reset");
        if (btnReset) {
          btnReset.addEventListener("click", () => {
            try {
              sauverCouleursZones({ ...DEFAUTS_ZONES });
              const setC = (id, v) => { const el = carte.querySelector(id); if (el) el.value = v; };
              setC("#pm-zone-menus", DEFAUTS_ZONES.menus);
              setC("#pm-zone-sidebar", DEFAUTS_ZONES.barreLaterale);
              setC("#pm-zone-topbar", DEFAUTS_ZONES.fondBarreSuperieure);
              setC("#pm-zone-principal", DEFAUTS_ZONES.fondPrincipal);
              appliquerCouleursZonesDOM(DEFAUTS_ZONES);
            } catch (_) {}
          });
        }
      } catch (_) {}
    }

    window.appliquerCouleursZonesDOM = appliquerCouleursZonesDOM;

    const demarrer = () => {
      try {
        appliquerCouleursZonesDOM(lireCouleursZones());
        injecterCarteCouleursZones();
      } catch (_) {}
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(demarrer, 40));
    } else {
      setTimeout(demarrer, 40);
    }

    const conteneurObs = document.getElementById("contenu-principal");
    if (conteneurObs && typeof MutationObserver !== "undefined") {
      try {
        const obs = new MutationObserver(() => {
          injecterCarteCouleursZones();
          appliquerCouleursZonesDOM(lireCouleursZones());
        });
        obs.observe(conteneurObs, { childList: true, subtree: true });
      } catch (_) {}
    }
  } catch (_) {}
})();
// === CONNEXION DIRECTE INSTANTANEE DES 4 ZONES DE COULEUR ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };

    const MAP_IDS = {
      "pm-zone-menus": "menus",
      "pm-zone-sidebar": "barreLaterale",
      "pm-zone-topbar": "fondBarreSuperieure",
      "pm-zone-principal": "fondPrincipal",
      "pm-reel-menus": "menus",
      "pm-reel-sidebar": "barreLaterale",
      "pm-reel-topbar": "fondBarreSuperieure",
      "pm-reel-principal": "fondPrincipal",
      "couleur-menus": "menus",
      "couleur-barre-laterale": "barreLaterale",
      "couleur-fond-barre-superieure": "fondBarreSuperieure",
      "couleur-fond-principal": "fondPrincipal"
    };

    let enCours = false;
    let dernierDispatch = 0;

    function lireZones() {
      try {
        const brut = localStorage.getItem(CLE_ZONES);
        return brut ? { ...DEFAUTS, ...JSON.parse(brut) } : { ...DEFAUTS };
      } catch (_) {
        return { ...DEFAUTS };
      }
    }

    function sauverZones(cfg) {
      try {
        localStorage.setItem(CLE_ZONES, JSON.stringify(cfg));
      } catch (_) {}
    }

    function appliquerZonesDirectement(cfgPartiel, options = {}) {
      if (enCours) return;
      enCours = true;
      try {
        const cfg = { ...lireZones(), ...(cfgPartiel || {}) };
        if (!options.sansSauvegarde) {
          sauverZones(cfg);
        }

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

        const maintenant = Date.now();
        if (!options.silencieux && maintenant - dernierDispatch > 40) {
          dernierDispatch = maintenant;
          try {
            window.dispatchEvent(new CustomEvent("bbs-zones-couleurs-maj", { detail: { ...cfg, _source: "parametres" } }));
          } catch (_) {}
        }
      } catch (_) {}
      finally {
        enCours = false;
      }
    }

    window.appliquerZonesDirectement = appliquerZonesDirectement;

    const gererChangementDirect = (e) => {
      try {
        const cible = e && e.target;
        if (!cible) return;
        const cleZone = MAP_IDS[cible.id] || (cible.getAttribute && MAP_IDS[cible.getAttribute("data-zone")]);
        if (!cleZone) return;
        const val = cible.value;
        if (!val) return;
        appliquerZonesDirectement({ [cleZone]: val });
      } catch (_) {}
    };

    document.addEventListener("input", gererChangementDirect, true);
    document.addEventListener("change", gererChangementDirect, true);

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => appliquerZonesDirectement(null, { silencieux: true }));
    } else {
      appliquerZonesDirectement(null, { silencieux: true });
    }
  } catch (_) {}
})();

// === CLIC CATEGORIE : VOIR LES ELEMENTS DE LA CATEGORIE ===
(() => {
  try {
    const CLE_CAT_COURANTE = "bbs_cat_active_vue_v3";
    const CLE_VALS_ELEMENTS = "bbs_valeurs_elements_cat_v3";

    const CATEGORIES_ELEMENTS = [
      {
        nom: "Général",
        icone: "fa-home",
        elements: [
          { id: "v3_gen_1", label: "Nom de l'établissement", type: "text", defaut: "Gestion des Stagiaires", desc: "Nom affiché de l'institution." },
          { id: "v3_gen_2", label: "Durée de stage (mois)", type: "number", defaut: "6", desc: "Durée standard d'un stage." },
          { id: "v3_gen_3", label: "Nombre max de stagiaires", type: "number", defaut: "50", desc: "Capacité maximale accueillie." },
          { id: "v3_gen_4", label: "Description de l'application", type: "text", defaut: "Plateforme de gestion des mouvements et du suivi des stagiaires...", desc: "Description générale de la plateforme." },
          { id: "v3_gen_5", label: "Portée par défaut", type: "select", options: ["Globale", "Par service"], defaut: "Globale", desc: "Périmètre d'application par défaut." }
        ]
      },
      {
        nom: "Notifications",
        icone: "fa-bell",
        elements: [
          { id: "v3_not_1", label: "Activer les notifications", type: "select", options: ["Activé", "Désactivé"], defaut: "Activé", desc: "Active ou désactive les notifications." },
          { id: "v3_not_2", label: "Alertes des mouvements de stagiaires", type: "select", options: ["Activé", "Désactivé"], defaut: "Activé", desc: "Notification sur chaque mouvement." },
          { id: "v3_not_3", label: "Rappel d'échéance (jours)", type: "number", defaut: "15", desc: "Jours avant la fin d'un stage." }
        ]
      },
      {
        nom: "Apparence",
        icone: "fa-palette",
        elements: [
          { id: "v3_app_1", label: "Thème par défaut", type: "select", options: ["Bleu Moderne", "Vert Émeraude", "Violet Royal", "Ambre Doré"], defaut: "Bleu Moderne", desc: "Palette de couleur principale." },
          { id: "v3_app_2", label: "Mode d'affichage", type: "select", options: ["Clair", "Sombre"], defaut: "Clair", desc: "Mode clair ou sombre." },
          { id: "v3_app_3", label: "Couleurs des zones", type: "text", defaut: "Menus / Barre latérale / Barre supérieure / Fond principal", desc: "Personnalisation des 4 zones d'affichage." },
          { id: "v3_app_4", label: "Densité d'affichage", type: "select", options: ["Standard", "Compact"], defaut: "Standard", desc: "Espacement général de l'interface." }
        ]
      },
      {
        nom: "Sécurité",
        icone: "fa-shield-halved",
        elements: [
          { id: "v3_sec_1", label: "Durée d'expiration de session (minutes)", type: "number", defaut: "120", desc: "Délai avant déconnexion automatique." },
          { id: "v3_sec_2", label: "Longueur minimale du mot de passe", type: "number", defaut: "8", desc: "Nombre minimum de caractères." },
          { id: "v3_sec_3", label: "Complexité du mot de passe", type: "select", options: ["Activée", "Standard", "Élevée"], defaut: "Activée", desc: "Niveau d'exigence du mot de passe." }
        ]
      },
      {
        nom: "Langues",
        icone: "fa-globe",
        elements: [
          { id: "v3_lng_1", label: "Langue par défaut", type: "select", options: ["Français (FR)", "English (EN)", "Kiswahili (SW)"], defaut: "Français (FR)", desc: "Langue principale de l'application." },
          { id: "v3_lng_2", label: "Détection automatique de la langue", type: "select", options: ["Activé", "Désactivé"], defaut: "Désactivé", desc: "Adapte la langue selon le poste." }
        ]
      },
      {
        nom: "Rapports",
        icone: "fa-chart-bar",
        elements: [
          { id: "v3_rap_1", label: "Format d'export par défaut", type: "select", options: ["PDF", "CSV / Excel", "Impression"], defaut: "PDF", desc: "Format par défaut des exports." },
          { id: "v3_rap_2", label: "Périodicité des rapports", type: "select", options: ["Mensuelle", "Trimestrielle", "Annuelle"], defaut: "Mensuelle", desc: "Fréquence de synthèse." },
          { id: "v3_rap_3", label: "En-tête institutionnel sur les exports", type: "select", options: ["Activé", "Désactivé"], defaut: "Activé", desc: "Inclut l'en-tête officiel sur les exports." }
        ]
      },
      {
        nom: "Sauvegarde",
        icone: "fa-database",
        elements: [
          { id: "v3_svg_1", label: "Fréquence de sauvegarde", type: "select", options: ["Quotidienne", "Hebdomadaire", "Manuelle"], defaut: "Quotidienne", desc: "Fréquence des sauvegardes." },
          { id: "v3_svg_2", label: "Durée de rétention (jours)", type: "number", defaut: "30", desc: "Durée de conservation des archives." }
        ]
      },
      {
        nom: "Divers",
        icone: "fa-ellipsis",
        elements: [
          { id: "v3_div_1", label: "Nombre de lignes par page", type: "number", defaut: "15", desc: "Pagination des tableaux." },
          { id: "v3_div_2", label: "Fuseau horaire", type: "select", options: ["Africa/Bujumbura", "UTC"], defaut: "Africa/Bujumbura", desc: "Fuseau horaire du système." }
        ]
      }
    ];

    let verrouRendu = false;

    function lireCatCourante() {
      try {
        return localStorage.getItem(CLE_CAT_COURANTE) || "Général";
      } catch (_) {
        return "Général";
      }
    }

    function sauverCatCourante(nom) {
      try {
        localStorage.setItem(CLE_CAT_COURANTE, nom);
      } catch (_) {}
    }

    function lireVals() {
      try {
        const b = localStorage.getItem(CLE_VALS_ELEMENTS);
        return b ? JSON.parse(b) : {};
      } catch (_) {
        return {};
      }
    }

    function sauverVals(v) {
      try {
        localStorage.setItem(CLE_VALS_ELEMENTS, JSON.stringify(v));
      } catch (_) {}
    }

    function normaliserNomCategorie(texte) {
      try {
        const s = String(texte || "").trim();
        for (const c of CATEGORIES_ELEMENTS) {
          if (s === c.nom || s.startsWith(c.nom)) return c.nom;
        }
        return null;
      } catch (_) {
        return null;
      }
    }

    function afficherElementsDeCategorie(nomCible) {
      if (verrouRendu) return;
      verrouRendu = true;
      try {
        const conteneur = document.getElementById("contenu-principal");
        if (!conteneur) return;
        const wrap = conteneur.querySelector(".pm-ui-wrap");
        if (!wrap) return;

        const nom = normaliserNomCategorie(nomCible) || lireCatCourante() || "Général";
        sauverCatCourante(nom);
        const catObj = CATEGORIES_ELEMENTS.find((c) => c.nom === nom) || CATEGORIES_ELEMENTS[0];

        // Mettre a jour les badges et l'etat actif dans la liste des categories
        const listeCats = wrap.querySelector("#pm-ui-categories") || wrap;
        listeCats.querySelectorAll("button, a, [data-pm-cat]").forEach((item) => {
          try {
            const nomItem = normaliserNomCategorie(item.getAttribute("data-pm-cat") || item.textContent);
            if (!nomItem) return;
            const match = CATEGORIES_ELEMENTS.find((c) => c.nom === nomItem);
            if (match) {
              const badge = item.querySelector(".pm-ui-cat-badge");
              if (badge) badge.textContent = String(match.elements.length);
            }
            if (item.classList) {
              item.classList.toggle("actif", nomItem === catObj.nom);
              item.classList.toggle("active", nomItem === catObj.nom);
            }
          } catch (_) {}
        });

        // Masquer les doublons eventuels (#pm-cat-dynamique-carte et #pm-ui-form)
        wrap.querySelectorAll("#pm-cat-dynamique-carte, #pm-ui-form").forEach((el) => {
          try { el.style.display = "none"; } catch (_) {}
        });

        // Supprimer tout panneau doublon au-dela du premier
        const tousPanneaux = wrap.querySelectorAll("#pm-vue-elements-categorie");
        for (let i = 1; i < tousPanneaux.length; i++) {
          tousPanneaux[i].remove();
        }

        let panneau = wrap.querySelector("#pm-vue-elements-categorie");
        if (!panneau) {
          panneau = document.createElement("section");
          panneau.id = "pm-vue-elements-categorie";
          panneau.className = "pm-ui-carte";
          const colDroite = wrap.querySelector(".pm-ui-col-d");
          if (colDroite) {
            colDroite.insertBefore(panneau, colDroite.firstChild);
          } else {
            wrap.appendChild(panneau);
          }
        }

        const vals = lireVals();
        const cartesHtml = catObj.elements.map((el) => {
          const val = Object.prototype.hasOwnProperty.call(vals, el.id) ? vals[el.id] : el.defaut;
          let inputHtml = "";
          if (el.type === "select" && Array.isArray(el.options)) {
            const opts = el.options.map((o) => `<option value="${o}" ${val === o ? "selected" : ""}>${o}</option>`).join("");
            inputHtml = `<select id="${el.id}" data-v3-el="${el.id}" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12.5px;">${opts}</select>`;
          } else {
            inputHtml = `<input type="${el.type || "text"}" id="${el.id}" data-v3-el="${el.id}" value="${String(val).replace(/"/g, "&quot;")}" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12.5px;" />`;
          }

          return `
            <div style="border:1px solid #e2e8f0;border-radius:10px;padding:12px;background:#f8fafc;display:flex;flex-direction:column;gap:6px;">
              <label for="${el.id}" style="font-size:12.5px;font-weight:700;color:#0f172a;">${el.label}</label>
              <span style="font-size:11px;color:#64748b;">${el.desc || ""}</span>
              ${inputHtml}
            </div>
          `;
        }).join("");

        panneau.innerHTML = `
          <div class="pm-ui-sec-entete" style="margin-bottom:12px;">
            <div class="pm-ui-sec-titre">
              <i class="fas ${catObj.icone}"></i>
              <span>${catObj.nom} — ${catObj.elements.length} élément(s)</span>
            </div>
            <span style="font-size:11.5px;font-weight:700;color:#2563eb;background:#eff6ff;padding:4px 10px;border-radius:999px;">${catObj.nom}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;">
            ${cartesHtml}
          </div>
        `;

        panneau.querySelectorAll("[data-v3-el]").forEach((champ) => {
          champ.addEventListener("change", () => {
            try {
              const cle = champ.getAttribute("data-v3-el");
              if (!cle) return;
              const next = lireVals();
              next[cle] = champ.value;
              sauverVals(next);
              if (cle === "v3_lng_1" && typeof Trads !== "undefined" && Trads && typeof Trads.definirLangue === "function") {
                const code = champ.value.includes("(EN)") ? "en" : champ.value.includes("(SW)") ? "sw" : "fr";
                Trads.definirLangue(code);
              }
            } catch (_) {}
          });
        });
      } catch (_) {}
      finally {
        setTimeout(() => { verrouRendu = false; }, 15);
      }
    }

    document.addEventListener("click", (e) => {
      try {
        const cible = e && e.target;
        if (!cible || !cible.closest) return;
        const btn = cible.closest("#pm-ui-categories button, #pm-ui-categories a, [data-pm-cat]");
        if (!btn) return;
        const nom = normaliserNomCategorie(btn.getAttribute("data-pm-cat") || btn.textContent);
        if (!nom) return;
        sauverCatCourante(nom);
        afficherElementsDeCategorie(nom);
        setTimeout(() => afficherElementsDeCategorie(nom), 45);
      } catch (_) {}
    }, true);

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(() => afficherElementsDeCategorie(lireCatCourante()), 80));
    } else {
      setTimeout(() => afficherElementsDeCategorie(lireCatCourante()), 80);
    }

    const conteneurObs = document.getElementById("contenu-principal");
    if (conteneurObs && typeof MutationObserver !== "undefined") {
      try {
        const obs = new MutationObserver(() => {
          if (verrouRendu) return;
          const wrap = conteneurObs.querySelector(".pm-ui-wrap");
          if (wrap && !wrap.querySelector("#pm-vue-elements-categorie")) {
            afficherElementsDeCategorie(lireCatCourante());
          }
        });
        obs.observe(conteneurObs, { childList: true, subtree: true });
      } catch (_) {}
    }
  } catch (_) {}
})();

// === FONCTIONNALITE CHANGEMENT DE COULEUR SUR COULEURS DES ZONES ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS_ZONES = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };

    const ZONES_CONFIG = [
      {
        cle: "menus",
        label: "Menus",
        pickerId: "cz-pick-menus",
        hexId: "cz-hex-menus",
        cssVars: ["--couleur-menus", "--menu-actif-bg"],
        selecteurs: ".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active"
      },
      {
        cle: "barreLaterale",
        label: "Barre latérale",
        pickerId: "cz-pick-sidebar",
        hexId: "cz-hex-sidebar",
        cssVars: ["--couleur-barre-laterale", "--sidebar-bg"],
        selecteurs: ".barre-laterale, .sidebar"
      },
      {
        cle: "fondBarreSuperieure",
        label: "Fond barre supérieure",
        pickerId: "cz-pick-topbar",
        hexId: "cz-hex-topbar",
        cssVars: ["--couleur-fond-barre-superieure", "--topbar-bg"],
        selecteurs: ".barre-superieure, .topbar"
      },
      {
        cle: "fondPrincipal",
        label: "Fond principal",
        pickerId: "cz-pick-principal",
        hexId: "cz-hex-principal",
        cssVars: ["--couleur-fond-principal", "--fond-page"],
        selecteurs: "#contenu-principal, .contenu-principal, main"
      }
    ];

    let verrouApplique = false;

    function lireZones() {
      try {
        const brut = localStorage.getItem(CLE_ZONES);
        return brut ? { ...DEFAUTS_ZONES, ...JSON.parse(brut) } : { ...DEFAUTS_ZONES };
      } catch (_) {
        return { ...DEFAUTS_ZONES };
      }
    }

    function sauverZones(cfg) {
      try {
        localStorage.setItem(CLE_ZONES, JSON.stringify(cfg));
      } catch (_) {}
    }

    function appliquerCouleursZones(partiel, opts = {}) {
      if (verrouApplique) return;
      verrouApplique = true;
      try {
        const cfg = { ...lireZones(), ...(partiel || {}) };
        if (!opts.sansSauvegarde) {
          sauverZones(cfg);
        }

        const root = document.documentElement;
        ZONES_CONFIG.forEach((z) => {
          const couleur = cfg[z.cle] || DEFAUTS_ZONES[z.cle];
          if (root) {
            z.cssVars.forEach((v) => {
              try { root.style.setProperty(v, couleur); } catch (_) {}
            });
          }
          if (z.selecteurs) {
            document.querySelectorAll(z.selecteurs).forEach((el) => {
              try {
                el.style.setProperty("background", couleur, "important");
                el.style.setProperty("background-color", couleur, "important");
              } catch (_) {}
            });
          }
        });

        if (!opts.silencieux) {
          try {
            window.dispatchEvent(new CustomEvent("bbs-zones-couleurs-maj", { detail: { ...cfg, _source: "parametres" } }));
          } catch (_) {}
        }
      } catch (_) {}
      finally {
        verrouApplique = false;
      }
    }

    function construirePanneauPickers(cfg) {
      return `
        <div class="cz-grille-zones" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:8px;">
          ${ZONES_CONFIG.map((z) => {
            const val = cfg[z.cle] || DEFAUTS_ZONES[z.cle];
            return `
              <div style="border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;background:#ffffff;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
                  <label for="${z.pickerId}" style="font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">${z.label}</label>
                  <span id="${z.hexId}" style="font-size:11px;font-family:monospace;color:#475569;">${val}</span>
                </div>
                <input type="color" id="${z.pickerId}" data-cz-cle="${z.cle}" value="${val}" style="width:36px;height:30px;padding:2px;border:1px solid #cbd5e1;border-radius:6px;background:transparent;cursor:pointer;flex-shrink:0;" />
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    function lierEvenementsPickers(conteneur) {
      if (!conteneur) return;
      conteneur.querySelectorAll("[data-cz-cle]").forEach((inp) => {
        if (inp.getAttribute("data-cz-lie") === "1") return;
        inp.setAttribute("data-cz-lie", "1");
        const cle = inp.getAttribute("data-cz-cle");
        const maj = () => {
          try {
            const val = inp.value;
            const hexEl = document.getElementById("cz-hex-" + cle.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()));
            // Synchroniser tous les pickers et libelles de la meme zone
            document.querySelectorAll(`[data-cz-cle="${cle}"]`).forEach((autre) => {
              if (autre !== inp) autre.value = val;
              const parentCarte = autre.closest(".cz-boite-zones");
              if (parentCarte) {
                const spans = parentCarte.querySelectorAll("span[style*='monospace']");
                const idxZone = ZONES_CONFIG.findIndex((item) => item.cle === cle);
                if (idxZone !== -1 && spans[idxZone]) spans[idxZone].textContent = val;
              }
            });
            if (hexEl) hexEl.textContent = val;
            appliquerCouleursZones({ [cle]: val });
          } catch (_) {}
        };
        inp.addEventListener("input", maj);
        inp.addEventListener("change", maj);
      });
    }

    function attacherSurElementCouleursZones() {
      try {
        const racine = document.getElementById("contenu-principal");
        if (!racine) return;
        const wrap = racine.querySelector(".pm-ui-wrap");
        if (!wrap) return;

        const cfg = lireZones();

        // Chercher la carte/element correspondant a "Couleurs des zones"
        const candidats = Array.from(wrap.querySelectorAll("div, section, label")).filter((el) => {
          const txt = (el.textContent || "");
          return txt.includes("Couleurs des zones") && txt.includes("Menus");
        });

        // Prendre l'element le plus petit contenant le texte et un input ou la description
        let cibleCarte = null;
        for (const el of candidats) {
          if (el.id === "pm-vue-elements-categorie" || el.classList.contains("pm-ui-wrap") || el.classList.contains("pm-ui-col-d")) {
            continue;
          }
          const aEnfantSimilaire = Array.from(el.children || []).some((ch) => {
            const t = ch.textContent || "";
            return t.includes("Couleurs des zones") && t.includes("Menus");
          });
          if (!aEnfantSimilaire) {
            cibleCarte = el;
            break;
          }
        }

        if (cibleCarte) {
          const inpTexte = cibleCarte.querySelector("#v3_app_3, #el_app_3, #app_zones, input[type='text']");
          if (inpTexte && inpTexte.type === "text") {
            inpTexte.style.display = "none";
          }

          let boite = cibleCarte.querySelector(".cz-boite-zones");
          if (!boite) {
            boite = document.createElement("div");
            boite.className = "cz-boite-zones";
            boite.innerHTML = `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
                <span style="font-size:11px;font-weight:600;color:#334155;">Changement direct en temps réel</span>
                <button type="button" class="cz-btn-reset" style="padding:3px 9px;font-size:11px;border-radius:6px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;cursor:pointer;">Réinitialiser</button>
              </div>
              ${construirePanneauPickers(cfg)}
            `;
            cibleCarte.appendChild(boite);
            lierEvenementsPickers(boite);

            const btnReset = boite.querySelector(".cz-btn-reset");
            if (btnReset) {
              btnReset.addEventListener("click", () => {
                try {
                  appliquerCouleursZones({ ...DEFAUTS_ZONES });
                  ZONES_CONFIG.forEach((z) => {
                    document.querySelectorAll(`[data-cz-cle="${z.cle}"]`).forEach((p) => { p.value = DEFAUTS_ZONES[z.cle]; });
                  });
                  boite.querySelectorAll("span[style*='monospace']").forEach((sp, i) => {
                    if (ZONES_CONFIG[i]) sp.textContent = DEFAUTS_ZONES[ZONES_CONFIG[i].cle];
                  });
                } catch (_) {}
              });
            }
          }
        }
      } catch (_) {}
    }

    window.appliquerCouleursZones = appliquerCouleursZones;

    const initialiser = () => {
      try {
        appliquerCouleursZones(lireZones(), { silencieux: true });
        attacherSurElementCouleursZones();
      } catch (_) {}
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(initialiser, 80));
    } else {
      setTimeout(initialiser, 80);
    }

    document.addEventListener("click", (e) => {
      try {
        if (e && e.target && e.target.closest && e.target.closest("#pm-ui-categories button, #pm-ui-categories a, [data-pm-cat]")) {
          setTimeout(attacherSurElementCouleursZones, 90);
        }
      } catch (_) {}
    }, true);

    const hoteContenu = document.getElementById("contenu-principal");
    if (hoteContenu && typeof MutationObserver !== "undefined") {
      try {
        const obs = new MutationObserver(() => {
          if (verrouApplique) return;
          attacherSurElementCouleursZones();
        });
        obs.observe(hoteContenu, { childList: true, subtree: true });
      } catch (_) {}
    }
  } catch (_) {}
})();

// === ZONES DE COULEUR EN TEMPS REEL (MENUS / BARRE LATERALE / BARRE SUPERIEURE / FOND PRINCIPAL) ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS = {
      menus: "#2563eb",
      barreLaterale: "#082046",
      fondBarreSuperieure: "#ffffff",
      fondPrincipal: "#f1f5f9"
    };

    const ZONES = [
      {
        cle: "menus",
        titre: "Menus",
        vars: ["--couleur-menus", "--menu-actif-bg"],
        cibles: ".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active"
      },
      {
        cle: "barreLaterale",
        titre: "Barre latérale",
        vars: ["--couleur-barre-laterale", "--sidebar-bg"],
        cibles: ".barre-laterale, .sidebar"
      },
      {
        cle: "fondBarreSuperieure",
        titre: "Fond barre supérieure",
        vars: ["--couleur-fond-barre-superieure", "--topbar-bg"],
        cibles: ".barre-superieure, .topbar"
      },
      {
        cle: "fondPrincipal",
        titre: "Fond principal",
        vars: ["--couleur-fond-principal", "--fond-page"],
        cibles: "#contenu-principal, .contenu-principal, main"
      }
    ];

    let verrou = false;

    function lireZones() {
      try {
        const brut = localStorage.getItem(CLE_ZONES);
        return brut ? { ...DEFAUTS, ...JSON.parse(brut) } : { ...DEFAUTS };
      } catch (_) {
        return { ...DEFAUTS };
      }
    }

    function sauverZones(cfg) {
      try {
        localStorage.setItem(CLE_ZONES, JSON.stringify(cfg));
      } catch (_) {}
    }

    function appliquerZones(partiel, opts = {}) {
      if (verrou) return;
      verrou = true;
      try {
        const cfg = { ...lireZones(), ...(partiel || {}) };
        if (!opts.sansSauvegarde) {
          sauverZones(cfg);
        }

        const root = document.documentElement;
        ZONES.forEach((z) => {
          const couleur = cfg[z.cle] || DEFAUTS[z.cle];
          if (root) {
            z.vars.forEach((v) => {
              try { root.style.setProperty(v, couleur); } catch (_) {}
            });
          }
          if (z.cibles) {
            document.querySelectorAll(z.cibles).forEach((el) => {
              try {
                el.style.setProperty("background", couleur, "important");
                el.style.setProperty("background-color", couleur, "important");
              } catch (_) {}
            });
          }
        });

        if (!opts.silencieux) {
          try {
            window.dispatchEvent(new CustomEvent("bbs-zones-couleurs-maj", { detail: { ...cfg, _source: "parametres" } }));
          } catch (_) {}
        }
      } catch (_) {}
      finally {
        verrou = false;
      }
    }

    function construireGrilleZones(cfg) {
      return `
        <div class="cz-grille-reel" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:8px;">
          ${ZONES.map((z, index) => {
            const val = cfg[z.cle] || DEFAUTS[z.cle];
            const idInput = "cz-input-" + z.cle + "-" + index;
            return `
              <div style="border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;background:#ffffff;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
                  <label for="${idInput}" style="font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">${z.titre}</label>
                  <span data-cz-hex="${z.cle}" style="font-size:11px;font-family:monospace;color:#475569;">${val}</span>
                </div>
                <input type="color" id="${idInput}" data-cz-zone="${z.cle}" value="${val}" style="width:36px;height:30px;padding:2px;border:1px solid #cbd5e1;border-radius:6px;background:transparent;cursor:pointer;flex-shrink:0;" />
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    function lierGrilleZones(boite) {
      if (!boite) return;
      boite.querySelectorAll("[data-cz-zone]").forEach((inp) => {
        if (inp.getAttribute("data-cz-actif") === "1") return;
        inp.setAttribute("data-cz-actif", "1");
        const cle = inp.getAttribute("data-cz-zone");
        const onMaj = () => {
          try {
            const val = inp.value;
            document.querySelectorAll(`[data-cz-zone="${cle}"]`).forEach((el) => {
              if (el !== inp) el.value = val;
            });
            document.querySelectorAll(`[data-cz-hex="${cle}"]`).forEach((sp) => {
              sp.textContent = val;
            });
            appliquerZones({ [cle]: val });
          } catch (_) {}
        };
        inp.addEventListener("input", onMaj);
        inp.addEventListener("change", onMaj);
      });

      const btnReset = boite.querySelector("[data-cz-reset]");
      if (btnReset && btnReset.getAttribute("data-cz-actif") !== "1") {
        btnReset.setAttribute("data-cz-actif", "1");
        btnReset.addEventListener("click", () => {
          try {
            appliquerZones({ ...DEFAUTS });
            ZONES.forEach((z) => {
              document.querySelectorAll(`[data-cz-zone="${z.cle}"]`).forEach((el) => {
                el.value = DEFAUTS[z.cle];
              });
              document.querySelectorAll(`[data-cz-hex="${z.cle}"]`).forEach((sp) => {
                sp.textContent = DEFAUTS[z.cle];
              });
            });
          } catch (_) {}
        });
      }
    }

    function monterSurElementZones() {
      try {
        const racine = document.getElementById("contenu-principal");
        if (!racine) return;
        const wrap = racine.querySelector(".pm-ui-wrap");
        if (!wrap) return;

        const cfg = lireZones();

        // Trouver la carte / zone qui contient "Couleurs des zones"
        const candidats = Array.from(wrap.querySelectorAll("div, section")).filter((el) => {
          const txt = el.textContent || "";
          return txt.includes("Couleurs des zones") && (txt.includes("Menus") || txt.includes("4 zones"));
        });

        let cible = null;
        for (const el of candidats) {
          if (el.id === "pm-vue-elements-categorie" || el.classList.contains("pm-ui-wrap") || el.classList.contains("pm-ui-col-d")) {
            continue;
          }
          const aSousCarte = Array.from(el.children || []).some((ch) => {
            const t = ch.textContent || "";
            return t.includes("Couleurs des zones") && (t.includes("Menus") || t.includes("4 zones"));
          });
          if (!aSousCarte) {
            cible = el;
            break;
          }
        }

        if (!cible) return;

        // Cacher l'ancien champ texte de remplacement s'il existe
        const champTexte = cible.querySelector("input[type='text']");
        if (champTexte) {
          champTexte.style.display = "none";
        }

        let boite = cible.querySelector(".cz-panneau-temps-reel");
        if (!boite) {
          boite = document.createElement("div");
          boite.className = "cz-panneau-temps-reel";
          boite.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
              <span style="font-size:11px;font-weight:700;color:#0f172a;">Temps réel</span>
              <button type="button" data-cz-reset="1" style="padding:3px 9px;font-size:11px;border-radius:6px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;cursor:pointer;">Réinitialiser</button>
            </div>
            ${construireGrilleZones(cfg)}
          `;
          cible.appendChild(boite);
        }

        lierGrilleZones(boite);
      } catch (_) {}
    }

    window.appliquerZones = appliquerZones;

    const demarrer = () => {
      try {
        appliquerZones(lireZones(), { silencieux: true });
        monterSurElementZones();
      } catch (_) {}
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(demarrer, 80));
    } else {
      setTimeout(demarrer, 80);
    }

    document.addEventListener("click", (e) => {
      try {
        if (e && e.target && e.target.closest && e.target.closest("#pm-ui-categories button, #pm-ui-categories a, [data-pm-cat]")) {
          setTimeout(monterSurElementZones, 90);
        }
      } catch (_) {}
    }, true);

    const conteneur = document.getElementById("contenu-principal");
    if (conteneur && typeof MutationObserver !== "undefined") {
      try {
        const obs = new MutationObserver(() => {
          if (verrou) return;
          monterSurElementZones();
        });
        obs.observe(conteneur, { childList: true, subtree: true });
      } catch (_) {}
    }
  } catch (_) {}
})();
// === CONNEXION DIRECTE 4 ZONES (MENUS / BARRE LATERALE / FOND BARRE SUPERIEURE / FOND PRINCIPAL) ===
(() => {
  try {
    const CLE_ZONES = "bbs_couleurs_zones_v1";
    const DEFAUTS_4_ZONES = {
      menus: "#5e645e",
      barreLaterale: "#b13e3e",
      fondBarreSuperieure: "#19942e",
      fondPrincipal: "#f1f5f9"
    };

    const SPEC_4_ZONES = [
      {
        cle: "menus",
        label: "Menus",
        defaut: "#5e645e",
        vars: ["--couleur-menus", "--menu-actif-bg", "--couleur-menu"],
        selecteurs: ".menu-navigation a, .menu-navigation button, .menu-navigation .actif, .menu-navigation .active, .nav-lien, .nav-lien.actif, .nav-lien.active, nav a, .sidebar a.active, .barre-laterale a.active"
      },
      {
        cle: "barreLaterale",
        label: "Barre latérale",
        defaut: "#b13e3e",
        vars: ["--couleur-barre-laterale", "--sidebar-bg", "--couleur-sidebar"],
        selecteurs: ".barre-laterale, .sidebar, aside.sidebar, aside, [class*='sidebar'], [class*='barre-laterale']"
      },
      {
        cle: "fondBarreSuperieure",
        label: "Fond barre supérieure",
        defaut: "#19942e",
        vars: ["--couleur-fond-barre-superieure", "--topbar-bg", "--couleur-topbar"],
        selecteurs: ".barre-superieure, .topbar, header, .entete-page, [class*='topbar'], [class*='barre-superieure']"
      },
      {
        cle: "fondPrincipal",
        label: "Fond principal",
        defaut: "#f1f5f9",
        vars: ["--couleur-fond-principal", "--fond-page", "--main-bg"],
        selecteurs: "#contenu-principal, .contenu-principal, main, .zone-contenu, [class*='contenu-principal']"
      }
    ];

    let verrouDirect = false;

    function lire4Zones() {
      try {
        const brut = localStorage.getItem(CLE_ZONES);
        if (!brut) return { ...DEFAUTS_4_ZONES };
        const parsed = JSON.parse(brut);
        return {
          menus: parsed.menus || DEFAUTS_4_ZONES.menus,
          barreLaterale: parsed.barreLaterale || DEFAUTS_4_ZONES.barreLaterale,
          fondBarreSuperieure: parsed.fondBarreSuperieure || DEFAUTS_4_ZONES.fondBarreSuperieure,
          fondPrincipal: parsed.fondPrincipal || DEFAUTS_4_ZONES.fondPrincipal
        };
      } catch (_) {
        return { ...DEFAUTS_4_ZONES };
      }
    }

    function sauver4Zones(cfg) {
      try {
        localStorage.setItem(CLE_ZONES, JSON.stringify(cfg));
      } catch (_) {}
    }

    function peindre4Zones(partiel, opts = {}) {
      if (verrouDirect) return;
      verrouDirect = true;
      try {
        const cfg = { ...lire4Zones(), ...(partiel || {}) };
        if (!opts.sansSauvegarde) {
          sauver4Zones(cfg);
        }

        const root = document.documentElement;
        SPEC_4_ZONES.forEach((z) => {
          const couleur = cfg[z.cle] || z.defaut;
          if (root) {
            z.vars.forEach((v) => {
              try { root.style.setProperty(v, couleur); } catch (_) {}
            });
          }

          if (z.cle === "menus") {
            document.querySelectorAll(".menu-navigation .actif, .menu-navigation .active, .nav-lien.actif, .nav-lien.active, .sidebar .actif, .sidebar .active, .barre-laterale .actif, .barre-laterale .active").forEach((el) => {
              try {
                el.style.setProperty("background", couleur, "important");
                el.style.setProperty("background-color", couleur, "important");
              } catch (_) {}
            });
          } else if (z.selecteurs) {
            document.querySelectorAll(z.selecteurs).forEach((el) => {
              try {
                if (el.closest && el.closest(".cz-panneau-temps-reel, #pm-vue-elements-categorie")) return;
                el.style.setProperty("background", couleur, "important");
                el.style.setProperty("background-color", couleur, "important");
              } catch (_) {}
            });
          }

          document.querySelectorAll(`[data-cz-zone="${z.cle}"]`).forEach((inp) => {
            try {
              if (inp.value !== couleur) inp.value = couleur;
            } catch (_) {}
          });
          document.querySelectorAll(`[data-cz-hex="${z.cle}"]`).forEach((sp) => {
            try {
              sp.textContent = couleur;
            } catch (_) {}
          });
        });

        if (!opts.silencieux) {
          try {
            window.dispatchEvent(new CustomEvent("bbs-zones-couleurs-maj", { detail: { ...cfg, _source: "parametres" } }));
          } catch (_) {}
        }
      } catch (_) {}
      finally {
        setTimeout(() => { verrouDirect = false; }, 15);
      }
    }

    window.peindre4Zones = peindre4Zones;

    const ecouterSaisieZone = (e) => {
      try {
        const cible = e && e.target;
        if (!cible) return;
        const cle = cible.getAttribute && cible.getAttribute("data-cz-zone");
        if (!cle || !Object.prototype.hasOwnProperty.call(DEFAUTS_4_ZONES, cle)) return;
        const val = cible.value;
        if (!val) return;
        peindre4Zones({ [cle]: val });
      } catch (_) {}
    };

    document.addEventListener("input", ecouterSaisieZone, true);
    document.addEventListener("change", ecouterSaisieZone, true);

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(() => peindre4Zones(null, { silencieux: true }), 60));
    } else {
      setTimeout(() => peindre4Zones(null, { silencieux: true }), 60);
    }
  } catch (_) {}
})();
