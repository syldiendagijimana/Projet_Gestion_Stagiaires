const PageMouvements = (() => {
  const TYPES_MOUVEMENT = [
    "affectation_initiale",
    "changement_service",
    "changement_encadreur",
    "transfert_temporaire",
    "transfert_definitif",
    "deplacement_temporaire",
    "suspension",
    "reprise",
    "prolongation",
    "fin_anticipee",
    "fin_normale",
    "annulation_affectation"
  ];

  const STATUTS_MOUVEMENT = [
    "propose",
    "en_attente_validation",
    "valide",
    "refuse",
    "annule"
  ];

  const DICT_MVT = {
    fr: {
      titre_page: "Mouvements",
      sous_titre_page: "Suivi des mouvements, mutations, prolongations et changements de situation des stagiaires",
      kpi_total: "Total mouvements",
      kpi_valides: "Validés",
      kpi_attente: "En attente",
      kpi_refuses: "Refusés",
      kpi_en_cours: "En cours / Proposés",
      liste_titre:        "Liste des mouvements",
      recherche_placeholder: "Rechercher référence, stagiaire, stage, motif...",
      tous_types: "Tous les types",
      tous_statuts: "Tous les statuts",
      reinitialiser: "Réinitialiser",
      nouveau_mouvement: "Nouveau mouvement",
      modifier_mouvement: "Modifier le mouvement",
      export_csv: "Exporter CSV",
      imprimer_pdf: "Imprimer / PDF",
      col_num: "#",
      col_reference: "Référence",
      col_stagiaire: "Stagiaire",
      col_stage: "Stage",
      col_type: "Type de mouvement",
      col_service: "Service (Anc. → Nv.)",
      col_encadreur: "Encadreur (Anc. → Nv.)",
      col_date_mvt: "Date mvt",
      col_date_effet: "Date effet",
      col_statut: "Statut",
      col_actions: "Actions",
      aucun_mouvement: "Aucun mouvement trouvé.",
      pagination_zero: "Affichage de 0 mouvement",
      pagination_info: "Affichage de {debut} à {fin} sur {total} mouvements",
      form_ajouter_titre: "Ajouter un mouvement",
      form_editer_titre: "Modification du mouvement",
      aide_btn: "Aide",
      aide_texte: "Renseignez les champs obligatoires (*). Les champs de service ou d'encadreur s'adaptent au type de mouvement choisi.",
      lbl_id_mouvement: "ID Mouvement",
      lbl_reference: "Référence",
      lbl_stage: "Stage",
      lbl_stagiaire: "Stagiaire",
      lbl_affectation: "Affectation liée",
      lbl_type: "Type de mouvement",
      lbl_ancien_service: "Ancien service",
      lbl_nouveau_service: "Nouveau service",
      lbl_ancien_encadreur: "Ancien encadreur",
      lbl_nouvel_encadreur: "Nouvel encadreur",
      lbl_date_mouvement: "Date mouvement",
      lbl_date_effet: "Date effet",
      lbl_nouvelle_date_fin: "Nouvelle date fin",
      lbl_motif: "Motif",
      lbl_description: "Description",
      lbl_statut: "Statut",
      lbl_demande_par: "Demandé par",
      lbl_valide_par: "Validé par",
      lbl_date_validation: "Date validation",
      lbl_observation: "Observation",
      lbl_date_creation: "Date création",
      ph_reference: "Ex. MVT-2026-006",
      ph_motif: "Motif du mouvement...",
      ph_description: "Description détaillée du mouvement...",
      ph_observation: "Observations éventuelles...",
      choisir_stage: "Sélectionner un stage",
      choisir_stagiaire: "Sélectionner un stagiaire",
      choisir_affectation: "Aucune / Auto",
      choisir_service: "Sélectionner un service",
      choisir_encadreur: "Sélectionner un encadreur",
      choisir_utilisateur: "Sélectionner un utilisateur",
      btn_enregistrer: "Enregistrer",
      btn_mettre_a_jour: "Mettre à jour",
      btn_annuler_edition: "Annuler l'édition",
      btn_generer_ref: "Générer réf.",
      btn_inverser_srv: "Inverser services",
      btn_inverser_enc: "Inverser encadreurs",
      titre_voir: "Voir détails",
      titre_modifier: "Modifier",
      titre_valider: "Valider",
      titre_refuser: "Refuser",
      titre_supprimer: "Supprimer",
      type_affectation_initiale: "Affectation initiale",
      type_changement_service: "Changement de service",
      type_changement_encadreur: "Changement d'encadreur",
      type_transfert_temporaire: "Transfert temporaire",
      type_transfert_definitif: "Transfert définitif",
      type_deplacement_temporaire: "Déplacement temporaire",
      type_suspension: "Suspension",
      type_reprise: "Reprise",
      type_prolongation: "Prolongation",
      type_fin_anticipee: "Fin anticipée",
      type_fin_normale: "Fin normale",
      type_annulation_affectation: "Annulation d'affectation",
      statut_propose: "Proposé",
      statut_en_attente_validation: "En attente",
      statut_valide: "Validé",
      statut_refuse: "Refusé",
      statut_annule: "Annulé",
      msg_enregistre: "Mouvement enregistré avec succès.",
      msg_mis_a_jour: "Mouvement mis à jour avec succès.",
      msg_valide: "Mouvement validé.",
      msg_refuse: "Mouvement refusé.",
      msg_supprime: "Mouvement supprimé.",
      msg_obligatoires: "Veuillez renseigner tous les champs obligatoires (*).",
      confirm_supprimer: "Confirmer la suppression de ce mouvement ?",
      prompt_refus: "Motif du refus :"
    },
    en: {
      titre_page: "Movements",
      sous_titre_page: "Tracking intern movements, transfers, extensions, and status changes",
      kpi_total: "Total movements",
      kpi_valides: "Approved",
      kpi_attente: "Pending",
      kpi_refuses: "Rejected",
      kpi_en_cours: "Proposed / Active",
      liste_titre: "Movements list",
      recherche_placeholder: "Search reference, intern, internship, reason...",
      tous_types: "All types",
      tous_statuts: "All statuses",
      reinitialiser: "Reset",
      nouveau_mouvement: "New movement",
      modifier_mouvement: "Edit movement",
      export_csv: "Export CSV",
      imprimer_pdf: "Print / PDF",
      col_num: "#",
      col_reference: "Reference",
      col_stagiaire: "Intern",
      col_stage: "Internship",
      col_type: "Movement type",
      col_service: "Department (Old → New)",
      col_encadreur: "Supervisor (Old → New)",
      col_date_mvt: "Mvt date",
      col_date_effet: "Effective date",
      col_statut: "Status",
      col_actions: "Actions",
      aucun_mouvement: "No movement found.",
      pagination_zero: "Showing 0 movements",
      pagination_info: "Showing {debut} to {fin} of {total} movements",
      form_ajouter_titre: "Add a movement",
      form_editer_titre: "Edit movement",
      aide_btn: "Help",
      aide_texte: "Fill in required fields (*). Department and supervisor fields adapt to the selected movement type.",
      lbl_id_mouvement: "Movement ID",
      lbl_reference: "Reference",
      lbl_stage: "Internship",
      lbl_stagiaire: "Intern",
      lbl_affectation: "Linked assignment",
      lbl_type: "Movement type",
      lbl_ancien_service: "Previous department",
      lbl_nouveau_service: "New department",
      lbl_ancien_encadreur: "Previous supervisor",
      lbl_nouvel_encadreur: "New supervisor",
      lbl_date_mouvement: "Movement date",
      lbl_date_effet: "Effective date",
      lbl_nouvelle_date_fin: "New end date",
      lbl_motif: "Reason",
      lbl_description: "Description",
      lbl_statut: "Status",
      lbl_demande_par: "Requested by",
      lbl_valide_par: "Approved by",
      lbl_date_validation: "Approval date",
      lbl_observation: "Observation",
      lbl_date_creation: "Created at",
      ph_reference: "e.g. MVT-2026-006",
      ph_motif: "Reason for movement...",
      ph_description: "Detailed movement description...",
      ph_observation: "Additional observations...",
      choisir_stage: "Select an internship",
      choisir_stagiaire: "Select an intern",
      choisir_affectation: "None / Auto",
      choisir_service: "Select a department",
      choisir_encadreur: "Select a supervisor",
      choisir_utilisateur: "Select a user",
      btn_enregistrer: "Save",
      btn_mettre_a_jour: "Update",
      btn_annuler_edition: "Cancel edit",
      btn_generer_ref: "Generate ref.",
      btn_inverser_srv: "Swap departments",
      btn_inverser_enc: "Swap supervisors",
      titre_voir: "View details",
      titre_modifier: "Edit",
      titre_valider: "Approve",
      titre_refuser: "Reject",
      titre_supprimer: "Delete",
      type_affectation_initiale: "Initial assignment",
      type_changement_service: "Department change",
      type_changement_encadreur: "Supervisor change",
      type_transfert_temporaire: "Temporary transfer",
      type_transfert_definitif: "Permanent transfer",
      type_deplacement_temporaire: "Temporary duty travel",
      type_suspension: "Suspension",
      type_reprise: "Resumption",
      type_prolongation: "Extension",
      type_fin_anticipee: "Early termination",
      type_fin_normale: "Normal end",
      type_annulation_affectation: "Assignment cancellation",
      statut_propose: "Proposed",
      statut_en_attente_validation: "Pending",
      statut_valide: "Approved",
      statut_refuse: "Rejected",
      statut_annule: "Cancelled",
      msg_enregistre: "Movement saved successfully.",
      msg_mis_a_jour: "Movement updated successfully.",
      msg_valide: "Movement approved.",
      msg_refuse: "Movement rejected.",
      msg_supprime: "Movement deleted.",
      msg_obligatoires: "Please fill in all required fields (*).",
      confirm_supprimer: "Confirm deletion of this movement?",
      prompt_refus: "Rejection reason:"
    },
    sw: {
      titre_page: "Mienendo",
      sous_titre_page: "Ufuatiliaji wa mienendo, uhamisho, uongezaji muda na mabadiliko ya hali ya wanafunzi",
      kpi_total: "Jumla ya mienendo",
      kpi_valides: "Imeidhinishwa",
      kpi_attente: "Inasubiri",
      kpi_refuses: "Imekataliwa",
      kpi_en_cours: "Imependekezwa / Hai",
      liste_titre: "Orodha ya mienendo",
      recherche_placeholder: "Tafuta kumbukumbu, mwanafunzi, mafunzo, sababu...",
      tous_types: "Aina zote",
      tous_statuts: "Hali zote",
      reinitialiser: "Weka upya",
      nouveau_mouvement: "Mwendo mpya",
      modifier_mouvement: "Hariri mwendo",
      export_csv: "Hamisha CSV",
      imprimer_pdf: "Chapisha / PDF",
      col_num: "#",
      col_reference: "Rejea",
      col_stagiaire: "Mwanafunzi",
      col_stage: "Mafunzo",
      col_type: "Aina ya mwendo",
      col_service: "Idara (Zamani → Mpya)",
      col_encadreur: "Msimamizi (Zamani → Mpya)",
      col_date_mvt: "Tarehe mvt",
      col_date_effet: "Tarehe ya kuanza",
      col_statut: "Hali",
      col_actions: "Vitendo",
      aucun_mouvement: "Hakuna mwendo uliopatikana.",
      pagination_zero: "Inaonyesha mienendo 0",
      pagination_info: "Inaonyesha {debut} hadi {fin} kati ya mienendo {total}",
      form_ajouter_titre: "Ongeza mwendo",
      form_editer_titre: "Hariri mwendo",
      aide_btn: "Msaada",
      aide_texte: "Jaza sehemu za lazima (*). Sehemu za idara na msimamizi hubadilika kulingana na aina ya mwendo.",
      lbl_id_mouvement: "ID ya Mwendo",
      lbl_reference: "Rejea",
      lbl_stage: "Mafunzo",
      lbl_stagiaire: "Mwanafunzi",
      lbl_affectation: "Mgawo husika",
      lbl_type: "Aina ya mwendo",
      lbl_ancien_service: "Idara ya awali",
      lbl_nouveau_service: "Idara mpya",
      lbl_ancien_encadreur: "Msimamizi wa awali",
      lbl_nouvel_encadreur: "Msimamizi mpya",
      lbl_date_mouvement: "Tarehe ya mwendo",
      lbl_date_effet: "Tarehe ya kuanza kutumika",
      lbl_nouvelle_date_fin: "Tarehe mpya ya mwisho",
      lbl_motif: "Sababu",
      lbl_description: "Maelezo",
      lbl_statut: "Hali",
      lbl_demande_par: "Imeombwa na",
      lbl_valide_par: "Imeidhinishwa na",
      lbl_date_validation: "Tarehe ya kuidhinishwa",
      lbl_observation: "Uangalizi",
      lbl_date_creation: "Tarehe ya kuundwa",
      ph_reference: "Mf. MVT-2026-006",
      ph_motif: "Sababu ya mwendo...",
      ph_description: "Maelezo kamili ya mwendo...",
      ph_observation: "Angalizo za ziada...",
      choisir_stage: "Chagua mafunzo",
      choisir_stagiaire: "Chagua mwanafunzi",
      choisir_affectation: "Hakuna / Kiotomatiki",
      choisir_service: "Chagua idara",
      choisir_encadreur: "Chagua msimamizi",
      choisir_utilisateur: "Chagua mtumiaji",
      btn_enregistrer: "Hifadhi",
      btn_mettre_a_jour: "Sasisha",
      btn_annuler_edition: "Ghairi uhariri",
      btn_generer_ref: "Tengeneza rejea",
      btn_inverser_srv: "Badili idara",
      btn_inverser_enc: "Badili wasimamizi",
      titre_voir: "Ona maelezo",
      titre_modifier: "Hariri",
      titre_valider: "Idhinisha",
      titre_refuser: "Kataa",
      titre_supprimer: "Futa",
      type_affectation_initiale: "Mgawo wa awali",
      type_changement_service: "Mabadiliko ya idara",
      type_changement_encadreur: "Mabadiliko ya msimamizi",
      type_transfert_temporaire: "Uhamisho wa muda",
      type_transfert_definitif: "Uhamisho wa kudumu",
      type_deplacement_temporaire: "Safari ya muda ya kikazi",
      type_suspension: "Kusimamishwa",
      type_reprise: "Kurejea kazini",
      type_prolongation: "Kuongeza muda",
      type_fin_anticipee: "Kumalizika kabla ya muda",
      type_fin_normale: "Kumalizika kawaida",
      type_annulation_affectation: "Kufuta mgawo",
      statut_propose: "Imependekezwa",
      statut_en_attente_validation: "Inasubiri",
      statut_valide: "Imeidhinishwa",
      statut_refuse: "Imekataliwa",
      statut_annule: "Imefutwa",
      msg_enregistre: "Mwendo umehifadhiwa vizuri.",
      msg_mis_a_jour: "Mwendo umesasishwa vizuri.",
      msg_valide: "Mwendo umeidhinishwa.",
      msg_refuse: "Mwendo umekataliwa.",
      msg_supprime: "Mwendo umefutwa.",
      msg_obligatoires: "Tafadhali jaza sehemu zote za lazima (*).",
      confirm_supprimer: "Una uhakika unataka kufuta mwendo huu?",
      prompt_refus: "Sababu ya kukataa:"
    }
  };

  let cacheMouvements = [];
  let cacheStages = [];
  let cacheStagiaires = [];
  let cacheAffectations = [];
  let cacheServices = [];
  let cacheEncadreurs = [];
  let cacheUtilisateurs = [];

  let filtreRecherche = "";
  let filtreType = "";
  let filtreStatut = "";
  let pageCourante = 1;
  const taillePage = 8;
  let idEditionCourante = null;
  let formulaireOuvert = false;

  function setAffichageFormulaireModal(visible) {
    formulaireOuvert = Boolean(visible);
    const sec = document.getElementById("mvt-section-formulaire") || conteneurCourant?.querySelector("#mvt-section-formulaire");
    if (sec) {
      sec.style.display = visible ? "flex" : "none";
      if (visible) {
        sec.style.zIndex = "2000";
      }
    }
  }


  function injecterStyleMouvements() {
    let st = document.getElementById("mvt-scroll-fix-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "mvt-scroll-fix-style";
      document.head.appendChild(st);
    }
    st.textContent = [
      "*, *::before, *::after { box-sizing: border-box !important; }",
      "html, body { max-width: 100% !important; overflow-x: hidden !important; }",
      "aside, nav[class*=\"sidebar\"], .sidebar, [id*=\"sidebar\"], [class*=\"sidebar\"] { overflow-x: hidden !important; }",
      ".main, .main-content, main, [class*=\"main-content\"], [class*=\"content\"], #contenu, #content, #mvt-page, .mvt-page { flex: 1 1 auto !important; width: auto !important; max-width: 100% !important; min-width: 0 !important; overflow-x: hidden !important; }",
      "#mvt-zone-tableau, #mvt-zone-tableau > div { width: 100% !important; max-width: 100% !important; min-width: 0 !important; }",
      "#mvt-btn-aller-formulaire { flex-shrink: 0 !important; white-space: nowrap !important; display: inline-flex !important; align-items: center !important; gap: 6px !important; }",
      "#mvt-liste-scroll-wrap { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; overflow-x: scroll !important; overflow-y: visible !important; padding-bottom: 10px !important; -webkit-overflow-scrolling: touch; }",
      "#mvt-liste-scroll-wrap > table { width: 1360px !important; min-width: 1360px !important; border-collapse: collapse !important; }",
      "#mvt-liste-scroll-wrap th, #mvt-liste-scroll-wrap td { white-space: nowrap !important; }"
    ].join("\n");
  }

  function obtenirLangueMvt() {
    try {
      const raw = (
        (typeof window !== "undefined" && typeof window.Trads?.obtenirLangue === "function" ? window.Trads.obtenirLangue() : "") ||
        (typeof window !== "undefined" ? (window.LangueCourante || window.langueActuelle || "") : "") ||
        (typeof localStorage !== "undefined" ? (localStorage.getItem("langue") || localStorage.getItem("lang") || "") : "") ||
        (typeof document !== "undefined" && document.documentElement ? (document.documentElement.getAttribute("lang") || document.documentElement.lang || "") : "") ||
        "fr"
      ).toString().toLowerCase().trim();
      if (raw.startsWith("en")) return "en";
      if (raw.startsWith("sw") || raw.includes("swahili") || raw.includes("kiswahili")) return "sw";
      if (raw.startsWith("fr")) return "fr";
      if (typeof DICT_MVT === "object" && DICT_MVT && DICT_MVT[raw]) return raw;
      return "fr";
    } catch (_) {
      return "fr";
    }
  }
  function tMvt(cle, fallback = "", vars = null) {
    const lang = obtenirLangueMvt();
    const table = DICT_MVT[lang] || DICT_MVT.fr;
    let texte = table[cle] ?? DICT_MVT.fr[cle] ?? fallback ?? cle;
    if (vars && typeof vars === "object") {
      for (const [k, v] of Object.entries(vars)) {
      }
    }
    return texte;
  }

/* mvt-zones-traduction */
  const __mvtZonesDict = {
    "fr": {
        "titre_page": "Gestion des mouvements",
        "sous_titre_page": "Suivi des mouvements, mutations, prolongations et changements de situation des stagiaires",
        "kpi_total": "Total mouvements",
        "kpi_valides": "Validés",
        "kpi_attente": "En attente de validation",
        "kpi_refuses": "Refusés",
        "kpi_en_cours": "En cours / Proposés",
        "btn_nouveau_mouvement": "Nouveau mouvement",
        "btn_exporter_csv": "Exporter CSV",
        "btn_imprimer_pdf": "Imprimer / PDF",
        "btn_aide": "Aide",
        "btn_reinitialiser": "Réinitialiser",
        "placeholder_recherche": "Rechercher par référence, stagiaire, stage ou motif...",
        "tous_types": "Tous les types",
        "tous_statuts": "Tous les statuts",
        "titre_liste": "Liste des mouvements",
        "form_ajouter_titre": "Enregistrer un mouvement",
        "form_editer_titre": "Modifier un mouvement",
        "btn_enregistrer": "Enregistrer",
        "btn_mettre_a_jour": "Mettre à jour",
        "btn_abandonner": "Abandonner",
        "titre_voir": "Voir les détails",
        "titre_modifier": "Modifier le mouvement",
        "titre_supprimer": "Supprimer le mouvement",
        "titre_valider": "Valider le mouvement",
        "titre_refuser": "Refuser le mouvement"
    },
    "en": {
        "titre_page": "Movement Management",
        "sous_titre_page": "Tracking intern movements, transfers, extensions, and status changes",
        "kpi_total": "Total movements",
        "kpi_valides": "Approved",
        "kpi_attente": "Pending approval",
        "kpi_refuses": "Rejected",
        "kpi_en_cours": "In progress / Proposed",
        "btn_nouveau_mouvement": "New movement",
        "btn_exporter_csv": "Export CSV",
        "btn_imprimer_pdf": "Print / PDF",
        "btn_aide": "Help",
        "btn_reinitialiser": "Reset",
        "placeholder_recherche": "Search by reference, intern, internship, or reason...",
        "tous_types": "All types",
        "tous_statuts": "All statuses",
        "titre_liste": "Movements list",
        "form_ajouter_titre": "Record a movement",
        "form_editer_titre": "Edit movement",
        "btn_enregistrer": "Save",
        "btn_mettre_a_jour": "Update",
        "btn_abandonner": "Cancel",
        "titre_voir": "View details",
        "titre_modifier": "Edit movement",
        "titre_supprimer": "Delete movement",
        "titre_valider": "Approve movement",
        "titre_refuser": "Reject movement"
    },
    "rn": {
        "titre_page": "Kwitaho ingendo z'abimenyereza",
        "sous_titre_page": "Gukurikirana ingendo, guhindura ibisata, kwongereza igihe n'ihinduka ry'abimenyereza",
        "kpi_total": "Ingendo zose",
        "kpi_valides": "Zemejwe",
        "kpi_attente": "Zirindiriye kwemezwa",
        "kpi_refuses": "Zanzwe",
        "kpi_en_cours": "Ziriko / Zasabwe",
        "btn_nouveau_mouvement": "Urugendo rushasha",
        "btn_exporter_csv": "Gusohora CSV",
        "btn_imprimer_pdf": "Gucapa / PDF",
        "btn_aide": "Imfashanyo",
        "btn_reinitialiser": "Gusubiza uko vyari",
        "placeholder_recherche": "Rondera hisunzwe inomero, umwimenyereza, ikiringo canke imvo...",
        "tous_types": "Ubwoko bwose",
        "tous_statuts": "Imimerere yose",
        "titre_liste": "Urutonde rw'ingendo",
        "form_ajouter_titre": "Kwandika urugendo",
        "form_editer_titre": "Guhindura urugendo",
        "btn_enregistrer": "Bika",
        "btn_mettre_a_jour": "Sabikanya",
        "btn_abandonner": "Hagarika",
        "titre_voir": "Raba uburambuye",
        "titre_modifier": "Hindura urugendo",
        "titre_supprimer": "Futa urugendo",
        "titre_valider": "Emeza urugendo",
        "titre_refuser": "Hakanira urugendo"
    },
    "sw": {
        "titre_page": "Usimamizi wa mienendo",
        "sous_titre_page": "Ufuatiliaji wa mienendo, uhamisho, uongezaji muda na mabadiliko ya hali ya wanafunzi",
        "kpi_total": "Jumla ya mienendo",
        "kpi_valides": "Imeidhinishwa",
        "kpi_attente": "Inasubiri idhini",
        "kpi_refuses": "Imekataliwa",
        "kpi_en_cours": "Inaendelea / Imependekezwa",
        "btn_nouveau_mouvement": "Mwendo mpya",
        "btn_exporter_csv": "Hamisha CSV",
        "btn_imprimer_pdf": "Chapisha / PDF",
        "btn_aide": "Msaada",
        "btn_reinitialiser": "Weka upya",
        "placeholder_recherche": "Tafuta kwa kumbukumbu, mwanafunzi, mafunzo au sababu...",
        "tous_types": "Aina zote",
        "tous_statuts": "Hali zote",
        "titre_liste": "Orodha ya mienendo",
        "form_ajouter_titre": "Rekodi mwendo",
        "form_editer_titre": "Hariri mwendo",
        "btn_enregistrer": "Hifadhi",
        "btn_mettre_a_jour": "Sasisha",
        "btn_abandonner": "Ghairi",
        "titre_voir": "Angalia maelezo",
        "titre_modifier": "Hariri mwendo",
        "titre_supprimer": "Futa mwendo",
        "titre_valider": "Idhinisha mwendo",
        "titre_refuser": "Kataa mwendo"
    }
};
  const __fallbackTMvt = typeof DICT_MVT === "object" && DICT_MVT ? null : null;
  function tMvt(cle, params = {}) {
    const __mapZoneDirect = {
      titre_page: "titre_page_mouvements",
      sous_titre_page: "sous_titre_page_mouvements"
    };
    const langRaw = (
      (typeof document !== "undefined" && document.documentElement ? (document.documentElement.getAttribute("lang") || document.documentElement.lang || "") : "") ||
      (typeof localStorage !== "undefined" ? (localStorage.getItem("langue") || localStorage.getItem("lang") || "") : "") ||
      (typeof window !== "undefined" ? (window.LangueCourante || window.langueActuelle || "") : "") ||
      "fr"
    ).toString().toLowerCase().trim();
    const lang = langRaw.startsWith("en")
      ? "en"
      : ((langRaw.startsWith("sw") || langRaw.includes("swahili") || langRaw.includes("kiswahili")) ? "sw" : "fr");

    let texte = "";
    if (typeof __mvtZonesDict === "object" && __mvtZonesDict) {
      texte = (__mvtZonesDict[lang] && __mvtZonesDict[lang][cle])
        || (__mvtZonesDict.fr && __mvtZonesDict.fr[cle])
        || "";
    }

    if (!texte && typeof DICT_MVT === "object" && DICT_MVT) {
      const dictLang = DICT_MVT[lang] || DICT_MVT.fr || {};
      texte = dictLang[cle] ?? (DICT_MVT.fr && DICT_MVT.fr[cle]) ?? "";
    }

    if (!texte && typeof window !== "undefined" && typeof window.tMouvementZone === "function") {
      const __cleZ = __mapZoneDirect[cle] || cle;
      const __valZ = window.tMouvementZone(__cleZ, "");
      if (__valZ && __valZ !== __cleZ) {
        texte = __valZ;
      }
    }

    if (!texte) {
      texte = cle;
    }

    if (params && typeof params === "object") {
      Object.keys(params).forEach((k) => {
        texte = texte.replace(new RegExp("\{" + k + "\}", "g"), String(params[k]));
      });
    }
    return texte;
  }

  function echap(val) {
    if (typeof Formatage?.echapper === "function") return Formatage.echapper(val ?? "");
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function libelleType(tp) {
    const k = "type_" + String(tp || "").trim().toLowerCase();
    return tMvt(k, tp || "—");
  }

  function libelleStatut(st) {
    const k = "statut_" + String(st || "").trim().toLowerCase();
    return tMvt(k, st || "—");
  }

  function badgeStatutHtml(st) {
    const s = String(st || "propose").toLowerCase();
    const styles = {
      valide: { bg: "#dcfce7", fg: "#15803d", ic: "fa-circle-check" },
      en_attente_validation: { bg: "#ffedd5", fg: "#c2410c", ic: "fa-hourglass-half" },
      propose: { bg: "#dbeafe", fg: "#1d4ed8", ic: "fa-paper-plane" },
      refuse: { bg: "#fee2e2", fg: "#b91c1c", ic: "fa-circle-xmark" },
      annule: { bg: "#f1f5f9", fg: "#475569", ic: "fa-ban" }
    };
    const cfg = styles[s] || styles.propose;
    return "<span style=\"display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;background:" + cfg.bg + ";color:" + cfg.fg + ";white-space:nowrap;\"><i class=\"fas " + cfg.ic + "\"></i> " + echap(libelleStatut(s)) + "</span>";
  }

  function formaterDate(val) {
    if (!val) return "—";
    if (typeof Formatage?.dateCourte === "function") {
      const d = Formatage.dateCourte(val);
      if (d && d !== "Invalid Date") return d;
    }
    return String(val).slice(0, 10);
  }

  function dateAujourdhuiIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function genererReferenceAuto() {
    const annee = new Date().getFullYear();
    const num = String((cacheMouvements?.length || 0) + 1).padStart(3, "0");
    return "MVT-" + annee + "-" + num;
  }

  function nomPersonne(obj, prefix = "") {
    if (!obj) return "";
    const prenom = obj[prefix + "prenom"] || obj.prenom || "";
    const nom = obj[prefix + "nom"] || obj.nom || "";
    const complet = (prenom + " " + nom).trim();
    return complet || obj.nom_complet || obj.email || obj.reference || ("#" + (obj.id || ""));
  }

  function extraireListe(rep) {
    if (Array.isArray(rep)) return rep;
    if (Array.isArray(rep?.donnees)) return rep.donnees;
    if (Array.isArray(rep?.data)) return rep.data;
    if (Array.isArray(rep?.mouvements)) return rep.mouvements;
    return [];
  }

  async function chargerDonneesReference() {
    const reqSilencieuse = async (chemin) => {
      try {
        return await ApiClient.requete(chemin, { silencieux: true });
      } catch (err) {
        if (err && (err.statut === 401 || err.statut === 403 || err.status === 401 || err.status === 403)) {
          return [];
        }
        try {
          const base = String(window.ApiClient?.baseUrl || "/api").replace(/\/$/, "");
          const url = chemin.startsWith("http") ? chemin : (base + (chemin.startsWith("/") ? chemin : "/" + chemin));
          const token = localStorage.getItem("token") || sessionStorage.getItem("token") || "";
          const headers = token ? { Authorization: "Bearer " + token } : {};
          const r = await fetch(url, { headers });
          if (!r.ok) return [];
          return await r.json();
        } catch (_) {
          return [];
        }
      }
    };

    const [mvtRes, stgRes, affRes, srvRes, usrRes] = await Promise.all([
      reqSilencieuse("/mouvements"),
      reqSilencieuse("/stages"),
      reqSilencieuse("/affectations"),
      reqSilencieuse("/services"),
      reqSilencieuse("/utilisateurs")
    ]);

    const listeMouvements = extraireListe(mvtRes);
    const listeStages = extraireListe(stgRes);
    const listeAffectations = extraireListe(affRes);
    const listeServices = extraireListe(srvRes);
    const listeUtilisateurs = extraireListe(usrRes);

    const stagiairesFiltres = listeUtilisateurs.filter((u) => {
      const role = String(u.role || u.type_utilisateur || u.profil || "").toLowerCase();
      return role.includes("stagiaire") || role.includes("etudiant") || role.includes("étudiant") || role.includes("intern");
    });

    const stagiairesSynthese = [];
    const seenStag = new Set();
    for (const st of stagiairesFiltres) {
      const id = st.id_stagiaire ?? st.id_utilisateur ?? st.id;
      if (id != null && !seenStag.has(String(id))) {
        seenStag.add(String(id));
        stagiairesSynthese.push({ ...st, id_stagiaire: id });
      }
    }
    for (const src of [...listeAffectations, ...listeStages, ...listeMouvements]) {
      const id = src.id_stagiaire;
      if (id != null && !seenStag.has(String(id))) {
        seenStag.add(String(id));
        stagiairesSynthese.push({
          id_stagiaire: id,
          nom_complet: src.stagiaire_nom_complet || src.stagiaire_nom || ("Stagiaire #" + id)
        });
      }
    }

    const encadreursFiltres = listeUtilisateurs.filter((u) => {
      const role = String(u.role || u.type_utilisateur || u.profil || "").toLowerCase();
      return role.includes("encadreur") || role.includes("tuteur") || role.includes("superviseur") || role.includes("chef") || role.includes("responsable");
    });

    const encadreursSynthese = [];
    const seenEnc = new Set();
    for (const enc of encadreursFiltres) {
      const id = enc.id_encadreur ?? enc.id_utilisateur ?? enc.id;
      if (id != null && !seenEnc.has(String(id))) {
        seenEnc.add(String(id));
        encadreursSynthese.push({ ...enc, id_encadreur: id });
      }
    }
    for (const src of [...listeAffectations, ...listeStages, ...listeMouvements]) {
      for (const id of [src.id_encadreur, src.ancien_encadreur, src.nouvel_encadreur]) {
        if (id != null && !seenEnc.has(String(id))) {
          seenEnc.add(String(id));
          encadreursSynthese.push({
            id_encadreur: id,
            nom_complet: src.encadreur_nom_complet || src.encadreur_nom || ("Encadreur #" + id)
          });
        }
      }
    }

    cacheMouvements = listeMouvements;
    cacheStages = listeStages;
    cacheStagiaires = stagiairesSynthese;
    cacheAffectations = listeAffectations;
    cacheServices = listeServices;
    cacheEncadreurs = encadreursSynthese;
    cacheUtilisateurs = listeUtilisateurs;
  }

  function nomServiceParId(id) {
    if (!id) return "—";
    const s = cacheServices.find((x) => String(x.id_service ?? x.id) === String(id));
    return s ? (s.nom_service || s.nom || s.libelle || ("Service #" + id)) : ("Service #" + id);
  }

  function nomEncadreurParId(id) {
    if (!id) return "—";
    const e = cacheEncadreurs.find((x) => String(x.id_encadreur ?? x.id) === String(id));
    return e ? nomPersonne(e) : ("Encadreur #" + id);
  }

  function nomStagiaireParId(id) {
    if (!id) return "—";
    const st = cacheStagiaires.find((x) => String(x.id_stagiaire ?? x.id) === String(id));
    return st ? nomPersonne(st) : ("Stagiaire #" + id);
  }

  function refStageParId(id) {
    if (!id) return "—";
    const g = cacheStages.find((x) => String(x.id_stage ?? x.id) === String(id));
    return g ? (g.reference_stage || g.reference || g.titre || g.type_stage || ("Stage #" + id)) : ("Stage #" + id);
  }

  function nomUtilisateurParId(id) {
    if (!id) return "—";
    const u = cacheUtilisateurs.find((x) => String(x.id_utilisateur ?? x.id) === String(id));
    return u ? nomPersonne(u) : ("Utilisateur #" + id);
  }

  function mouvementsFiltres() {
    return cacheMouvements.filter((m) => {
      if (filtreType && String(m.type_mouvement || "") !== filtreType) return false;
      if (filtreStatut && String(m.statut || "") !== filtreStatut) return false;
      if (filtreRecherche) {
        const stag = nomStagiaireParId(m.id_stagiaire);
        const stg = refStageParId(m.id_stage);
        const srvAnc = nomServiceParId(m.ancien_service);
        const srvNv = nomServiceParId(m.nouveau_service);
        const encAnc = nomEncadreurParId(m.ancien_encadreur);
        const encNv = nomEncadreurParId(m.nouvel_encadreur);
        const blob = [
          m.id_mouvement,
          m.reference_mouvement,
          m.type_mouvement,
          libelleType(m.type_mouvement),
          m.statut,
          libelleStatut(m.statut),
          m.motif,
          m.description,
          m.observation,
          stag,
          stg,
          srvAnc,
          srvNv,
          encAnc,
          encNv
        ]
          .join(" ")
          .toLowerCase();
        if (!blob.includes(filtreRecherche)) return false;
      }
      return true;
    });
  }

  function mettreAJourKpi() {
    const root = conteneurCourant || document;
    const total = cacheMouvements.length;
    const valides = cacheMouvements.filter((m) => m.statut === "valide").length;
    const attente = cacheMouvements.filter((m) => m.statut === "en_attente_validation").length;
    const refuses = cacheMouvements.filter((m) => m.statut === "refuse").length;
    const enCours = cacheMouvements.filter((m) => m.statut === "propose" || m.statut === "en_attente_validation" || m.statut === "valide").length;

    const map = [
      ["mvt-kpi-total", total],
      ["mvt-kpi-valides", valides],
      ["mvt-kpi-attente", attente],
      ["mvt-kpi-refuses", refuses],
      ["mvt-kpi-encours", enCours]
    ];
    for (const [id, val] of map) {
      const el = root.querySelector("#" + id);
      if (el) el.textContent = String(val);
    }
  }

  function optionsSelectStage(selectedId = "") {
    const opts = cacheStages.map((s) => {
      const id = s.id_stage ?? s.id;
      const lib = s.reference_stage || s.reference || s.titre || s.type_stage || ("Stage #" + id);
      return "<option value=\"" + echap(id) + "\"" + (String(id) === String(selectedId) ? " selected" : "") + ">" + echap(lib) + "</option>";
    });
    return "<option value=\"\">" + echap(tMvt("choisir_stage")) + "</option>" + opts.join("");
  }

  function optionsSelectStagiaire(selectedId = "") {
    const opts = cacheStagiaires.map((st) => {
      const id = st.id_stagiaire ?? st.id;
      return "<option value=\"" + echap(id) + "\"" + (String(id) === String(selectedId) ? " selected" : "") + ">" + echap(nomPersonne(st)) + "</option>";
    });
    return "<option value=\"\">" + echap(tMvt("choisir_stagiaire")) + "</option>" + opts.join("");
  }

  function optionsSelectAffectation(selectedId = "") {
    const opts = cacheAffectations.map((a) => {
      const id = a.id_affectation ?? a.id;
      const lib = a.reference_affectation || ("Affectation #" + id);
      return "<option value=\"" + echap(id) + "\"" + (String(id) === String(selectedId) ? " selected" : "") + ">" + echap(lib) + "</option>";
    });
    return "<option value=\"\">" + echap(tMvt("choisir_affectation")) + "</option>" + opts.join("");
  }

  function optionsSelectService(selectedId = "") {
    const opts = cacheServices.map((srv) => {
      const id = srv.id_service ?? srv.id;
      const lib = srv.nom_service || srv.nom || srv.libelle || ("Service #" + id);
      return "<option value=\"" + echap(id) + "\"" + (String(id) === String(selectedId) ? " selected" : "") + ">" + echap(lib) + "</option>";
    });
    return "<option value=\"\">" + echap(tMvt("choisir_service")) + "</option>" + opts.join("");
  }

  function optionsSelectEncadreur(selectedId = "") {
    const opts = cacheEncadreurs.map((enc) => {
      const id = enc.id_encadreur ?? enc.id;
      return "<option value=\"" + echap(id) + "\"" + (String(id) === String(selectedId) ? " selected" : "") + ">" + echap(nomPersonne(enc)) + "</option>";
    });
    return "<option value=\"\">" + echap(tMvt("choisir_encadreur")) + "</option>" + opts.join("");
  }

  function optionsSelectUtilisateur(selectedId = "", includeEmpty = false) {
    const opts = cacheUtilisateurs.map((u) => {
      const id = u.id_utilisateur ?? u.id;
      return "<option value=\"" + echap(id) + "\"" + (String(id) === String(selectedId) ? " selected" : "") + ">" + echap(nomPersonne(u)) + "</option>";
    });
    const prefix = includeEmpty ? "<option value=\"\">" + echap(tMvt("choisir_utilisateur")) + "</option>" : "";
    return prefix + opts.join("");
  }

  function rendreTableau() {
    if (!conteneurCourant) return;
    injecterStyleMouvements();
    const zoneTab = conteneurCourant.querySelector("#mvt-zone-tableau");
    if (!zoneTab) return;

    const liste = mouvementsFiltres();
    const debut = 0;
      const portion = liste;

    const peutValider = Boolean(window.Permissions?.peutDeciderEtValider?.() || window.Permissions?.peutValider?.());
    const peutModifier = Boolean(window.Permissions?.peutExaminerEtPreparer?.() || window.Permissions?.peutModifier?.() || true);

    const lignesHtml = portion.length
      ? portion.map((m, i) => {
          const id = m.id_mouvement;
          const stag = m.stagiaire_nom_complet || nomStagiaireParId(m.id_stagiaire);
          const stg = m.reference_stage || refStageParId(m.id_stage);
          const srv = nomServiceParId(m.ancien_service) + " → " + nomServiceParId(m.nouveau_service);
          const enc = nomEncadreurParId(m.ancien_encadreur) + " → " + nomEncadreurParId(m.nouvel_encadreur);
          const peutAgirVal = peutValider && ["en_attente_validation", "propose"].includes(String(m.statut || ""));

          return "<tr style=\"border-bottom:1px solid #eef2f6;background:#ffffff;\">" +
            "<td style=\"padding:10px 12px;color:#475569;font-weight:600;\">" + (debut + i + 1) + "</td>" +
            "<td style=\"padding:10px 12px;font-weight:700;color:#0f172a;white-space:nowrap;\">" + echap(m.reference_mouvement || "") + "</td>" +
            "<td style=\"padding:10px 12px;color:#1e293b;\">" + echap(stag) + "</td>" +
            "<td style=\"padding:10px 12px;color:#334155;white-space:nowrap;\">" + echap(stg) + "</td>" +
            "<td style=\"padding:10px 12px;color:#1d4ed8;font-weight:600;white-space:nowrap;\">" + echap(libelleType(m.type_mouvement)) + "</td>" +
            "<td style=\"padding:10px 12px;color:#334155;\" title=\"" + echap(srv) + "\">" + echap(srv) + "</td>" +
            "<td style=\"padding:10px 12px;color:#334155;\" title=\"" + echap(enc) + "\">" + echap(enc) + "</td>" +
            "<td style=\"padding:10px 12px;color:#334155;white-space:nowrap;\">" + echap(formaterDate(m.date_mouvement)) + "</td>" +
            "<td style=\"padding:10px 12px;color:#334155;white-space:nowrap;\">" + echap(formaterDate(m.date_effet)) + "</td>" +
            "<td style=\"padding:10px 12px;\">" + badgeStatutHtml(m.statut) + "</td>" +
            "<td style=\"padding:10px 12px;white-space:nowrap;\">" +
              "<div style=\"display:inline-flex;align-items:center;gap:5px;\">" +
                "<button type=\"button\" class=\"mvt-act-voir\" data-id=\"" + echap(id) + "\" title=\"" + echap(tMvt("titre_voir")) + "\" style=\"width:28px;height:28px;border-radius:6px;border:none;background:#e0f2fe;color:#0284c7;cursor:pointer;\"><i class=\"fas fa-eye\"></i></button>" +
                (peutModifier ? "<button type=\"button\" class=\"mvt-act-modifier\" data-id=\"" + echap(id) + "\" title=\"" + echap(tMvt("titre_modifier")) + "\" style=\"width:28px;height:28px;border-radius:6px;border:none;background:#fef3c7;color:#b45309;cursor:pointer;\"><i class=\"fas fa-pen\"></i></button>" : "") +
                (peutAgirVal
                  ? "<button type=\"button\" class=\"mvt-act-valider\" data-id=\"" + echap(id) + "\" title=\"" + echap(tMvt("titre_valider")) + "\" style=\"width:28px;height:28px;border-radius:6px;border:none;background:#dcfce7;color:#15803d;cursor:pointer;\"><i class=\"fas fa-check\"></i></button>" +
                    "<button type=\"button\" class=\"mvt-act-refuser\" data-id=\"" + echap(id) + "\" title=\"" + echap(tMvt("titre_refuser")) + "\" style=\"width:28px;height:28px;border-radius:6px;border:none;background:#ffedd5;color:#c2410c;cursor:pointer;\"><i class=\"fas fa-ban\"></i></button>"
                  : "") +
                (peutModifier ? "<button type=\"button\" class=\"mvt-act-supprimer\" data-id=\"" + echap(id) + "\" title=\"" + echap(tMvt("titre_supprimer")) + "\" style=\"width:28px;height:28px;border-radius:6px;border:none;background:#fee2e2;color:#b91c1c;cursor:pointer;\"><i class=\"fas fa-trash\"></i></button>" : "") +
              "</div>" +
            "</td>" +
          "</tr>";
        }).join("")
      : "<tr><td colspan=\"11\" style=\"text-align:center;padding:24px;color:#64748b;\">" + echap(tMvt("aucun_mouvement")) + "</td></tr>";

    const infoTexte = liste.length === 0
        ? tMvt("pagination_zero")
        : tMvt("pagination_info", "", {
            debut: 1,
            fin: liste.length,
            total: liste.length
          });

    zoneTab.innerHTML =
      "<div style=\"overflow-x:auto;border:1px solid #e2e8f0;border-radius:10px;background:#fff;\">" +
        "<div id=\"mvt-liste-scroll-wrap\"><table style=\"width:100%;border-collapse:collapse;font-size:13px;text-align:left;\">" +
          "<thead style=\"background:#f8fafc;border-bottom:1px solid #e2e8f0;color:#334155;font-size:12px;text-transform:uppercase;\">" +
            "<tr>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_num")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_reference")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_stagiaire")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_stage")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_type")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_service")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_encadreur")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_date_mvt")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_date_effet")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_statut")) + "</th>" +
              "<th style=\"padding:11px 12px;\">" + echap(tMvt("col_actions")) + "</th>" +
            "</tr>" +
          "</thead>" +
          "<tbody id=\"mvt-tbody\">" + lignesHtml + "</tbody>" +
        "</table></div></div></div></div></div></div>" +
      "</div>" +
      "<div style=\"display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;font-size:12.5px;color:#475569;\">" +
        "<div id=\"mvt-pag-info\">" + echap(infoTexte) + "</div>" +
      "</div>";

    zoneTab.querySelector("#mvt-page-prev")?.addEventListener("click", () => {
      if (pageCourante > 1) { pageCourante -= 1; rendreTableau(); }
    });
    zoneTab.querySelector("#mvt-page-next")?.addEventListener("click", () => {
      if (pageCourante < totalPages) { pageCourante += 1; rendreTableau(); }
    });
    zoneTab.querySelectorAll(".mvt-page-num").forEach((btn) => {
      btn.addEventListener("click", () => {
        pageCourante = Number(btn.dataset.p) || 1;
        rendreTableau();
      });
    });
  }

  function ouvrirModaleDetails(m) {
    const html =
      "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;font-size:13px;\">" +
        "<div><strong>" + echap(tMvt("lbl_id_mouvement")) + " :</strong> " + echap(m.id_mouvement ?? "—") + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_reference")) + " :</strong> " + echap(m.reference_mouvement || "—") + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_stage")) + " :</strong> " + echap(refStageParId(m.id_stage)) + " (#" + echap(m.id_stage) + ")</div>" +
        "<div><strong>" + echap(tMvt("lbl_stagiaire")) + " :</strong> " + echap(nomStagiaireParId(m.id_stagiaire)) + " (#" + echap(m.id_stagiaire) + ")</div>" +
        "<div><strong>" + echap(tMvt("lbl_affectation")) + " :</strong> " + echap(m.id_affectation ? "#" + m.id_affectation : "—") + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_type")) + " :</strong> " + echap(libelleType(m.type_mouvement)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_ancien_service")) + " :</strong> " + echap(nomServiceParId(m.ancien_service)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_nouveau_service")) + " :</strong> " + echap(nomServiceParId(m.nouveau_service)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_ancien_encadreur")) + " :</strong> " + echap(nomEncadreurParId(m.ancien_encadreur)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_nouvel_encadreur")) + " :</strong> " + echap(nomEncadreurParId(m.nouvel_encadreur)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_date_mouvement")) + " :</strong> " + echap(formaterDate(m.date_mouvement)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_date_effet")) + " :</strong> " + echap(formaterDate(m.date_effet)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_nouvelle_date_fin")) + " :</strong> " + echap(formaterDate(m.nouvelle_date_fin)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_statut")) + " :</strong> " + badgeStatutHtml(m.statut) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_demande_par")) + " :</strong> " + echap(nomUtilisateurParId(m.demande_par)) + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_valide_par")) + " :</strong> " + echap(m.valide_par ? nomUtilisateurParId(m.valide_par) : "—") + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_date_validation")) + " :</strong> " + echap(m.date_validation ? String(m.date_validation).replace("T", " ").slice(0, 16) : "—") + "</div>" +
        "<div><strong>" + echap(tMvt("lbl_date_creation")) + " :</strong> " + echap(m.date_creation ? String(m.date_creation).replace("T", " ").slice(0, 16) : "—") + "</div>" +
        "<div style=\"grid-column:1/-1;\"><strong>" + echap(tMvt("lbl_motif")) + " :</strong> " + echap(m.motif || "—") + "</div>" +
        "<div style=\"grid-column:1/-1;\"><strong>" + echap(tMvt("lbl_description")) + " :</strong> " + echap(m.description || "—") + "</div>" +
        "<div style=\"grid-column:1/-1;\"><strong>" + echap(tMvt("lbl_observation")) + " :</strong> " + echap(m.observation || "—") + "</div>" +
      "</div>";
    if (typeof FenetreModale?.ouvrir === "function") {
      FenetreModale.ouvrir(tMvt("lbl_reference") + " — " + (m.reference_mouvement || "#" + m.id_mouvement), html);
    }
  }

  injecterStyleMouvements();
  function remplirFormulairePourEdition(m = null) {
    const hote = conteneurCourant || document.getElementById("contenu-principal") || document;
    conteneurCourant = hote;
    const form = hote.querySelector("#mvt-formulaire-complet") || document.getElementById("mvt-formulaire-complet");
    if (!form) return;

    idEditionCourante = m ? (m.id_mouvement ?? null) : null;
    const utilisateurCourant = window.Authentification?.obtenirUtilisateur?.() || {};
    const idUserCourant = utilisateurCourant.id_utilisateur ?? utilisateurCourant.id ?? "";

    const titreForm = hote.querySelector("#mvt-form-titre") || document.getElementById("mvt-form-titre");
    if (titreForm) {
      titreForm.textContent = idEditionCourante ? tMvt("form_editer_titre") : tMvt("form_ajouter_titre");
    }

    const btnSubmit = hote.querySelector("#mvt-btn-enregistrer") || document.getElementById("mvt-btn-enregistrer");
    if (btnSubmit) {
      btnSubmit.innerHTML = "<i class=\"fas fa-floppy-disk\"></i> " + echap(idEditionCourante ? tMvt("btn_mettre_a_jour") : tMvt("btn_enregistrer"));
    }

    const btnAnnulerEd = hote.querySelector("#mvt-btn-annuler-edition") || document.getElementById("mvt-btn-annuler-edition");
    if (btnAnnulerEd) {
      btnAnnulerEd.style.display = idEditionCourante ? "inline-flex" : "none";
    }

    const setVal = (sel, v) => {
      const el = form.querySelector(sel);
      if (el) el.value = v ?? "";
    };

    setVal("#mvt-id-mouvement", m?.id_mouvement ?? "");
    setVal("#mvt-date-creation", m?.date_creation ? String(m.date_creation).replace("T", " ").slice(0, 16) : "");
    setVal("#mvt-reference", m?.reference_mouvement || genererReferenceAuto());
    setVal("#mvt-stage", m?.id_stage ?? "");
    setVal("#mvt-stagiaire", m?.id_stagiaire ?? "");
    setVal("#mvt-affectation", m?.id_affectation ?? "");
    setVal("#mvt-type", m?.type_mouvement || "changement_service");
    setVal("#mvt-ancien-service", m?.ancien_service ?? "");
    setVal("#mvt-nouveau-service", m?.nouveau_service ?? "");
    setVal("#mvt-ancien-encadreur", m?.ancien_encadreur ?? "");
    setVal("#mvt-nouvel-encadreur", m?.nouvel_encadreur ?? "");
    setVal("#mvt-date-mouvement", m?.date_mouvement ? String(m.date_mouvement).slice(0, 10) : dateAujourdhuiIso());
    setVal("#mvt-date-effet", m?.date_effet ? String(m.date_effet).slice(0, 10) : dateAujourdhuiIso());
    setVal("#mvt-nouvelle-date-fin", m?.nouvelle_date_fin ? String(m.nouvelle_date_fin).slice(0, 10) : "");
    setVal("#mvt-motif", m?.motif ?? "");
    setVal("#mvt-description", m?.description ?? "");
    setVal("#mvt-statut", m?.statut || "propose");
    setVal("#mvt-demande-par", m?.demande_par ?? idUserCourant);
    setVal("#mvt-valide-par", m?.valide_par ?? "");
    setVal("#mvt-date-validation", m?.date_validation ? String(m.date_validation).slice(0, 16) : "");
    setVal("#mvt-observation", m?.observation ?? "");
  }

  function exporterCsv() {
    const lignes = mouvementsFiltres();
    const entetes = [
      "id_mouvement", "reference_mouvement", "id_stage", "id_stagiaire", "id_affectation",
      "type_mouvement", "ancien_service", "nouveau_service", "ancien_encadreur", "nouvel_encadreur",
      "date_mouvement", "date_effet", "nouvelle_date_fin", "motif", "description",
      "demande_par", "valide_par", "date_validation", "statut", "observation", "date_creation"
    ];
    const csvRows = [entetes.join(";")];
    for (const r of lignes) {
      csvRows.push(entetes.map((c) => "\"" + String(r[c] ?? "").replace(/"/g, "\"\"") + "\"").join(";"));
    }
    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mouvements_" + dateAujourdhuiIso() + ".csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function rendre(conteneur) {
    conteneurCourant = conteneur;
    const optionsFiltreType = TYPES_MOUVEMENT.map(
      (tp) => "<option value=\"" + echap(tp) + "\"" + (filtreType === tp ? " selected" : "") + ">" + echap(libelleType(tp)) + "</option>"
    ).join("");

    const optionsFiltreStatut = STATUTS_MOUVEMENT.map(
      (st) => "<option value=\"" + echap(st) + "\"" + (filtreStatut === st ? " selected" : "") + ">" + echap(libelleStatut(st)) + "</option>"
    ).join("");

    const optionsFormType = TYPES_MOUVEMENT.map(
      (tp) => "<option value=\"" + echap(tp) + "\">" + echap(libelleType(tp)) + "</option>"
    ).join("");

    const optionsFormStatut = STATUTS_MOUVEMENT.map(
      (st) => "<option value=\"" + echap(st) + "\">" + echap(libelleStatut(st)) + "</option>"
    ).join("");

    conteneur.innerHTML =
      "<div style=\"display:grid;gap:18px;font-family:\'Inter\',system-ui,sans-serif;\">" +
        "<div style=\"position:relative;border-radius:14px;overflow:hidden;min-height:92px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:18px 24px;background:linear-gradient(90deg,rgba(23,98,219,0.95) 0%,rgba(37,117,252,0.85) 60%,rgba(14,165,233,0.75) 100%);box-shadow:0 8px 24px rgba(29,110,242,0.16);\">" +
          "<div style=\"display:flex;align-items:center;gap:16px;\">" +
            "<div style=\"width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,0.22);display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;border:2px solid rgba(255,255,255,0.4);\"><i class=\"fas fa-arrows-rotate\"></i></div>" +
            "<div>" +
              "<h2 id=\"mvt-titre-banniere\" style=\"margin:0;color:#ffffff;font-size:24px;font-weight:800;\">" + echap(tMvt("titre_page")) + "</h2>" +
              "<p id=\"mvt-sous-titre-banniere\" style=\"margin:3px 0 0;color:rgba(255,255,255,0.92);font-size:13.5px;\">" + echap(tMvt("sous_titre_page")) + "</p>" +
            "</div>" +
          "</div>" +
          "<button type=\"button\" id=\"mvt-btn-aller-formulaire\" style=\"padding:9px 15px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);background:#ffffff;color:#1d4ed8;font-weight:700;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;\"><i class=\"fas fa-plus\"></i> <span id=\"mvt-txt-btn-nouveau\">" + echap(tMvt("nouveau_mouvement")) + "</span></button>" +
        "</div>" +

        "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px;\">" +
          "<div style=\"background:#eef4ff;border:1px solid #dbeafe;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;\">" +
            "<div style=\"width:42px;height:42px;border-radius:10px;background:#dbeafe;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:18px;\"><i class=\"fas fa-arrows-rotate\"></i></div>" +
            "<div><div id=\"mvt-kpi-total\" style=\"font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;\">0</div><div id=\"mvt-lbl-kpi-total\" style=\"font-size:12px;color:#475569;font-weight:500;margin-top:2px;\">" + echap(tMvt("kpi_total")) + "</div></div>" +
          "</div>" +
          "<div style=\"background:#ecfdf5;border:1px solid #d1fae5;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;\">" +
            "<div style=\"width:42px;height:42px;border-radius:10px;background:#d1fae5;color:#16a34a;display:flex;align-items:center;justify-content:center;font-size:18px;\"><i class=\"fas fa-circle-check\"></i></div>" +
            "<div><div id=\"mvt-kpi-valides\" style=\"font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;\">0</div><div id=\"mvt-lbl-kpi-valides\" style=\"font-size:12px;color:#475569;font-weight:500;margin-top:2px;\">" + echap(tMvt("kpi_valides")) + "</div></div>" +
          "</div>" +
          "<div style=\"background:#fff7ed;border:1px solid #ffedd5;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;\">" +
            "<div style=\"width:42px;height:42px;border-radius:10px;background:#ffedd5;color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:18px;\"><i class=\"fas fa-hourglass-half\"></i></div>" +
            "<div><div id=\"mvt-kpi-attente\" style=\"font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;\">0</div><div id=\"mvt-lbl-kpi-attente\" style=\"font-size:12px;color:#475569;font-weight:500;margin-top:2px;\">" + echap(tMvt("kpi_attente")) + "</div></div>" +
          "</div>" +
          "<div style=\"background:#fef2f2;border:1px solid #fee2e2;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;\">" +
            "<div style=\"width:42px;height:42px;border-radius:10px;background:#fee2e2;color:#dc2626;display:flex;align-items:center;justify-content:center;font-size:18px;\"><i class=\"fas fa-circle-xmark\"></i></div>" +
            "<div><div id=\"mvt-kpi-refuses\" style=\"font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;\">0</div><div id=\"mvt-lbl-kpi-refuses\" style=\"font-size:12px;color:#475569;font-weight:500;margin-top:2px;\">" + echap(tMvt("kpi_refuses")) + "</div></div>" +
          "</div>" +
          "<div style=\"background:#f5f3ff;border:1px solid #ede9fe;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:12px;\">" +
            "<div style=\"width:42px;height:42px;border-radius:10px;background:#ede9fe;color:#7c3aed;display:flex;align-items:center;justify-content:center;font-size:18px;\"><i class=\"fas fa-calendar-check\"></i></div>" +
            "<div><div id=\"mvt-kpi-encours\" style=\"font-size:22px;font-weight:800;color:#0f172a;line-height:1.1;\">0</div><div id=\"mvt-lbl-kpi-encours\" style=\"font-size:12px;color:#475569;font-weight:500;margin-top:2px;\">" + echap(tMvt("kpi_en_cours")) + "</div></div>" +
          "</div>" +
        "</div>" +

        "<div style=\"background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;display:grid;gap:14px;\">" +
          "<div style=\"display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;\">" +
            "<div style=\"display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:#0f172a;\"><i class=\"fas fa-list-ul\" style=\"color:#1d6ef2;\"></i><span id=\"mvt-liste-titre\">" + echap(tMvt("liste_titre")) + "</span></div>" +
            "<div style=\"display:flex;flex-wrap:wrap;align-items:center;gap:8px;\">" +
              "<button type=\"button\" id=\"mvt-btn-csv\" style=\"padding:7px 12px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;\"><i class=\"fas fa-file-excel\"></i> <span>" + echap(tMvt("export_csv")) + "</span></button>" +
              "<button type=\"button\" id=\"mvt-btn-pdf\" style=\"padding:7px 12px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;\"><i class=\"fas fa-file-pdf\"></i> <span>" + echap(tMvt("imprimer_pdf")) + "</span></button>" +
            "</div>" +
          "</div>" +
          "<div style=\"display:flex;flex-wrap:wrap;align-items:center;gap:10px;\">" +
            "<input id=\"mvt-recherche\" type=\"search\" value=\"" + echap(filtreRecherche) + "\" placeholder=\"" + echap(tMvt("recherche_placeholder")) + "\" style=\"flex:1;min-width:220px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" />" +
            "<select id=\"mvt-filtre-type\" style=\"padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\"><option value=\"\">" + echap(tMvt("tous_types")) + "</option>" + optionsFiltreType + "</select>" +
            "<select id=\"mvt-filtre-statut\" style=\"padding:8px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\"><option value=\"\">" + echap(tMvt("tous_statuts")) + "</option>" + optionsFiltreStatut + "</select>" +
            "<button type=\"button\" id=\"mvt-btn-reset-filtres\" style=\"padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:13px;font-weight:600;cursor:pointer;\">" + echap(tMvt("reinitialiser")) + "</button>" +
          "</div>" +
          "<div id=\"mvt-zone-tableau\"></div>" +
        "</div>" +

        "<div id=\"mvt-section-formulaire\" style=\"display:" + (formulaireOuvert ? "flex" : "none") + ";position:fixed;inset:0;z-index:2000;background:rgba(15,23,42,0.55);backdrop-filter:blur(2px);align-items:center;justify-content:center;padding:20px;overflow-y:auto;\"><div style=\"width:100%;max-width:980px;max-height:90vh;overflow-y:auto;background:#ffffff;border:1px solid #dbeafe;border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(15,23,42,0.3);margin:auto;display:grid;gap:14px;\">" +
          "<div style=\"display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;\">" +
            "<div style=\"display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:#1d4ed8;\"><i class=\"fas fa-square-plus\"></i><span id=\"mvt-form-titre\">" + echap(tMvt("form_ajouter_titre")) + "</span></div>" +
            "<div style=\"display:flex;align-items:center;gap:8px;\">" +
              "<button type=\"button\" id=\"mvt-btn-aide\" style=\"padding:5px 10px;border-radius:999px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:600;cursor:pointer;\"><i class=\"fas fa-circle-question\"></i> " + echap(tMvt("aide_btn")) + "</button>" +
              "<button type=\"button\" id=\"mvt-btn-annuler-edition\" style=\"display:none;padding:6px 11px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:12px;font-weight:600;cursor:pointer;\">" + echap(tMvt("btn_annuler_edition")) + "</button>" +
            "</div>" +
          "</div>" +
          "<div id=\"mvt-encart-aide\" style=\"display:none;padding:10px 12px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd;color:#0369a1;font-size:12.5px;\">" + echap(tMvt("aide_texte")) + "</div>" +

          "<form id=\"mvt-formulaire-complet\" style=\"display:grid;gap:14px;\">" +
            "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;\">" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;\">" + echap(tMvt("lbl_id_mouvement")) + "</label><input id=\"mvt-id-mouvement\" type=\"text\" readonly style=\"width:100%;padding:8px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;color:#64748b;font-size:13px;\" /></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_reference")) + " </label><div style=\"display:flex;gap:6px;\"><input id=\"mvt-reference\" type=\"text\" required placeholder=\"" + echap(tMvt("ph_reference")) + "\" style=\"flex:1;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" /><button type=\"button\" id=\"mvt-btn-gen-ref\" title=\"" + echap(tMvt("btn_generer_ref")) + "\" style=\"padding:0 10px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;\"><i class=\"fas fa-wand-magic-sparkles\"></i></button></div></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_stage")) + " </label><select id=\"mvt-stage\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsSelectStage() + "</select></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_stagiaire")) + " </label><select id=\"mvt-stagiaire\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsSelectStagiaire() + "</select></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_affectation")) + "</label><select id=\"mvt-affectation\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsSelectAffectation() + "</select></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_type")) + " </label><select id=\"mvt-type\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsFormType + "</select></div>" +
            "</div>" +

            "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;\">" +
              "<div style=\"background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;display:grid;gap:8px;\">" +
                "<div style=\"display:flex;align-items:center;justify-content:space-between;\"><span style=\"font-size:12px;font-weight:700;color:#334155;\">" + echap(tMvt("col_service")) + "</span><button type=\"button\" id=\"mvt-btn-swap-srv\" style=\"padding:3px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font-size:11.5px;cursor:pointer;\"><i class=\"fas fa-right-left\"></i> " + echap(tMvt("btn_inverser_srv")) + "</button></div>" +
                "<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:8px;\">" +
                  "<div><label style=\"display:block;font-size:11.5px;color:#64748b;margin-bottom:3px;\">" + echap(tMvt("lbl_ancien_service")) + "</label><select id=\"mvt-ancien-service\" style=\"width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;background:#fff;\">" + optionsSelectService() + "</select></div>" +
                  "<div><label style=\"display:block;font-size:11.5px;color:#64748b;margin-bottom:3px;\">" + echap(tMvt("lbl_nouveau_service")) + "</label><select id=\"mvt-nouveau-service\" style=\"width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;background:#fff;\">" + optionsSelectService() + "</select></div>" +
                "</div>" +
              "</div>" +
              "<div style=\"background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;display:grid;gap:8px;\">" +
                "<div style=\"display:flex;align-items:center;justify-content:space-between;\"><span style=\"font-size:12px;font-weight:700;color:#334155;\">" + echap(tMvt("col_encadreur")) + "</span><button type=\"button\" id=\"mvt-btn-swap-enc\" style=\"padding:3px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font-size:11.5px;cursor:pointer;\"><i class=\"fas fa-right-left\"></i> " + echap(tMvt("btn_inverser_enc")) + "</button></div>" +
                "<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:8px;\">" +
                  "<div><label style=\"display:block;font-size:11.5px;color:#64748b;margin-bottom:3px;\">" + echap(tMvt("lbl_ancien_encadreur")) + "</label><select id=\"mvt-ancien-encadreur\" style=\"width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;background:#fff;\">" + optionsSelectEncadreur() + "</select></div>" +
                  "<div><label style=\"display:block;font-size:11.5px;color:#64748b;margin-bottom:3px;\">" + echap(tMvt("lbl_nouvel_encadreur")) + "</label><select id=\"mvt-nouvel-encadreur\" style=\"width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;background:#fff;\">" + optionsSelectEncadreur() + "</select></div>" +
                "</div>" +
              "</div>" +
            "</div>" +

            "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;\">" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_date_mouvement")) + " </label><input id=\"mvt-date-mouvement\" type=\"date\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" /></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_date_effet")) + " </label><input id=\"mvt-date-effet\" type=\"date\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" /></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_nouvelle_date_fin")) + "</label><input id=\"mvt-nouvelle-date-fin\" type=\"date\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" /></div>" +
              "<div style=\"grid-column:span 2;min-width:220px;\"><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_motif")) + " </label><input id=\"mvt-motif\" type=\"text\" required maxlength=\"255\" placeholder=\"" + echap(tMvt("ph_motif")) + "\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" /></div>" +
            "</div>" +

            "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;\">" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_statut")) + " </label><select id=\"mvt-statut\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsFormStatut + "</select></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_demande_par")) + " </label><select id=\"mvt-demande-par\" required style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsSelectUtilisateur("", true) + "</select></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_valide_par")) + "</label><select id=\"mvt-valide-par\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;\">" + optionsSelectUtilisateur("", true) + "</select></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_date_validation")) + "</label><input id=\"mvt-date-validation\" type=\"datetime-local\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;\" /></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;\">" + echap(tMvt("lbl_date_creation")) + "</label><input id=\"mvt-date-creation\" type=\"text\" readonly style=\"width:100%;padding:8px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;color:#64748b;font-size:13px;\" /></div>" +
            "</div>" +

            "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;\">" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_description")) + "</label><textarea id=\"mvt-description\" rows=\"2\" placeholder=\"" + echap(tMvt("ph_description")) + "\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;\"></textarea></div>" +
              "<div><label style=\"display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;\">" + echap(tMvt("lbl_observation")) + "</label><textarea id=\"mvt-observation\" rows=\"2\" placeholder=\"" + echap(tMvt("ph_observation")) + "\" style=\"width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:vertical;\"></textarea></div>" +
            "</div>" +

            "<div style=\"display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-top:6px;\">" +
              "<button type=\"button\" id=\"mvt-btn-reinitialiser-form\" style=\"padding:9px 16px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;\"><i class=\"fas fa-rotate-left\"></i> <span>" + echap(tMvt("reinitialiser")) + "</span></button><button type=\"button\" id=\"mvt-btn-abandonner-form\" style=\"padding:9px 16px;border-radius:8px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;\"><i class=\"fas fa-xmark\"></i> <span>Abandonner</span></button>" +
              "<button type=\"submit\" id=\"mvt-btn-enregistrer\" style=\"padding:9px 18px;border-radius:8px;border:none;background:#1d6ef2;color:#ffffff;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;\"><i class=\"fas fa-floppy-disk\"></i> " + echap(idEditionCourante ? tMvt("btn_mettre_a_jour") : tMvt("btn_enregistrer")) + "</button>" +
            "</div>" +
          "</form></div></div>" + "</div>";

    remplirFormulairePourEdition(null);
    mettreAJourKpi();
    rendreTableau();

    conteneur.querySelector("#mvt-recherche")?.addEventListener("input", (e) => {
      filtreRecherche = String(e.target.value || "").trim().toLowerCase();
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#mvt-filtre-type")?.addEventListener("change", (e) => {
      filtreType = String(e.target.value || "");
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#mvt-filtre-statut")?.addEventListener("change", (e) => {
      filtreStatut = String(e.target.value || "");
      pageCourante = 1;
      rendreTableau();
    });

    conteneur.querySelector("#mvt-btn-reset-filtres")?.addEventListener("click", () => {
      filtreRecherche = "";
      filtreType = "";
      filtreStatut = "";
      pageCourante = 1;
      rendre(conteneur);
    });

    
  function fermerFormulaireModal() {
    if (typeof remplirFormulairePourEdition === "function") {
      try { remplirFormulairePourEdition(null); } catch (_) {}
    }
    setAffichageFormulaireModal(false);
  }

    conteneur.querySelector("#mvt-btn-aller-formulaire")?.addEventListener("click", () => {
      if (typeof remplirFormulairePourEdition === "function") {
        try { remplirFormulairePourEdition(null); } catch (_) {}
      }
      setAffichageFormulaireModal(true);
    });

    conteneur.querySelector("#mvt-btn-csv")?.addEventListener("click", exporterCsv);
    conteneur.querySelector("#mvt-btn-pdf")?.addEventListener("click", () => window.print());

    conteneur.querySelector("#mvt-btn-aide")?.addEventListener("click", () => {
      const box = conteneur.querySelector("#mvt-encart-aide");
      if (box) box.style.display = box.style.display === "none" ? "block" : "none";
    });

    conteneur.querySelector("#mvt-btn-gen-ref")?.addEventListener("click", () => {
      const inpRef = conteneur.querySelector("#mvt-reference");
      if (inpRef) inpRef.value = genererReferenceAuto();
    });

    conteneur.querySelector("#mvt-btn-swap-srv")?.addEventListener("click", () => {
      const a = conteneur.querySelector("#mvt-ancien-service") || document.querySelector("#mvt-ancien-service");
      const b = conteneur.querySelector("#mvt-nouveau-service") || document.querySelector("#mvt-nouveau-service");
      if (a && b) {
        const tmp = a.value;
        a.value = b.value;
        b.value = tmp;
        a.dispatchEvent(new Event("input", { bubbles: true }));
        a.dispatchEvent(new Event("change", { bubbles: true }));
        b.dispatchEvent(new Event("input", { bubbles: true }));
        b.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    conteneur.querySelector("#mvt-btn-swap-enc")?.addEventListener("click", () => {
      const a = conteneur.querySelector("#mvt-ancien-encadreur") || document.querySelector("#mvt-ancien-encadreur");
      const b = conteneur.querySelector("#mvt-nouvel-encadreur") || document.querySelector("#mvt-nouvel-encadreur");
      if (a && b) {
        const tmp = a.value;
        a.value = b.value;
        b.value = tmp;
        a.dispatchEvent(new Event("input", { bubbles: true }));
        a.dispatchEvent(new Event("change", { bubbles: true }));
        b.dispatchEvent(new Event("input", { bubbles: true }));
        b.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    conteneur.querySelector("#mvt-btn-fermer-formulaire")?.addEventListener("click", (ev) => {
      ev.preventDefault();
      fermerFormulaireModal();
    });
    conteneur.querySelector("#mvt-section-formulaire")?.addEventListener("click", (ev) => {
      if (ev.target && ev.target.id === "mvt-section-formulaire") {
        formulaireOuvert = false;
        idEditionCourante = null;
        rendreTableau();
      }
    });
    conteneur.querySelector("#mvt-btn-abandonner-form")?.addEventListener("click", (ev) => {
      ev.preventDefault();
      fermerFormulaireModal();
    });
    conteneur.querySelector("#mvt-btn-reinitialiser-form")?.addEventListener("click", () => {
      remplirFormulairePourEdition(null);
    });

    conteneur.querySelector("#mvt-btn-annuler-edition")?.addEventListener("click", () => {
      remplirFormulairePourEdition(null);
    });

    conteneur.querySelector("#mvt-formulaire-complet")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const g = (id) => conteneur.querySelector(id)?.value ?? "";
        const toIntOrNull = (v) => (String(v).trim() !== "" ? Number(v) : null);
        const toStrOrNull = (v) => (String(v).trim() !== "" ? String(v).trim() : null);

        const payload = {
          reference_mouvement: String(g("#mvt-reference")).trim(),
          id_stage: toIntOrNull(g("#mvt-stage")),
          id_stagiaire: toIntOrNull(g("#mvt-stagiaire")),
          id_affectation: toIntOrNull(g("#mvt-affectation")),
          type_mouvement: String(g("#mvt-type")).trim(),
          ancien_service: toIntOrNull(g("#mvt-ancien-service")),
          nouveau_service: toIntOrNull(g("#mvt-nouveau-service")),
          ancien_encadreur: toIntOrNull(g("#mvt-ancien-encadreur")),
          nouvel_encadreur: toIntOrNull(g("#mvt-nouvel-encadreur")),
          date_mouvement: String(g("#mvt-date-mouvement")).trim(),
          date_effet: String(g("#mvt-date-effet")).trim(),
          nouvelle_date_fin: toStrOrNull(g("#mvt-nouvelle-date-fin")),
          motif: String(g("#mvt-motif")).trim(),
          description: toStrOrNull(g("#mvt-description")),
          demande_par: toIntOrNull(g("#mvt-demande-par")),
          valide_par: toIntOrNull(g("#mvt-valide-par")),
          date_validation: toStrOrNull(g("#mvt-date-validation")),
          statut: String(g("#mvt-statut") || "propose").trim(),
          observation: toStrOrNull(g("#mvt-observation"))
        };

        if (!payload.reference_mouvement || !payload.id_stage || !payload.id_stagiaire || !payload.type_mouvement || !payload.date_mouvement || !payload.date_effet || !payload.motif || !payload.demande_par) {
          Alertes?.afficher?.(tMvt("msg_obligatoires"), "erreur");
          return;
        }

        if (idEditionCourante) {
          try {
      await ApiClient.requete("/mouvements/" + idEditionCourante, { methode: "PUT", corps: payload });
    } catch (errPut) {
      if (errPut && (errPut.statut === 404 || errPut.status === 404)) {
        throw new Error("La modification directe d'un mouvement (PUT /api/mouvements/:id) n'est pas disponible sur le serveur.");
      }
      throw errPut;
    }
          Alertes?.afficher?.(tMvt("msg_mis_a_jour"), "succes");
        } else {
          await ApiClient.requete("/mouvements", { methode: "POST", corps: payload });
          Alertes?.afficher?.(tMvt("msg_enregistre"), "succes");
        }

        await chargerDonneesReference();
        remplirFormulairePourEdition(null);
          if (typeof fermerFormulaireModal === "function") {
            fermerFormulaireModal();
          } else {
            formulaireOuvert = false;
            idEditionCourante = null;
            const secForm = document.getElementById("mvt-section-formulaire");
            if (secForm) secForm.style.display = "none";
          }
        mettreAJourKpi();
        rendreTableau();
      } catch (err) {
        Alertes?.afficher?.(err?.message || "Erreur mouvement", "erreur");
      }
    });

    conteneur.addEventListener("click", async (e) => {
      const btnVoir = e.target.closest(".mvt-act-voir");
      const btnMod = e.target.closest(".mvt-act-modifier");
      const btnVal = e.target.closest(".mvt-act-valider");
      const btnRef = e.target.closest(".mvt-act-refuser");
      const btnSup = e.target.closest(".mvt-act-supprimer");

      const cibleBtn = btnVoir || btnMod || btnVal || btnRef || btnSup;
      if (!cibleBtn) return;

      const id = cibleBtn.dataset.id;
      const item = cacheMouvements.find((x) => String(x.id_mouvement) === String(id));
      if (!item) return;

      try {
        if (btnVoir) {
          ouvrirModaleDetails(item);
        } else if (btnMod) {
          conteneurCourant = conteneurCourant || conteneur;
          formulaireOuvert = true;
          remplirFormulairePourEdition(item);
          if (typeof setAffichageFormulaireModal === "function") {
            setAffichageFormulaireModal(true);
          } else {
            const sec = document.getElementById("mvt-section-formulaire") || conteneur.querySelector("#mvt-section-formulaire");
            if (sec) {
              sec.style.display = "flex";
              sec.style.zIndex = "2000";
            }
          }
        } else if (btnVal) {
          await ApiClient.requete("/mouvements/" + id + "/valider", { methode: "POST", corps: {} });
          Alertes?.afficher?.(tMvt("msg_valide"), "succes");
          await chargerDonneesReference();
          mettreAJourKpi();
          rendreTableau();
        } else if (btnRef) {
          const obs = prompt(tMvt("prompt_refus"));
          if (!obs) return;
          await ApiClient.requete("/mouvements/" + id + "/refuser", { methode: "POST", corps: { observation: obs } });
          Alertes?.afficher?.(tMvt("msg_refuse"), "info");
          await chargerDonneesReference();
          mettreAJourKpi();
          rendreTableau();
        } else if (btnSup) {
          if (!confirm(tMvt("confirm_supprimer"))) return;
          try {
      await ApiClient.requete("/mouvements/" + id, { methode: "DELETE" });
    } catch (errDel) {
      if (errDel && (errDel.statut === 404 || errDel.status === 404)) {
        throw new Error("La suppression directe d'un mouvement (DELETE /api/mouvements/:id) n'est pas disponible sur le serveur.");
      }
      throw errDel;
    }
          Alertes?.afficher?.(tMvt("msg_supprime"), "succes");
          await chargerDonneesReference();
          mettreAJourKpi();
          rendreTableau();
        }
      } catch (err) {
        Alertes?.afficher?.(err?.message || "Erreur opération mouvement", "erreur");
      }
    });
  }

  let __mvtLangTimer = null;
  let __mvtLangBusy = false;

  function synchroniserLangueMouvements() {
    if (__mvtLangBusy || !conteneurCourant || !document.body?.contains(conteneurCourant)) return;
    __mvtLangBusy = true;
    try {
      const r = conteneurCourant;
      const setTxt = (sel, txt) => {
        const el = r.querySelector(sel);
        if (el && el.textContent !== txt) el.textContent = txt;
      };
      const setPh = (sel, txt) => {
        const el = r.querySelector(sel);
        if (el && el.placeholder !== txt) el.placeholder = txt;
      };
      const setLabelForInput = (inputSel, txt) => {
        const inp = r.querySelector(inputSel);
        let parent = inp ? inp.parentElement : null;
        let lbl = null;
        while (parent && parent !== r) {
          lbl = parent.querySelector(":scope > label");
          if (lbl) break;
          parent = parent.parentElement;
        }
        if (lbl && lbl.textContent.trim() !== txt) lbl.textContent = txt;
      };

      setTxt("#mvt-titre-banniere", tMvt("titre_page"));
      setTxt("#mvt-sous-titre-banniere", tMvt("sous_titre_page"));
      setTxt("#mvt-txt-btn-nouveau", tMvt("nouveau_mouvement"));
      setTxt("#mvt-lbl-kpi-total", tMvt("kpi_total"));
      setTxt("#mvt-lbl-kpi-valides", tMvt("kpi_valides"));
      setTxt("#mvt-lbl-kpi-attente", tMvt("kpi_attente"));
      setTxt("#mvt-lbl-kpi-refuses", tMvt("kpi_refuses"));
      setTxt("#mvt-lbl-kpi-encours", tMvt("kpi_en_cours"));
      setTxt("#mvt-liste-titre", tMvt("liste_titre"));

      const btnCsvSpan = r.querySelector("#mvt-btn-csv span");
      if (btnCsvSpan) btnCsvSpan.textContent = tMvt("export_csv");
      const btnPdfSpan = r.querySelector("#mvt-btn-pdf span");
      if (btnPdfSpan) btnPdfSpan.textContent = tMvt("imprimer_pdf");

      setPh("#mvt-recherche", tMvt("recherche_placeholder"));

      const selT = r.querySelector("#mvt-filtre-type");
      if (selT) {
        for (const opt of selT.options) {
          opt.textContent = opt.value === "" ? tMvt("tous_types") : libelleType(opt.value);
        }
      }
      const selS = r.querySelector("#mvt-filtre-statut");
      if (selS) {
        for (const opt of selS.options) {
          opt.textContent = opt.value === "" ? tMvt("tous_statuts") : libelleStatut(opt.value);
        }
      }
      setTxt("#mvt-btn-reset-filtres", tMvt("reinitialiser"));

      setTxt("#mvt-form-titre", idEditionCourante ? tMvt("form_editer_titre") : tMvt("form_ajouter_titre"));
      const btnAide = r.querySelector("#mvt-btn-aide");
      if (btnAide) {
        const tAide = tMvt("aide_btn");
        btnAide.innerHTML = '<i class="fas fa-circle-question"></i> ' + echap(tAide !== "aide_btn" ? tAide : "Aide");
      }
      setTxt("#mvt-btn-annuler-edition", tMvt("btn_annuler_edition"));
      const encartAide = r.querySelector("#mvt-encart-aide");
      if (encartAide) {
        const tAideTxt = tMvt("aide_texte");
        if (tAideTxt && tAideTxt !== "aide_texte") encartAide.textContent = tAideTxt;
      }

      setLabelForInput("#mvt-id-mouvement", tMvt("lbl_id_mouvement"));
      setLabelForInput("#mvt-reference", tMvt("lbl_reference"));
      setPh("#mvt-reference", tMvt("ph_reference"));
      const btnGenRef = r.querySelector("#mvt-btn-gen-ref");
      if (btnGenRef) btnGenRef.title = tMvt("btn_generer_ref");

      setLabelForInput("#mvt-stage", tMvt("lbl_stage"));
      setLabelForInput("#mvt-stagiaire", tMvt("lbl_stagiaire"));
      setLabelForInput("#mvt-affectation", tMvt("lbl_affectation"));
      setLabelForInput("#mvt-type", tMvt("lbl_type"));

      const selTypeForm = r.querySelector("#mvt-type");
      if (selTypeForm) {
        for (const opt of selTypeForm.options) {
          opt.textContent = libelleType(opt.value);
        }
      }

      const colSrvSpan = r.querySelector("#mvt-btn-swap-srv")?.parentElement?.querySelector("span");
      if (colSrvSpan) colSrvSpan.textContent = tMvt("col_service");
      const btnSwapSrv = r.querySelector("#mvt-btn-swap-srv");
      if (btnSwapSrv) {
        btnSwapSrv.innerHTML = '<i class="fas fa-right-left"></i> ' + echap(tMvt("btn_inverser_srv"));
      }
      setLabelForInput("#mvt-ancien-service", tMvt("lbl_ancien_service"));
      setLabelForInput("#mvt-nouveau-service", tMvt("lbl_nouveau_service"));

      const colEncSpan = r.querySelector("#mvt-btn-swap-enc")?.parentElement?.querySelector("span");
      if (colEncSpan) colEncSpan.textContent = tMvt("col_encadreur");
      const btnSwapEnc = r.querySelector("#mvt-btn-swap-enc");
      if (btnSwapEnc) {
        btnSwapEnc.innerHTML = '<i class="fas fa-right-left"></i> ' + echap(tMvt("btn_inverser_enc"));
      }
      setLabelForInput("#mvt-ancien-encadreur", tMvt("lbl_ancien_encadreur"));
      setLabelForInput("#mvt-nouvel-encadreur", tMvt("lbl_nouvel_encadreur"));

      setLabelForInput("#mvt-date-mouvement", tMvt("lbl_date_mouvement"));
      setLabelForInput("#mvt-date-effet", tMvt("lbl_date_effet"));
      setLabelForInput("#mvt-nouvelle-date-fin", tMvt("lbl_nouvelle_date_fin"));
      setLabelForInput("#mvt-motif", tMvt("lbl_motif"));
      setPh("#mvt-motif", tMvt("ph_motif"));

      setLabelForInput("#mvt-statut", tMvt("lbl_statut"));
      const selStatutForm = r.querySelector("#mvt-statut");
      if (selStatutForm) {
        for (const opt of selStatutForm.options) {
          opt.textContent = libelleStatut(opt.value);
        }
      }

      setLabelForInput("#mvt-demande-par", tMvt("lbl_demande_par"));
      setLabelForInput("#mvt-valide-par", tMvt("lbl_valide_par"));
      setLabelForInput("#mvt-date-validation", tMvt("lbl_date_validation"));
      setLabelForInput("#mvt-date-creation", tMvt("lbl_date_creation"));

      setLabelForInput("#mvt-description", tMvt("lbl_description"));
      setPh("#mvt-description", tMvt("ph_description"));
      setLabelForInput("#mvt-observation", tMvt("lbl_observation"));
      setPh("#mvt-observation", tMvt("ph_observation"));

      const btnResetSpan = r.querySelector("#mvt-btn-reinitialiser-form span");
      if (btnResetSpan) btnResetSpan.textContent = tMvt("reinitialiser");

      const btnAbandonSpan = r.querySelector("#mvt-btn-abandonner-form span");
      if (btnAbandonSpan) {
        const tBtnAb = tMvt("btn_abandonner");
        const tAb = tMvt("abandonner");
        btnAbandonSpan.textContent = (tBtnAb && tBtnAb !== "btn_abandonner")
          ? tBtnAb
          : ((tAb && tAb !== "abandonner") ? tAb : btnAbandonSpan.textContent);
      }

      const btnEnreg = r.querySelector("#mvt-btn-enregistrer");
      if (btnEnreg) {
        const lblEnreg = idEditionCourante ? tMvt("btn_mettre_a_jour") : tMvt("btn_enregistrer");
        btnEnreg.innerHTML = '<i class="fas fa-floppy-disk"></i> ' + echap(lblEnreg);
      }

      rendreTableau();
    } finally {
      __mvtLangBusy = false;
    }
  }
  if (!window.__mvtListenerChangementLangue) {
    window.__mvtListenerChangementLangue = true;
    const planifierSyncMvt = () => {
      clearTimeout(__mvtLangTimer);
      __mvtLangTimer = setTimeout(() => {
        if (typeof synchroniserLangueMouvements === "function") {
          synchroniserLangueMouvements();
        }
      }, 25);
    };
    window.addEventListener("changement-langue", planifierSyncMvt);
    window.addEventListener("languagechange", planifierSyncMvt);
    window.addEventListener("storage", (ev) => {
      if (!ev.key || /lang/i.test(ev.key)) planifierSyncMvt();
    });
  }

  function avecTimeout(promesse, ms = 4000) {
    return Promise.race([
      promesse,
      new Promise((resolve) => setTimeout(() => resolve([]), ms))
    ]);
  }

  async function initialiser(conteneur) {
    const cible = conteneur || document.getElementById("contenu-principal");
    if (!cible) return;
    cible.style.display = "block";
    cible.style.visibility = "visible";
    cible.style.opacity = "1";
    try {
      await avecTimeout(chargerDonneesReference(), 4000);
    } catch (err) {
      console.warn("[PageMouvements] chargement données:", err);
    }
    try {
      await rendre(cible);
    } catch (err) {
      console.error("[PageMouvements] rendu:", err);
      cible.innerHTML = "<div style=\"padding:16px;background:#fff;border:1px solid #fecaca;border-radius:10px;color:#b91c1c;\">Erreur d'affichage Mouvements : " + echap(err && (err.message || err)) + "</div>";
    }
  }
  /* mvt-final-modal-edit-fix */
  function fermerModaleOuverteMvt() {
    if (typeof fermerFormulaireModal === "function") {
      try { fermerFormulaireModal(); } catch (_) {}
    } else {
      const formModal = document.getElementById("mvt-section-formulaire");
      if (formModal) formModal.style.display = "none";
    }
    if (typeof FenetreModale?.fermer === "function") {
      try { FenetreModale.fermer(); } catch (_) {}
    }
    document.querySelectorAll("button").forEach((b) => {
      const t = (b.textContent || "").trim();
      const cls = b.className || "";
      if ((t === "×" || t === "✕" || /fermer|close/i.test(cls) || /fermer/i.test(b.title || "")) && b.id !== "mvt-btn-fermer-formulaire") {
        const box = b.closest("[role='dialog'], .modal, .fenetre-modale, div[style*='position:fixed'], div[style*='position: fixed']");
        if (box && box.id !== "mvt-section-formulaire" && box.id !== "contenu-principal") {
          box.style.display = "none";
          if (!box.id) box.remove();
        }
      }
    });
  }

  if (!window.__mvtFinalListenersBound) {
    window.__mvtFinalListenersBound = true;
    document.addEventListener("click", (ev) => {
      const target = ev.target;
      if (!(target instanceof Element)) return;

      // Clic sur Modifier (icône crayon)
      const btnMod = target.closest(".mvt-act-modifier");
      if (btnMod) {
        ev.preventDefault();
        const idMvt = btnMod.getAttribute("data-id");
        const item = Array.isArray(cacheMouvements)
          ? cacheMouvements.find((x) => String(x.id_mouvement ?? x.id ?? "") === String(idMvt ?? ""))
          : null;
        if (item) {
          if (typeof FenetreModale?.fermer === "function") {
            try { FenetreModale.fermer(); } catch (_) {}
          }
          conteneurCourant = conteneurCourant || document.getElementById("contenu-principal") || document.body;
          formulaireOuvert = true;
          remplirFormulairePourEdition(item);
          if (typeof setAffichageFormulaireModal === "function") {
            setAffichageFormulaireModal(true);
          } else {
            const sec = document.getElementById("mvt-section-formulaire");
            if (sec) {
              sec.style.display = "flex";
              sec.style.zIndex = "2000";
            }
          }
        }
        return;
      }

      // Clic sur Abandonner ou sur un bouton × de fermeture
      if (target.closest("#mvt-btn-abandonner-form")) {
        ev.preventDefault();
        fermerModaleOuverteMvt();
        return;
      }

      const btnClose = target.closest("button");
      if (btnClose) {
        const txt = (btnClose.textContent || "").trim();
        const title = (btnClose.getAttribute("title") || btnClose.getAttribute("aria-label") || "").trim();
        if (
          btnClose.id === "mvt-btn-fermer-formulaire" ||
          txt === "×" ||
          txt === "✕" ||
          txt === "X" ||
          /fermer/i.test(title)
        ) {
          ev.preventDefault();
          fermerModaleOuverteMvt();
        }
      }
    }, true);

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        fermerModaleOuverteMvt();
      }
    });
  }

  /* mvt-use-trads-zone */
  const __mapCleZoneMvt = {
    titre_page: "titre_page_mouvements",
    sous_titre_page: "sous_titre_page_mouvements"
  };
  if (typeof tMvt === "function") {
    const __baseTMvt = tMvt;
    window.__tMvtZoneOverride = function(cle, params = {}) {
      let val = "";
      if (typeof window.tMouvementZone === "function") {
        const cleZone = (__mapCleZoneMvt && __mapCleZoneMvt[cle]) || cle;
        const candidat = window.tMouvementZone(cleZone, "");
        if (candidat && candidat !== cleZone) {
          val = candidat;
        }
      }
      if (!val) {
        val = __baseTMvt(cle, params);
      } else if (params && typeof params === "object") {
        for (const k of Object.keys(params)) {
          val = val.replace(new RegExp("\\{" + k + "\\}", "g"), String(params[k]));
        }
      }
      return val;
    };
  }




  return { rendre, initialiser };
})();

