const PageActivites = (() => {

  function appliquerDefilementListeEtBarreLaterale() {
    document.querySelectorAll(".barre-laterale, aside, .sidebar, #menu-navigation").forEach((el) => {
      el.style.overflowX = "hidden";
    });
    const zoneTableau = document.getElementById("act-zone-tableau") || document.querySelector("#contenu-principal .table-responsive, #contenu-principal .tableau-conteneur, #contenu-principal");
    if (zoneTableau) {
      zoneTableau.style.overflowX = "auto";
      zoneTableau.style.maxWidth = "100%";
    }
    document.querySelectorAll("#act-zone-tableau table, #contenu-principal table").forEach((tbl) => {
      tbl.style.minWidth = "1650px";
      tbl.style.width = "max-content";
    });
  }


  function fermerModaleOuDetailAct() {
    if (typeof FenetreModale !== "undefined" && typeof FenetreModale.fermer === "function") {
      try { FenetreModale.fermer(); } catch (_) {}
    }
    const backdrop = document.getElementById("modale-backdrop");
    if (backdrop) {
      backdrop.classList.add("hidden");
      backdrop.style.display = "";
    }
    document.querySelectorAll("#act-modale-detail, #detail-activite-modale, .modale-detail-activite, .detail-overlay").forEach((el) => {
      el.classList.add("hidden");
      el.style.display = "none";
    });
  }

  document.addEventListener("click", (e) => {
    const btnClose = e.target.closest("#modale-fermer, .modale-fermer, [data-fermer-modale], [data-fermer-detail], .fermer-detail");
    if (btnClose) {
      e.preventDefault();
      e.stopPropagation();
      fermerModaleOuDetailAct();
    }
  }, true);

  const DICT_ACT = {
    fr: {
      titre_page: "Activités",
      sous_titre_page: "Suivi des tâches, activités et rapports des stagiaires",
      nouvelle_activite: "Nouvelle activité",
      attribuer_tache: "Attribuer une tâche",
      soumettre_activite: "Soumettre une activité",
      kpi_total: "Total activités",
      kpi_terminees: "Terminées",
      kpi_en_cours: "En cours",
      kpi_en_attente: "En attente",
      kpi_a_faire: "À faire",
      liste_titre: "Liste des activités",
      export_csv: "Exporter CSV",
      imprimer_pdf: "Imprimer / PDF",
      reinitialiser: "Réinitialiser",
      recherche_placeholder: "Rechercher référence, stagiaire, stage, titre...",
      tous_stages: "Tous les stages",
      tous_stagiaires: "Tous les stagiaires",
      tous_statuts: "Tous les statuts",
      toutes_priorites: "Toutes les priorités",
      form_ajouter_titre: "Ajouter une activité",
      form_editer_titre: "Modifier l'activité",
      aide_btn: "Aide",
      aide_texte: "Remplissez les champs obligatoires (*), définissez la priorité, l'avancement (0–100 %) et le statut, puis enregistrez.",
      lbl_stage: "Stage",
      lbl_stagiaire: "Stagiaire",
      lbl_encadreur: "Encadreur",
      lbl_type: "Type d'enregistrement",
      lbl_titre: "Titre",
      lbl_priorite: "Priorité",
      lbl_periode: "Période",
      lbl_statut: "Statut",
      lbl_description: "Description",
      lbl_objectifs: "Objectifs",
      lbl_instructions: "Instructions",
      lbl_date_debut: "Date début",
      lbl_date_limite: "Date limite",
      lbl_date_realisation: "Date réalisation",
      lbl_avancement: "Avancement (%)",
      lbl_resultats: "Résultats",
      lbl_difficultes: "Difficultés",
      lbl_competences: "Compétences acquises",
      lbl_observation: "Observation encadreur",
      ph_titre: "Saisir le titre de l'activité",
      ph_description: "Décrire l'activité en détail...",
      ph_objectifs: "Préciser les objectifs...",
      ph_instructions: "Donner les instructions...",
      ph_resultats: "Résumer les résultats...",
      ph_difficultes: "Mentionner les difficultés...",
      ph_competences: "Lister les compétences...",
      ph_observation: "Ajouter une observation...",
      choisir_stage: "Sélectionner un stage",
      choisir_stagiaire: "Sélectionner un stagiaire",
      choisir_encadreur: "Sélectionner un encadreur",
      btn_abandonner: "Abandonner",
      btn_enregistrer: "Enregistrer",
      btn_mettre_a_jour: "Mettre à jour",
      col_num: "#",
      col_reference: "Référence",
      col_stagiaire: "Stagiaire",
      col_stage: "Stage",
      col_type: "Type",
      col_titre: "Titre",
      col_priorite: "Priorité",
      col_avancement: "Avancement",
      col_date_debut: "Date début",
      col_date_limite: "Date limite",
      col_statut: "Statut",
      col_actions: "Actions",

      col_encadreur: "Supervisor",
      col_periode: "Period",
      col_avancement: "Progress",
      col_date_debut: "Start date",
      col_date_limite: "Due date",
      col_date_realisation: "Completion date",
      col_description: "Description",
      col_objectifs: "Objectives",
      col_instructions: "Instructions",
      col_resultats: "Results",
      col_difficultes: "Challenges",
      col_competences: "Skills acquired",
      col_observation: "Observation",


      col_encadreur: "Encadreur",
      col_periode: "Période",
      col_avancement: "Avancement",
      col_date_debut: "Date début",
      col_date_limite: "Date limite",
      col_date_realisation: "Date réalisation",
      col_description: "Description",
      col_objectifs: "Objectifs",
      col_instructions: "Instructions",
      col_resultats: "Résultats",
      col_difficultes: "Difficultés",
      col_competences: "Compétences acquises",
      col_observation: "Observation",

      type_tache: "Tâche",
      type_activite: "Activité",
      type_rapport: "Rapport",
      prio_basse: "Basse",
      prio_moyenne: "Moyenne",
      prio_haute: "Haute",
      prio_urgente: "Urgente",
      statut_a_faire: "À faire",
      statut_en_cours: "En cours",
      statut_en_attente: "En attente",
      statut_soumise: "Soumise",
      statut_terminee: "Terminée",
      statut_a_corriger: "À corriger",
      statut_validee: "Validée",
      statut_annulee: "Annulée",
      periode_quotidienne: "Quotidienne",
      periode_hebdomadaire: "Hebdomadaire",
      periode_mensuelle: "Mensuelle",
      periode_ponctuelle: "Ponctuelle",
      msg_cree: "Activité enregistrée avec succès.",
      msg_modifie: "Activité mise à jour avec succès.",
      msg_valide: "Activité validée avec succès.",
      msg_supprime: "Activité supprimée avec succès.",
      msg_aucune: "Aucune activité trouvée.",
      titre_voir: "Détails de l'activité",
      titre_modifier: "Modifier l'activité",
      titre_valider: "Valider l'activité",
      titre_supprimer: "Supprimer l'activité",
      confirmer_suppression: "Confirmer la suppression de cette activité ?"
    },
    en: {
      titre_page: "Activities",
      sous_titre_page: "Tracking intern tasks, activities, and progress reports",
      nouvelle_activite: "New activity",
      attribuer_tache: "Assign a task",
      soumettre_activite: "Submit an activity",
      kpi_total: "Total activities",
      kpi_terminees: "Completed",
      kpi_en_cours: "In progress",
      kpi_en_attente: "Pending",
      kpi_a_faire: "To do",
      liste_titre: "Activities list",
      export_csv: "Export CSV",
      imprimer_pdf: "Print / PDF",
      reinitialiser: "Reset",
      recherche_placeholder: "Search reference, intern, internship, title...",
      tous_stages: "All internships",
      tous_stagiaires: "All interns",
      tous_statuts: "All statuses",
      toutes_priorites: "All priorities",
      form_ajouter_titre: "Add an activity",
      form_editer_titre: "Edit activity",
      aide_btn: "Help",
      aide_texte: "Fill in required fields (*), set priority, progress (0–100%), and status, then save.",
      lbl_stage: "Internship",
      lbl_stagiaire: "Intern",
      lbl_encadreur: "Supervisor",
      lbl_type: "Record type",
      lbl_titre: "Title",
      lbl_priorite: "Priority",
      lbl_periode: "Period",
      lbl_statut: "Status",
      lbl_description: "Description",
      lbl_objectifs: "Objectives",
      lbl_instructions: "Instructions",
      lbl_date_debut: "Start date",
      lbl_date_limite: "Due date",
      lbl_date_realisation: "Completion date",
      lbl_avancement: "Progress (%)",
      lbl_resultats: "Results",
      lbl_difficultes: "Challenges",
      lbl_competences: "Skills acquired",
      lbl_observation: "Supervisor note",
      ph_titre: "Enter activity title",
      ph_description: "Describe the activity in detail...",
      ph_objectifs: "Specify objectives...",
      ph_instructions: "Provide instructions...",
      ph_resultats: "Summarize results...",
      ph_difficultes: "Mention challenges...",
      ph_competences: "List acquired skills...",
      ph_observation: "Add a supervisor note...",
      choisir_stage: "Select an internship",
      choisir_stagiaire: "Select an intern",
      choisir_encadreur: "Select a supervisor",
      btn_abandonner: "Cancel",
      btn_enregistrer: "Save",
      btn_mettre_a_jour: "Update",
      col_num: "#",
      col_reference: "Reference",
      col_stagiaire: "Intern",
      col_stage: "Internship",
      col_type: "Type",
      col_titre: "Title",
      col_priorite: "Priority",
      col_avancement: "Progress",
      col_date_debut: "Start date",
      col_date_limite: "Due date",
      col_statut: "Status",
      col_actions: "Actions",
      type_tache: "Task",
      type_activite: "Activity",
      type_rapport: "Report",
      prio_basse: "Low",
      prio_moyenne: "Medium",
      prio_haute: "High",
      prio_urgente: "Urgent",
      statut_a_faire: "To do",
      statut_en_cours: "In progress",
      statut_en_attente: "Pending",
      statut_soumise: "Submitted",
      statut_terminee: "Completed",
      statut_a_corriger: "Needs revision",
      statut_validee: "Approved",
      statut_annulee: "Cancelled",
      periode_quotidienne: "Daily",
      periode_hebdomadaire: "Weekly",
      periode_mensuelle: "Monthly",
      periode_ponctuelle: "One-off",
      msg_cree: "Activity saved successfully.",
      msg_modifie: "Activity updated successfully.",
      msg_valide: "Activity approved successfully.",
      msg_supprime: "Activity deleted successfully.",
      msg_aucune: "No activities found.",
      titre_voir: "Activity details",
      titre_modifier: "Edit activity",
      titre_valider: "Approve activity",
      titre_supprimer: "Delete activity",
      confirmer_suppression: "Confirm deletion of this activity?"
    },
    sw: {
      titre_page: "Shughuli",
      sous_titre_page: "Ufuatiliaji wa kazi, shughuli na ripoti za wanafunzi",
      nouvelle_activite: "Shughuli mpya",
      attribuer_tache: "Gawa kazi",
      soumettre_activite: "Wasilisha shughuli",
      kpi_total: "Jumla ya shughuli",
      kpi_terminees: "Zimekamilika",
      kpi_en_cours: "Zinaendelea",
      kpi_en_attente: "Zinasubiri",
      kpi_a_faire: "Za kufanya",
      liste_titre: "Orodha ya shughuli",
      export_csv: "Hamisha CSV",
      imprimer_pdf: "Chapisha / PDF",
      reinitialiser: "Weka upya",
      recherche_placeholder: "Tafuta kumbukumbu, mwanafunzi, mafunzo, kichwa...",
      tous_stages: "Mafunzo yote",
      tous_stagiaires: "Wanafunzi wote",
      tous_statuts: "Hali zote",
      toutes_priorites: "Vipaumbele vyote",
      form_ajouter_titre: "Ongeza shughuli",
      form_editer_titre: "Hariri shughuli",
      aide_btn: "Msaada",
      aide_texte: "Jaza sehemu muhimu (*), weka kipaumbele, maendeleo (0–100%) na hali, kisha hifadhi.",
      lbl_stage: "Mafunzo",
      lbl_stagiaire: "Mwanafunzi",
      lbl_encadreur: "Msimamizi",
      lbl_type: "Aina ya rekodi",
      lbl_titre: "Kichwa",
      lbl_priorite: "Kipaumbele",
      lbl_periode: "Kipindi",
      lbl_statut: "Hali",
      lbl_description: "Maelezo",
      lbl_objectifs: "Malengo",
      lbl_instructions: "Maelekezo",
      lbl_date_debut: "Tarehe ya kuanza",
      lbl_date_limite: "Tarehe ya mwisho",
      lbl_date_realisation: "Tarehe ya kukamilisha",
      lbl_avancement: "Maendeleo (%)",
      lbl_resultats: "Matokeo",
      lbl_difficultes: "Changamoto",
      lbl_competences: "Ujuzi uliopatikana",
      lbl_observation: "Maoni ya msimamizi",
      ph_titre: "Weka kichwa cha shughuli",
      ph_description: "Eleza shughuli kwa kina...",
      ph_objectifs: "Ainisha malengo...",
      ph_instructions: "Toa maelekezo...",
      ph_resultats: "Fupisha matokeo...",
      ph_difficultes: "Taja changamoto...",
      ph_competences: "Orodhesha ujuzi uliopatikana...",
      ph_observation: "Ongeza maoni ya msimamizi...",
      choisir_stage: "Chagua mafunzo",
      choisir_stagiaire: "Chagua mwanafunzi",
      choisir_encadreur: "Chagua msimamizi",
      btn_abandonner: "Ghairi",
      btn_enregistrer: "Hifadhi",
      btn_mettre_a_jour: "Sasisha",
      col_num: "#",
      col_reference: "Rejea",
      col_stagiaire: "Mwanafunzi",
      col_stage: "Mafunzo",
      col_type: "Aina",
      col_titre: "Kichwa",
      col_priorite: "Kipaumbele",
      col_avancement: "Maendeleo",
      col_date_debut: "Tarehe ya kuanza",
      col_date_limite: "Tarehe ya mwisho",
      col_statut: "Hali",
      col_actions: "Vitendo",

      col_encadreur: "Msimamizi",
      col_periode: "Kipindi",
      col_avancement: "Maendeleo",
      col_date_debut: "Tarehe ya kuanza",
      col_date_limite: "Tarehe ya mwisho",
      col_date_realisation: "Tarehe ya kukamilika",
      col_description: "Maelezo",
      col_objectifs: "Malengo",
      col_instructions: "Maelekezo",
      col_resultats: "Matokeo",
      col_difficultes: "Changamoto",
      col_competences: "Ujuzi uliopatikana",
      col_observation: "Uangalizi",

      type_tache: "Kazi",
      type_activite: "Shughuli",
      type_rapport: "Ripoti",
      prio_basse: "Chini",
      prio_moyenne: "Wastani",
      prio_haute: "Juu",
      prio_urgente: "Haraka",
      statut_a_faire: "Za kufanya",
      statut_en_cours: "Zinaendelea",
      statut_en_attente: "Zinasubiri",
      statut_soumise: "Imewasilishwa",
      statut_terminee: "Imekamilika",
      statut_a_corriger: "Inahitaji marekebisho",
      statut_validee: "Imeidhinishwa",
      statut_annulee: "Imefutwa",
      periode_quotidienne: "Kila siku",
      periode_hebdomadaire: "Kila wiki",
      periode_mensuelle: "Kila mwezi",
      periode_ponctuelle: "Mara moja",
      msg_cree: "Shughuli imehifadhiwa.",
      msg_modifie: "Shughuli imesasishwa.",
      msg_valide: "Shughuli imeidhinishwa.",
      msg_supprime: "Shughuli imefutwa.",
      msg_aucune: "Hakuna shughuli iliyopatikana.",
      titre_voir: "Maelezo ya shughuli",
      titre_modifier: "Hariri shughuli",
      titre_valider: "Idhinisha shughuli",
      titre_supprimer: "Futa shughuli",
      confirmer_suppression: "Thibitisha kufuta shughuli hii?"
    }
  };

  const TYPES_ACT = ["activite", "tache", "rapport"];
  const PRIORITES_ACT = ["basse", "moyenne", "haute", "urgente"];
  const STATUTS_ACT = ["a_faire", "en_cours", "en_attente", "soumise", "terminee", "validee", "a_corriger", "annulee"];
  const PERIODES_ACT = ["ponctuelle", "quotidienne", "hebdomadaire", "mensuelle"];

  let cacheActivites = [];
  let cacheStages = [];
  let cacheStagiaires = [];
  let cacheEncadreurs = [];
  let conteneurCourant = null;
  let idEditionCourante = null;
  let filtreRecherche = "";
  let filtreStage = "";
  let filtreStagiaire = "";
  let filtreStatut = "";
  let filtrePriorite = "";
  let pageCourante = 1;
  const taillePage = 8;

  function obtenirLangue() {
    const raw = (
      window.LangueCourante ||
      window.langueActuelle ||
      localStorage.getItem("langue") ||
      localStorage.getItem("lang") ||
      document.documentElement.lang ||
      "fr"
    ).toString().toLowerCase().trim();
    if (raw.startsWith("en")) return "en";
    if (raw.startsWith("sw")) return "sw";
    return "fr";
  }

  function tAct(cle, fallback = "") {
    const lang = obtenirLangue();
    const dict = DICT_ACT[lang] || DICT_ACT.fr;
    if (Object.prototype.hasOwnProperty.call(dict, cle) && dict[cle] !== undefined) {
      return dict[cle];
    }
    if (Object.prototype.hasOwnProperty.call(DICT_ACT.fr, cle) && DICT_ACT.fr[cle] !== undefined) {
      return DICT_ACT.fr[cle];
    }
    return fallback || cle;
  }

  function echap(v) {
    if (typeof Formatage !== "undefined" && typeof Formatage.echapper === "function") {
      return Formatage.echapper(v ?? "");
    }
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formaterDate(val) {
    if (!val) return "—";
    if (typeof Formatage !== "undefined" && typeof Formatage.dateCourte === "function") {
      const f = Formatage.dateCourte(val);
      if (f && f !== "Invalid Date") return f;
    }
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString(obtenirLangue() === "en" ? "en-GB" : "fr-FR");
  }

  function dateIsoAujourdHui() {
    return new Date().toISOString().slice(0, 10);
  }

  function normaliserType(act) {
    const raw = String(act?.type_enregistrement || act?.type_activite || "activite").toLowerCase().trim();
    if (raw.startsWith("rapport")) return "rapport";
    if (raw === "tache") return "tache";
    return "activite";
  }

  function normaliserPriorite(act) {
    const raw = String(act?.priorite || "moyenne").toLowerCase().trim();
    if (raw === "normale") return "moyenne";
    return PRIORITES_ACT.includes(raw) ? raw : "moyenne";
  }

  function normaliserStatut(act) {
    const raw = String(act?.statut || "a_faire").toLowerCase().trim();
    if (raw === "planifiee") return "a_faire";
    return STATUTS_ACT.includes(raw) ? raw : "a_faire";
  }

  function obtenirAvancement(act) {
    const v = Number(act?.avancement ?? act?.progression ?? act?.taux_avancement ?? 0);
    if (Number.isNaN(v)) return 0;
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function libelleType(tp) {
    return tAct("type_" + String(tp || "activite").toLowerCase(), tp);
  }

  function libellePriorite(pr) {
    return tAct("prio_" + String(pr || "moyenne").toLowerCase(), pr);
  }

  function libelleStatut(st) {
    return tAct("statut_" + String(st || "a_faire").toLowerCase(), st);
  }

  function libellePeriode(per) {
    return tAct("periode_" + String(per || "ponctuelle").toLowerCase(), per);
  }

  function badgePrioriteHtml(pr) {
    const p = normaliserPriorite({ priorite: pr });
    const map = {
      basse: { bg: "#dcfce7", fg: "#15803d" },
      moyenne: { bg: "#e0f2fe", fg: "#0369a1" },
      haute: { bg: "#ffedd5", fg: "#c2410c" },
      urgente: { bg: "#fee2e2", fg: "#b91c1c" }
    };
    const c = map[p] || map.moyenne;
    return `<span style="display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:${c.bg};color:${c.fg};white-space:nowrap;">${echap(libellePriorite(p))}</span>`;
  }

  function badgeStatutHtml(st) {
    const s = normaliserStatut({ statut: st });
    const map = {
      terminee: { bg: "#dcfce7", fg: "#15803d", ic: "fa-circle-check" },
      validee: { bg: "#dcfce7", fg: "#15803d", ic: "fa-circle-check" },
      en_cours: { bg: "#dbeafe", fg: "#1d4ed8", ic: "fa-clock" },
      soumise: { bg: "#e0e7ff", fg: "#4338ca", ic: "fa-paper-plane" },
      en_attente: { bg: "#ffedd5", fg: "#c2410c", ic: "fa-hourglass-half" },
      a_faire: { bg: "#f3e8ff", fg: "#7e22ce", ic: "fa-list-check" },
      a_corriger: { bg: "#fef3c7", fg: "#b45309", ic: "fa-pen" },
      annulee: { bg: "#f1f5f9", fg: "#475569", ic: "fa-ban" }
    };
    const c = map[s] || map.a_faire;
    return `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:${c.bg};color:${c.fg};white-space:nowrap;"><i class="fas ${c.ic}"></i> ${echap(libelleStatut(s))}</span>`;
  }

  function barreAvancementHtml(pct) {
    const couleur = pct >= 80 ? "#16a34a" : pct >= 40 ? "#2563eb" : "#ea580c";
    return `<div style="display:flex;align-items:center;gap:8px;min-width:96px;"><span style="font-size:12px;font-weight:700;color:#0f172a;min-width:34px;">${pct}%</span><div style="flex:1;height:6px;background:#e2e8f0;border-radius:999px;overflow:hidden;"><div style="width:${pct}%;height:100%;background:${couleur};border-radius:999px;"></div></div></div>`;
  }

  function extraireListe(payload, clesPossibles = []) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];
    for (const cle of clesPossibles) {
      if (Array.isArray(payload[cle])) return payload[cle];
      if (payload.donnees && Array.isArray(payload.donnees[cle])) return payload.donnees[cle];
    }
    if (Array.isArray(payload.donnees)) return payload.donnees;
    return [];
  }

  async function chargerDonneesReference() {
    const appel = async (url, cles) => {
      try {
        const res = await ApiClient.requete(url);
        return extraireListe(res, cles);
      } catch {
        return [];
      }
    };
    const [acts, stages, users] = await Promise.all([
      appel("/activites", ["activites", "lignes", "items"]),
      appel("/stages", ["stages", "lignes", "items"]),
      appel("/utilisateurs", ["utilisateurs", "users", "lignes", "items"])
    ]);
    cacheActivites = acts;
    cacheStages = stages;
    cacheStagiaires = users.filter((u) => String(u.role || "").toLowerCase() === "stagiaire");
    cacheEncadreurs = users.filter((u) => ["encadreur", "admin", "rh"].includes(String(u.role || "").toLowerCase()));
  }

  function nomPersonne(p, idFallback = "") {
    if (!p) return idFallback ? `#${idFallback}` : "—";
    const full = [p.prenom, p.nom].filter(Boolean).join(" ").trim();
    return full || p.nom_complet || p.email || (idFallback ? `#${idFallback}` : "—");
  }

  function nomStagiaireAct(act) {
    const direct = [act.stagiaire_prenom, act.stagiaire_nom].filter(Boolean).join(" ").trim();
    if (direct) return direct;
    const found = cacheStagiaires.find((s) => String(s.id_utilisateur ?? s.id) === String(act.id_stagiaire));
    return found ? nomPersonne(found, act.id_stagiaire) : (act.id_stagiaire ? `#${act.id_stagiaire}` : "—");
  }

  function refStageAct(act) {
    if (act.reference_stage) return act.reference_stage;
    const found = cacheStages.find((s) => String(s.id_stage ?? s.id) === String(act.id_stage));
    return found ? (found.reference_stage || found.reference || found.titre || `STG-${act.id_stage}`) : (act.id_stage ? `STG-${act.id_stage}` : "—");
  }

  function optionsStageHtml(selectedId = "") {
    const opts = cacheStages.map((s) => {
      const id = s.id_stage ?? s.id;
      const lbl = s.reference_stage || s.reference || s.titre || `Stage #${id}`;
      return `<option value="${echap(id)}" ${String(id) === String(selectedId) ? "selected" : ""}>${echap(lbl)}</option>`;
    });
    return `<option value="">${echap(tAct("choisir_stage"))}</option>${opts.join("")}`;
  }

  function optionsStagiaireHtml(selectedId = "") {
    const opts = cacheStagiaires.map((st) => {
      const id = st.id_utilisateur ?? st.id;
      return `<option value="${echap(id)}" ${String(id) === String(selectedId) ? "selected" : ""}>${echap(nomPersonne(st, id))}</option>`;
    });
    return `<option value="">${echap(tAct("choisir_stagiaire"))}</option>${opts.join("")}`;
  }

  function optionsEncadreurHtml(selectedId = "") {
    const opts = cacheEncadreurs.map((enc) => {
      const id = enc.id_utilisateur ?? enc.id;
      return `<option value="${echap(id)}" ${String(id) === String(selectedId) ? "selected" : ""}>${echap(nomPersonne(enc, id))}</option>`;
    });
    return `<option value="">${echap(tAct("choisir_encadreur"))}</option>${opts.join("")}`;
  }

  function mettreAJourKpi() {
    if (!conteneurCourant) return;
    const total = cacheActivites.length;
    const terminees = cacheActivites.filter((a) => ["terminee", "validee"].includes(normaliserStatut(a))).length;
    const enCours = cacheActivites.filter((a) => normaliserStatut(a) === "en_cours").length;
    const enAttente = cacheActivites.filter((a) => ["en_attente", "soumise", "a_corriger"].includes(normaliserStatut(a))).length;
    const aFaire = cacheActivites.filter((a) => normaliserStatut(a) === "a_faire").length;

    const setVal = (id, v) => {
      const el = conteneurCourant.querySelector(id);
      if (el) el.textContent = String(v);
    };
    setVal("#act-kpi-total", total);
    setVal("#act-kpi-terminees", terminees);
    setVal("#act-kpi-en-cours", enCours);
    setVal("#act-kpi-en-attente", enAttente);
    setVal("#act-kpi-a-faire", aFaire);
  }

  function activitesFiltrees() {
    return cacheActivites.filter((a) => {
      if (filtreStage && String(a.id_stage) !== String(filtreStage)) return false;
      if (filtreStagiaire && String(a.id_stagiaire) !== String(filtreStagiaire)) return false;
      if (filtreStatut && normaliserStatut(a) !== filtreStatut) return false;
      if (filtrePriorite && normaliserPriorite(a) !== filtrePriorite) return false;
      if (filtreRecherche) {
        const ref = `ACT-${String(a.id_activite || "").padStart(3, "0")}`.toLowerCase();
        const hay = [
          ref,
          a.reference_activite,
          refStageAct(a),
          nomStagiaireAct(a),
          a.titre,
          a.description,
          normaliserType(a),
          normaliserStatut(a)
        ].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(filtreRecherche)) return false;
      }
      return true;
    });
  }

  function rendreTableau() {
    if (!conteneurCourant) return;
    const zone = conteneurCourant.querySelector("#act-zone-tableau");
    if (!zone) return;

    const liste = activitesFiltrees();
    const totalPages = Math.max(1, Math.ceil(liste.length / taillePage));
    if (pageCourante > totalPages) pageCourante = totalPages;
    const debut = (pageCourante - 1) * taillePage;
    const pageItems = liste.slice(debut, debut + taillePage);
    const peutEncadrer = typeof Permissions !== "undefined" && typeof Permissions.peutEncadrer === "function"
      ? Permissions.peutEncadrer()
      : true;

    const lignesHtml = pageItems.length
      ? pageItems.map((act, idx) => {
          const id = act.id_activite ?? act.id;
          const ref = act.reference_activite || `ACT-2026-${String(id || debut + idx + 1).padStart(3, "0")}`;
          const tp = normaliserType(act);
          const pr = normaliserPriorite(act);
          const st = normaliserStatut(act);
          const pct = obtenirAvancement(act);
          const peutValider = peutEncadrer && !["validee", "terminee"].includes(st);
          const nomEnc = (act.encadreur_prenom || act.encadreur_nom)
            ? `${act.encadreur_prenom || ""} ${act.encadreur_nom || ""}`.trim()
            : (act.nom_encadreur || "—");

          return `
            <tr style="border-bottom:1px solid #e2e8f0;background:${idx % 2 === 1 ? "#f8fafc" : "#ffffff"};">
              <td style="padding:10px 12px;font-size:12.5px;color:#64748b;font-weight:600;white-space:nowrap;">${debut + idx + 1}</td>
              <td style="padding:10px 12px;font-size:12.5px;font-weight:700;color:#0f172a;white-space:nowrap;">${echap(ref)}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#1e293b;white-space:nowrap;">${echap(nomStagiaireAct(act))}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(refStageAct(act))}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(nomEnc)}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(libelleType(tp))}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#0f172a;font-weight:600;max-width:220px;">${echap(act.titre || "—")}</td>
              <td style="padding:10px 12px;white-space:nowrap;">${badgePrioriteHtml(pr)}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(act.periode || "—")}</td>
              <td style="padding:10px 12px;white-space:nowrap;">${badgeStatutHtml(st)}</td>
              <td style="padding:10px 12px;white-space:nowrap;">${barreAvancementHtml(pct)}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(formaterDate(act.date_debut || act.date_activite || act.date_creation))}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(formaterDate(act.date_limite))}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;white-space:nowrap;">${echap(formaterDate(act.date_realisation))}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.description || "—")}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.objectifs || "—")}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.instructions || "—")}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.resultats || act.rapport_contenu || "—")}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.difficultes || "—")}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.competences_acquises || "—")}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:#334155;max-width:220px;">${echap(act.observation_encadreur || act.commentaire_encadreur || "—")}</td>
              <td style="padding:10px 12px;white-space:nowrap;">
                <div style="display:inline-flex;align-items:center;gap:6px;">
                  <button type="button" data-act-voir="${echap(id)}" title="${echap(tAct("titre_voir"))}" style="width:28px;height:28px;border-radius:7px;border:none;background:#2563eb;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-eye"></i></button>
                  <button type="button" data-act-edit="${echap(id)}" title="${echap(tAct("titre_modifier"))}" style="width:28px;height:28px;border-radius:7px;border:none;background:#3b82f6;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-pen-to-square"></i></button>
                  ${peutValider ? `<button type="button" data-act-valider="${echap(id)}" title="${echap(tAct("titre_valider"))}" style="width:28px;height:28px;border-radius:7px;border:none;background:#16a34a;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-check"></i></button>` : ""}
                  <button type="button" data-act-suppr="${echap(id)}" title="${echap(tAct("titre_supprimer"))}" style="width:28px;height:28px;border-radius:7px;border:none;background:#ef4444;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;"><i class="fas fa-trash"></i></button>
                </div>
              </td>
            </tr>
          `;
        }).join("")
      : `<tr><td colspan="22" style="padding:18px;text-align:center;color:#64748b;">${echap(tAct("aucune_activite"))}</td></tr>`;

    zone.innerHTML = `
      <div style="overflow-x:auto;max-width:100%;">
        <table style="width:max-content;min-width:1850px;border-collapse:collapse;">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:2px solid #cbd5e1;text-align:left;font-size:12px;color:#334155;">
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_num"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_reference"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_stagiaire"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_stage"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_encadreur"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_type"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_titre"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_priorite"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_periode"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_statut"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_avancement"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_date_debut"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_date_limite"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_date_realisation"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_description"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_objectifs"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_instructions"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_resultats"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_difficultes"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_competences"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_observation"))}</th>
              <th style="padding:10px 12px;white-space:nowrap;">${echap(tAct("col_actions"))}</th>
            </tr>
          </thead>
          <tbody>${lignesHtml}</tbody>
        </table>
      </div>
    `;

    if (typeof appliquerDefilementListeEtBarreLaterale === "function") {
      appliquerDefilementListeEtBarreLaterale();
    }
  }
  function ouvrirFormulaireModal(activite = null) {
    idEditionCourante = activite ? (activite.id_activite ?? activite.id ?? null) : null;
    const modale = conteneurCourant?.querySelector("#act-modale-formulaire");
    if (!modale) return;

    const titreEl = modale.querySelector("#act-form-titre");
    if (titreEl) {
      titreEl.textContent = idEditionCourante ? tAct("form_editer_titre") : tAct("form_ajouter_titre");
    }

    const form = modale.querySelector("#act-form");
    if (form) form.reset();

    const setVal = (sel, val) => {
      const el = modale.querySelector(sel);
      if (el) el.value = val ?? "";
    };

    const utilisateurCourant = typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function"
      ? Authentification.obtenirUtilisateur()
      : null;

    setVal("#act-stage", activite?.id_stage ?? (cacheStages[0]?.id_stage ?? cacheStages[0]?.id ?? ""));
    setVal("#act-stagiaire", activite?.id_stagiaire ?? (utilisateurCourant?.role === "stagiaire" ? utilisateurCourant.id_utilisateur : (cacheStagiaires[0]?.id_utilisateur ?? cacheStagiaires[0]?.id ?? "")));
    setVal("#act-encadreur", activite?.id_encadreur ?? (cacheEncadreurs[0]?.id_utilisateur ?? cacheEncadreurs[0]?.id ?? ""));
    setVal("#act-type", normaliserType(activite || { type_enregistrement: "activite" }));
    setVal("#act-titre", activite?.titre ?? "");
    setVal("#act-priorite", normaliserPriorite(activite || { priorite: "moyenne" }));
    setVal("#act-periode", activite?.periode ?? "hebdomadaire");
    setVal("#act-statut", normaliserStatut(activite || { statut: "a_faire" }));
    setVal("#act-description", activite?.description ?? "");
    setVal("#act-objectifs", activite?.objectifs ?? "");
    setVal("#act-instructions", activite?.instructions ?? "");
    setVal("#act-date-debut", (activite?.date_debut || activite?.date_activite || dateIsoAujourdHui()).toString().slice(0, 10));
    setVal("#act-date-limite", (activite?.date_limite || "").toString().slice(0, 10));
    setVal("#act-date-realisation", (activite?.date_realisation || "").toString().slice(0, 10));
    setVal("#act-avancement", String(obtenirAvancement(activite || { avancement: 0 })));
    setVal("#act-resultats", activite?.resultats ?? activite?.rapport_contenu ?? "");
    setVal("#act-difficultes", activite?.difficultes ?? "");
    setVal("#act-competences", activite?.competences_acquises ?? "");
    setVal("#act-observation", activite?.observation_encadreur ?? activite?.commentaire_encadreur ?? "");

    const btnSubmit = modale.querySelector("#act-btn-enregistrer");
    if (btnSubmit) {
      btnSubmit.innerHTML = `<i class="fas fa-floppy-disk"></i> ${echap(idEditionCourante ? tAct("btn_mettre_a_jour") : tAct("btn_enregistrer"))}`;
    }

    modale.style.display = "flex";
  }


  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("#modale-fermer, [data-fermer-modale], .btn-fermer-modale");
    if (closeBtn) {
      if (typeof FenetreModale !== "undefined" && typeof FenetreModale.fermer === "function") {
        try { FenetreModale.fermer(); } catch (_) {}
      }
      const bd = document.getElementById("modale-backdrop");
      if (bd) {
        bd.classList.add("hidden");
        bd.style.display = "";
      }
    }
  });

  function fermerFormulaireModal() {
    const modale = conteneurCourant?.querySelector("#act-modale-formulaire");
    if (modale) modale.style.display = "none";
    idEditionCourante = null;
  }

  function peutTelechargerDetailsWord() {
    if (typeof Permissions !== "undefined") {
      if (typeof Permissions.peutExporterWordActivite === "function") {
        return Boolean(Permissions.peutExporterWordActivite());
      }
      if (typeof Permissions.aPermission === "function") {
        return Boolean(
          Permissions.aPermission("activites.export_word") ||
          Permissions.aPermission("activites.exporter") ||
          Permissions.aPermission("activites.voir")
        );
      }
      if (typeof Permissions.peutVoir === "function") {
        return Boolean(Permissions.peutVoir("activites"));
      }
    }
    return true;
  }

  function telechargerDetailsActiviteWord(act) {
    if (!act || !peutTelechargerDetailsWord()) return;
    const nomEnc = (act.encadreur_prenom || act.encadreur_nom)
      ? `${act.encadreur_prenom || ""} ${act.encadreur_nom || ""}`.trim()
      : (act.nom_encadreur || "—");
    const ref = act.reference_activite || `ACT-${act.id_activite ?? act.id ?? "DETAIL"}`;
    const progression = obtenirAvancement(act);
    const statutLib = libelleStatut(normaliserStatut(act));
    const prioriteLib = libellePriorite(normaliserPriorite(act));
    const typeLib = libelleType(normaliserType(act));
    const dateDebut = formaterDate(act.date_debut || act.date_activite || act.date_creation);
    const dateLimite = formaterDate(act.date_limite);
    const dateRealisation = formaterDate(act.date_realisation);
    const descriptionTxt = act.description || "—";
    const objectifsTxt = act.objectifs || "—";
    const instructionsTxt = act.instructions || "—";
    const resultatsTxt = act.resultats || act.rapport_contenu || "—";
    const difficultesTxt = act.difficultes || "—";
    const competencesTxt = act.competences_acquises || "—";
    const observationTxt = act.observation_encadreur || act.commentaire_encadreur || "—";

    const contenuHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>${echap(tAct("titre_voir"))} - ${echap(ref)}</title>
  <style>
    body {
      font-family: Calibri, Arial, sans-serif;
      font-size: 11pt;
      color: #0f172a;
      margin: 24px;
      line-height: 1.45;
    }
    h1 {
      font-size: 16pt;
      color: #1e3a8a;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .sous-titre {
      font-size: 10pt;
      color: #475569;
      margin-bottom: 14px;
    }
    table.fiche-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      margin-bottom: 16px;
      table-layout: fixed;
    }
    table.fiche-table th,
    table.fiche-table td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
      vertical-align: top;
      word-wrap: break-word;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }
    table.fiche-table th {
      background-color: #f1f5f9;
      color: #1e293b;
      font-weight: bold;
      width: 28%;
    }
    table.fiche-table td {
      width: 72%;
      background-color: #ffffff;
    }
    table.detail-long-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      table-layout: fixed;
    }
    table.detail-long-table th {
      background-color: #eff6ff;
      color: #1e3a8a;
      border: 1px solid #bfdbfe;
      padding: 8px 10px;
      text-align: left;
      font-weight: bold;
    }
    table.detail-long-table td {
      border: 1px solid #cbd5e1;
      padding: 10px 12px;
      text-align: left;
      vertical-align: top;
      word-wrap: break-word;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
      background-color: #ffffff;
    }
  </style>
