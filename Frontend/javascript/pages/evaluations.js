(function () {
  if (typeof window === "undefined") return;
  if (!window.Formatage) {
    window.Formatage = {
      echapper: (v) => String(v ?? "").replace(/[&<>"']/g, (m) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      }[m])),
      dateCourte: (v) => (v ? String(v).slice(0, 10) : "—"),
      badgeStatut: (s) => {
        const map = {
          present: { txt: "Présent", bg: "#dcfce7", fg: "#15803d" },
          retard: { txt: "En retard", bg: "#fef3c7", fg: "#b45309" },
          absent: { txt: "Absent", bg: "#fee2e2", fg: "#b91c1c" },
          absence_justifiee: { txt: "Absence justifiée", bg: "#ede9fe", fg: "#6d28d9" },
          validee: { txt: "Publiée", bg: "#dcfce7", fg: "#15803d" },
          en_attente: { txt: "En attente", bg: "#e2e8f0", fg: "#334155" }
        };
        const st = map[String(s || "").toLowerCase()] || { txt: String(s || "—"), bg: "#f1f5f9", fg: "#334155" };
        return '<span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:' + st.bg + ';color:' + st.fg + ';">' + window.Formatage.echapper(st.txt) + '</span>';
      },
      filtrerLignes: (arr, q) => {
        if (!Array.isArray(arr)) return [];
        const s = String(q || "").trim().toLowerCase();
        if (!s) return arr;
        return arr.filter((row) => JSON.stringify(row).toLowerCase().includes(s));
      }
    };
  }
  if (!window.Tableau) {
    window.Tableau = {
      rendre: ({ lignes = [], colonnes = [] }) => {
        if (!lignes.length) {
          return '<div style="padding:24px;text-align:center;color:#64748b;font-size:13px;">Aucun enregistrement trouvé.</div>';
        }
        const ths = colonnes.map((c) => '<th style="padding:11px 13px;text-align:left;font-size:12px;font-weight:700;color:#334155;background:#f8fafc;border-bottom:1px solid #e2e8f0;white-space:nowrap;">' + window.Formatage.echapper(c.label) + '</th>').join("");
        const trs = lignes.map((r) => {
          const tds = colonnes.map((c) => {
            const val = typeof c.rendu === "function" ? c.rendu(r) : window.Formatage.echapper(r[c.cle] ?? "—");
            return '<td style="padding:10px 13px;font-size:12.5px;color:#1e293b;border-bottom:1px solid #f1f5f9;vertical-align:middle;">' + val + '</td>';
          }).join("");
          return '<tr>' + tds + '</tr>';
        }).join("");
        return '<div style="overflow-x:auto;border:1px solid #e2e8f0;border-radius:12px;"><table style="width:100%;border-collapse:collapse;"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div>';
      }
    };
  }
  if (!window.Permissions) {
    window.Permissions = {
      peutEncadrer: () => true,
      peutValider: () => true,
      peutGererWorkflow: () => true
    };
  }
  if (!window.BarreSuperieure) {
    window.BarreSuperieure = {
      obtenirRecherche: () => document.getElementById("recherche-globale")?.value || "",
      lierRecherche: (fn) => {
        const inp = document.getElementById("recherche-globale");
        if (inp && typeof fn === "function") inp.addEventListener("input", (e) => fn(e.target.value));
      }
    };
  }
  if (!window.Notifications) {
    window.Notifications = {
      succes: (m) => console.log("[OK]", m),
      erreur: (m) => console.error("[ERR]", m)
    };
  }
  if (!window.Exportation) {
    window.Exportation = {
      exporterCsvDepuisObjet: (nom, cols, rows) => {
        const csv = [
          cols.map((c) => '"' + String(c.label).replace(/"/g, '""') + '"').join(";"),
          ...(rows || []).map((r) => cols.map((c) => '"' + String(c.valeur(r) ?? "").replace(/"/g, '""') + '"').join(";"))
        ].join("\n");
        const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = (nom || "export") + ".csv";
        a.click();
      }
    };
  }
})();

var ModuleSuiviPresenceEval = (() => {
  const CRITERES_EVAL = [
    { key: "ponctualite", label: window.tEvaluationZone("crit_1", "1. Ponctualité") },
    { key: "assiduite", label: window.tEvaluationZone("crit_2", "2. Assiduité") },
    { key: "discipline", label: window.tEvaluationZone("crit_3", "3. Discipline") },
    { key: "adaptation", label: window.tEvaluationZone("crit_4", "4. Adaptation") },
    { key: "qualite_travail", label: window.tEvaluationZone("crit_5", "5. Qualité du travail") },
    { key: "participation", label: window.tEvaluationZone("crit_6", "6. Participation") },
    { key: "competences_techniques", label: window.tEvaluationZone("crit_7", "7. Compétences techniques") },
    { key: "communication", label: window.tEvaluationZone("crit_8", "8. Communication") },
    { key: "esprit_equipe", label: window.tEvaluationZone("crit_9", "9. Esprit d’équipe") },
    { key: "autonomie", label: window.tEvaluationZone("crit_10", "10. Autonomie") },
    { key: "respect_consignes", label: window.tEvaluationZone("crit_11", "11. Respect des consignes") }
  ];

  let modePage = "presences";
  let cachePresences = [];
  let cacheEvaluations = [];
  let listeStages = [];
  let listeStagiaires = [];
  let listeEncadreurs = [];
  let filtreStatutPresence = "";
  let filtreTypeEval = "";

  
  function deduireDepuisObjets(sources, typeRole) {
    const map = new Map();
    for (const src of (sources || [])) {
      if (!Array.isArray(src)) continue;
      for (const item of src) {
        if (!item || typeof item !== "object") continue;
        if (typeRole === "stagiaire") {
          const id = item.id_stagiaire ?? (String(item.role || "").toLowerCase().includes("stagiaire") ? (item.id_utilisateur ?? item.id) : null);
          if (id) {
            map.set(String(id), {
              id_utilisateur: id,
              prenom: item.stagiaire_prenom ?? item.prenom ?? "",
              nom: item.stagiaire_nom ?? item.nom ?? "",
              nom_complet: item.nom_stagiaire ?? item.stagiaire_nom_complet ?? item.nom_complet ?? "",
              email: item.stagiaire_email ?? item.email ?? ""
            });
          }
        } else {
          const id = item.id_encadreur ?? item.encadreur_id ?? (["encadreur", "responsable_stage", "admin"].includes(String(item.role || "").toLowerCase()) ? (item.id_utilisateur ?? item.id) : null);
          if (id) {
            map.set(String(id), {
              id_utilisateur: id,
              prenom: item.encadreur_prenom ?? item.evaluateur_prenom ?? item.prenom ?? "",
              nom: item.encadreur_nom ?? item.evaluateur_nom ?? item.nom ?? "",
              nom_complet: item.nom_encadreur ?? item.encadreur_nom_complet ?? item.nom_complet ?? "",
              email: item.encadreur_email ?? item.email ?? ""
            });
          }
        }
      }
    }
    return Array.from(map.values());
  }

  
  let derniereErreurApi = "";

  async function appelerApiSecurise(chemin) {
    try {
      const client = (typeof window !== "undefined" && window.ApiClient) || (typeof ApiClient !== "undefined" ? ApiClient : null);
      if (!client || typeof client.requete !== "function") {
        throw new Error("ApiClient indisponible");
      }
      const res = await client.requete(chemin);
      return res;
    } catch (err) {
      derniereErreurApi = err && err.message ? err.message : String(err);
      return null;
    }
  }

  function extraireListe(res, prof) {
    const depth = prof || 0;
    if (!res || depth > 4) return [];
    if (Array.isArray(res)) return res;
    if (typeof res !== "object") return [];
    const keys = ["donnees", "data", "rows", "resultats", "items", "stages", "utilisateurs", "stagiaires", "encadreurs", "lignes"];
    for (const k of keys) {
      if (Array.isArray(res[k])) return res[k];
    }
    for (const k of keys) {
      if (res[k] && typeof res[k] === "object") {
        const sub = extraireListe(res[k], depth + 1);
        if (sub.length) return sub;
      }
    }
    return [];
  }

  function nomComplet(u) {
    if (!u) return "";
    const uid = u.id_utilisateur ?? u.id_stagiaire ?? u.id_encadreur ?? u.id ?? "";
    const full = ((u.prenom || "") + " " + (u.nom || "")).trim();
    return full || u.nom_complet || u.intitule || u.email || u.login || ("Utilisateur #" + uid);
  }

  function calculerNoteGlobale(valeurs) {
    const notes = CRITERES_EVAL
      .map((c) => Number(valeurs[c.key]))
      .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 20);
    if (!notes.length) return null;
    const moy = notes.reduce((acc, v) => acc + v, 0) / notes.length;
    return Number(moy.toFixed(2));
  }

  function suggererAppreciation(note) {
    if (note === null || Number.isNaN(note)) return "—";
    if (note >= 17) return "Excellent";
    if (note >= 15) return window.tEvaluationZone("mention_tres_bien", "Très bien");
    if (note >= 12) return "Bien";
    if (note >= 10) return "Passable";
    return "Insuffisant";
  }

  
  async function rafraichirSelectsDansModale(body, data) {
    const d = data || {};
    await chargerDonneesReference().catch(() => {});

    const selStage = body.querySelector('select[name="id_stage"]');
    const selStag = body.querySelector('select[name="id_stagiaire"]');
    const selEnc = body.querySelector('select[name="id_encadreur"]');

    if (selStage) {
      const valActuelle = selStage.value || d.id_stage || "";
      selStage.innerHTML = optionsStagesHtml(valActuelle);
    }
    if (selStag) {
      const valActuelle = selStag.value || d.id_stagiaire || "";
      selStag.innerHTML = optionsUtilisateursHtml(listeStagiaires, valActuelle, window.tPresenceZone("ph_stagiaire", "Sélectionner un stagiaire") + " (" + listeStagiaires.length + ")");
    }
    if (selEnc) {
      const valActuelle = selEnc.value || d.id_encadreur || "";
      selEnc.innerHTML = optionsUtilisateursHtml(listeEncadreurs, valActuelle, window.tPresenceZone("ph_encadreur", "Sélectionner un encadreur") + " (" + listeEncadreurs.length + ")");
    }
  }

  function optionsStagesHtml(selectedId) {
    const selId = selectedId ?? "";
    return '<option value="">Sélectionner un stage (' + listeStages.length + ')</option>' + listeStages.map((s) => {
      const id = s.id_stage ?? s.id;
      const lib = s.reference_stage || s.code_stage || s.intitule || s.titre || s.nom_stage || ("Stage #" + id);
      const sel = String(id) === String(selId) ? " selected" : "";
      return '<option value="' + Formatage.echapper(id) + '"' + sel + '>' + Formatage.echapper(lib) + '</option>';
    }).join("");
  }

  function optionsUtilisateursHtml(liste, selectedId, placeholder) {
    const selId = selectedId ?? "";
    const ph = placeholder || "Sélectionner...";
    return '<option value="">' + Formatage.echapper(ph) + '</option>' + liste.map((u) => {
      const id = u.id_utilisateur ?? u.id;
      const sel = String(id) === String(selId) ? " selected" : "";
      return '<option value="' + Formatage.echapper(id) + '"' + sel + '>' + Formatage.echapper(nomComplet(u)) + '</option>';
    }).join("");
  }

  function fermerModaleFormulaire() {
    const overlay = document.getElementById("modale-form-pe");
    if (overlay) overlay.remove();
  }

  function ouvrirModaleFormulaire(titre, corpsHtml, onMontage) {
    fermerModaleFormulaire();
    const overlay = document.createElement("div");
    overlay.id = "modale-form-pe";
    overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.52);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:16px;";

    const dialog = document.createElement("div");
    dialog.style.cssText = "width:100%;max-width:920px;max-height:88vh;background:#ffffff;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,0.28);display:flex;flex-direction:column;overflow:hidden;border:1px solid #e2e8f0;";

    const header = document.createElement("div");
    header.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);color:#ffffff;";
    header.innerHTML =
      '<div style="font-size:15.5px;font-weight:800;display:flex;align-items:center;gap:8px;">' + Formatage.echapper(titre) + '</div>' +
      '<button type="button" id="btn-fermer-modale-pe" aria-label="Fermer" style="width:32px;height:32px;border-radius:8px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;">&times;</button>';

    const body = document.createElement("div");
    body.style.cssText = "padding:18px 20px;overflow-y:auto;max-height:calc(88vh - 60px);";
    body.innerHTML = corpsHtml;

    dialog.appendChild(header);
    dialog.appendChild(body);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    header.querySelector("#btn-fermer-modale-pe")?.addEventListener("click", fermerModaleFormulaire);
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) fermerModaleFormulaire();
    });

    if (typeof onMontage === "function") onMontage(body);
  }

  function kpisPresencesHtml() {
    const total = cachePresences.length;
    const presents = cachePresences.filter((p) => (p.statut_presence || p.statut) === "present").length;
    const retards = cachePresences.filter((p) => (p.statut_presence || p.statut) === "retard").length;
    const absents = cachePresences.filter((p) => (p.statut_presence || p.statut) === "absent").length;
    const justifiees = cachePresences.filter((p) => (p.statut_presence || p.statut) === "absence_justifiee").length;
    const pctPres = total ? ((presents / total) * 100).toFixed(1) : "0.0";
    const pctRet = total ? ((retards / total) * 100).toFixed(1) : "0.0";
    const pctAbs = total ? ((absents / total) * 100).toFixed(1) : "0.0";

    const cartes = [
      { val: total, sub: "", lbl: window.tPresenceZone("kpi_total", "Total suivis"), col: "#2563eb", bg: "#eff6ff" },
      { val: presents, sub: "(" + pctPres + "%)", lbl: window.tPresenceZone("kpi_presents", "Présents"), col: "#16a34a", bg: "#f0fdf4" },
      { val: retards, sub: "(" + pctRet + "%)", lbl: window.tPresenceZone("kpi_retards", "Retards"), col: "#d97706", bg: "#fffbeb" },
      { val: absents, sub: "(" + pctAbs + "%)", lbl: window.tPresenceZone("kpi_absents", "Absences"), col: "#dc2626", bg: "#fef2f2" },
      { val: justifiees, sub: "", lbl: window.tPresenceZone("kpi_justifies", "Absences justifiées"), col: "#7c3aed", bg: "#f5f3ff" }
    ];

    return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin-bottom:16px;">' + cartes.map((c) => (
      '<div style="background:#fff;border:1px solid #e2e8f0;border-top:3px solid ' + c.col + ';border-radius:12px;padding:14px;box-shadow:0 2px 8px rgba(15,23,42,0.04);">' +
        '<div style="font-size:22px;font-weight:800;color:' + c.col + ';">' + c.val + (c.sub ? ' <span style="font-size:12px;font-weight:700;background:' + c.bg + ';padding:2px 6px;border-radius:6px;">' + c.sub + '</span>' : '') + '</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:4px;font-weight:600;">' + c.lbl + '</div>' +
      '</div>'
    )).join("") + '</div>';
  }

  function kpisEvaluationsHtml() {
    const total = cacheEvaluations.length;
    const notes = cacheEvaluations.map((e) => Number(e.note_globale)).filter((n) => !Number.isNaN(n));
    const meilleure = notes.length ? Math.max(...notes).toFixed(2) : "—";
    const moyenne = notes.length ? (notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(2) : "—";
    const finales = cacheEvaluations.filter((e) => e.type_evaluation === "finale").length;
    const publiees = cacheEvaluations.filter((e) => Number(e.publie) === 1).length;

    const cartes = [
      { val: total, lbl: "Évaluations", col: "#2563eb" },
      { val: meilleure + (meilleure !== "—" ? "/20" : ""), lbl: window.tEvaluationZone("kpi_meilleure", "Meilleure note"), col: "#16a34a" },
      { val: moyenne + (moyenne !== "—" ? "/20" : ""), lbl: window.tEvaluationZone("kpi_moyenne", "Moyenne générale"), col: "#ea580c" },
      { val: finales, lbl: window.tEvaluationZone("kpi_finales", "Finales"), col: "#7c3aed" },
      { val: publiees, lbl: window.tEvaluationZone("kpi_publiees", "Publiées"), col: "#0d9488" }
    ];

    return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin-bottom:16px;">' + cartes.map((c) => (
      '<div style="background:#fff;border:1px solid #e2e8f0;border-top:3px solid ' + c.col + ';border-radius:12px;padding:14px;box-shadow:0 2px 8px rgba(15,23,42,0.04);">' +
        '<div style="font-size:22px;font-weight:800;color:' + c.col + ';">' + c.val + '</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:4px;font-weight:600;">' + c.lbl + '</div>' +
      '</div>'
    )).join("") + '</div>';
  }

  function formulairePresenceHtml(data) {
    const d = data || {};
    const today = new Date().toISOString().slice(0, 10);
    const dateVal = (d.date_suivi || d.date_presence || today).slice(0, 10);
    const statutVal = d.statut_presence || d.statut || "present";

    return (
      '<form id="form-presence-modal" class="formulaire">' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_stage", "Stage *") + '</label><select name="id_stage" required>' + optionsStagesHtml(d.id_stage || "") + '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_stagiaire", "Stagiaire *") + '</label><select name="id_stagiaire" required>' + optionsUtilisateursHtml(listeStagiaires, d.id_stagiaire || "", window.tPresenceZone("ph_stagiaire", "Sélectionner un stagiaire")) + '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_encadreur", "Encadreur") + '</label><select name="id_encadreur">' + optionsUtilisateursHtml(listeEncadreurs, d.id_encadreur || "", window.tPresenceZone("ph_encadreur", "Sélectionner un encadreur")) + '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_date_suivi", "Date de suivi *") + '</label><input type="date" name="date_suivi" value="' + Formatage.echapper(dateVal) + '" required /></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_arrivee", "Heure d’arrivée") + '</label><input type="time" name="heure_arrivee" value="' + Formatage.echapper((d.heure_arrivee || "").slice(0, 5)) + '" /></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_depart", "Heure de départ") + '</label><input type="time" name="heure_depart" value="' + Formatage.echapper((d.heure_depart || "").slice(0, 5)) + '" /></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_statut_pres", "Statut de présence *") + '</label><select name="statut_presence" required>' +
            '<option value="present"' + (statutVal === "present" ? " selected" : "") + '>Présent</option>' +
            '<option value="retard"' + (statutVal === "retard" ? " selected" : "") + '>Retard</option>' +
            '<option value="absent"' + (statutVal === "absent" ? " selected" : "") + '>Absent</option>' +
            '<option value="absence_justifiee"' + (statutVal === "absence_justifiee" ? " selected" : "") + '>Absence justifiée</option>' +
          '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_motif", "Motif d’absence / retard") + '</label><input type="text" name="motif_absence" value="' + Formatage.echapper(d.motif_absence || d.justification || "") + '" placeholder="' + Formatage.echapper(window.tPresenceZone("ph_motif", "Préciser la raison...")) + '" /></div>' +
        '</div>' +
        '<div class="champ-groupe" style="margin-top:12px;"><label>' + window.tPresenceZone("lbl_observation", "Observation") + '</label><textarea name="observation" rows="2" placeholder="' + Formatage.echapper(window.tPresenceZone("ph_observation", "Ajouter une observation...")) + '">' + Formatage.echapper(d.observation || d.remarque || "") + '</textarea></div>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
          '<button type="button" id="btn-annuler-pe" class="bouton contour">' + window.tPresenceZone("btn_annuler", "Annuler") + '</button>' +
          '<button type="submit" class="bouton primaire"><i class="fas fa-floppy-disk"></i> ' + window.tPresenceZone("btn_enregistrer", "Enregistrer la présence") + '</button>' +
        '</div>' +
      '</form>'
    );
  }

  function formulaireEvaluationHtml(data) {
    const d = data || {};
    const today = new Date().toISOString().slice(0, 10);
    const dateVal = (d.date_suivi || d.date_evaluation || today).slice(0, 10);
    const typeVal = d.type_evaluation || "periodique";
    const initNote = d.note_globale !== undefined && d.note_globale !== null
      ? Number(d.note_globale).toFixed(2)
      : (calculerNoteGlobale(d) ?? 15).toFixed(2);
    const initApp = d.appreciation || suggererAppreciation(Number(initNote));

    const slidersHtml = CRITERES_EVAL.map((c) => {
      const val = d[c.key] !== undefined && d[c.key] !== null ? Number(d[c.key]) : 15;
      return (
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;background:#f8fafc;border-radius:9px;border:1px solid #e2e8f0;">' +
          '<label for="crit-' + c.key + '" style="font-size:12px;font-weight:600;color:#1e293b;margin:0;flex:1;">' + Formatage.echapper(c.label) + '</label>' +
          '<input type="range" id="crit-' + c.key + '" name="' + c.key + '" min="0" max="20" step="0.5" value="' + val + '" style="width:92px;cursor:pointer;" />' +
          '<input type="number" name="' + c.key + '_num" min="0" max="20" step="0.5" value="' + val + '" style="width:56px;padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1;font-size:12px;text-align:center;font-weight:700;" />' +
        '</div>'
      );
    }).join("");

    return (
      '<form id="form-evaluation-modal" class="formulaire">' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_stage", "Stage *") + '</label><select name="id_stage" required>' + optionsStagesHtml(d.id_stage || "") + '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_stagiaire", "Stagiaire *") + '</label><select name="id_stagiaire" required>' + optionsUtilisateursHtml(listeStagiaires, d.id_stagiaire || "", window.tPresenceZone("ph_stagiaire", "Sélectionner un stagiaire")) + '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_encadreur", "Encadreur") + '</label><select name="id_encadreur">' + optionsUtilisateursHtml(listeEncadreurs, d.id_encadreur || "", window.tPresenceZone("ph_encadreur", "Sélectionner un encadreur")) + '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tEvaluationZone("lbl_type_eval", "Type d’évaluation *") + '</label><select name="type_evaluation" required>' +
            '<option value="periodique"' + (typeVal === "periodique" ? " selected" : "") + '>' + window.tEvaluationZone("opt_periodique", "Périodique") + '</option>' +
            '<option value="finale"' + (typeVal === "finale" ? " selected" : "") + '>Finale</option>' +
          '</select></div>' +
          '<div class="champ-groupe"><label>' + window.tPresenceZone("lbl_date_suivi", "Date de suivi *") + '</label><input type="date" name="date_suivi" value="' + Formatage.echapper(dateVal) + '" required /></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-top:14px;align-items:start;">' +
          '<div style="grid-column:span 2;min-width:260px;">' +
            '<div style="font-weight:700;font-size:13px;color:#1e3a8a;margin-bottom:8px;">Grille d’évaluation (11 critères sur 20)</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">' + slidersHtml + '</div>' +
          '</div>' +
          '<div style="background:linear-gradient(180deg,#eff6ff 0%,#dbeafe 100%);border:1px solid #93c5fd;border-radius:14px;padding:16px;text-align:center;">' +
            '<div style="font-size:12px;font-weight:700;color:#1e40af;text-transform:uppercase;">' + window.tEvaluationZone("lbl_note_globale", "Note globale") + '</div>' +
            '<div id="eval-note-globale-affichage" style="font-size:28px;font-weight:900;color:#1d4ed8;margin:6px 0;">' + Formatage.echapper(initNote) + ' / 20</div>' +
            '<input type="hidden" name="note_globale" value="' + Formatage.echapper(initNote) + '" />' +
            '<div style="margin-top:8px;font-size:12px;font-weight:600;color:#334155;">Appréciation</div>' +
            '<input type="text" name="appreciation" value="' + Formatage.echapper(initApp) + '" style="margin-top:4px;width:100%;padding:7px 10px;border-radius:8px;border:1px solid #60a5fa;background:#fff;text-align:center;font-weight:700;" />' +
            '<label style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;font-size:12.5px;font-weight:700;cursor:pointer;">' +
              '<input type="checkbox" name="publie" value="1"' + (Number(d.publie) === 1 ? " checked" : "") + ' />' +
              '<span>' + window.tEvaluationZone("lbl_publier", "Publier l’évaluation") + '</span>' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:14px;">' +
          '<div class="champ-groupe"><label>' + window.tEvaluationZone("lbl_points_forts", "Points forts") + '</label><textarea name="points_forts" rows="2" placeholder="' + Formatage.echapper(window.tEvaluationZone("ph_points_forts", "Décrire les points forts...")) + '">' + Formatage.echapper(d.points_forts || "") + '</textarea></div>' +
          '<div class="champ-groupe"><label>' + window.tEvaluationZone("lbl_points_amelio", "Points d’amélioration") + '</label><textarea name="points_amelioration" rows="2" placeholder="' + Formatage.echapper(window.tEvaluationZone("ph_points_amelio", "Décrire les points à améliorer...")) + '">' + Formatage.echapper(d.points_amelioration || d.points_ameliorer || "") + '</textarea></div>' +
          '<div class="champ-groupe"><label>' + window.tEvaluationZone("lbl_recommandations", "Recommandations") + '</label><textarea name="recommandations" rows="2" placeholder="' + Formatage.echapper(window.tEvaluationZone("ph_recommandations", "Conseils et recommandations...")) + '">' + Formatage.echapper(d.recommandations || "") + '</textarea></div>' +
        '</div>' +
        '<div class="champ-groupe" style="margin-top:12px;"><label>' + window.tPresenceZone("lbl_observation", "Observation") + '</label><textarea name="observation" rows="2" placeholder="' + Formatage.echapper(window.tPresenceZone("ph_observation", "Ajouter une observation...")) + '">' + Formatage.echapper(d.observation || "") + '</textarea></div>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
          '<button type="button" id="btn-annuler-pe-2" class="bouton contour">' + window.tPresenceZone("btn_annuler", "Annuler") + '</button>' +
          '<button type="submit" class="bouton primaire"><i class="fas fa-floppy-disk"></i> ' + window.tEvaluationZone("btn_enregistrer", "Enregistrer l’évaluation") + '</button>' +
        '</div>' +
      '</form>'
    );
  }

  function attacherCalculNotes(form) {
    if (!form) return;
    const noteAff = form.querySelector("#eval-note-globale-affichage");
    const noteInput = form.querySelector('input[name="note_globale"]');
    const apprInput = form.querySelector('input[name="appreciation"]');

    const recalculer = () => {
      const vals = {};
      for (const c of CRITERES_EVAL) {
        const range = form.querySelector('input[name="' + c.key + '"]');
        const num = form.querySelector('input[name="' + c.key + '_num"]');
        const v = Number(range ? range.value : 0);
        if (num && String(num.value) !== String(v)) num.value = v;
        vals[c.key] = v;
      }
      const moy = calculerNoteGlobale(vals);
      const moyStr = moy !== null ? moy.toFixed(2) : "0.00";
      if (noteAff) noteAff.textContent = moyStr + " / 20";
      if (noteInput) noteInput.value = moyStr;
      if (apprInput && moy !== null) apprInput.value = suggererAppreciation(moy);
    };

    for (const c of CRITERES_EVAL) {
      const range = form.querySelector('input[name="' + c.key + '"]');
      const num = form.querySelector('input[name="' + c.key + '_num"]');
      range?.addEventListener("input", () => {
        if (num) num.value = range.value;
        recalculer();
      });
      num?.addEventListener("input", () => {
        let v = Number(num.value);
        if (Number.isNaN(v)) v = 0;
        v = Math.max(0, Math.min(20, v));
        if (range) range.value = v;
        recalculer();
      });
    }
  }

  function extrairePayloadPresence(form) {
    const fd = new FormData(form);
    const dateSuivi = fd.get("date_suivi") || new Date().toISOString().slice(0, 10);
    const statutPresence = fd.get("statut_presence") || "present";
    const motifAbsence = (fd.get("motif_absence") || "").trim() || null;
    const observation = (fd.get("observation") || "").trim() || null;
    const heureArrivee = fd.get("heure_arrivee") || null;
    const heureDepart = fd.get("heure_depart") || null;

    return {
      id_stage: Number(fd.get("id_stage")),
      id_stagiaire: Number(fd.get("id_stagiaire")),
      id_encadreur: fd.get("id_encadreur") ? Number(fd.get("id_encadreur")) : null,
      type_enregistrement: "presence",
      date_suivi: dateSuivi,
      date_presence: dateSuivi,
      heure_arrivee: heureArrivee,
      heure_depart: heureDepart,
      statut_presence: statutPresence,
      statut: statutPresence,
      motif_absence: motifAbsence,
      justification: motifAbsence,
      observation: observation,
      remarque: observation
    };
  }

  function extrairePayloadEvaluation(form) {
    const fd = new FormData(form);
    const criteres = {};
    for (const c of CRITERES_EVAL) {
      const raw = fd.get(c.key);
      criteres[c.key] = raw !== null && raw !== "" ? Number(raw) : null;
    }
    const noteCalculee = calculerNoteGlobale(criteres);
    const noteGlobale = fd.get("note_globale") !== null && fd.get("note_globale") !== ""
      ? Number(fd.get("note_globale"))
      : noteCalculee;
    const appreciation = (fd.get("appreciation") || "").trim() || suggererAppreciation(noteGlobale);
    const publie = fd.get("publie") ? 1 : 0;

    return {
      id_stage: Number(fd.get("id_stage")),
      id_stagiaire: Number(fd.get("id_stagiaire")),
      id_encadreur: fd.get("id_encadreur") ? Number(fd.get("id_encadreur")) : null,
      type_enregistrement: "evaluation",
      type_evaluation: fd.get("type_evaluation") || "periodique",
      date_suivi: fd.get("date_suivi") || new Date().toISOString().slice(0, 10),
      ...criteres,
      note_globale: noteGlobale,
      appreciation,
      appreciation_generale: appreciation,
      points_forts: (fd.get("points_forts") || "").trim() || null,
      points_amelioration: (fd.get("points_amelioration") || fd.get("points_ameliorer") || "").trim() || null,
      points_ameliorer: (fd.get("points_amelioration") || "").trim() || null,
      recommandations: (fd.get("recommandations") || "").trim() || null,
      observation: (fd.get("observation") || fd.get("remarque") || "").trim() || null,
      publie,
      date_publication: publie ? new Date().toISOString().slice(0, 19).replace("T", " ") : null
    };
  }

  function dessinerListePresences(conteneur, filtre) {
    let lignes = Formatage.filtrerLignes(cachePresences, filtre || "", [
      "reference_stage", "stagiaire_nom", "stagiaire_prenom", "statut_presence", "motif_absence", "observation"
    ]);
    if (filtreStatutPresence) {
      lignes = lignes.filter((r) => (r.statut_presence || r.statut) === filtreStatutPresence);
    }
    const cible = conteneur.querySelector("#zone-tableau-presences");
    if (!cible) return;

    cible.innerHTML = Tableau.rendre({
      lignes,
      colonnes: [
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_id", "ID") : "ID") : "ID", rendu: (_r, idx) => String(idx + 1) },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_date", "Date") : "Date") : "Date", rendu: (r) => Formatage.dateCourte(r.date_suivi || r.date_presence) },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stage", "Stage") : "Stage") : "Stage", cle: "reference_stage" },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stagiaire", "Stagiaire") : "Stagiaire") : "Stagiaire", rendu: (r) => Formatage.echapper(((r.stagiaire_prenom || "") + " " + (r.stagiaire_nom || "")).trim() || r.id_stagiaire) },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_arrivee", "Arrivée") : "Arrivée") : "Arrivée", rendu: (r) => Formatage.echapper(r.heure_arrivee || "—") },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_depart", "Départ") : "Départ") : "Départ", rendu: (r) => Formatage.echapper(r.heure_depart || "—") },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_statut", "Statut") : "Statut") : "Statut", rendu: (r) => Formatage.badgeStatut(r.statut_presence || r.statut || "present") },
        { label: (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_motif", "Motif") : "Motif"), rendu: (r) => Formatage.echapper(r.motif_absence || r.justification || "—") },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_observation", "Observation") : "Observation") : "Observation", rendu: (r) => Formatage.echapper(r.observation || r.remarque || "—") },
        {
          label: (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_actions", "Actions") : "Actions"),
          rendu: (r) => {
            const id = r.id_suivi ?? r.id_presence;
            const voirBtn = '<button type="button" class="bouton secondaire petit" data-voir-pe="presence:' + id + '">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_voir", "Voir") : "Voir") : "Voir") + '</button> ';
            const editSuppr = peutEditerOuSupprimer()
              ? '<button type="button" class="bouton secondaire petit" data-modifier-pe="presence:' + id + '">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_modifier", "Modifier") : "Modifier") : "Modifier") + '</button> ' +
                '<button type="button" class="bouton danger petit" data-supprimer-pe="presence:' + id + '">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_supprimer", "Supprimer") : "Supprimer") : "Supprimer") + '</button>'
              : "";
            return voirBtn + editSuppr;
          }
        }
      ]
    });
  }

  function dessinerListeEvaluations(conteneur, filtre) {
    let lignes = Formatage.filtrerLignes(cacheEvaluations, filtre || "", [
      "reference_stage", "stagiaire_nom", "stagiaire_prenom", "type_evaluation", "appreciation", "points_forts", "recommandations"
    ]);
    if (filtreTypeEval) {
      lignes = lignes.filter((r) => r.type_evaluation === filtreTypeEval);
    }
    const cible = conteneur.querySelector("#zone-tableau-evaluations");
    if (!cible) return;

    cible.innerHTML = Tableau.rendre({
      lignes,
      colonnes: [
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_id", "ID") : "ID") : "ID", rendu: (_r, idx) => String(idx + 1) },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_date", "Date") : "Date") : "Date", rendu: (r) => Formatage.dateCourte(r.date_suivi || r.date_evaluation) },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stage", "Stage") : "Stage") : "Stage", cle: "reference_stage" },
        { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stagiaire", "Stagiaire") : "Stagiaire") : "Stagiaire", rendu: (r) => Formatage.echapper(((r.stagiaire_prenom || "") + " " + (r.stagiaire_nom || "")).trim() || r.id_stagiaire) },
        { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_type", "Type") : "Type") : "Type", rendu: (r) => Formatage.echapper(libelleTypeEvaluation(r.type_evaluation)) },
        { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_note", "Note /20") : "Note /20") : "Note /20", rendu: (r) => "<strong>" + Formatage.echapper(r.note_globale ?? "—") + "</strong>" },
        { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_appreciation", window.tEvaluationZone("lbl_appreciation", "Appréciation")) : window.tEvaluationZone("lbl_appreciation", "Appréciation")) : window.tEvaluationZone("lbl_appreciation", "Appréciation"), rendu: (r) => Formatage.echapper(r.appreciation || r.appreciation_generale || "—") },
                { label: (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_recommandations", "Recommandations") : "Recommandations"), rendu: (r) => Formatage.echapper(r.recommandations || "—") },
        { label: (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_observation", "Observation") : "Observation"), rendu: (r) => Formatage.echapper(r.observation || r.remarque || "—") },
        { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_publiee", "Publiée") : "Publiée") : "Publiée", rendu: (r) => Formatage.badgeStatut(Number(r.publie) === 1 ? "validee" : "en_attente") },
        {
          label: (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_actions", "Actions") : "Actions"),
          rendu: (r) => {
            const id = r.id_suivi ?? r.id_evaluation;
            const voirBtn = '<button type="button" class="bouton secondaire petit" data-voir-pe="evaluation:' + id + '">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_voir", "Voir") : "Voir") : "Voir") + '</button> ';
            const peutPub = typeof Permissions !== "undefined" &&
              ((typeof Permissions.peutValider === "function" && Permissions.peutValider()) ||
               (typeof Permissions.peutGererWorkflow === "function" && Permissions.peutGererWorkflow()));
            const pubBtn = (peutPub && Number(r.publie) !== 1)
              ? '<button type="button" class="bouton primaire petit" data-publier-eval="' + id + '">' + (window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("btn_publier", "Publier") : "Publier") : "Publier") + '</button> '
              : "";
            const editSuppr = peutEditerOuSupprimer()
              ? '<button type="button" class="bouton secondaire petit" data-modifier-pe="evaluation:' + id + '">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_modifier", "Modifier") : "Modifier") : "Modifier") + '</button> ' +
                '<button type="button" class="bouton danger petit" data-supprimer-pe="evaluation:' + id + '">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_supprimer", "Supprimer") : "Supprimer") : "Supprimer") + '</button>'
              : "";
            return voirBtn + pubBtn + editSuppr;
          }
        }
      ]
    });
  }

  async function chargerDonneesReference() {
    const [stagesRes, usersRes, demRes] = await Promise.all([
      appelerApiSecurise("/stages"),
      appelerApiSecurise("/utilisateurs"),
      appelerApiSecurise("/demandes")
    ]);

    let stages = extraireListe(stagesRes);
    const demandes = extraireListe(demRes);

    if (!stages.length) {
      const mapStages = new Map();
      for (const src of [demandes, cachePresences, cacheEvaluations]) {
        for (const it of (src || [])) {
          const sid = it && (it.id_stage ?? it.stage_id);
          if (sid && !mapStages.has(String(sid))) {
            mapStages.set(String(sid), {
              id_stage: sid,
              reference_stage: it.reference_stage || it.code_stage || it.intitule || it.titre || ("Stage #" + sid)
            });
          }
        }
      }
      stages = Array.from(mapStages.values());
    }
    listeStages = stages;

    const allUsers = extraireListe(usersRes);

    const filtresStag = allUsers.filter((u) => {
      const r = String(u.role || u.type_utilisateur || "").toLowerCase();
      return r.includes("stagiaire") || r.includes("apprenti") || r.includes("etudiant") || r.includes("étudiant");
    });

    const filtresEnc = allUsers.filter((u) => {
      const r = String(u.role || u.type_utilisateur || "").toLowerCase();
      return ["encadreur", "responsable_stage", "responsable", "admin", "administrateur", "tuteur", "superviseur"].some((k) => r.includes(k));
    });

    listeStagiaires = filtresStag.length
      ? filtresStag
      : deduireDepuisObjets([listeStages, demandes, cachePresences, cacheEvaluations, allUsers], "stagiaire");

    listeEncadreurs = filtresEnc.length
      ? filtresEnc
      : deduireDepuisObjets([listeStages, demandes, cachePresences, cacheEvaluations, allUsers], "encadreur");
  }

  async function rechargerTout() {
    derniereErreurApi = "";
    const [presRes, evalRes] = await Promise.all([
      appelerApiSecurise("/presences"),
      appelerApiSecurise("/evaluations")
    ]);
    cachePresences = extraireListe(presRes);
    cacheEvaluations = extraireListe(evalRes);
  }

  function ouvrirFormulairePresence(conteneur) {
    ouvrirModaleFormulaire(window.tPresenceZone("modal_titre_ajout", "Enregistrer une présence"), formulairePresenceHtml(), async (body) => {
      await rafraichirSelectsDansModale(body);
      body.querySelector("#btn-annuler-pe-2")?.addEventListener("click", fermerModaleFormulaire);
      const formPres = body.querySelector("#form-presence-modal");
      formPres?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          await ApiClient.requete("/presences", {
            method: "POST",
            corps: extrairePayloadPresence(formPres)
          });
          fermerModaleFormulaire();
          Notifications.succes("Présence enregistrée.");
          await rechargerTout();
          rendreVue(conteneur);
        } catch (err) {
          Notifications.erreur(err?.message || "Erreur lors de l’enregistrement.");
        }
      });
    });
  }

  function ouvrirFormulaireEvaluation(conteneur) {
    ouvrirModaleFormulaire(window.tEvaluationZone("btn_nouveau", "Nouvelle évaluation"), formulaireEvaluationHtml(), async (body) => {
      await rafraichirSelectsDansModale(body);
      body.querySelector("#btn-annuler-pe-2")?.addEventListener("click", fermerModaleFormulaire);
      const formEval = body.querySelector("#form-evaluation-modal");
      attacherCalculNotes(formEval);
      formEval?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          await ApiClient.requete("/evaluations", {
            method: "POST",
            corps: extrairePayloadEvaluation(formEval)
          });
          fermerModaleFormulaire();
          Notifications.succes("Évaluation enregistrée.");
          await rechargerTout();
          rendreVue(conteneur);
        } catch (err) {
          Notifications.erreur(err?.message || "Erreur lors de l’enregistrement de l’évaluation.");
        }
      });
    });
  }

  function rendreVue(conteneur) {
    window.__rendreVuePE = rendreVue;
    window.__conteneurPE = conteneur;
    const recherche = BarreSuperieure.obtenirRecherche();
    const estPresence = modePage === "presences";

    conteneur.innerHTML =
      (derniereErreurApi ? '<div id="bandeau-diag-pe" style="margin-bottom:12px;padding:10px 14px;border-radius:10px;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;font-size:13px;font-weight:700;">API : ' + Formatage.echapper(derniereErreurApi) + '</div>' : '') +

      '<div style="background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 60%,#2563eb 100%);color:#fff;border-radius:16px;padding:18px 22px;margin-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;box-shadow:0 8px 24px rgba(29,78,216,0.16);">' +
        '<div style="display:flex;align-items:center;gap:14px;">' +
          '<div style="width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,0.16);display:flex;align-items:center;justify-content:center;font-size:20px;">' +
            '<i class="fas ' + (estPresence ? "fa-calendar-check" : "fa-star-half-stroke") + '"></i>' +
          '</div>' +
          '<div>' +
            '<div style="font-size:18px;font-weight:800;">' + (estPresence ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("titre_page", "Présences") : "Présences") : (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("titre_page", "Évaluations") : "Évaluations")) + '</div>' +
            '<div style="font-size:12.5px;opacity:0.9;">' + (estPresence ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("sous_titre", "Suivi de l’assiduité, retards, absences et justifications") : "Suivi de l’assiduité, retards, absences et justifications") : (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("sous_titre", "Évaluations périodiques et finales, 11 critères sur 20 et publication") : "Évaluations périodiques et finales, 11 critères sur 20 et publication")) + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<a href="/pages/presences.html" style="padding:8px 13px;border-radius:10px;text-decoration:none;font-size:12.5px;font-weight:700;background:' + (estPresence ? "#ffffff" : "rgba(255,255,255,0.12)") + ';color:' + (estPresence ? "#1e3a8a" : "#ffffff") + ';">' + (typeof window.tPresenceZone === "function" ? window.tPresenceZone("onglet_presences", "Présences") : "Présences") + ' (' + cachePresences.length + ')</a>' +
          '<a href="/pages/evaluations.html" style="padding:8px 13px;border-radius:10px;text-decoration:none;font-size:12.5px;font-weight:700;background:' + (!estPresence ? "#ffffff" : "rgba(255,255,255,0.12)") + ';color:' + (!estPresence ? "#1e3a8a" : "#ffffff") + ';">' + (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("onglet_evaluations", "Évaluations") : "Évaluations") + ' (' + cacheEvaluations.length + ')</a>' +
        '</div>' +
      '</div>' +
      (estPresence
        ? (
            kpisPresencesHtml() +
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;box-shadow:0 4px 16px rgba(15,23,42,0.04);">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">' +
                '<h3 style="margin:0;font-size:16px;font-weight:800;color:#0f172a;">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("liste_titre", "Liste des présences") : "Liste des présences") : "Liste des présences") + '</h3>' +
                '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
                  '<select id="filtre-statut-presence" style="padding:7px 11px;border-radius:9px;border:1px solid #cbd5e1;font-size:12.5px;">' +
                    '<option value="">' + (typeof window.tPresenceZone === "function" ? window.tPresenceZone("tous_statuts", "Tous les statuts") : "Tous les statuts") + '</option>' +
                    '<option value="present"' + (filtreStatutPresence === "present" ? " selected" : "") + '>Présent</option>' +
                    '<option value="retard"' + (filtreStatutPresence === "retard" ? " selected" : "") + '>Retard</option>' +
                    '<option value="absent"' + (filtreStatutPresence === "absent" ? " selected" : "") + '>Absent</option>' +
                    '<option value="absence_justifiee"' + (filtreStatutPresence === "absence_justifiee" ? " selected" : "") + '>Absence justifiée</option>' +
                  '</select>' +
                  '<button type="button" class="bouton contour petit" id="btn-export-presences">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_export", "Export CSV") : "Export CSV") : "Export CSV") + '</button>' +
                  (Permissions.peutEncadrer() ? '<button type="button" class="bouton primaire petit" id="btn-nouvelle-presence"><i class="fas fa-plus"></i> ' + window.tPresenceZone("btn_nouveau", "Nouvelle présence") + '</button>' : '') +
                '</div>' +
              '</div>' +
              '<div id="zone-tableau-presences"></div>' +
            '</div>'
          )
        : (
            kpisEvaluationsHtml() +
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;box-shadow:0 4px 16px rgba(15,23,42,0.04);">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">' +
                '<h3 style="margin:0;font-size:16px;font-weight:800;color:#0f172a;">' + (window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("liste_titre", "Liste des évaluations") : "Liste des évaluations") : "Liste des évaluations") + '</h3>' +
                '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
                  '<select id="filtre-type-eval" style="padding:7px 11px;border-radius:9px;border:1px solid #cbd5e1;font-size:12.5px;">' +
                    '<option value="">' + (window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("tous_types", "Tous les types") : "Tous les types") : "Tous les types") + '</option>' +
                    '<option value="periodique"' + (filtreTypeEval === "periodique" ? " selected" : "") + '>' + window.tEvaluationZone("opt_periodique", "Périodique") + '</option>' +
                    '<option value="finale"' + (filtreTypeEval === "finale" ? " selected" : "") + '>Finale</option>' +
                  '</select>' +
                  '<button type="button" class="bouton contour petit" id="btn-export-evaluations">' + (window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("btn_export", "Export CSV") : "Export CSV") : "Export CSV") + '</button>' +
                  (Permissions.peutEncadrer() ? '<button type="button" class="bouton primaire petit" id="btn-nouvelle-evaluation"><i class="fas fa-plus"></i> ' + window.tEvaluationZone("btn_nouveau", "Nouvelle évaluation") + '</button>' : '') +
                '</div>' +
              '</div>' +
              '<div id="zone-tableau-evaluations"></div>' +
            '</div>'
          )
      );

    if (estPresence) {
      dessinerListePresences(conteneur, recherche);
      conteneur.querySelector("#filtre-statut-presence")?.addEventListener("change", (e) => {
        filtreStatutPresence = e.target.value;
        dessinerListePresences(conteneur, BarreSuperieure.obtenirRecherche());
      });
      conteneur.querySelector("#btn-nouvelle-presence")?.addEventListener("click", () => ouvrirFormulairePresence(conteneur));
      conteneur.querySelector("#btn-export-presences")?.addEventListener("click", () => {
        Exportation.exporterCsvDepuisObjet("presences", [
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_id", "ID") : "ID") : "ID", valeur: (r) => r.id_suivi },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_date", "Date") : "Date") : "Date", valeur: (r) => r.date_suivi || r.date_presence },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stage", "Stage") : "Stage") : "Stage", valeur: (r) => r.reference_stage || r.id_stage },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stagiaire", "Stagiaire") : "Stagiaire") : "Stagiaire", valeur: (r) => ((r.stagiaire_prenom || "") + " " + (r.stagiaire_nom || "")).trim() || r.id_stagiaire },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_arrivee", "Arrivée") : "Arrivée") : "Arrivée", valeur: (r) => r.heure_arrivee || "" },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_depart", "Départ") : "Départ") : "Départ", valeur: (r) => r.heure_depart || "" },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_statut", "Statut") : "Statut") : "Statut", rendu: (r) => Formatage.badgeStatut(r.statut_presence || r.statut || "present") },
          { label: (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_motif", "Motif") : "Motif"), valeur: (r) => r.motif_absence || r.justification || "" },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_observation", "Observation") : "Observation") : "Observation", valeur: (r) => r.observation || r.remarque || "" }
        ], cachePresences);
      });
    } else {
      dessinerListeEvaluations(conteneur, recherche);
      conteneur.querySelector("#filtre-type-eval")?.addEventListener("change", (e) => {
        filtreTypeEval = e.target.value;
        dessinerListeEvaluations(conteneur, BarreSuperieure.obtenirRecherche());
      });
      conteneur.querySelector("#btn-nouvelle-evaluation")?.addEventListener("click", () => ouvrirFormulaireEvaluation(conteneur));
      conteneur.querySelector("#btn-export-evaluations")?.addEventListener("click", () => {
        Exportation.exporterCsvDepuisObjet("evaluations", [
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_id", "ID") : "ID") : "ID", valeur: (r) => r.id_suivi },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_date", "Date") : "Date") : "Date", valeur: (r) => r.date_suivi || r.date_evaluation },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stage", "Stage") : "Stage") : "Stage", valeur: (r) => r.reference_stage || r.id_stage },
          { label: window.tPresenceZone ? (typeof window.tPresenceZone === "function" ? window.tPresenceZone("col_stagiaire", "Stagiaire") : "Stagiaire") : "Stagiaire", valeur: (r) => ((r.stagiaire_prenom || "") + " " + (r.stagiaire_nom || "")).trim() || r.id_stagiaire },
          { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_type", "Type") : "Type") : "Type", rendu: (r) => Formatage.echapper(libelleTypeEvaluation(r.type_evaluation)) },
          { label: window.tEvaluationZone("lbl_note_globale", "Note globale"), valeur: (r) => r.note_globale ?? "" },
          { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_appreciation", window.tEvaluationZone("lbl_appreciation", "Appréciation")) : window.tEvaluationZone("lbl_appreciation", "Appréciation")) : window.tEvaluationZone("lbl_appreciation", "Appréciation"), valeur: (r) => r.appreciation || "" },
          { label: window.tEvaluationZone ? (typeof window.tEvaluationZone === "function" ? window.tEvaluationZone("col_publiee", "Publiée") : "Publiée") : "Publiée", rendu: (r) => Formatage.badgeStatut(Number(r.publie) === 1 ? "validee" : "en_attente") }
        ], cacheEvaluations);
      });

      conteneur.addEventListener("click", async (e) => {
        const btn = e.target.closest("[data-publier-eval]");
        if (!btn) return;
        const idEval = btn.getAttribute("data-publier-eval");
        try {
          await ApiClient.requete("/evaluations/" + idEval + "/publier", { method: "PATCH" }).catch(() =>
            ApiClient.requete("/evaluations/" + idEval, { method: "PUT", corps: { publie: 1 } })
          );
          Notifications.succes("Évaluation publiée.");
          await rechargerTout();
          rendreVue(conteneur);
        } catch (err) {
          Notifications.erreur(err?.message || "Impossible de publier l’évaluation.");
        }
      });
    }
  }

  
  
  function libelleStatutPresence(val) {
    const k = String(val || "").toLowerCase().trim();
    const map = {
      present: "Présent",
      présent: "Présent",
      retard: "En retard",
      en_retard: "En retard",
      absent: "Absent",
      absence_justifiee: "Absence justifiée",
      absence_justifiée: "Absence justifiée",
      justifie: "Absence justifiée",
      justifié: "Absence justifiée"
    };
    return map[k] || (val ? String(val).replace(/_/g, " ") : "—");
  }

  function libelleTypeEvaluation(val) {
    const k = String(val || "").toLowerCase().trim();
    const map = {
      mi_parcours: "Mi-parcours",
      "mi-parcours": "Mi-parcours",
      finale: "Finale",
      final: "Finale",
      mensuelle: "Mensuelle",
      hebdomadaire: "Hebdomadaire",
      continue: "Continue"
    };
    return map[k] || (val ? String(val).replace(/_/g, " ") : "—");
  }

  function libellePublicationEval(r) {
    return Number(r && r.publie) === 1 ? "Publiée" : "Non publiée";
  }

  function peutEditerOuSupprimer() {
    if (typeof Permissions !== "undefined") {
      if (typeof Permissions.peutGererWorkflow === "function" && Permissions.peutGererWorkflow()) return true;
      if (typeof Permissions.peutValider === "function" && Permissions.peutValider()) return true;
      if (typeof Permissions.peutCreer === "function" && Permissions.peutCreer()) return true;
    }
    const role = String((window.Auth && window.Auth.utilisateur && window.Auth.utilisateur.role) || "").toLowerCase();
    return ["admin", "directeur", "responsable_stage", "encadreur"].includes(role);
  }

  function ouvrirApercuEnregistrement(type, r) {
    const estEval = type === "evaluation";
    const lignesInfo = estEval
      ? [
          ["ID", r.id_suivi],
          ["Date", Formatage.dateCourte(r.date_suivi || r.date_evaluation)],
          ["Stage", r.reference_stage || ("#" + r.id_stage)],
          ["Stagiaire", (((r.stagiaire_prenom || "") + " " + (r.stagiaire_nom || "")).trim()) || ("#" + r.id_stagiaire)],
          ["Type", r.type_evaluation || "—"],
          [window.tEvaluationZone("lbl_note_globale", "Note globale"), (r.note_globale ?? "—") + " / 20"],
          [window.tEvaluationZone("lbl_appreciation", "Appréciation"), r.appreciation || r.appreciation_generale || "—"],
          ["Publiée", Number(r.publie) === 1 ? "Oui" : "Non"],
          [window.tEvaluationZone("lbl_points_forts", "Points forts"), r.points_forts || "—"],
          ["Points d'amélioration", r.points_amelioration || "—"],
          [window.tEvaluationZone("lbl_recommandations", "Recommandations"), r.recommandations || "—"],
          [window.tPresenceZone("lbl_observation", "Observation"), r.observation || "—"]
        ]
      : [
          ["ID", r.id_suivi],
          ["Date", Formatage.dateCourte(r.date_suivi || r.date_presence)],
          ["Stage", r.reference_stage || ("#" + r.id_stage)],
          ["Stagiaire", (((r.stagiaire_prenom || "") + " " + (r.stagiaire_nom || "")).trim()) || ("#" + r.id_stagiaire)],
          ["Arrivée", r.heure_arrivee || "—"],
          ["Départ", r.heure_depart || "—"],
          ["Statut", r.statut_presence || r.statut || "—"],
          ["Motif / Justification", r.motif_absence || r.justification || "—"],
          [window.tEvaluationZone("lbl_observation", "Observation"), r.observation || r.remarque || "—"]
        ];

    const html =
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;font-size:13px;">' +
      lignesInfo
        .map(
          ([k, v]) =>
            '<div style="padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;">' +
            '<div style="font-size:11px;font-weight:700;color:#64748b;margin-bottom:3px;">' +
            Formatage.echapper(String(k)) +
            "</div>" +
            '<div style="color:#0f172a;font-weight:600;word-break:break-word;">' +
            Formatage.echapper(String(v ?? "—")) +
            "</div></div>"
        )
        .join("") +
      "</div>" +
      '<div style="display:flex;justify-content:flex-end;margin-top:14px;">' +
      '<button type="button" class="bouton secondaire" id="btn-fermer-apercu-pe">Fermer</button>' +
      "</div>";

    ouvrirModaleFormulaire(
      estEval ? "Détails de l'évaluation #" + r.id_suivi : "Détails de la présence #" + r.id_suivi,
      html,
      (body) => {
        body.querySelector("#btn-fermer-apercu-pe")?.addEventListener("click", fermerModaleFormulaire);
      }
    );
  }

  function ouvrirModificationPresence(conteneur, r) {
    ouvrirModaleFormulaire("Modifier la présence #" + r.id_suivi, formulairePresenceHtml(), async (body) => {
      await rafraichirSelectsDansModale(body);
      const form = body.querySelector("#form-presence-modal");
      if (form) {
        if (form.querySelector('[name="id_stage"]')) form.querySelector('[name="id_stage"]').value = r.id_stage || "";
        if (form.querySelector('[name="id_stagiaire"]')) form.querySelector('[name="id_stagiaire"]').value = r.id_stagiaire || "";
        if (form.querySelector('[name="id_encadreur"]')) form.querySelector('[name="id_encadreur"]').value = r.id_encadreur || "";
        if (form.querySelector('[name="date_suivi"]')) form.querySelector('[name="date_suivi"]').value = String(r.date_suivi || r.date_presence || "").slice(0, 10);
        if (form.querySelector('[name="heure_arrivee"]')) form.querySelector('[name="heure_arrivee"]').value = r.heure_arrivee || "";
        if (form.querySelector('[name="heure_depart"]')) form.querySelector('[name="heure_depart"]').value = r.heure_depart || "";
        if (form.querySelector('[name="statut_presence"]')) form.querySelector('[name="statut_presence"]').value = r.statut_presence || r.statut || "present";
        if (form.querySelector('[name="motif_absence"]')) form.querySelector('[name="motif_absence"]').value = r.motif_absence || r.justification || "";
        if (form.querySelector('[name="observation"]')) form.querySelector('[name="observation"]').value = r.observation || r.remarque || "";
      }
      body.querySelector("#btn-annuler-pe-2")?.addEventListener("click", fermerModaleFormulaire);
      form?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const client = (typeof window !== "undefined" && window.ApiClient) || ApiClient;
          await client.requete("/presences/" + r.id_suivi, {
            method: "PUT",
            corps: extrairePayloadPresence(form)
          });
          fermerModaleFormulaire();
          if (typeof Notifications !== "undefined") Notifications.succes("Présence mise à jour.");
          await rechargerTout();
          rendreVue(conteneur);
        } catch (err) {
          if (typeof Notifications !== "undefined") Notifications.erreur(err.message || "Erreur lors de la modification.");
        }
      });
    });
  }

  function ouvrirModificationEvaluation(conteneur, r) {
    ouvrirModaleFormulaire("Modifier l'évaluation #" + r.id_suivi, formulaireEvaluationHtml(), async (body) => {
      await rafraichirSelectsDansModale(body);
      const form = body.querySelector("#form-evaluation-modal");
      if (form) {
        for (const [k, v] of Object.entries(r)) {
          const el = form.querySelector('[name="' + k + '"]');
          if (el && v !== null && v !== undefined) {
            if (el.type === "checkbox") {
              el.checked = Boolean(Number(v) === 1 || v === true);
            } else {
              el.value = k === "date_suivi" ? String(v).slice(0, 10) : String(v);
            }
          }
        }
        const champRec = form.querySelector('[name="recommandations"]');
        if (champRec) champRec.value = r.recommandations || "";
        const champObs = form.querySelector('[name="observation"]');
        if (champObs) champObs.value = r.observation || r.remarque || "";
        const champAmel = form.querySelector('[name="points_amelioration"]');
        if (champAmel) champAmel.value = r.points_amelioration || r.points_ameliorer || "";
        if (typeof attacherCalculNotes === "function") attacherCalculNotes(form);
      }
      body.querySelector("#btn-annuler-pe-2")?.addEventListener("click", fermerModaleFormulaire);
      form?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const client = (typeof window !== "undefined" && window.ApiClient) || ApiClient;
          await client.requete("/evaluations/" + r.id_suivi, {
            method: "PUT",
            corps: extrairePayloadEvaluation(form)
          });
          fermerModaleFormulaire();
          if (typeof Notifications !== "undefined") Notifications.succes("Évaluation mise à jour.");
          await rechargerTout();
          rendreVue(conteneur);
        } catch (err) {
          if (typeof Notifications !== "undefined") Notifications.erreur(err.message || "Erreur lors de la modification.");
        }
      });
    });
  }

  async function supprimerEnregistrement(conteneur, type, id) {
    if (!window.confirm("Confirmer la suppression de cet enregistrement #" + id + " ?")) return;
    try {
      const client = (typeof window !== "undefined" && window.ApiClient) || ApiClient;
      const endpoint = type === "evaluation" ? "/evaluations/" + id : "/presences/" + id;
      await client.requete(endpoint, { method: "DELETE" });
      if (typeof Notifications !== "undefined") Notifications.succes("Enregistrement supprimé.");
      await rechargerTout();
      rendreVue(conteneur);
    } catch (err) {
      if (typeof Notifications !== "undefined") Notifications.erreur(err.message || "Erreur lors de la suppression.");
    }
  }

  
  function obtenirConteneurActif() {
    return document.getElementById("contenu-principal") || document.querySelector("#zone-tableau-presences")?.closest("[data-page]") || document.body;
  }

  if (typeof document !== "undefined" && !window.__peDelegationAttachee) {
    window.__peDelegationAttachee = true;
    document.addEventListener("click", (ev) => {
      const target = ev.target && ev.target.nodeType === 1 ? ev.target : ev.target?.parentElement;
      if (!target) return;
      const cible = obtenirConteneurActif();

      const btnVoir = target.closest("[data-voir-pe]");
      if (btnVoir) {
        ev.preventDefault();
        const [type, idStr] = btnVoir.getAttribute("data-voir-pe").split(":");
        const liste = type === "evaluation" ? cacheEvaluations : cachePresences;
        const item = liste.find((x) => Number(x.id_suivi ?? x.id_presence ?? x.id_evaluation) === Number(idStr));
        if (item) {
          ouvrirApercuEnregistrement(type, item);
        } else if (typeof Notifications !== "undefined") {
          Notifications.erreur("Enregistrement #" + idStr + " introuvable dans le cache.");
        }
        return;
      }

      const btnMod = target.closest("[data-modifier-pe]");
      if (btnMod) {
        ev.preventDefault();
        const [type, idStr] = btnMod.getAttribute("data-modifier-pe").split(":");
        if (type === "evaluation") {
          const item = cacheEvaluations.find((x) => Number(x.id_suivi ?? x.id_evaluation) === Number(idStr));
          if (item) ouvrirModificationEvaluation(cible, item);
        } else {
          const item = cachePresences.find((x) => Number(x.id_suivi ?? x.id_presence) === Number(idStr));
          if (item) ouvrirModificationPresence(cible, item);
        }
        return;
      }

      const btnSup = target.closest("[data-supprimer-pe]");
      if (btnSup) {
        ev.preventDefault();
        const [type, idStr] = btnSup.getAttribute("data-supprimer-pe").split(":");
        supprimerEnregistrement(cible, type, Number(idStr));
        return;
      }

      const btnPub = target.closest("[data-publier-eval]");
      if (btnPub) {
        ev.preventDefault();
        const idEval = Number(btnPub.getAttribute("data-publier-eval"));
        (async () => {
          try {
            const client = (typeof window !== "undefined" && window.ApiClient) || ApiClient;
            await client.requete("/evaluations/" + idEval + "/valider", { method: "PATCH" });
            if (typeof Notifications !== "undefined") Notifications.succes("Évaluation publiée.");
            await rechargerTout();
            rendreVue(cible);
          } catch (err) {
            if (typeof Notifications !== "undefined") Notifications.erreur(err.message || "Erreur lors de la publication.");
          }
        })();
      }
    });
  }

  async function initialiser(conteneur, ongletInitial) {
    const cible = conteneur || document.getElementById("contenu-principal") || document.body;
    modePage = ongletInitial || (window.location.pathname.includes("evaluations") ? "evaluations" : "presences");
    try {
      rendreVue(cible);
      await Promise.all([chargerDonneesReference(), rechargerTout()]).catch(() => {});
      rendreVue(cible);
      
      if (window.BarreSuperieure && typeof window.BarreSuperieure.lierRecherche === "function") {
        window.BarreSuperieure.lierRecherche((q) => {
          if (modePage === "presences") dessinerListePresences(cible, q);
          else dessinerListeEvaluations(cible, q);
        });
      }
    } catch (err) {
      console.error("[ModuleSuiviPresenceEval]", err);
      rendreVue(cible);
    }
  }

  return { initialiser, rendreVue };
})();