window.Pages = window.Pages || {};
  document.addEventListener("click", (ev) => {
    const target = ev.target;
    if (!(target instanceof Element)) return;
    if (target.closest("#mvt-btn-fermer-formulaire, #mvt-btn-abandonner-form")) {
      ev.preventDefault();
      if (typeof fermerFormulaireModal === "function") {
        fermerFormulaireModal();
      } else {
        const modal = document.getElementById("mvt-section-formulaire");
        if (modal) modal.style.display = "none";
      }
      return;
    }
    const modal = document.getElementById("mvt-section-formulaire");
    if (modal && target === modal && modal.style.display !== "none") {
      if (typeof fermerFormulaireModal === "function") {
        fermerFormulaireModal();
      } else {
        modal.style.display = "none";
      }
    }
  });


  window.Pages.mouvements = PageMouvements;
window.PageMouvements = PageMouvements;

(() => {
  if (document.getElementById('mvt-scroll-vertical-fix')) return;
  const st = document.createElement('style');
  st.id = 'mvt-scroll-vertical-fix';
  st.textContent = `
    #mvt-zone-liste .table-responsive,
    #mvt-zone-liste .dataTables_wrapper,
    [id*="mvt"] .table-responsive,
    [id*="mouv"] .table-responsive {
      overflow-x: auto !important;
      overflow-y: auto !important;
      max-height: 440px !important;
      width: 100% !important;
    }
    #mvt-pag-btns,
    .mvt-page-num,
    #mvt-page-prev,
    #mvt-page-next {
      display: none !important;
    }
  `;
  document.head.appendChild(st);
})();