</head>
<body>
  <h1>${echap(tAct("titre_voir"))} — ${echap(ref)}</h1>
  <div class="sous-titre">${echap(tAct("col_titre"))} : ${echap(act.titre || "—")}</div>

  <table class="fiche-table">
    <tr><th>${echap(tAct("col_reference"))}</th><td>${echap(act.reference_activite || "—")}</td></tr>
    <tr><th>${echap(tAct("col_type"))}</th><td>${echap(typeLib)}</td></tr>
    <tr><th>${echap(tAct("col_titre"))}</th><td>${echap(act.titre || "—")}</td></tr>
    <tr><th>${echap(tAct("col_statut"))}</th><td>${echap(statutLib)} (${progression}%)</td></tr>
    <tr><th>${echap(tAct("col_priorite"))}</th><td>${echap(prioriteLib)}</td></tr>
    <tr><th>${echap(tAct("lbl_periode"))}</th><td>${echap(act.periode || "—")}</td></tr>
    <tr><th>${echap(tAct("col_stage"))}</th><td>${echap(refStageAct(act))}</td></tr>
    <tr><th>${echap(tAct("col_stagiaire"))}</th><td>${echap(nomStagiaireAct(act))}</td></tr>
    <tr><th>${echap(tAct("lbl_encadreur"))}</th><td>${echap(nomEnc)}</td></tr>
    <tr><th>${echap(tAct("lbl_date_debut"))}</th><td>${echap(dateDebut)}</td></tr>
    <tr><th>${echap(tAct("lbl_date_limite"))}</th><td>${echap(dateLimite)}</td></tr>
    <tr><th>${echap(tAct("lbl_date_realisation"))}</th><td>${echap(dateRealisation)}</td></tr>
  </table>

  <table class="detail-long-table">
    <tr><th>${echap(tAct("lbl_description"))}</th></tr>
    <tr><td>${echap(descriptionTxt)}</td></tr>
    <tr><th>${echap(tAct("lbl_objectifs"))}</th></tr>
    <tr><td>${echap(objectifsTxt)}</td></tr>
    <tr><th>${echap(tAct("lbl_instructions"))}</th></tr>
    <tr><td>${echap(instructionsTxt)}</td></tr>
    <tr><th>${echap(tAct("lbl_resultats"))}</th></tr>
    <tr><td>${echap(resultatsTxt)}</td></tr>
    <tr><th>${echap(tAct("lbl_difficultes"))}</th></tr>
    <tr><td>${echap(difficultesTxt)}</td></tr>
    <tr><th>${echap(tAct("lbl_competences"))}</th></tr>
    <tr><td>${echap(competencesTxt)}</td></tr>
    <tr><th>${echap(tAct("lbl_observation"))}</th></tr>
    <tr><td>${echap(observationTxt)}</td></tr>
  </table>