if (typeof window !== "undefined") {
  window.ModuleSuiviPresenceEval = ModuleSuiviPresenceEval;
}

var PageEvaluations = { initialiser: (c) => ModuleSuiviPresenceEval.initialiser(c, "evaluations") };
window.PageEvaluations = PageEvaluations;







if (typeof window !== "undefined" && !window.__peLangHookV4) {
  window.__peLangHookV4 = true;

  const executerRerenduPE = (codeLangue) => {
    if (codeLangue) {
      const norm = String(codeLangue).toLowerCase().trim();
      window.LangueCourante = norm;
      window.langueActuelle = norm;
      try {
        localStorage.setItem("langue", norm);
        localStorage.setItem("lang", norm);
      } catch (_e) {}
    }
    const fnRendu = window.__rendreVuePE || (typeof rendreVue === "function" ? rendreVue : null);
    const cible = window.__conteneurPE || document.getElementById("contenu-principal") || document.querySelector("main") || document.body;
    if (typeof fnRendu === "function" && cible) {
      setTimeout(() => {
        try {
          fnRendu(cible);
        } catch (_err) {}
      }, 20);
    }
  };

  if (typeof Trads !== "undefined" && typeof Trads.definirLangue === "function" && !Trads.__peWrappedV4) {
    Trads.__peWrappedV4 = true;
    const origDef = Trads.definirLangue.bind(Trads);
    Trads.definirLangue = function(code) {
      const r = origDef(code);
      executerRerenduPE(code);
      return r;
    };
  }

  document.addEventListener("click", (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest(".option-langue-btn[data-lang], [data-lang]") : null;
    if (btn) {
      const code = btn.getAttribute("data-lang");
      if (code) executerRerenduPE(code);
    }
  }, true);
}