/* mvt-role-status-bar */
(() => {
  const STATUT_META = {
    propose:               { icon: "fa-paper-plane",    color: "#0284c7", bg: "#e0f2fe", label: "Proposé" },
    en_attente_validation: { icon: "fa-hourglass-half", color: "#b45309", bg: "#fef3c7", label: "En attente" },
    valide:                { icon: "fa-circle-check",   color: "#15803d", bg: "#dcfce7", label: "Validé" },
    refuse:                { icon: "fa-circle-xmark",   color: "#b91c1c", bg: "#fee2e2", label: "Refusé" },
    annule:                { icon: "fa-ban",            color: "#475569", bg: "#f1f5f9", label: "Annulé" }
  };

  // 5 acteurs : admin, directeur, responsable / responsable_stage, encadreur, stagiaire
  const STATUTS_PAR_ROLE = {
    admin:             ["propose", "en_attente_validation", "valide", "refuse", "annule"],
    directeur:         ["en_attente_validation", "valide", "refuse", "annule"],
    responsable:       ["propose", "en_attente_validation", "annule"],
    responsable_stage: ["propose", "en_attente_validation", "annule"],
    encadreur:         [],
    stagiaire:         []
  };

  function lireRoleUtilisateur() {
    const candidats = [
      window.Authentification?.obtenirUtilisateur?.(),
      window.Authentification?.utilisateurCourant,
      window.UtilisateurCourant,
      window.utilisateurConnecte
    ];
    for (const u of candidats) {
      if (u && (u.role || u.code_role || u.type_role)) {
        return String(u.role || u.code_role || u.type_role).trim().toLowerCase();
      }
    }
    for (const cle of ["bbs_utilisateur", "utilisateur", "user", "role_utilisateur", "role"]) {
      const brut = localStorage.getItem(cle) || sessionStorage.getItem(cle);
      if (!brut) continue;
      if (brut.trim().startsWith("{")) {
        try {
          const obj = JSON.parse(brut);
          const r = obj?.role || obj?.code_role || obj?.utilisateur?.role;
          if (r) return String(r).trim().toLowerCase();
        } catch (_) {}
      } else if (brut.trim()) {
        return brut.trim().toLowerCase();
      }
    }
    return "admin";
  }

  function libelleStatut(codeStatut) {
    if (typeof tMvt === "function") {
      const cle = "statut_" + codeStatut;
      const trad = tMvt(cle);
      if (trad && trad !== cle) return trad;
    }
    return STATUT_META[codeStatut]?.label || codeStatut;
  }

  function extraireIdLigne(tr) {
    const btn = tr.querySelector("button[data-id], [data-id]");
    if (btn) return String(btn.getAttribute("data-id") || "").trim();
    return String(tr.dataset?.id || tr.dataset?.mvtId || "").trim();
  }

  function detecterStatutLigne(tr, idLigne) {
    if (Array.isArray(window.__mvtListeCache) && idLigne) {
      const found = window.__mvtListeCache.find((m) => String(m.id_mouvement ?? m.id ?? "") === idLigne);
      if (found && found.statut) return String(found.statut).trim().toLowerCase();
    }
    const texteLigne = (tr.textContent || "").toLowerCase();
    if (texteLigne.includes("validé") || texteLigne.includes("valide") || texteLigne.includes("imeidhinishwa")) return "valide";
    if (texteLigne.includes("en attente") || texteLigne.includes("inasubiri")) return "en_attente_validation";
    if (texteLigne.includes("proposé") || texteLigne.includes("propose") || texteLigne.includes("imependekezwa")) return "propose";
    if (texteLigne.includes("refusé") || texteLigne.includes("refuse") || texteLigne.includes("imekataliwa")) return "refuse";
    if (texteLigne.includes("annulé") || texteLigne.includes("annule") || texteLigne.includes("imefutwa")) return "annule";
    return "";
  }

  function statutsDisponiblesPour(statutActuel) {
    const role = lireRoleUtilisateur();
    const autorises = STATUTS_PAR_ROLE[role] || [];
    const stActuel = String(statutActuel || "").toLowerCase();
    if (stActuel === "valide") return [];
    return autorises.filter((st) => st !== stActuel && STATUT_META[st]);
  }

  function notifierErreur(msg) {
    console.warn("[MouvementsStatut]", msg);
    if (typeof window.Alertes?.afficher === "function") {
      try { window.Alertes.afficher(msg, "erreur"); } catch (_) {}
    }
    const boite = document.getElementById("api-erreur-ecran-banniere");
    if (boite && boite.querySelector(".api-err-texte")) {
      boite.querySelector(".api-err-texte").textContent = msg;
    }
  }

  function fermerMenusStatut() {
    document.querySelectorAll(".mvt-statut-dropdown-menu").forEach((el) => el.remove());
  }

  function ouvrirMenuStatut(boutonDeclencheur, idLigne, statutActuel) {
    fermerMenusStatut();
    const choix = statutsDisponiblesPour(statutActuel);
    if (!choix.length) return;

    const menu = document.createElement("div");
    menu.className = "mvt-statut-dropdown-menu";
    menu.setAttribute("role", "menu");
    menu.style.cssText = [
      "position:fixed",
      "z-index:10050",
      "min-width:180px",
      "background:#ffffff",
      "border:1px solid #e2e8f0",
      "border-radius:10px",
      "box-shadow:0 12px 28px rgba(15,23,42,0.16)",
      "padding:6px",
      "display:flex",
      "flex-direction:column",
      "gap:3px"
    ].join(";");

    choix.forEach((st) => {
      const meta = STATUT_META[st];
      const lbl = libelleStatut(st);
      const itemBtn = document.createElement("button");
      itemBtn.type = "button";
      itemBtn.setAttribute("role", "menuitem");
      itemBtn.dataset.id = idLigne;
      itemBtn.dataset.statut = st;
      itemBtn.style.cssText = [
        "display:flex",
        "align-items:center",
        "gap:8px",
        "width:100%",
        "padding:7px 10px",
        "border:none",
        "border-radius:7px",
        "background:transparent",
        "color:#0f172a",
        "font-size:12.5px",
        "font-weight:600",
        "cursor:pointer",
        "text-align:left"
      ].join(";");

      itemBtn.innerHTML =
        '<span style="width:22px;height:22px;border-radius:6px;background:' + meta.bg + ';color:' + meta.color + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;"><i class="fas ' + meta.icon + '"></i></span>' +
        "<span>" + lbl.replace(/</g, "&lt;") + "</span>";

      itemBtn.addEventListener("mouseenter", () => { itemBtn.style.background = "#f8fafc"; });
      itemBtn.addEventListener("mouseleave", () => { itemBtn.style.background = "transparent"; });
      menu.appendChild(itemBtn);
    });

    document.body.appendChild(menu);

    const rect = boutonDeclencheur.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    let top = rect.bottom + 6;
    let left = rect.right - menuRect.width;
    if (top + menuRect.height > window.innerHeight - 10) {
      top = Math.max(10, rect.top - menuRect.height - 6);
    }
    if (left < 10) left = 10;

    menu.style.top = top + "px";
    menu.style.left = left + "px";
  }

  function injecterBoutonUniqueStatut() {
    const zone = document.getElementById("contenu-principal") || document;
    const lignes = zone.querySelectorAll("table tbody tr");
    if (!lignes.length) return;

    lignes.forEach((tr) => {
      const tdAction = tr.querySelector("td:last-child");
      if (!tdAction) return;

      const idLigne = extraireIdLigne(tr);
      const statutActuel = detecterStatutLigne(tr, idLigne);
      const choix = statutsDisponiblesPour(statutActuel);

      let wrap = tdAction.querySelector(".mvt-role-status-bar");
      if (!idLigne || !choix.length) {
        if (wrap) wrap.remove();
        return;
      }

      if (!wrap) {
        wrap = document.createElement("span");
        wrap.className = "mvt-role-status-bar";
        wrap.style.cssText = "display:inline-flex;align-items:center;margin-left:5px;vertical-align:middle;";
        wrap.innerHTML =
          '<button type="button" class="mvt-statut-menu-trigger" title="Changer le statut" aria-label="Changer le statut" style="width:28px;height:28px;border-radius:6px;border:none;background:#ede9fe;color:#5b21b6;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:13px;"><i class="fas fa-sliders"></i></button>';
        tdAction.appendChild(wrap);
      }

      const trig = wrap.querySelector(".mvt-statut-menu-trigger");
      if (trig) {
        trig.dataset.id = idLigne;
        trig.dataset.statutActuel = statutActuel;
      }
    });
  }

  if (window.ApiClient && typeof window.ApiClient.requete === "function" && !window.ApiClient.__mvtCacheHook) {
    const reqOrig = window.ApiClient.requete.bind(window.ApiClient);
    window.ApiClient.requete = async function (url, opts = {}) {
      const res = await reqOrig(url, opts);
      if (String(url).includes("/mouvements") && (!opts.methode || opts.methode.toUpperCase() === "GET")) {
        const liste = Array.isArray(res?.donnees) ? res.donnees : (Array.isArray(res) ? res : null);
        if (liste) window.__mvtListeCache = liste;
      }
      setTimeout(injecterBoutonUniqueStatut, 25);
      return res;
    };
    window.ApiClient.__mvtCacheHook = true;
  }

  let verrouClic = false;
  document.addEventListener("click", async (ev) => {
    const trigger = ev.target.closest?.(".mvt-statut-menu-trigger");
    if (trigger) {
      ev.preventDefault();
      ev.stopPropagation();
      const idLigne = trigger.dataset.id || "";
      const statutActuel = trigger.dataset.statutActuel || "";
      const existant = document.querySelector(".mvt-statut-dropdown-menu");
      if (existant && existant.dataset.ownerId === idLigne) {
        fermerMenusStatut();
        return;
      }
      ouvrirMenuStatut(trigger, idLigne, statutActuel);
      const ouvert = document.querySelector(".mvt-statut-dropdown-menu");
      if (ouvert) ouvert.dataset.ownerId = idLigne;
      return;
    }

    const choixBtn = ev.target.closest?.(".mvt-statut-dropdown-menu button[data-statut]");
    if (choixBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      if (verrouClic) return;

      const id = choixBtn.getAttribute("data-id");
      const nouveauStatut = choixBtn.getAttribute("data-statut");
      fermerMenusStatut();
      if (!id || !nouveauStatut) return;

      verrouClic = true;
      try {
        if (nouveauStatut === "valide") {
          await window.ApiClient.requete("/mouvements/" + id + "/valider", { methode: "POST", corps: {} });
        } else if (nouveauStatut === "refuse") {
          const obs = window.prompt("Observation / motif du refus :") || "Refusé";
          await window.ApiClient.requete("/mouvements/" + id + "/refuser", { methode: "POST", corps: { observation: obs } });
        } else {
          await window.ApiClient.requete("/mouvements/" + id, { methode: "PUT", corps: { statut: nouveauStatut } });
        }

        if (typeof window.Alertes?.afficher === "function") {
          window.Alertes.afficher("Statut mis à jour : " + libelleStatut(nouveauStatut), "succes");
        }

        const maj = await window.ApiClient.requete("/mouvements");
        window.__mvtListeCache = Array.isArray(maj?.donnees) ? maj.donnees : (Array.isArray(maj) ? maj : []);
        const btnReset = document.getElementById("mvt-btn-reset-filtres");
        if (btnReset) btnReset.click();
        setTimeout(injecterBoutonUniqueStatut, 50);
      } catch (err) {
        notifierErreur("Mouvement #" + id + " -> " + libelleStatut(nouveauStatut) + " : " + (err?.message || "Erreur 400 (Bad Request)"));
      } finally {
        verrouClic = false;
      }
      return;
    }

    if (!ev.target.closest?.(".mvt-statut-dropdown-menu")) {
      fermerMenusStatut();
    }
  });

  window.addEventListener("scroll", fermerMenusStatut, true);

  const obs = new MutationObserver(() => {
    injecterBoutonUniqueStatut();
  });
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(injecterBoutonUniqueStatut, 80);
})();