</body>
</html>`;

    const blob = new Blob(["\ufeff", contenuHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = `details_activite_${String(ref).replace(/[^a-zA-Z0-9_-]/g, "_")}.doc`;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function ouvrirDetailsModal(act) {
    if (!act) return;
    const autoriseWord = peutTelechargerDetailsWord();
    const nomEnc = (act.encadreur_prenom || act.encadreur_nom)
      ? `${act.encadreur_prenom || ""} ${act.encadreur_nom || ""}`.trim()
      : (act.nom_encadreur || "—");

    const html = `
      <div id="modal-details-activite-complet" style="width:100%;max-width:100%;max-height:72vh;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;padding-right:4px;">
        ${autoriseWord ? `
        <div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
          <button type="button" id="btn-telecharger-detail-word" style="display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:8px;border:none;background:#1d4ed8;color:#ffffff;font-size:12.5px;font-weight:600;cursor:pointer;">
            <i class="fas fa-file-word"></i>
            <span>Word (.doc)</span>
          </button>
        </div>` : ""}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px 16px;font-size:13px;color:#1e293b;line-height:1.45;overflow:visible;">
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_reference"))} :</strong> ${echap(act.reference_activite || "—")}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_type"))} :</strong> ${echap(libelleType(normaliserType(act)))}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_titre"))} :</strong> ${echap(act.titre || "—")}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_statut"))} :</strong> ${echap(libelleStatut(normaliserStatut(act)))} (${obtenirAvancement(act)}%)</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_priorite"))} :</strong> ${echap(libellePriorite(normaliserPriorite(act)))}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("lbl_periode"))} :</strong> ${echap(act.periode || "—")}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_stage"))} :</strong> ${echap(refStageAct(act))}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("col_stagiaire"))} :</strong> ${echap(nomStagiaireAct(act))}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("lbl_encadreur"))} :</strong> ${echap(nomEnc)}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("lbl_date_debut"))} :</strong> ${echap(formaterDate(act.date_debut || act.date_activite || act.date_creation))}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("lbl_date_limite"))} :</strong> ${echap(formaterDate(act.date_limite))}</div>
          <div style="min-width:0;word-break:break-word;overflow-wrap:anywhere;"><strong>${echap(tAct("lbl_date_realisation"))} :</strong> ${echap(formaterDate(act.date_realisation))}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;"><strong>${echap(tAct("lbl_description"))} :</strong><br/>${echap(act.description || "—")}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;background:#f8fafc;padding:8px 10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>${echap(tAct("lbl_objectifs"))} :</strong><br/>${echap(act.objectifs || "—")}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;"><strong>${echap(tAct("lbl_instructions"))} :</strong><br/>${echap(act.instructions || "—")}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;"><strong>${echap(tAct("lbl_resultats"))} :</strong><br/>${echap(act.resultats || act.rapport_contenu || "—")}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;"><strong>${echap(tAct("lbl_difficultes"))} :</strong><br/>${echap(act.difficultes || "—")}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;"><strong>${echap(tAct("lbl_competences"))} :</strong><br/>${echap(act.competences_acquises || "—")}</div>
          <div style="grid-column:1 / -1;min-width:0;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;background:#fffbeb;padding:8px 10px;border-radius:8px;border:1px solid #fde68a;"><strong>${echap(tAct("lbl_observation"))} :</strong><br/>${echap(act.observation_encadreur || act.commentaire_encadreur || "—")}</div>
        </div>
      </div>
    `;

    if (typeof FenetreModale !== "undefined" && typeof FenetreModale.ouvrir === "function") {
      FenetreModale.ouvrir(tAct("titre_voir"), html);
      setTimeout(() => {
        const cont = document.getElementById("modal-details-activite-complet");
        if (cont) {
          cont.style.maxHeight = "72vh";
          cont.style.overflowY = "auto";
          cont.style.overflowX = "hidden";
          cont.style.paddingRight = "4px";
          let parent = cont.parentElement;
          for (let i = 0; i < 4 && parent; i++) {
            parent.style.overflowX = "hidden";
            const style = window.getComputedStyle(parent);
            if (style.position === "fixed" || parent.classList.contains("modal") || parent.id?.includes("modal")) {
              parent.style.maxHeight = "90vh";
              parent.style.overflowY = "auto";
            }
            parent = parent.parentElement;
          }
          const closeBtn = document.querySelector(".modal-close, .close, [data-dismiss='modal'], button[aria-label='Close'], button[aria-label='Fermer']");
          if (closeBtn) {
            closeBtn.style.visibility = "visible";
            closeBtn.style.opacity = "1";
            closeBtn.style.zIndex = "50";
          }
        }
        if (autoriseWord) {
          const btnWord = document.getElementById("btn-telecharger-detail-word");
          if (btnWord) {
            btnWord.addEventListener("click", () => telechargerDetailsActiviteWord(act));
          }
        }
      }, 0);
    }
  }
  function exporterCsv() {
    const lignes = activitesFiltrees();
    const entetes = [
      tAct("col_reference"),
      tAct("col_stagiaire"),
      tAct("col_stage"),
      tAct("col_type"),
      tAct("col_titre"),
      tAct("col_priorite"),
      tAct("col_avancement"),
      tAct("col_date_debut"),
      tAct("col_date_limite"),
      tAct("col_statut")
    ];
    const rows = lignes.map((a, i) => [
      a.reference_activite || `ACT-${String(a.id_activite || i + 1).padStart(3, "0")}`,
      nomStagiaireAct(a),
      refStageAct(a),
      libelleType(normaliserType(a)),
      a.titre || "",
      libellePriorite(normaliserPriorite(a)),
      `${obtenirAvancement(a)}%`,
      formaterDate(a.date_debut || a.date_activite),
      formaterDate(a.date_limite),
      libelleStatut(normaliserStatut(a))
    ]);
    const csv = [entetes, ...rows]
      .map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "activites.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function imprimerPdf() {
    window.print();
  }

  function synchroniserLangueActivites() {
    if (!conteneurCourant || !document.body?.contains(conteneurCourant)) return;
    const r = conteneurCourant;
    const setTxt = (sel, txt) => {
      const el = r.querySelector(sel);
      if (el && el.textContent !== txt) el.textContent = txt;
    };
    const setPh = (sel, txt) => {
      const el = r.querySelector(sel);
      if (el && el.placeholder !== txt) el.placeholder = txt;
    };

    setTxt("#act-titre-banniere", tAct("titre_page"));
    setTxt("#act-sous-titre-banniere", tAct("sous_titre_page"));
    setTxt("#act-txt-btn-nouveau", tAct("nouvelle_activite"));

    setTxt("#act-lbl-kpi-total", tAct("kpi_total"));
    setTxt("#act-lbl-kpi-terminees", tAct("kpi_terminees"));
    setTxt("#act-lbl-kpi-en-cours", tAct("kpi_en_cours"));
    setTxt("#act-lbl-kpi-en-attente", tAct("kpi_en_attente"));
    setTxt("#act-lbl-kpi-a-faire", tAct("kpi_a_faire"));

    setTxt("#act-liste-titre", tAct("liste_titre"));
    setTxt("#act-txt-btn-csv", tAct("export_csv"));
    setTxt("#act-txt-btn-pdf", tAct("imprimer_pdf"));
    setPh("#act-recherche", tAct("recherche_placeholder"));

    const selStage = r.querySelector("#act-filtre-stage");
    if (selStage && selStage.options[0]) selStage.options[0].textContent = tAct("tous_stages");

    const selStag = r.querySelector("#act-filtre-stagiaire");
    if (selStag && selStag.options[0]) selStag.options[0].textContent = tAct("tous_stagiaires");

    const selStat = r.querySelector("#act-filtre-statut");
    if (selStat) {
      for (const opt of selStat.options) {
        opt.textContent = opt.value === "" ? tAct("tous_statuts") : libelleStatut(opt.value);
      }
    }

    const selPrio = r.querySelector("#act-filtre-priorite");
    if (selPrio) {
      for (const opt of selPrio.options) {
        opt.textContent = opt.value === "" ? tAct("toutes_priorites") : libellePriorite(opt.value);
      }
    }

    setTxt("#act-btn-reset-filtres", tAct("reinitialiser"));
    setTxt("#act-form-titre", idEditionCourante ? tAct("form_editer_titre") : tAct("form_ajouter_titre"));
    setTxt("#act-txt-btn-aide", tAct("aide_btn"));
    setTxt("#act-encart-aide", tAct("aide_texte"));

    const labelsMap = {
      "#act-stage": "lbl_stage",
      "#act-stagiaire": "lbl_stagiaire",
      "#act-encadreur": "lbl_encadreur",
      "#act-type": "lbl_type",
      "#act-titre": "lbl_titre",
      "#act-priorite": "lbl_priorite",
      "#act-periode": "lbl_periode",
      "#act-statut": "lbl_statut",
      "#act-description": "lbl_description",
      "#act-objectifs": "lbl_objectifs",
      "#act-instructions": "lbl_instructions",
      "#act-date-debut": "lbl_date_debut",
      "#act-date-limite": "lbl_date_limite",
      "#act-date-realisation": "lbl_date_realisation",
      "#act-avancement": "lbl_avancement",
      "#act-resultats": "lbl_resultats",
      "#act-difficultes": "lbl_difficultes",
      "#act-competences": "lbl_competences",
      "#act-observation": "lbl_observation"
    };
    for (const [inpSel, cle] of Object.entries(labelsMap)) {
      const inp = r.querySelector(inpSel);
      const lbl = inp?.closest("div")?.querySelector("label");
      if (lbl) lbl.textContent = tAct(cle);
    }

    setPh("#act-titre", tAct("ph_titre"));
    setPh("#act-description", tAct("ph_description"));
    setPh("#act-objectifs", tAct("ph_objectifs"));
    setPh("#act-instructions", tAct("ph_instructions"));
    setPh("#act-resultats", tAct("ph_resultats"));
    setPh("#act-difficultes", tAct("ph_difficultes"));
    setPh("#act-competences", tAct("ph_competences"));
    setPh("#act-observation", tAct("ph_observation"));

    const selTypeForm = r.querySelector("#act-type");
    if (selTypeForm) for (const opt of selTypeForm.options) opt.textContent = libelleType(opt.value);

    const selPrioForm = r.querySelector("#act-priorite");
    if (selPrioForm) for (const opt of selPrioForm.options) opt.textContent = libellePriorite(opt.value);

    const selPeriodeForm = r.querySelector("#act-periode");
    if (selPeriodeForm) for (const opt of selPeriodeForm.options) opt.textContent = libellePeriode(opt.value);

    const selStatutForm = r.querySelector("#act-statut");
    if (selStatutForm) for (const opt of selStatutForm.options) opt.textContent = libelleStatut(opt.value);

    setTxt("#act-txt-btn-abandonner", tAct("btn_abandonner"));
    const btnEnreg = r.querySelector("#act-btn-enregistrer");
    if (btnEnreg) {
      btnEnreg.innerHTML = `<i class="fas fa-floppy-disk"></i> ${echap(idEditionCourante ? tAct("btn_mettre_a_jour") : tAct("btn_enregistrer"))}`;
    }

    rendreTableau();
  }

  async function rendre(conteneur) {
    conteneurCourant = conteneur;
    const optsTypeForm = TYPES_ACT.map((t) => `<option value="${echap(t)}">${echap(libelleType(t))}</option>`).join("");
    const optsPrioForm = PRIORITES_ACT.map((p) => `<option value="${echap(p)}">${echap(libellePriorite(p))}</option>`).join("");
    const optsPeriodeForm = PERIODES_ACT.map((per) => `<option value="${echap(per)}">${echap(libellePeriode(per))}</option>`).join("");
    const optsStatutForm = STATUTS_ACT.map((s) => `<option value="${echap(s)}">${echap(libelleStatut(s))}</option>`).join("");

    conteneur.innerHTML = `
      <div style="display:grid;gap:18px;font-family:'Inter',system-ui,sans-serif;">
        <div style="border-radius:14px;padding:18px 24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;background:linear-gradient(90deg,rgba(23,98,219,0.95) 0%,rgba(37,117,252,0.85) 60%,rgba(14,165,233,0.75) 100%);box-shadow:0 8px 24px rgba(29,110,242,0.16);">
          <div style="display:flex;align-items:center;gap:16px;">
            <div style="width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,0.22);display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;border:2px solid rgba(255,255,255,0.4);"><i class="fas fa-list-check"></i></div>
            <div>
              <h2 id="act-titre-banniere" style="margin:0;color:#fff;font-size:24px;font-weight:800;">${echap(tAct("titre_page"))}</h2>
              <p id="act-sous-titre-banniere" style="margin:3px 0 0;color:rgba(255,255,255,0.92);font-size:13.5px;">${echap(tAct("sous_titre_page"))}</p>
            </div>
          </div>
          <button type="button" id="act-btn-nouveau" style="padding:9px 16px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);background:#ffffff;color:#1d4ed8;font-weight:700;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
            <i class="fas fa-plus"></i> <span id="act-txt-btn-nouveau">${echap(tAct("nouvelle_activite"))}</span>
          </button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;">
          <div style="background:#eef4ff;border:1px solid #dbeafe;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#dbeafe;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:18px;"><i class="fas fa-list-check"></i></div>
            <div><div id="act-kpi-total" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div><div id="act-lbl-kpi-total" style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAct("kpi_total"))}</div></div>
          </div>
          <div style="background:#ecfdf5;border:1px solid #d1fae5;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#d1fae5;color:#16a34a;display:flex;align-items:center;justify-content:center;font-size:18px;"><i class="fas fa-circle-check"></i></div>
            <div><div id="act-kpi-terminees" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div><div id="act-lbl-kpi-terminees" style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAct("kpi_terminees"))}</div></div>
          </div>
          <div style="background:#fff7ed;border:1px solid #ffedd5;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#ffedd5;color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:18px;"><i class="fas fa-clock"></i></div>
            <div><div id="act-kpi-en-cours" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div><div id="act-lbl-kpi-en-cours" style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAct("kpi_en_cours"))}</div></div>
          </div>
          <div style="background:#f5f3ff;border:1px solid #ede9fe;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#ede9fe;color:#7c3aed;display:flex;align-items:center;justify-content:center;font-size:18px;"><i class="fas fa-hourglass-half"></i></div>
            <div><div id="act-kpi-en-attente" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div><div id="act-lbl-kpi-en-attente" style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAct("kpi_en_attente"))}</div></div>
          </div>
          <div style="background:#fef2f2;border:1px solid #fee2e2;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:10px;background:#fee2e2;color:#dc2626;display:flex;align-items:center;justify-content:center;font-size:18px;"><i class="fas fa-circle-exclamation"></i></div>
            <div><div id="act-kpi-a-faire" style="font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;">0</div><div id="act-lbl-kpi-a-faire" style="font-size:12px;color:#475569;font-weight:500;margin-top:2px;">${echap(tAct("kpi_a_faire"))}</div></div>
          </div>
        </div>

        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;display:grid;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:#0f172a;">
              <i class="fas fa-list-ul" style="color:#1d6ef2;"></i><span id="act-liste-titre">${echap(tAct("liste_titre"))}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <button type="button" id="act-btn-csv" style="padding:7px 12px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;"><i class="fas fa-file-excel"></i> <span id="act-txt-btn-csv">${echap(tAct("export_csv"))}</span></button>
              <button type="button" id="act-btn-pdf" style="padding:7px 12px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;"><i class="fas fa-file-pdf"></i> <span id="act-txt-btn-pdf">${echap(tAct("imprimer_pdf"))}</span></button>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
            <input id="act-recherche" type="search" value="${echap(filtreRecherche)}" placeholder="${echap(tAct("recherche_placeholder"))}" style="flex:1;min-width:200px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />
            <select id="act-filtre-stage" style="padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optionsStageHtml(filtreStage)}</select>
            <select id="act-filtre-stagiaire" style="padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optionsStagiaireHtml(filtreStagiaire)}</select>
            <select id="act-filtre-statut" style="padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">
              <option value="">${echap(tAct("tous_statuts"))}</option>
              ${STATUTS_ACT.map((s) => `<option value="${echap(s)}" ${filtreStatut === s ? "selected" : ""}>${echap(libelleStatut(s))}</option>`).join("")}
            </select>
            <select id="act-filtre-priorite" style="padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">
              <option value="">${echap(tAct("toutes_priorites"))}</option>
              ${PRIORITES_ACT.map((p) => `<option value="${echap(p)}" ${filtrePriorite === p ? "selected" : ""}>${echap(libellePriorite(p))}</option>`).join("")}
            </select>
            <button type="button" id="act-btn-reset-filtres" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:13px;font-weight:600;cursor:pointer;">${echap(tAct("reinitialiser"))}</button>
          </div>

          <div id="act-zone-tableau"></div>
        </div>

        <div id="act-modale-formulaire" style="display:none;position:fixed;inset:0;z-index:2000;background:rgba(15,23,42,0.45);backdrop-filter:blur(2px);align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
          <div style="width:100%;max-width:980px;max-height:90vh;overflow-y:auto;background:#ffffff;border:1px solid #dbeafe;border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(15,23,42,0.3);margin:auto;display:grid;gap:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">
              <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:#1d4ed8;">
                <i class="fas fa-square-plus"></i><span id="act-form-titre">${echap(tAct("form_ajouter_titre"))}</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <button type="button" id="act-btn-aide" style="padding:5px 10px;border-radius:999px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:600;cursor:pointer;">
                  <i class="fas fa-circle-question"></i> <span id="act-txt-btn-aide">${echap(tAct("aide_btn"))}</span>
                </button>
                <button type="button" id="act-btn-fermer-croix" aria-label="Fermer" style="width:30px;height:30px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:16px;font-weight:700;cursor:pointer;">&times;</button>
              </div>
            </div>

            <div id="act-encart-aide" style="display:none;padding:10px 12px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd;color:#0369a1;font-size:12.5px;">${echap(tAct("aide_texte"))}</div>

            <form id="act-form" style="display:grid;gap:14px;">
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;">
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_stage"))} *</label><select id="act-stage" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optionsStageHtml()}</select></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_stagiaire"))} *</label><select id="act-stagiaire" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optionsStagiaireHtml()}</select></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_encadreur"))}</label><select id="act-encadreur" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optionsEncadreurHtml()}</select></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_type"))} *</label><select id="act-type" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optsTypeForm}</select></div>
              </div>

              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_titre"))} *</label><input id="act-titre" type="text" required placeholder="${echap(tAct("ph_titre"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_priorite"))} *</label><select id="act-priorite" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optsPrioForm}</select></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_periode"))} *</label><select id="act-periode" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optsPeriodeForm}</select></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_statut"))} *</label><select id="act-statut" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">${optsStatutForm}</select></div>
              </div>

              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_description"))}</label><textarea id="act-description" rows="2" placeholder="${echap(tAct("ph_description"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_objectifs"))}</label><textarea id="act-objectifs" rows="2" placeholder="${echap(tAct("ph_objectifs"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_instructions"))}</label><textarea id="act-instructions" rows="2" placeholder="${echap(tAct("ph_instructions"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
              </div>

              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;">
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_date_debut"))} *</label><input id="act-date-debut" type="date" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_date_limite"))}</label><input id="act-date-limite" type="date" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_date_realisation"))}</label><input id="act-date-realisation" type="date" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_avancement"))} *</label><input id="act-avancement" type="number" min="0" max="100" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></div>
              </div>

              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_resultats"))}</label><textarea id="act-resultats" rows="2" placeholder="${echap(tAct("ph_resultats"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_difficultes"))}</label><textarea id="act-difficultes" rows="2" placeholder="${echap(tAct("ph_difficultes"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_competences"))}</label><textarea id="act-competences" rows="2" placeholder="${echap(tAct("ph_competences"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
                <div><label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">${echap(tAct("lbl_observation"))}</label><textarea id="act-observation" rows="2" placeholder="${echap(tAct("ph_observation"))}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;"></textarea></div>
              </div>

              <div style="display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-top:6px;">
                <button type="button" id="act-btn-abandonner" style="padding:9px 16px;border-radius:8px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                  <i class="fas fa-xmark"></i> <span id="act-txt-btn-abandonner">${echap(tAct("btn_abandonner"))}</span>
                </button>
                <button type="submit" id="act-btn-enregistrer" style="padding:9px 18px;border-radius:8px;border:none;background:#1d6ef2;color:#ffffff;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                  <i class="fas fa-floppy-disk"></i> ${echap(tAct("btn_enregistrer"))}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    mettreAJourKpi();
    rendreTableau();

    conteneur.querySelector("#act-btn-nouveau")?.addEventListener("click", () => ouvrirFormulaireModal(null));
    conteneur.querySelector("#act-btn-abandonner")?.addEventListener("click", fermerFormulaireModal);
    conteneur.querySelector("#act-btn-fermer-croix")?.addEventListener("click", fermerFormulaireModal);
    document.getElementById("modale-fermer")?.addEventListener("click", fermerModaleOuDetailAct);
    conteneur.querySelector("#act-modale-formulaire")?.addEventListener("click", (e) => {
      if (e.target === e.currentTarget) fermerFormulaireModal();
    });

    conteneur.querySelector("#act-btn-aide")?.addEventListener("click", () => {
      const enc = conteneur.querySelector("#act-encart-aide");
      if (enc) enc.style.display = enc.style.display === "none" ? "block" : "none";
    });

    conteneur.querySelector("#act-btn-csv")?.addEventListener("click", exporterCsv);
    conteneur.querySelector("#act-btn-pdf")?.addEventListener("click", imprimerPdf);

    conteneur.querySelector("#act-recherche")?.addEventListener("input", (e) => {
      filtreRecherche = String(e.target.value || "").trim().toLowerCase();
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#act-filtre-stage")?.addEventListener("change", (e) => {
      filtreStage = e.target.value;
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#act-filtre-stagiaire")?.addEventListener("change", (e) => {
      filtreStagiaire = e.target.value;
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#act-filtre-statut")?.addEventListener("change", (e) => {
      filtreStatut = e.target.value;
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#act-filtre-priorite")?.addEventListener("change", (e) => {
      filtrePriorite = e.target.value;
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#act-btn-reset-filtres")?.addEventListener("click", () => {
      filtreRecherche = "";
      filtreStage = "";
      filtreStagiaire = "";
      filtreStatut = "";
      filtrePriorite = "";
      pageCourante = 1;
      const inp = conteneur.querySelector("#act-recherche");
      if (inp) inp.value = "";
      for (const id of ["#act-filtre-stage", "#act-filtre-stagiaire", "#act-filtre-statut", "#act-filtre-priorite"]) {
        const el = conteneur.querySelector(id);
        if (el) el.value = "";
      }
      rendreTableau();
    });

    conteneur.querySelector("#act-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const g = (id) => conteneur.querySelector(id)?.value ?? "";
        const typeVal = g("#act-type") || "activite";
        const avancementVal = Math.max(0, Math.min(100, Number(g("#act-avancement") || 0)));
        const dateDebutVal = g("#act-date-debut") || dateIsoAujourdHui();

        const payload = {
          id_stage: Number(g("#act-stage")),
          id_stagiaire: g("#act-stagiaire") ? Number(g("#act-stagiaire")) : undefined,
          id_encadreur: g("#act-encadreur") ? Number(g("#act-encadreur")) : null,
          type_enregistrement: typeVal,
          type_activite: typeVal,
          titre: g("#act-titre").trim(),
          priorite: (g("#act-priorite") === "moyenne" ? "normale" : (g("#act-priorite") === "urgente" ? "haute" : (g("#act-priorite") || "normale"))),
          periode: g("#act-periode") || "ponctuelle",
          statut: (g("#act-statut") === "a_faire" ? "planifiee" : (g("#act-statut") === "en_attente" ? "soumise" : (g("#act-statut") === "a_corriger" ? "a_revoir" : (g("#act-statut") || "en_cours")))),
          description: g("#act-description").trim() || null,
          objectifs: g("#act-objectifs").trim() || null,
          instructions: g("#act-instructions").trim() || null,
          date_debut: dateDebutVal,
          date_activite: dateDebutVal,
          date_limite: g("#act-date-limite") || null,
          date_realisation: g("#act-date-realisation") || null,
          avancement: avancementVal,
          progression: avancementVal,
          resultats: g("#act-resultats").trim() || null,
          rapport_contenu: g("#act-resultats").trim() || null,
          difficultes: g("#act-difficultes").trim() || null,
          competences_acquises: g("#act-competences").trim() || null,
          observation_encadreur: g("#act-observation").trim() || null,
          commentaire_encadreur: g("#act-observation").trim() || null
        };

        if (!payload.id_stage || !payload.titre) {
          throw new Error("Stage et titre obligatoires.");
        }

        if (idEditionCourante) {
          const payloadPropre = Object.fromEntries(
    Object.entries(payload || {}).filter(([, v]) => v !== "" && v !== undefined)
  );
  const repMod = await ApiClient.requete(`/activites/${idEditionCourante}`, { methode: "PUT", corps: payloadPropre });
          const objMod = repMod?.donnees || repMod?.activite || repMod?.data || null;
          if (Array.isArray(cacheActivites)) {
            cacheActivites = cacheActivites.map((item) => {
              const idItem = String(item?.id_activite ?? item?.id ?? "");
              if (idItem !== String(idEditionCourante)) return item;
              return Object.assign({}, item, payloadPropre, (objMod && typeof objMod === "object" ? objMod : {}));
            });
          }
          Alertes?.afficher?.(tAct("msg_modifie"), "succes");
        } else {
          await ApiClient.requete("/activites", { methode: "POST", corps: payload });
          Alertes?.afficher?.(tAct("msg_cree"), "succes");
        }

        fermerFormulaireModal();
        await chargerDonneesReference();
        mettreAJourKpi();
        rendreTableau();
      } catch (err) {
        Alertes?.afficher?.(err?.message || "Erreur lors de l'enregistrement.", "erreur");
      }
    });

    conteneur.addEventListener("click", async (e) => {
      const btnPage = e.target.closest("[data-act-page]");
      if (btnPage) {
        pageCourante = Number(btnPage.dataset.actPage) || 1;
        rendreTableau();
        return;
      }

      const btnVoir = e.target.closest("[data-act-voir]");
      if (btnVoir) {
        const act = cacheActivites.find((x) => String(x.id_activite ?? x.id) === String(btnVoir.dataset.actVoir));
        ouvrirDetailsModal(act);
        return;
      }

      const btnEdit = e.target.closest("[data-act-edit]");
      if (btnEdit) {
        const act = cacheActivites.find((x) => String(x.id_activite ?? x.id) === String(btnEdit.dataset.actEdit));
        if (act) ouvrirFormulaireModal(act);
        return;
      }

      const btnVal = e.target.closest("[data-act-valider]");
      if (btnVal) {
        const idAct = btnVal.dataset.actValider;
        try {
          await ApiClient.requete(`/activites/${idAct}/valider`, { methode: "PATCH", corps: {} }).catch(async () => {
            await ApiClient.requete(`/activites/${idAct}`, { methode: "PUT", corps: { statut: "validee", avancement: 100, progression: 100 } });
          });
          Alertes?.afficher?.(tAct("msg_valide"), "succes");
          await chargerDonneesReference();
          mettreAJourKpi();
          rendreTableau();
        } catch (err) {
          console.error("[Activites valider]", err); Alertes?.afficher?.(`${err?.message || "Erreur validation."} (PUT/PATCH /activites/${idAct})`, "erreur");
        }
        return;
      }

      const btnSuppr = e.target.closest("[data-act-suppr]");
      if (btnSuppr) {
        if (!window.confirm(tAct("confirmer_suppression"))) return;
        const idAct = btnSuppr.dataset.actSuppr;
        try {
          await ApiClient.requete(`/activites/${idAct}`, { methode: "DELETE" }).catch(async () => {
            await ApiClient.requete(`/activites/${idAct}`, { methode: "PUT", corps: { statut: "annulee" } });
          });
          Alertes?.afficher?.(tAct("msg_supprime"), "succes");
          await chargerDonneesReference();
          mettreAJourKpi();
          rendreTableau();
        } catch (err) {
          console.error("[Activites supprimer]", err); Alertes?.afficher?.(`${err?.message || "Erreur suppression."} (DELETE/PUT /activites/${idAct})`, "erreur");
        }
      }
    });
  }

  if (!window.__actLangListener) {
    window.__actLangListener = true;
    const planifierSync = () => {
      setTimeout(() => {
        if (typeof synchroniserLangueActivites === "function") {
          synchroniserLangueActivites();
        }
      }, 25);
    };
    window.addEventListener("changement-langue", planifierSync);
    window.addEventListener("languagechange", planifierSync);
    window.addEventListener("storage", (ev) => {
      if (!ev.key || /lang/i.test(ev.key)) planifierSync();
    });
  }

  async function initialiser(conteneur) {
    const cible = conteneur || document.getElementById("contenu-principal");
    if (!cible) return;
    cible.style.display = "block";
    cible.style.visibility = "visible";
    cible.style.opacity = "1";
    try {
      await chargerDonneesReference();
      await rendre(cible);
    } catch (err) {
      console.error("[PageActivites.initialiser] Erreur:", err);
      await rendre(cible);
      if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") {
        Alertes.afficher(err?.message || "Erreur de chargement des activités.", "erreur");
      }
    }
  }

  if (typeof window !== "undefined") {
    window.PageActivites = { rendre, initialiser };
  }

  return { rendre, initialiser };
})();
// === ACTIVITES : PROPRE SANS 401/403/404 ===
(() => {
  try {
    function lireCacheLocal() {
      const res = { stages: [], utilisateurs: [] };
      const cles = ["stages", "bbs_stages", "cache_stages", "utilisateurs", "bbs_utilisateurs", "users", "utilisateur_connecte", "bbs_utilisateur"];
      for (const ck of cles) {
        try {
          const brut = localStorage.getItem(ck) || sessionStorage.getItem(ck);
          if (!brut) continue;
          const parsed = JSON.parse(brut);
          if (Array.isArray(parsed)) {
            if (ck.includes("stage")) res.stages = res.stages.concat(parsed);
            else res.utilisateurs = res.utilisateurs.concat(parsed);
          } else if (parsed && typeof parsed === "object") {
            if (Array.isArray(parsed.stages)) res.stages = res.stages.concat(parsed.stages);
            if (Array.isArray(parsed.utilisateurs)) res.utilisateurs = res.utilisateurs.concat(parsed.utilisateurs);
            if (parsed.utilisateur || parsed.user) res.utilisateurs.push(parsed.utilisateur || parsed.user);
            if (parsed.role || parsed.nom || parsed.prenom || parsed.email) res.utilisateurs.push(parsed);
          }
        } catch (_) {}
      }
      return res;
    }

    function nomPersonne(u) {
      if (!u || typeof u !== "object") return "";
      const n = [u.prenom, u.nom].filter(Boolean).join(" ").trim();
      return String(n || u.nom_complet || u.nom_utilisateur || u.email || "").trim();
    }

    function libelleStage(s) {
      if (!s || typeof s !== "object") return "";
      const ref = s.reference_stage || s.reference || "";
      const titre = s.titre || s.intitule || s.sujet || s.theme || ("Stage #" + (s.id_stage ?? s.id ?? ""));
      return ref ? (ref + " - " + titre) : String(titre);
    }

    function ajouterOptionsManquantes(sel, items, getId, getLabel) {
      if (!sel || !Array.isArray(items) || items.length === 0) return;
      const existants = new Set(Array.from(sel.options).map((o) => String(o.value)));
      items.forEach((it) => {
        const id = String(getId(it) ?? "").trim();
        const lbl = String(getLabel(it) ?? "").trim();
        if (!id || !lbl || existants.has(id)) return;
        existants.add(id);
        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = lbl;
        sel.appendChild(opt);
      });
    }

    function completerDepuisCache() {
      try {
        const selStage = document.querySelector("#act-stage");
        const selEnc = document.querySelector("#act-encadreur");
        if (!selStage && !selEnc) return;
        const cache = lireCacheLocal();
        if (selStage && selStage.options.length <= 1 && cache.stages.length > 0) {
          ajouterOptionsManquantes(selStage, cache.stages, (s) => s.id_stage ?? s.id, (s) => libelleStage(s));
        }
        if (selEnc && selEnc.options.length <= 1 && cache.utilisateurs.length > 0) {
          const encs = cache.utilisateurs.filter((u) => String(u.role || "").toLowerCase() !== "stagiaire");
          ajouterOptionsManquantes(selEnc, encs, (u) => u.id_utilisateur ?? u.id, (u) => nomPersonne(u));
        }
      } catch (_) {}
    }

    document.addEventListener("click", (e) => {
      try {
        const btn = e && e.target && e.target.closest && e.target.closest("button, a");
        if (!btn) return;
        const t = (btn.textContent || "").toLowerCase();
        if (btn.id === "act-btn-nouveau" || t.includes("ajouter") || t.includes("activit")) {
          setTimeout(completerDepuisCache, 100);
        }
      } catch (_) {}
    }, true);
  } catch (_) {}
})();
// === ACTIVITES : REMPLISSAGE SELECT STAGIAIRE ===
(() => {
  try {
    let enCoursStag = false;

    function extraireListe(rep) {
      if (!rep) return [];
      if (Array.isArray(rep)) return rep;
      if (typeof rep === "object") {
        for (const k of ["donnees", "data", "utilisateurs", "users", "stagiaires", "lignes", "items"]) {
          if (Array.isArray(rep[k])) return rep[k];
        }
      }
      return [];
    }

    function nomComplet(u) {
      if (!u || typeof u !== "object") return "";
      const full = [u.prenom, u.nom].filter(Boolean).join(" ").trim();
      return String(full || u.nom_complet || u.email || "").trim();
    }

    async function synchroniserStagiaires() {
      if (enCoursStag) return;
      enCoursStag = true;
      try {
        const selStag = document.querySelector("#act-stagiaire");
        if (!selStag) return;

        let users = [];
        if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          const rep = await ApiClient.requete("/utilisateurs");
          users = extraireListe(rep);
        }

        const stagiaires = users.filter((u) => String(u.role || "").toLowerCase() === "stagiaire");
        if (stagiaires.length === 0) return;

        const valeurActuelle = selStag.value;
        const userCourant = (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function")
          ? Authentification.obtenirUtilisateur()
          : null;
        const idConnecte = userCourant && String(userCourant.role || "").toLowerCase() === "stagiaire"
          ? String(userCourant.id_utilisateur ?? userCourant.id ?? "")
          : "";

        const vus = new Set();
        const frag = document.createDocumentFragment();
        const opt0 = document.createElement("option");
        opt0.value = "";
        opt0.textContent = "-- Sélectionner un stagiaire --";
        frag.appendChild(opt0);

        stagiaires.forEach((st) => {
          const id = String(st.id_utilisateur ?? st.id ?? "").trim();
          const nom = nomComplet(st);
          if (!id || !nom || vus.has(id)) return;
          vus.add(id);
          const opt = document.createElement("option");
          opt.value = id;
          opt.textContent = nom;
          frag.appendChild(opt);
        });

        if (frag.children.length > 1) {
          selStag.innerHTML = "";
          selStag.appendChild(frag);
          if (valeurActuelle && vus.has(valeurActuelle)) selStag.value = valeurActuelle;
          else if (idConnecte && vus.has(idConnecte)) selStag.value = idConnecte;
        }
      } catch (_) {} finally {
        enCoursStag = false;
      }
    }

    document.addEventListener("click", (e) => {
      try {
        const btn = e && e.target && e.target.closest && e.target.closest("button, a");
        if (!btn) return;
        const t = (btn.textContent || "").toLowerCase();
        if (btn.id === "act-btn-nouveau" || t.includes("ajouter") || t.includes("activit")) {
          setTimeout(synchroniserStagiaires, 120);
          setTimeout(synchroniserStagiaires, 400);
        }
      } catch (_) {}
    }, true);
  } catch (_) {}
})();
