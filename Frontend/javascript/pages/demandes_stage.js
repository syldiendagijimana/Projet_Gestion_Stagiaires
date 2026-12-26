
function estIdDemandeValide(val, objDemande = null) {
  if (objDemande && objDemande.__localOnly === true) return false;
  const s = String(val ?? "").trim();
  if (!/^\d+$/.test(s)) return false;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0;
}

const PageDemandesStage = (() => {
  const CLE_BROUILLON = 'bbs_brouillon_demande_stage';
  let etapeCourante = 1;
  let cacheDemandes = [];
      mettreAJourStatistiquesDemandes(cacheDemandes);
  let fichiersChoisis = { cv: null, lettre: null, attestation: null, carte: null };
  let modeleActifIndex = 0;
  let conteneurCourant = null;

  const TRADUCTIONS = {
    fr: {
      titre_suivi: 'Liste des demandes de stage',
      export_csv: 'Export CSV',
      nouvelle_demande: '+ Nouvelle demande (5 étapes)',
      titre_wizard: 'Ma demande de stage',
      sous_titre_wizard: 'Complétez les 5 étapes pour soumettre votre candidature',
      progression: 'Progression',
      etape_sur_5: 'Étape {n} sur 5',
      etape_1_titre: 'Informations',
      etape_2_titre: 'Formation',
      etape_3_titre: 'Stage',
      etape_4_titre: 'Documents',
      etape_5_titre: 'Vérification',
      p1_titre: 'Informations personnelles',
      p1_desc: "Vos informations d'identité et de contact",
      p2_titre: 'Formation académique',
      p2_desc: 'Votre parcours universitaire actuel',
      p3_titre: 'Informations sur le stage',
      p3_desc: 'Ce que vous souhaitez accomplir',
      p4_titre: 'Documents',
      p4_desc: 'Joignez les pièces justificatives',
      p5_titre: 'Vérification et soumission',
      p5_desc: 'Vérifiez avant de soumettre',
      lbl_nom: 'Nom *',
      lbl_prenom: 'Prénom *',
      lbl_sexe: 'Sexe *',
      lbl_date_naissance: 'Date de naissance *',
      lbl_telephone: 'Téléphone *',
      lbl_email: 'Adresse e-mail *',
      lbl_adresse: 'Adresse',
      lbl_ville: 'Ville',
      lbl_institution: 'Établissement / Université *',
      lbl_faculte: 'Faculté / Institut',
      lbl_departement: 'Département',
      lbl_filiere: 'Filière / Option *',
      lbl_niveau: "Niveau d'étude *",
      lbl_annee: 'Année académique *',
      lbl_diplome: 'Diplôme préparé',
      lbl_type: 'Type de stage *',
      lbl_domaine: 'Domaine souhaité *',
      lbl_service: 'Service d’accueil souhaité',
      lbl_date_debut: 'Date de début souhaitée *',
      lbl_date_fin: 'Date de fin souhaitée *',
      lbl_objectifs: 'Objectifs du stage *',
      lbl_motivation: 'Motivation / Objet de la demande *',
      precedent: 'Précédent',
      brouillon: 'Brouillon',
      suivant: 'Suivant',
      soumettre: 'Soumettre',
      col_reference: 'Référence',
      col_stagiaire: 'Demandeur / Stagiaire',
      col_contact: 'Contact / Ville',
      col_etablissement: 'Établissement / Faculté',
      col_filiere: 'Filière / Niveau',
      col_domaine: 'Type / Domaine',
      col_periode: 'Période (Durée)',
      col_statut: 'Statut',
      col_avis: 'Avis / Décision',
      col_circuit: 'Circuit',
      col_actions: 'Actions',
      btn_voir: 'Voir',
      btn_modifier: 'Modifier',
      btn_soumettre: 'Soumettre',
      btn_encadreur: 'Encadreur',
      btn_supprimer: 'Supprimer',
      btn_complement: 'Complément',
      btn_avis: 'Avis favorable',
      btn_approuver: 'Approuver',
      btn_refuser: 'Refuser',
      btn_creer_dossier: 'Créer dossier stage',
      msg_requis: 'Veuillez remplir tous les champs obligatoires (*) avant de continuer.',
      msg_dates: 'La date de fin doit être postérieure à la date de début.',
      msg_docs: 'Veuillez joindre les 3 documents obligatoires (CV, Lettre de demande, Attestation).',
      msg_succes: 'Demande de stage enregistrée en base de données avec succès !',
      msg_brouillon_ok: 'Brouillon enregistré.',
      msg_erreur: 'Erreur lors de la soumission de la demande.',
      liste_vide: 'Aucune demande de stage enregistrée pour le moment.'
    },
    en: {
      titre_suivi: 'Complete List of Internship Applications',
      export_csv: 'Export CSV',
      nouvelle_demande: '+ New Application (5 steps)',
      titre_wizard: 'My Internship Application',
      sous_titre_wizard: 'Complete all 5 steps to submit your application',
      progression: 'Progress',
      etape_sur_5: 'Step {n} of 5',
      etape_1_titre: 'Personal Info',
      etape_2_titre: 'Education',
      etape_3_titre: 'Internship',
      etape_4_titre: 'Documents',
      etape_5_titre: 'Review',
      p1_titre: 'Personal Information',
      p1_desc: 'Your identity and contact details',
      p2_titre: 'Academic Background',
      p2_desc: 'Your current university track',
      p3_titre: 'Internship Details',
      p3_desc: 'What you aim to achieve',
      p4_titre: 'Documents',
      p4_desc: 'Attach supporting documents',
      p5_titre: 'Review and Submit',
      p5_desc: 'Review before submitting',
      lbl_nom: 'Last Name *',
      lbl_prenom: 'First Name *',
      lbl_sexe: 'Gender *',
      lbl_date_naissance: 'Date of Birth *',
      lbl_telephone: 'Phone *',
      lbl_email: 'Email Address *',
      lbl_adresse: 'Address',
      lbl_ville: 'City',
      lbl_institution: 'Institution / University *',
      lbl_faculte: 'Faculty / Institute',
      lbl_departement: 'Department',
      lbl_filiere: 'Program / Major *',
      lbl_niveau: 'Study Level *',
      lbl_annee: 'Academic Year *',
      lbl_diplome: 'Target Degree',
      lbl_type: 'Internship Type *',
      lbl_domaine: 'Desired Field *',
      lbl_service: 'Desired Host Department',
      lbl_date_debut: 'Desired Start Date *',
      lbl_date_fin: 'Desired End Date *',
      lbl_objectifs: 'Internship Objectives *',
      lbl_motivation: 'Motivation / Purpose *',
      precedent: 'Previous',
      brouillon: 'Draft',
      suivant: 'Next',
      soumettre: 'Submit',
      col_reference: 'Reference',
      col_stagiaire: 'Applicant / Intern',
      col_contact: 'Contact / City',
      col_etablissement: 'Institution / Faculty',
      col_filiere: 'Program / Level',
      col_domaine: 'Type / Field',
      col_periode: 'Period (Duration)',
      col_statut: 'Status',
      col_avis: 'Review / Decision',
      col_circuit: 'Workflow',
      btn_voir: 'View',
      btn_modifier: 'Edit',
      btn_soumettre: 'Submit',
      btn_encadreur: 'Supervisor',
      btn_supprimer: 'Delete',
      btn_complement: 'Request Info',
      btn_avis: 'Favorable Note',
      btn_approuver: 'Approve',
      btn_refuser: 'Reject',
      btn_creer_dossier: 'Create Internship File',
      msg_requis: 'Please fill in all required fields (*) before continuing.',
      msg_dates: 'End date must be after start date.',
      msg_docs: 'Please attach the 3 required documents (CV, Application letter, Certificate).',
      msg_succes: 'Internship application saved to database successfully!',
      msg_brouillon_ok: 'Draft saved.',
      msg_erreur: 'Error while submitting the application.',
      liste_vide: 'No internship applications recorded yet.'
    },
    sw: {
      titre_suivi: 'Orodha Kamili ya Maombi ya Mafunzo',
      export_csv: 'Hamisha CSV',
      nouvelle_demande: '+ Ombi Jipya (Hatua 5)',
      titre_wizard: 'Ombi Langu la Mafunzo',
      sous_titre_wizard: 'Kamilisha hatua 5 ili kuwasilisha ombi lako',
      progression: 'Maendeleo',
      etape_sur_5: 'Hatua ya {n} kati ya 5',
      etape_1_titre: 'Taarifa Binafsi',
      etape_2_titre: 'Masomo',
      etape_3_titre: 'Mafunzo',
      etape_4_titre: 'Nyaraka',
      etape_5_titre: 'Uhakiki',
      p1_titre: 'Taarifa Binafsi',
      p1_desc: 'Utambulisho wako na mawasiliano',
      p2_titre: 'Elimu na Chuo',
      p2_desc: 'Hali yako ya sasa ya masomo',
      p3_titre: 'Taarifa za Mafunzo',
      p3_desc: 'Unacholenga kufikia',
      p4_titre: 'Nyaraka',
      p4_desc: 'Ambatisha nyaraka zinazohitajika',
      p5_titre: 'Uhakiki na Uwasilishaji',
      p5_desc: 'Hakiki kabla ya kuwasilisha',
      lbl_nom: 'Jina la Ukoo *',
      lbl_prenom: 'Jina la Kwanza *',
      lbl_sexe: 'Jinsia *',
      lbl_date_naissance: 'Tarehe ya Kuzaliwa *',
      lbl_telephone: 'Simu *',
      lbl_email: 'Barua Pepe *',
      lbl_adresse: 'Anwani',
      lbl_ville: 'Mji',
      lbl_institution: 'Chuo / Taasisi *',
      lbl_faculte: 'Kitivo / Taasisi',
      lbl_departement: 'Idara',
      lbl_filiere: 'Fani / Tawi *',
      lbl_niveau: 'Kiwango cha Masomo *',
      lbl_annee: 'Mwaka wa Masomo *',
      lbl_diplome: 'Shahada / Cheti Kinacholengwa',
      lbl_type: 'Aina ya Mafunzo *',
      lbl_domaine: 'Uga Unaotakiwa *',
      lbl_service: 'Idara ya Mafunzo Inayotakiwa',
      lbl_date_debut: 'Tarehe ya Kuanza *',
      lbl_date_fin: 'Tarehe ya Kumaliza *',
      lbl_objectifs: 'Malengo ya Mafunzo *',
      lbl_motivation: 'Sababu / Lengo la Ombi *',
      precedent: 'Iliyotangulia',
      brouillon: 'Rasimu',
      suivant: 'Ifuatayo',
      soumettre: 'Wasilisha',
      col_reference: 'Rejea',
      col_stagiaire: 'Mwombaji / Mwanafunzi',
      col_contact: 'Mawasiliano / Mji',
      col_etablissement: 'Taasisi / Kitivo',
      col_filiere: 'Tawi / Kiwango',
      col_domaine: 'Aina / Uga',
      col_periode: 'Kipindi (Muda)',
      col_statut: 'Hali',
      col_avis: 'Maoni / Uamuzi',
      col_circuit: 'Mchakato',
      col_actions: 'Vitendo',
      btn_voir: 'Ona',
      btn_modifier: 'Hariri',
      btn_soumettre: 'Wasilisha',
      btn_encadreur: 'Msimamizi',
      btn_supprimer: 'Futa',
      btn_complement: 'Nyongeza',
      btn_avis: 'Maoni Chanya',
      btn_approuver: 'Idhinisha',
      btn_refuser: 'Kataa',
      btn_creer_dossier: 'Unda Faili ya Mafunzo',
      msg_requis: 'Tafadhali jaza sehemu zote za lazima (*) kabla ya kuendelea.',
      msg_dates: 'Tarehe ya mwisho lazima iwe baada ya tarehe ya kuanza.',
      msg_docs: 'Tafadhali ambatisha nyaraka 3 za lazima (CV, Barua ya ombi, Cheti).',
      msg_succes: 'Ombi la mafunzo limehifadhiwa kwenye hifadhidata kwa mafanikio!',
      msg_brouillon_ok: 'Rasimu imehifadhiwa.',
      msg_erreur: 'Hitilafu wakati wa kuwasilisha ombi.',
      liste_vide: 'Hakuna maombi ya mafunzo yaliyorekodiwa bado.'
    }
  };

  function obtenirLangueActive() {
    try {
      const brut =
        (typeof Trads !== 'undefined' && typeof Trads.obtenirLangue === 'function' ? Trads.obtenirLangue() : null) ||
        localStorage.getItem('langue') ||
        localStorage.getItem('bbs_langue') ||
        document.documentElement.lang ||
        'fr';
      const code = String(brut).trim().toLowerCase().slice(0, 2);
      return Object.prototype.hasOwnProperty.call(TRADUCTIONS, code) ? code : 'fr';
    } catch (_) {
      return 'fr';
    }
  }

  function t(cle, fallback = '') {
    const lang = obtenirLangueActive();
    const dico = TRADUCTIONS[lang] || TRADUCTIONS.fr;
    if (Object.prototype.hasOwnProperty.call(dico, cle)) return dico[cle];
    if (Object.prototype.hasOwnProperty.call(TRADUCTIONS.fr, cle)) return TRADUCTIONS.fr[cle];
    return fallback || cle;
  }

  function obtenirInfosPersonnelles() {
    const val = (id) => String(document.getElementById(id)?.value || '').trim();
    return {
      nom: val('p-nom'),
      prenom: val('p-prenom'),
      sexe: val('p-sexe'),
      date_naissance: document.getElementById('p-date-naissance')?.value || null,
      telephone: val('p-telephone'),
      email: val('p-email'),
      adresse: val('p-adresse'),
      ville: val('p-ville')
    };
  }

  function remplirInfosPersonnelles(infos = {}) {
    if (!infos || typeof infos !== 'object') return;
    const affecter = (id, valeur) => {
      const el = document.getElementById(id);
      if (el && valeur !== undefined && valeur !== null && String(valeur).trim() !== '') {
        el.value = String(valeur);
      }
    };
    affecter('p-nom', infos.nom || infos.candidat_nom);
    affecter('p-prenom', infos.prenom || infos.candidat_prenom);
    affecter('p-sexe', infos.sexe);
    if (infos.date_naissance) {
      const elDate = document.getElementById('p-date-naissance');
      if (elDate) elDate.value = String(infos.date_naissance).slice(0, 10);
    }
    affecter('p-telephone', infos.telephone || infos.candidat_telephone);
    affecter('p-email', infos.email || infos.candidat_email);
    affecter('p-adresse', infos.adresse);
    affecter('p-ville', infos.ville);
  }

  function remplirFormulaireDepuisDemande(d = {}) {
    if (!d || typeof d !== 'object') return;
    remplirInfosPersonnelles(d);
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined && val !== null && String(val).trim() !== '') {
        el.value = String(val);
      }
    };
    setVal('a-institution', d.institution_origine);
    setVal('a-faculte', d.faculte);
    setVal('a-departement', d.departement);
    setVal('a-filiere', d.filiere);
    setVal('a-niveau', d.niveau_etude);
    setVal('a-annee', d.annee_academique);
    setVal('a-diplome', d.diplome_prepare);
    setVal('s-type', d.type_stage);
    setVal('s-domaine', d.domaine);
    setVal('s-service', d.service_souhaite);
    if (d.date_debut_souhaitee) setVal('s-date-debut', String(d.date_debut_souhaitee).slice(0, 10));
    if (d.date_fin_souhaitee) setVal('s-date-fin', String(d.date_fin_souhaitee).slice(0, 10));
    setVal('s-objectifs', d.objectifs);
    setVal('s-motivation', d.motivation);
  }

  
window.estProprietaireDemandeStage = function estProprietaireDemandeStage(demande) {
  if (!demande || typeof demande !== "object") return false;
  const user = (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function")
    ? AuthService.obtenirUtilisateur()
    : null;
  if (!user) return false;

  const idUser = String(user.id_utilisateur ?? user.id ?? "").trim();
  const idDemandeUser = String(demande.id_utilisateur ?? demande.candidat_id ?? demande.utilisateur_id ?? "").trim();
  if (idUser && idDemandeUser) {
    return idUser === idDemandeUser;
  }

  const emailUser = String(user.email ?? user.candidat_email ?? "").trim().toLowerCase();
  const emailDemande = String(demande.candidat_email ?? demande.email ?? "").trim().toLowerCase();
  if (emailUser && emailDemande) {
    return emailUser === emailDemande;
  }

  return false;
};

window.ouvrirEditionDemande = async function ouvrirEditionDemande(idDemande) {
  try {
    let demande = null;
    if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
      const rep = await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}`, { methode: "GET" });
      demande = rep?.data || rep?.demande || rep || null;
    }
    if (!demande && typeof window.obtenirDemandeLocaleStage === "function") {
      demande = window.obtenirDemandeLocaleStage(idDemande);
    }
    if (!demande && Array.isArray(window.__demandesStageCache)) {
      demande = window.__demandesStageCache.find((item) => String(item.id_demande ?? item.id) === String(idDemande)) || null;
    }
    if (!demande) {
      if (typeof notifierErreurActionStage === "function") {
        notifierErreurActionStage(null, "Impossible de charger la demande à modifier.");
      }
      return;
    }

    if (!window.estProprietaireDemandeStage(demande)) {
      if (typeof notifierErreurActionStage === "function") {
        notifierErreurActionStage(null, "Vous ne pouvez modifier que votre propre demande de stage.");
      } else {
        window.alert("Vous ne pouvez modifier que votre propre demande de stage.");
      }
      return;
    }

    const statutActuel = String(demande.statut || demande.etat || "").trim().toLowerCase();
    if (statutActuel === "annulee") {
      if (typeof notifierErreurActionStage === "function") {
        notifierErreurActionStage(null, "Une demande annulée ne peut pas être modifiée.");
      }
      return;
    }

    if (typeof remplirFormulaireDepuisDemande === "function") {
      remplirFormulaireDepuisDemande(demande);
    }

    const idReel = String(demande.id_demande ?? demande.id ?? idDemande);
    const champId = document.getElementById("id-demande-edition") || document.getElementById("id_demande") || document.querySelector("[name='id_demande']");
    if (champId) champId.value = idReel;

    const form = document.getElementById("form-demande");
    if (form) {
      form.dataset.modeEdition = "true";
      form.dataset.idDemandeEdition = idReel;
    }

    if (typeof definirEtatModaleWizard === "function") {
      definirEtatModaleWizard(true);
    } else {
      const wizard = document.getElementById("bloc-wizard-demande");
      if (wizard) {
        wizard.classList.remove("hidden", "cache", "d-none");
        wizard.style.setProperty("display", "block", "important");
      }
    }

    if (form) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (err) {
    if (typeof notifierErreurActionStage === "function") {
      notifierErreurActionStage(err, err?.message || "Erreur lors de l'ouverture de la modification.");
    }
  }
};

if (!window.__listenerEditionPutDemandeStage) {
  window.__listenerEditionPutDemandeStage = true;
  document.addEventListener("submit", async (e) => {
    const form = e.target && e.target.closest ? e.target.closest("#form-demande") : null;
    if (!form || form.dataset.modeEdition !== "true") return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const idEdition = String(form.dataset.idDemandeEdition || "").trim();
    if (!idEdition) return;

    const lireVal = (id) => {
      const el = document.getElementById(id);
      return el ? String(el.value ?? "").trim() : "";
    };

    const payload = {
      institution_origine: lireVal("a-institution"),
      faculte: lireVal("a-faculte"),
      departement: lireVal("a-departement"),
      filiere: lireVal("a-filiere"),
      niveau_etude: lireVal("a-niveau"),
      annee_academique: lireVal("a-annee"),
      diplome_prepare: lireVal("a-diplome"),
      type_stage: lireVal("s-type"),
      domaine: lireVal("s-domaine"),
      service_souhaite: lireVal("s-service"),
      date_debut_souhaitee: lireVal("s-date-debut"),
      date_fin_souhaitee: lireVal("s-date-fin"),
      objectifs: lireVal("s-objectifs"),
      motivation: lireVal("s-motivation")
    };

    try {
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        await ApiClient.requete(`/demandes/${encodeURIComponent(idEdition)}`, {
          methode: "PUT",
          corps: payload
        });
      }
      form.dataset.modeEdition = "false";
      delete form.dataset.idDemandeEdition;
      if (typeof definirEtatModaleWizard === "function") {
        definirEtatModaleWizard(false);
      }
      if (typeof chargerDemandesDepuisBase === "function") {
        await chargerDemandesDepuisBase(
          typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal"),
          document.getElementById("filtre-recherche-demandes")?.value || ""
        );
      }
    } catch (err) {
      if (typeof notifierErreurActionStage === "function") {
        notifierErreurActionStage(err, err?.message || "Erreur lors de l'enregistrement de la modification.");
      }
    }
  }, true);
}

function calculerDureeJours(dateDebut, dateFin) {
    if (!dateDebut || !dateFin) return null;
    const d1 = new Date(dateDebut);
    const d2 = new Date(dateFin);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime()) || d2 < d1) return null;
    return Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
  }

  function normaliserPhotoStage(val) {
    if (!val || typeof val !== "string") return "";
    const v = val.trim();
    if (!v || v === "null" || v === "undefined") return "";
    if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(v)) return v;
    return "/" + v.replace(/^\.?\//, "");
  }

  function obtenirPhotoDemandeurStage(r) {
    if (!r || typeof r !== "object") return "";
    const authUser = (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function")
      ? AuthService.obtenirUtilisateur()
      : null;

    const idVal = String(r.id_utilisateur ?? r.candidat_id ?? r.id ?? authUser?.id_utilisateur ?? authUser?.id ?? "").trim().toLowerCase();
    const emailVal = String(r.candidat_email ?? r.email ?? authUser?.email ?? "").trim().toLowerCase();
    const roleVal = String(r.role ?? authUser?.role ?? "").trim().toLowerCase();

    const candidatsBruts = [
      r.photo_profil, r.photoProfil, r.photo, r.avatar, r.avatar_url, r.photo_url,
      r.candidat_photo, r.candidat_photo_profil, r.utilisateur_photo, r.photo_stagiaire,
      (idVal && authUser && String(authUser.id_utilisateur ?? authUser.id ?? "").trim().toLowerCase() === idVal)
        ? (authUser.photo_profil || authUser.photo || authUser.avatar || "")
        : ""
    ];

    for (const val of candidatsBruts) {
      const norm = normaliserPhotoStage(val);
      if (norm) return norm;
    }

    try {
      const cles = [
        (idVal && emailVal && roleVal) ? `bbs_photo_acteur_${idVal}_${emailVal}_${roleVal}` : "",
        (idVal && emailVal) ? `bbs_photo_acteur_${idVal}_${emailVal}` : "",
        (idVal && roleVal) ? `bbs_photo_acteur_${idVal}_${roleVal}` : "",
        idVal ? `bbs_photo_acteur_${idVal}` : "",
        emailVal ? `bbs_photo_acteur_${emailVal}` : "",
        idVal ? `photo_profil_${idVal}` : "",
        emailVal ? `photo_profil_${emailVal}` : ""
      ].filter(Boolean);

      for (const cle of cles) {
        const norm = normaliserPhotoStage(localStorage.getItem(cle));
        if (norm) return norm;
      }
    } catch (_) {}

    return "";
  }

  function obtenirInitialesStage(texte) {
    const mots = String(texte || "ST").trim().split(/\s+/).filter(Boolean);
    if (!mots.length) return "ST";
    return mots.slice(0, 2).map((m) => m[0].toUpperCase()).join("");
  }

  window.ouvrirApercuPhotoStage = function ouvrirApercuPhotoStage(event, src, nom) {
    try {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      const url = String(src || "").trim();
      if (!url) return;

      let overlay = document.getElementById("dm-lightbox-photo-overlay");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "dm-lightbox-photo-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.style.cssText = [
          "position:fixed",
          "inset:0",
          "z-index:9999",
          "background:rgba(15,23,42,0.78)",
          "backdrop-filter:blur(3px)",
          "display:none",
          "align-items:center",
          "justify-content:center",
          "padding:20px"
        ].join(";");

        overlay.innerHTML = `
          <div id="dm-lightbox-photo-boite" style="position:relative;max-width:92vw;max-height:90vh;background:#0f172a;border:1px solid rgba(148,163,184,0.3);border-radius:14px;padding:14px;box-shadow:0 24px 60px rgba(0,0,0,0.45);display:flex;flex-direction:column;align-items:center;gap:10px;">
            <button type="button" id="dm-lightbox-photo-fermer" aria-label="Fermer" style="align-self:flex-end;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.1);color:#fff;font-size:1.1rem;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;">&times;</button>
            <img id="dm-lightbox-photo-img" src="" alt="" style="max-width:82vw;max-height:74vh;width:auto;height:auto;border-radius:10px;object-fit:contain;background:#020617;" />
            <div id="dm-lightbox-photo-legende" style="color:#f8fafc;font-size:0.92rem;font-weight:600;text-align:center;max-width:78vw;word-break:break-word;"></div>
          </div>
        `;

        document.body.appendChild(overlay);

        const fermerModale = () => {
          overlay.style.display = "none";
          const imgEl = document.getElementById("dm-lightbox-photo-img");
          if (imgEl) imgEl.removeAttribute("src");
        };

        overlay.addEventListener("click", (e) => {
          if (e.target === overlay) fermerModale();
        });

        overlay.querySelector("#dm-lightbox-photo-fermer")?.addEventListener("click", (e) => {
          e.stopPropagation();
          fermerModale();
        });

        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && overlay.style.display === "flex") {
            fermerModale();
          }
        });
      }

      const img = overlay.querySelector("#dm-lightbox-photo-img");
      const legende = overlay.querySelector("#dm-lightbox-photo-legende");
      const legendeTexte = String(nom || "").trim();

      if (img) {
        img.src = url;
        img.alt = legendeTexte || "Photo";
      }
      if (legende) {
        legende.textContent = legendeTexte;
        legende.style.display = legendeTexte ? "block" : "none";
      }

      overlay.style.display = "flex";
    } catch (_) {}
  };

  function normaliserRoleStage(roleBrut) {
    const r = String(roleBrut || "stagiaire").trim().toLowerCase();
    if (["admin", "administrateur", "superadmin"].includes(r)) return "admin";
    if (["directeur", "dg", "direction"].includes(r)) return "directeur";
    if (["responsable", "rh", "chef_service", "coordinateur"].includes(r)) return "responsable";
    if (["encadreur", "maitre_stage", "tuteur", "superviseur"].includes(r)) return "encadreur";
    return "stagiaire";
  }

  function obtenirRoleCourantStage() {
    try {
      const u = (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function")
        ? AuthService.obtenirUtilisateur()
        : JSON.parse(localStorage.getItem("utilisateur") || localStorage.getItem("bbs_utilisateur") || "null");
      return normaliserRoleStage(u?.role || u?.type_utilisateur || "stagiaire");
    } catch (_) {
      return "stagiaire";
    }
  }

  function obtenirActionsAutoriseesStage(demande) {
    const role = obtenirRoleCourantStage();
    const statut = String(demande?.statut || demande?.etat || "brouillon").trim().toLowerCase();
    const estValidee = ["valide", "validee", "approuve", "approuvee", "accepte", "acceptee"].includes(statut);
    const estRefusee = ["refuse", "refusee", "rejete", "rejetee"].includes(statut);
    const estBrouillon = ["brouillon", "draft"].includes(statut);

    const actions = [{ code: "voir", label: "Voir", icone: "fa-eye", classe: "btn-action-voir" }];

    if (role === "stagiaire") {
      if (estBrouillon) {
        actions.push({ code: "modifier", label: "Modifier", icone: "fa-edit", classe: "btn-action-modifier" });
        actions.push({ code: "soumettre", label: "Soumettre", icone: "fa-paper-plane", classe: "btn-action-valider" });
        actions.push({ code: "supprimer", label: "Supprimer", icone: "fa-trash", classe: "btn-action-supprimer" });
      }
      return actions;
    }

    if (role === "encadreur") {
      if (!estValidee && !estRefusee) {
        actions.push({ code: "valider", label: "Valider", icone: "fa-check", classe: "btn-action-valider" });
        actions.push({ code: "refuser", label: "Refuser", icone: "fa-times", classe: "btn-action-refuser" });
      }
      return actions;
    }

    if (role === "responsable") {
      if (!estValidee && !estRefusee) {
        actions.push({ code: "valider", label: "Valider", icone: "fa-check", classe: "btn-action-valider" });
        actions.push({ code: "refuser", label: "Refuser", icone: "fa-times", classe: "btn-action-refuser" });
      }
      actions.push({ code: "encadreur", label: "Encadreur", icone: "fa-user-tie", classe: "btn-action-encadreur" });
      if (estBrouillon || estRefusee) {
        actions.push({ code: "supprimer", label: "Supprimer", icone: "fa-trash", classe: "btn-action-supprimer" });
      }
      return actions;
    }

    if (role === "directeur") {
      if (!estValidee && !estRefusee) {
        actions.push({ code: "valider", label: "Valider", icone: "fa-check", classe: "btn-action-valider" });
        actions.push({ code: "refuser", label: "Refuser", icone: "fa-times", classe: "btn-action-refuser" });
      }
      if (estRefusee) {
        actions.push({ code: "supprimer", label: "Supprimer", icone: "fa-trash", classe: "btn-action-supprimer" });
      }
      return actions;
    }

    // admin : circuit complet
    if (!estValidee) {
      actions.push({ code: "valider", label: "Valider", icone: "fa-check", classe: "btn-action-valider" });
    }
    if (!estRefusee) {
      actions.push({ code: "refuser", label: "Refuser", icone: "fa-times", classe: "btn-action-refuser" });
    }
    actions.push({ code: "encadreur", label: "Encadreur", icone: "fa-user-tie", classe: "btn-action-encadreur" });
    actions.push({ code: "supprimer", label: "Supprimer", icone: "fa-trash", classe: "btn-action-supprimer" });
    return actions;
  }

    function obtenirIconeModerneStage(codeAction) {
    const svgBase = (inner) =>
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">${inner}</svg>`;
    switch (codeAction) {
      case "voir":
        return svgBase('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>');
      case "modifier":
        return svgBase('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>');
      case "soumettre":
        return svgBase('<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>');
      case "complement":
        return svgBase('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 8v4"/><path d="M12 16h.01"/>');
      case "avis":
        return svgBase('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>');
      case "valider":
        return svgBase('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>');
      case "refuser":
        return svgBase('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>');
      case "encadreur":
        return svgBase('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>');
      case "supprimer":
        return svgBase('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>');
      case "lettre":
        return svgBase('<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>');
      case "dossier":
        return svgBase('<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>');
      default:
        return svgBase('<circle cx="12" cy="12" r="9"/>');
    }
  }

    function injecterStylesMenuActionsStage() {
    if (document.getElementById("style-menu-actions-stage")) return;
    const style = document.createElement("style");
    style.id = "style-menu-actions-stage";
    style.textContent = `
      .dm-actions-menu-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .dm-btn-actions-trigger {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 12px;
        font-size: 12.5px;
        font-weight: 600;
        line-height: 1.2;
        color: #0f172a;
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
        cursor: pointer;
        transition: all 0.16s ease;
        white-space: nowrap;
      }
      .dm-btn-actions-trigger:hover,
      .dm-actions-menu-wrap.ouvert .dm-btn-actions-trigger,
      .dm-actions-menu-wrap:hover .dm-btn-actions-trigger {
        background: #f1f5f9;
        border-color: #94a3b8;
        box-shadow: 0 3px 8px rgba(15, 23, 42, 0.10);
      }
      .dm-btn-actions-chevron {
        transition: transform 0.16s ease;
        opacity: 0.75;
      }
      .dm-actions-menu-wrap.ouvert .dm-btn-actions-chevron,
      .dm-actions-menu-wrap:hover .dm-btn-actions-chevron {
        transform: rotate(180deg);
      }
      .dm-actions-dropdown {
        display: none;
        position: fixed;
        min-width: 196px;
        padding: 6px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.18), 0 4px 10px -2px rgba(15, 23, 42, 0.08);
        z-index: 9999;
        flex-direction: column;
        gap: 2px;
      }
      .dm-actions-dropdown.visible {
        display: flex;
      }
      .dm-action-item {
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        padding: 8px 10px;
        font-size: 12.5px;
        font-weight: 500;
        text-align: left;
        color: #1e293b;
        background: transparent;
        border: none;
        border-radius: 7px;
        cursor: pointer;
        text-decoration: none;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .dm-action-item:hover {
        background: #f1f5f9;
        color: #0f172a;
      }
      .dm-action-item.item-valider:hover,
      .dm-action-item.item-soumettre:hover,
      .dm-action-item.item-avis:hover {
        background: #ecfdf5;
        color: #047857;
      }
      .dm-action-item.item-dossier:hover {
        background: #eff6ff;
        color: #1d4ed8;
      }
      .dm-action-item.item-encadreur:hover,
      .dm-action-item.item-modifier:hover,
      .dm-action-item.item-complement:hover {
        background: #fffbeb;
        color: #b45309;
      }
      .dm-action-item.item-refuser:hover,
      .dm-action-item.item-supprimer:hover {
        background: #fef2f2;
        color: #b91c1c;
      }
      .dm-action-sep {
        height: 1px;
        background: #f1f5f9;
        margin: 4px 6px;
      }
    `;
    document.head.appendChild(style);
  }

  function positionnerDropdownStage(wrap, menu) {
    const rect = wrap.getBoundingClientRect();
    const menuWidth = 200;
    let left = rect.right - menuWidth;
    if (left < 12) left = Math.min(rect.left, window.innerWidth - menuWidth - 12);
    if (left < 12) left = 12;

    const menuHeight = menu.offsetHeight || 220;
    const espaceBas = window.innerHeight - rect.bottom;
    let top = espaceBas >= menuHeight + 10 ? rect.bottom + 5 : rect.top - menuHeight - 5;
    if (top < 12) top = 12;

    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
  }

  window.basculerMenuActionsStage = function basculerMenuActionsStage(event, idDemande) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (event && typeof event.stopPropagation === "function") event.stopPropagation();
    if (typeof injecterStylesMenuActionsStage === "function") injecterStylesMenuActionsStage();

    const idStr = String(idDemande ?? "");
    const btn = event?.currentTarget || document.querySelector(`.dm-actions-menu-wrap[data-id-demande="${idStr.replace(/"/g, '\"')}"] .dm-btn-actions-trigger`);
    const wrap = btn?.closest(".dm-actions-menu-wrap") || document.querySelector(`.dm-actions-menu-wrap[data-id-demande="${idStr.replace(/"/g, '\"')}"]`);
    if (!wrap) return;

    const existingMenus = document.querySelectorAll(`[data-dropdown-for="${idStr.replace(/"/g, '\"')}"]`);
    const etaitOuvert = wrap.classList.contains("ouvert") && Array.from(existingMenus).some((m) => m.classList.contains("visible"));

    window.fermerTousMenusActionsStage();
    if (etaitOuvert) return;

    existingMenus.forEach((m) => m.remove());
    const menu = document.createElement("div");
    menu.className = "dm-actions-dropdown visible";
    menu.setAttribute("data-dropdown-for", idStr);
    menu.style.cssText = "display:flex !important;position:fixed !important;z-index:2147483647 !important;min-width:205px;padding:6px;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 14px 32px rgba(15,23,42,0.22);flex-direction:column;gap:2px;opacity:1 !important;visibility:visible !important;";

    const template = wrap.querySelector("template.dm-menu-template");
    if (template && template.innerHTML && template.innerHTML.trim()) {
      menu.innerHTML = template.innerHTML;
    } else {
      const safeId = idStr.replace(/"/g, "&quot;");
      menu.innerHTML = `
        <button type="button" class="dm-action-item item-voir" data-action-stage="voir" data-id-demande="${safeId}" style="display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:none;border-radius:7px;color:#0f172a;font-size:12.5px;font-weight:500;cursor:pointer;text-align:left;"><span>Voir</span></button>
        <button type="button" class="dm-action-item item-valider" data-action-stage="valider" data-id-demande="${safeId}" style="display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:none;border-radius:7px;color:#047857;font-size:12.5px;font-weight:500;cursor:pointer;text-align:left;"><span>Valider</span></button>
        <button type="button" class="dm-action-item item-refuser" data-action-stage="refuser" data-id-demande="${safeId}" style="display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:none;border-radius:7px;color:#b91c1c;font-size:12.5px;font-weight:500;cursor:pointer;text-align:left;"><span>Refuser</span></button>
        <button type="button" class="dm-action-item item-encadreur" data-action-stage="encadreur" data-id-demande="${safeId}" style="display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:none;border-radius:7px;color:#b45309;font-size:12.5px;font-weight:500;cursor:pointer;text-align:left;"><span>Encadreur</span></button>
        <div style="height:1px;background:#e2e8f0;margin:4px 6px;"></div>
        <button type="button" class="dm-action-item item-supprimer" data-action-stage="supprimer" data-id-demande="${safeId}" style="display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:none;border-radius:7px;color:#dc2626;font-size:12.5px;font-weight:600;cursor:pointer;text-align:left;"><span>Supprimer</span></button>
      `;
    }

    document.body.appendChild(menu);
    wrap.classList.add("ouvert");
    if (typeof positionnerDropdownStage === "function") {
      positionnerDropdownStage(wrap, menu);
    }
  };

  window.ouvrirMenuSurvolStage = function ouvrirMenuSurvolStage(event) {
    const wrap = event?.currentTarget;
    if (!wrap || wrap.dataset.hoverOpened === "1") return;
    clearTimeout(wrap._hoverTimer);
    wrap._hoverTimer = setTimeout(() => {
      if (!wrap.matches(":hover")) return;
      const btn = wrap.querySelector(".dm-btn-actions-trigger");
      if (btn) {
        wrap.dataset.hoverOpened = "1";
        window.basculerMenuActionsStage({ preventDefault(){}, stopPropagation(){}, currentTarget: btn }, wrap.dataset.idDemande);
      }
    }, 140);
  };

  window.fermerMenuSurvolStage = function fermerMenuSurvolStage(event) {
    const wrap = event?.currentTarget;
    if (!wrap) return;
    clearTimeout(wrap._hoverTimer);
    const menu = document.getElementById(`dm-dropdown-${CSS.escape(String(wrap.dataset.idDemande || ""))}`);
    setTimeout(() => {
      const surWrap = wrap.matches(":hover");
      const surMenu = menu ? menu.matches(":hover") : false;
      if (!surWrap && !surMenu) {
        delete wrap.dataset.hoverOpened;
        if (menu) menu.classList.remove("visible");
        wrap.classList.remove("ouvert");
      }
    }, 150);
  };

  window.fermerTousMenusActionsStage = function fermerTousMenusActionsStage() {
    document.querySelectorAll(".dm-actions-dropdown").forEach((m) => {
      m.classList.remove("visible");
      m.remove();
    });
    document.querySelectorAll(".dm-actions-menu-wrap.ouvert").forEach((w) => {
      w.classList.remove("ouvert");
      delete w.dataset.hoverOpened;
    });
  };

  if (!window.__delegationActionsStage) {
    window.__delegationActionsStage = true;
    document.addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-action-stage][data-id-demande]");
      if (actionBtn) {
        e.preventDefault();
        e.stopPropagation();
        const act = actionBtn.getAttribute("data-action-stage");
        const idD = actionBtn.getAttribute("data-id-demande");
        window.fermerTousMenusActionsStage();
        if (typeof window.executerActionCircuitStage === "function") {
          window.executerActionCircuitStage(e, act, idD);
        }
      }
    });
  }

  if (!window.__listenerMenuActionsStage) {
    window.__listenerMenuActionsStage = true;
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".dm-actions-menu-wrap") && !e.target.closest(".dm-actions-dropdown")) {
        window.fermerTousMenusActionsStage();
      }
    });
    window.addEventListener("scroll", () => window.fermerTousMenusActionsStage(), true);
    window.addEventListener("resize", () => window.fermerTousMenusActionsStage());
  }

    function rendreBoutonsActionsStage(demande) {
    injecterStylesMenuActionsStage();
    const id = demande?.id_demande ?? demande?.id ?? "";
    const idSafe = Formatage.echapper(String(id));
    const statut = String(demande?.statut || demande?.etat || "").trim().toLowerCase();
    const role = obtenirRoleCourantStage();

    const tradOuDefaut = (cle, defaut) => {
      if (typeof t === "function") {
        const val = t(cle);
        if (val && val !== cle) return val;
      }
      return defaut;
    };

    const items = [];

    // 1. Voir
    items.push({
      type: "btn",
      code: "voir",
      classe: "item-voir",
      label: tradOuDefaut("btn_voir", "Voir"),
      handler: `window.executerActionCircuitStage(event, 'voir', '${idSafe}')`
    });

    // 2. Valider / Soumettre / Modifier / Complément / Avis selon contexte
    if (statut !== "annulee") {
      items.push({
        type: "btn",
        code: "modifier",
        classe: "item-modifier",
        label: tradOuDefaut("btn_modifier", "Modifier"),
        handler: `window.executerActionCircuitStage(event, 'modifier', '${idSafe}')`
      });    if (["brouillon", "incomplete", "complement_demande"].includes(statut)) {

      items.push({
        type: "btn",
        code: "soumettre",
        classe: "item-soumettre",
        label: tradOuDefaut("btn_soumettre", "Soumettre"),
        handler: `window.executerActionCircuitStage(event, 'soumettre', '${idSafe}')`
      });
    }
    }

    if (!["approuvee", "validee", "acceptee", "accepte"].includes(statut) && ["admin", "directeur", "responsable", "encadreur"].includes(role)) {
      items.push({
        type: "btn",
        code: "valider",
        classe: "item-valider",
        label: tradOuDefaut("btn_approuver", "Valider"),
        attrExtra: ` data-approuver-demande="${idSafe}"`,
        handler: `window.executerActionCircuitStage(event, 'valider', '${idSafe}')`
      });
    }

    if (typeof Permissions !== "undefined" && Permissions.peutExaminerEtPreparer && Permissions.peutExaminerEtPreparer() && !["approuvee", "validee", "refusee"].includes(statut)) {
      items.push({
        type: "btn",
        code: "complement",
        classe: "item-complement",
        label: tradOuDefaut("btn_complement", "Complément"),
        attrExtra: ` data-complement-demande="${idSafe}"`,
        handler: `window.executerActionCircuitStage(event, 'complement', '${idSafe}')`
      });
      items.push({
        type: "btn",
        code: "avis",
        classe: "item-avis",
        label: tradOuDefaut("btn_avis", "Avis"),
        attrExtra: ` data-avis-demande="${idSafe}"`,
        handler: `window.executerActionCircuitStage(event, 'avis', '${idSafe}')`
      });
    }

    // 3. Refuser
    if (!["refusee", "refuse", "rejetee", "rejete"].includes(statut) && ["admin", "directeur", "responsable", "encadreur"].includes(role)) {
      items.push({
        type: "btn",
        code: "refuser",
        classe: "item-refuser",
        label: tradOuDefaut("btn_refuser", "Refuser"),
        attrExtra: ` data-rejeter-demande="${idSafe}"`,
        handler: `window.executerActionCircuitStage(event, 'refuser', '${idSafe}')`
      });
    }

        // Bouton Voir la lettre correspondant au statut ou à l'action de la demande
    const libellesLettreParStatut = {
      acceptee: "Lettre d'acceptation",
      refusee: "Lettre de refus",
      complement: "Lettre de complément",
      avis_favorable: "Lettre d'avis favorable",
      avis_defavorable: "Lettre d'avis défavorable",
      affectation: "Lettre d'affectation",
      fin_stage: "Attestation / Fin de stage",
      prolongation: "Lettre de prolongation",
      changement_affectation: "Changement d'affectation",
      suspension_reprise: "Suspension / Reprise",
      accuse: "Accusé de réception"
    };
    const typeLettreBouton = typeof window.determinerTypeLettreDepuisActionOuStatut === "function"
      ? window.determinerTypeLettreDepuisActionOuStatut(demande?.derniere_action || "", statut, demande || {})
      : (["refusee", "refuse", "rejetee", "rejete"].includes(statut) ? "refusee"
        : (["approuvee", "approuve", "validee", "valide", "acceptee", "accepte"].includes(statut) ? "acceptee" : "accuse"));
    const labelBoutonLettre = libellesLettreParStatut[typeLettreBouton] || "Voir la lettre";

    items.push({
      type: "btn",
      code: "lettre",
      classe: "item-lettre",
      label: labelBoutonLettre,
      attrExtra: ` data-voir-lettre="${idSafe}" data-type-lettre="${typeLettreBouton}"`,
      handler: `window.ouvrirLettreDemandeStage(event, '${idSafe}', '${demande?.derniere_action || ""}')`
    });

    // 4. Encadreur
    if (["admin", "responsable", "directeur"].includes(role)) {
      items.push({
        type: "btn",
        code: "encadreur",
        classe: "item-encadreur",
        label: tradOuDefaut("btn_encadreur", "Encadreur"),
        handler: `window.executerActionCircuitStage(event, 'encadreur', '${idSafe}')`
      });
    }

    // 5. Créer dossier stage
    const estApprouvee = ["approuvee", "approuve", "validee", "valide", "acceptee", "accepte"].includes(statut);
    if (estApprouvee || ["admin", "responsable", "directeur"].includes(role)) {
      items.push({
        type: "link",
        code: "dossier",
        classe: "item-dossier",
        label: tradOuDefaut("btn_creer_dossier", "Créer dossier stage"),
        href: `/pages/stages.html?id_demande=${encodeURIComponent(String(id))}`
      });
    }

    // 6. Supprimer
    if (role === "admin" || role === "directeur" || (role === "responsable" && ["brouillon", "refusee", "rejetee"].includes(statut)) || (role === "stagiaire" && ["brouillon", "draft"].includes(statut))) {
      items.push({ type: "sep" });
      items.push({
        type: "btn",
        code: "supprimer",
        classe: "item-supprimer",
        label: tradOuDefaut("btn_supprimer", "Supprimer"),
        handler: `window.executerActionCircuitStage(event, 'supprimer', '${idSafe}')`
      });
    }

    const menuHtml = items.map((it) => {
      if (it.type === "sep") return '<div class="dm-action-sep"></div>';
      const lblSafe = Formatage.echapper(it.label);
      const icone = obtenirIconeModerneStage(it.code);
      if (it.type === "link") {
        return `<a href="${it.href}" class="dm-action-item ${it.classe}" onclick="window.fermerTousMenusActionsStage()">${icone}<span>${lblSafe}</span></a>`;
      }
      return `<button type="button" class="dm-action-item ${it.classe}" data-action-stage="${it.code}" data-id-demande="${idSafe}"${it.attrExtra || ""} onclick="${it.handler}; window.fermerTousMenusActionsStage();">${icone}<span>${lblSafe}</span></button>`;
    }).join("");

    const titreBouton = Formatage.echapper(tradOuDefaut("col_actions", "Actions"));
    return `
      <div class="dm-actions-menu-wrap" data-id-demande="${idSafe}" onmouseenter="window.ouvrirMenuSurvolStage(event)" onmouseleave="window.fermerMenuSurvolStage(event)">
        <button type="button" class="dm-btn-actions-trigger" onclick="window.basculerMenuActionsStage(event, '${idSafe}')" title="${titreBouton}">
          ${obtenirIconeModerneStage("voir")}
          <span>${titreBouton}</span>
          <svg class="dm-btn-actions-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <template class="dm-menu-template">${menuHtml}</template>
      </div>
    `;
  }

      
/* === SECURISATION STATUTS & ACTIONS CIRCUIT STAGE === */
function normaliserRoleStagePourApi(roleRaw) {
  const r = String(roleRaw || "").trim().toLowerCase();
  if (r === "responsable" || r === "responsable_stage") return "responsable_stage";
  if (r === "directeur" || r === "dg") return "directeur";
  if (r === "admin" || r === "administrateur") return "admin";
  if (r === "stagiaire" || r === "etudiant") return "stagiaire";
  return r;
}

function notifierErreurActionStage(err, fallbackMsg) {
  const msg = (err && (err.message || err.erreur || err.error)) || fallbackMsg || "Action impossible.";
  if (typeof Notifications !== "undefined" && typeof Notifications.erreur === "function") {
      Notifications.erreur(msg);
    } else if (typeof window !== "undefined" && typeof window.alert === "function") {
      window.alert(msg);
    }
    console.error("[CircuitStage]", msg, err || "");
}



window.ouvrirDossierDemandeStage = async function ouvrirDossierDemandeStage(event, idDemande) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  let demande = null;
  if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
    try {
      const rep = await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}`, { methode: "GET" });
      demande = rep?.data || rep?.demande || rep || null;
    } catch (_) {}
  }
  if (!demande && typeof window.obtenirDemandeLocaleStage === "function") {
    demande = window.obtenirDemandeLocaleStage(idDemande);
  }
  if (!demande && Array.isArray(window.__demandesStageCache)) {
    demande = window.__demandesStageCache.find((item) => String(item.id_demande ?? item.id) === String(idDemande)) || null;
  }

  if (typeof window.afficherLettreStage === "function" && demande) {
    window.afficherLettreStage(demande, "accuse");
    return;
  }

  if (typeof notifierErreurActionStage === "function") {
    notifierErreurActionStage(null, "Dossier introuvable pour cette demande.");
  }
};

function trouverDemandeDansMemoireOuDom(idOuRef, event = null) {
  const cible = String(idOuRef ?? "").trim();
  const sources = [];
  if (Array.isArray(window.__dernieresDemandesStage)) sources.push(...window.__dernieresDemandesStage);
  if (Array.isArray(window.__demandesStageCache)) sources.push(...window.__demandesStageCache);
  if (typeof cacheDemandes !== "undefined" && Array.isArray(cacheDemandes)) sources.push(...cacheDemandes);

  let trouvee = sources.find((item) => {
    if (!item) return false;
    return [item.id_demande, item.id, item.reference_demande, item.reference]
      .some((v) => v !== undefined && v !== null && String(v).trim() === cible);
  }) || null;

  if (!trouvee && typeof window.obtenirDemandeLocaleStage === "function") {
    trouvee = window.obtenirDemandeLocaleStage(cible) || null;
  }

  // Repli sur la ligne DOM (<tr>) la plus proche si l'objet n'est pas encore en mémoire
  const tr = event?.target?.closest ? event.target.closest("tr") : document.querySelector(`tr[data-id="${CSS.escape(cible)}"], tr[data-demande-id="${CSS.escape(cible)}"]`);
  if (tr) {
    const cells = Array.from(tr.querySelectorAll("td")).map((td) => td.textContent.trim());
    const domData = {
      id_demande: cible || tr.dataset.id || tr.dataset.demandeId || "",
      reference_demande: cells[0] || "",
      nom_complet: (cells[1] || "").split(/\r?\n/)[0].trim(),
      statut: cells[7] || "",
      motif: cells[8] || ""
    };
    trouvee = Object.assign({}, domData, trouvee || {});
  }

  return trouvee;
}

function extraireMotifLettre(d = {}) {
  const candidats = [
    d.motif,
    d.motif_refus,
    d.motif_decision,
    d.observation_responsable,
    d.observation,
    d.commentaire,
    d.avis
  ];
  for (const val of candidats) {
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function extraireReferenceLettre(d = {}) {
  const refVal = String(d.reference_demande || d.reference || d.code_reference || "").trim();
  if (refVal) return refVal;
  const idVal = d.id_demande ?? d.id ?? d.id_stage ?? null;
  return idVal ? "DEM-" + idVal : "REF-" + new Date().toISOString().slice(0, 10).replace(/-/g, "");
}

async function enrichirAvecDonneesUtilisateurBase(d = {}) {
  const copie = Object.assign({}, d);
  const idUser = copie.id_utilisateur ?? copie.utilisateur_id ?? copie.id_stagiaire ?? copie.id_candidat ?? null;

  if (idUser && typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
    for (const route of [`/utilisateurs/${encodeURIComponent(idUser)}`, `/stagiaires/${encodeURIComponent(idUser)}`]) {
      try {
        const rep = await ApiClient.requete(route, { methode: "GET" });
        const u = rep?.data || rep?.utilisateur || rep?.stagiaire || (rep && typeof rep === "object" && !Array.isArray(rep) ? rep : null);
        if (u && typeof u === "object") {
          copie.nom_complet = copie.nom_complet || u.nom_complet || [u.prenom, u.nom].filter(Boolean).join(" ").trim();
          copie.prenom = copie.prenom || u.prenom || "";
          copie.nom = copie.nom || u.nom || "";
          copie.candidat_email = copie.candidat_email || u.email || u.candidat_email || "";
          copie.email = copie.email || u.email || "";
          copie.candidat_telephone = copie.candidat_telephone || u.telephone || u.candidat_telephone || "";
          copie.telephone = copie.telephone || u.telephone || "";
          copie.institution_origine = copie.institution_origine || u.etablissement || u.institution_origine || "";
          copie.etablissement = copie.etablissement || u.etablissement || u.institution_origine || "";
          copie.filiere = copie.filiere || u.filiere || "";
          copie.niveau_etude = copie.niveau_etude || u.niveau_etude || u.niveau || "";
          break;
        }
      } catch (_) {}
    }
  }

  try {
    const rawUser = localStorage.getItem("utilisateur") || localStorage.getItem("user") || sessionStorage.getItem("utilisateur");
    if (rawUser) {
      const sess = JSON.parse(rawUser);
      if (sess && typeof sess === "object") {
        const nomSess = sess.nom_complet || [sess.prenom, sess.nom].filter(Boolean).join(" ").trim();
        if (!copie.nom_complet && nomSess && !/syst[eè]mes*administrateur/i.test(nomSess)) {
          copie.nom_complet = nomSess;
        }
        copie.email = copie.email || sess.email || "";
        copie.telephone = copie.telephone || sess.telephone || "";
      }
    }
  } catch (_) {}

  const nomDirect = String(copie.nom_complet || copie.stagiaire_nom || copie.candidat_nom || "").trim();
  const combine = `${String(copie.prenom || "").trim()} ${String(copie.nom || "").trim()}`.trim();
  copie.nom_complet = nomDirect || combine || (copie.demandeur && !/syst[eè]mes*administrateur/i.test(String(copie.demandeur)) ? String(copie.demandeur).trim() : ("Utilisateur #" + (idUser ?? "-")));
  copie.reference_demande = extraireReferenceLettre(copie);

  const motif = extraireMotifLettre(copie);
  if (motif) {
    copie.motif = motif;
    copie.motif_refus = motif;
    copie.observation_responsable = copie.observation_responsable || motif;
    copie.observation = copie.observation || motif;
  }

  return copie;
}


function resoudreTypeLettreSecours(actionCode = "", statut = "", demande = {}) {
  if (typeof window.determinerTypeLettreDepuisActionOuStatut === "function") {
    try {
      const res = window.determinerTypeLettreDepuisActionOuStatut(actionCode, statut, demande);
      if (res) return res;
    } catch (_) {}
  }
  const norm = (v) => String(v || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const act = norm(actionCode || demande?.derniere_action || demande?.action_code || "");
  const st = norm(statut || demande?.statut || demande?.decision_directeur || demande?.etat || "");

  if (act.includes("refus") || act.includes("rejet") || st.includes("refus") || st.includes("rejet")) {
    return "refusee";
  }
  if (act.includes("valid") || act.includes("appro") || act.includes("accept") || ["approuvee", "approuve", "validee", "valide", "acceptee", "accepte"].includes(st)) {
    return "acceptee";
  }
  if (act.includes("complement") || st.includes("complement") || st.includes("incomplete")) {
    return "complement";
  }
  if (act.includes("avis_defavorable") || (act.includes("avis") && st.includes("defavorable"))) {
    return "avis_defavorable";
  }
  if (act.includes("avis") || st.includes("avis")) {
    return "avis_favorable";
  }
  if (act.includes("encadreur") || act.includes("affect") || st.includes("affect")) {
    return "affectation";
  }
  if (act.includes("fin") || act.includes("attest") || st.includes("termine") || st.includes("clotur")) {
    return "fin_stage";
  }
  if (act.includes("prolong") || st.includes("prolong")) {
    return "prolongation";
  }
  if (act.includes("changement") || act.includes("transfert") || st.includes("changement")) {
    return "changement_affectation";
  }
  if (act.includes("suspend") || act.includes("reprise") || st.includes("suspend")) {
    return "suspension_reprise";
  }
  if (act.includes("demande_stage") || st.includes("brouillon")) {
    return "demande";
  }
  return "accuse";
}

function signalerErreurLettreAuClic(err, messageDefaut = "Impossible d'ouvrir la lettre correspondant à cette demande.") {
  const msg = err?.message || messageDefaut;
  if (typeof notifierErreurActionStage === "function") {
    notifierErreurActionStage(err, msg);
  } else if (typeof window.notifierErreurActionStage === "function") {
    window.notifierErreurActionStage(err, msg);
  } else {
    console.error("[LettreStage]", err || msg);
  }
}



function stagiaireEstConnectePourLettre() {
  try {
    const jeton = localStorage.getItem("token") || localStorage.getItem("jwt") || localStorage.getItem("auth_token") || sessionStorage.getItem("token") || "";
    if (jeton) return true;
    if (typeof AuthService !== "undefined" && typeof AuthService.estConnecte === "function" && AuthService.estConnecte()) {
      return true;
    }
    if (typeof AuthService !== "undefined" && typeof AuthService.obtenirUtilisateur === "function" && AuthService.obtenirUtilisateur()) {
      return true;
    }
    return false;
  } catch (_) {
    return false;
  }
}

function redirigerVersConnexionPourLettre(idDemande) {
  const cibleRetour = encodeURIComponent(window.location.pathname + window.location.search + (idDemande ? "#demande-" + idDemande : ""));
  const pagesConnexion = ["/pages/login.html", "/pages/connexion.html", "/login.html", "/connexion.html"];
  window.location.href = pagesConnexion[0] + "?redirect=" + cibleRetour;
}

window.ouvrirLettreDemandeStage = async function ouvrirLettreDemandeStage(event, idDemande, actionForcee = "") {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const cibleId = String(idDemande ?? "").trim();
  const locale = trouverDemandeDansMemoireOuDom(cibleId, event);
  const idRequis = cibleId || locale?.id_demande || locale?.id || locale?.reference_demande || "";
  if (!idRequis && !locale) return;

  let apiDemande = null;
  if (idRequis && typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
    try {
      const rep = await ApiClient.requete(`/demandes/${encodeURIComponent(String(idRequis))}`, { methode: "GET" });
      apiDemande = rep?.data || rep?.demande || (rep && typeof rep === "object" && !Array.isArray(rep) ? rep : null);
    } catch (_) {}
  }

  const donnees = Object.assign({ id_demande: idRequis }, locale || {}, apiDemande || {});
  const actionEff = String(actionForcee || donnees.derniere_action || donnees.action_code || "").trim();
  const statutEff = String(donnees.statut || donnees.decision_directeur || donnees.etat || "").trim();
  const typeLettreCible = typeof window.determinerTypeLettreDepuisActionOuStatut === "function"
    ? window.determinerTypeLettreDepuisActionOuStatut(actionForcee || donnees.derniere_action || "", statutEff, donnees)
    : (["refusee", "refuse", "rejetee", "rejete"].includes(statutEff.toLowerCase()) ? "refusee" : "acceptee");
  if (typeLettreCible === "acceptee" && !stagiaireEstConnectePourLettre()) {
    redirigerVersConnexionPourLettre(idRequis);
    return;
  }

  if (typeof window.recupererEtAfficherLettreParActionOuStatut === "function") {
    return window.recupererEtAfficherLettreParActionOuStatut(idRequis, actionEff, donnees);
  }
  if (typeof window.afficherLettreStage === "function") {
    const typeLettre = typeof window.determinerTypeLettreDepuisActionOuStatut === "function"
      ? window.determinerTypeLettreDepuisActionOuStatut(actionEff, statutEff, donnees)
      : null;
    return window.afficherLettreStage(donnees, typeLettre);
  }
};

window.recupererEtAfficherLettreParActionOuStatut = async function recupererEtAfficherLettreParActionOuStatut(idDemande, actionCode = "", overrides = {}) {
  try {
  const locale = trouverDemandeDansMemoireOuDom(idDemande, null);
  const cibleId = String(idDemande ?? overrides?.id_demande ?? locale?.id_demande ?? locale?.id ?? "").trim();
  let apiDemande = null;

  if (cibleId && typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
    try {
      const rep = await ApiClient.requete(`/demandes/${encodeURIComponent(cibleId)}`, { methode: "GET" });
      apiDemande = rep?.data || rep?.demande || (rep && typeof rep === "object" && !Array.isArray(rep) ? rep : null);
    } catch (_) {}
  }

  const fusion = await enrichirAvecDonneesUtilisateurBase(
    Object.assign({ id_demande: cibleId }, locale || {}, apiDemande || {}, overrides || {})
  );
  const statutEffectif = overrides?.statut || overrides?.decision_directeur || actionCode || fusion.statut || fusion.decision_directeur || fusion.etat || "";
  const typeLettre = resoudreTypeLettreSecours(actionCode, statutEffectif, fusion);

    if (typeLettre && typeof window.afficherLettreStage === "function") {
      return await window.afficherLettreStage(fusion, typeLettre);
    }
  } catch (err) {
    signalerErreurLettreAuClic(err, "Erreur lors de la récupération ou de l'affichage de la lettre.");
  }
};

window.afficherLettreStage = async function afficherLettreStage(demande, typeLettre = null) {
  const baseMem = trouverDemandeDansMemoireOuDom(demande?.id_demande || demande?.id || demande?.reference_demande || "", null);
  const d = await enrichirAvecDonneesUtilisateurBase(Object.assign({}, baseMem || {}, demande || {}));

  const nomCandidat = d.nom_complet;
  const ref = d.reference_demande;
  const motif = extraireMotifLettre(d);
  const statutBrut = String(d.statut || d.decision_directeur || d.etat || "").trim();
  const statutNormalise = statutBrut.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const typeResolu = typeLettre || resoudreTypeLettreSecours(d.derniere_action || "", statutNormalise, d);

  const mapIndex = {
    demande: 0, complement: 1, accuse: 2, avis_favorable: 3, avis_defavorable: 4,
    acceptee: 5, refusee: 6, affectation: 7, fin_stage: 8, prolongation: 9,
    changement_affectation: 10, suspension_reprise: 11
  };
  const indexModele = Object.prototype.hasOwnProperty.call(mapIndex, typeResolu) ? mapIndex[typeResolu] : 2;

  let texteLettre = "";
  let titreLettre = indexModele === 6 ? "NOTIFICATION DE REFUS DE STAGE" : "NOTIFICATION D'ACCEPTATION DE STAGE";
  if (typeof GenerateurDocuments !== "undefined" && typeof GenerateurDocuments.genererDocument === "function") {
    const gen = GenerateurDocuments.genererDocument(indexModele, d);
    texteLettre = gen?.texte || "";
    if (gen?.modele?.titre) titreLettre = gen.modele.titre.replace(/^\d+\.\s*/, "").toUpperCase();
  }

  texteLettre = String(texteLettre || "")
    .replace(new RegExp("\\[R[eé]f[eé]rence(?:\\s+de\\s+la\\s+demande)?\\]", "gi"), ref)
    .replace(new RegExp("\\[Nom(?:\\s+complet)?(?:\\s+du\\s+candidat|\\s+du\\s+stagiaire)?\\]", "gi"), nomCandidat)
    .replace(new RegExp("Monsieur/Madame\\s+Syst[eè]me\\s+Administrateur", "gi"), nomCandidat)
    .replace(new RegExp("\\[Motif(?:\\s+du\\s+refus|\\s+de\\s+la\\s+d[eé]cision)?\\]", "gi"), motif || "Non précisé");
  const blocMotifHtml = motif
    ? `<p><strong>Motif / Observation :</strong> ${motif.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`
    : "";

  const corpsFormate = texteLettre
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");

  const htmlLettre = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${titreLettre}</title>
  <style>body{font-family:"Times New Roman",Georgia,serif;margin:42px;color:#0f172a;line-height:1.65;max-width:780px}.entete-ref{border-bottom:1.5px solid #334155;padding-bottom:10px;margin-bottom:22px;font-family:Arial,sans-serif;font-size:13px;color:#334155}.corps-lettre{font-size:15px;white-space:normal}.bloc-motif{margin-top:16px;padding:10px 14px;background:#f8fafc;border-left:3px solid #334155;font-size:14px}.btn{margin-top:26px;padding:9px 18px;font-family:Arial,sans-serif;cursor:pointer;background:#0f172a;color:#fff;border:none;border-radius:6px}@media print{.btn{display:none}}</style></head>
  <body><div class="entete-ref"><strong>Référence :</strong> ${ref} &nbsp;|&nbsp; <strong>Candidat :</strong> ${nomCandidat} &nbsp;|&nbsp; <strong>Statut :</strong> ${statutBrut || "-"}</div>
  <div class="corps-lettre">${corpsFormate}</div>
  ${blocMotifHtml ? `<div class="bloc-motif">${blocMotifHtml}</div>` : ""}
  <button class="btn" onclick="window.print()">Imprimer / Enregistrer en PDF</button></body></html>`;

  const win = window.open("", "_blank", "width=820,height=680");
  if (win) { win.document.open(); win.document.write(htmlLettre); win.document.close(); }
};

window.telechargerResultatVoirStage = function telechargerResultatVoirStage(demande, formatExtension = "doc") {
    const ext = formatExtension === "txt" ? "txt" : "doc";
    const idStr = String(demande?.id_demande ?? demande?.id ?? "demande");
    const ref = demande?.reference_demande || demande?.reference || (`DEM-${idStr}`);
    const nomComplet = [
      demande?.candidat_prenom || demande?.prenom || "",
      demande?.candidat_nom || demande?.nom || ""
    ].join(" ").trim() || demande?.nom_complet || demande?.candidat_email || demande?.id_utilisateur || "-";

    const serviceTxt = demande?.service_souhaite_nom || demande?.nom_service || demande?.service_souhaite || demande?.service || "-";
    const encadreurTxt = demande?.encadreur_nom || demande?.encadreur || "-";
    const obsTxt = demande?.observation_responsable || demande?.observation || demande?.motif_refus || demande?.avis || "-";
    const objectifsTxt = demande?.objectifs || demande?.description || "-";
    const statutTxt = demande?.statut || demande?.etat || "en_attente";

    const docsJoints = [];
    if (demande?.cv_nom || demande?.fichier_cv) docsJoints.push(`CV : ${demande.cv_nom || demande.fichier_cv}`);
    if (demande?.lettre_nom || demande?.fichier_lettre) docsJoints.push(`Lettre : ${demande.lettre_nom || demande.fichier_lettre}`);
    if (demande?.attestation_nom || demande?.fichier_attestation) docsJoints.push(`Attestation : ${demande.attestation_nom || demande.fichier_attestation}`);
    if (typeof fichiersChoisis !== "undefined" && fichiersChoisis) {
      Object.entries(fichiersChoisis).forEach(([k, f]) => {
        if (f && f.name) docsJoints.push(`${k.toUpperCase()} : ${f.name}`);
      });
    }

    const escHtml = (v) => String(v ?? "-")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    const ligneTexteHtml = (label, valeur) =>
      `<p class="ligne-info" style="font-family:'Times New Roman',Times,serif;font-size:12pt;margin:0 0 6pt 0;line-height:1.5;"><strong style="font-family:'Times New Roman',Times,serif;">${escHtml(label)} :</strong> ${escHtml(valeur)}</p>`;

    const docsHtml = docsJoints.length
      ? docsJoints.map((d) => `<p class="ligne-info" style="font-family:'Times New Roman',Times,serif;font-size:12pt;margin:0 0 5pt 14pt;line-height:1.45;">• ${escHtml(d)}</p>`).join("")
      : `<p class="ligne-info" style="font-family:'Times New Roman',Times,serif;font-size:12pt;margin:0 0 5pt 14pt;color:#475569;">Aucun document joint répertorié sur la fiche.</p>`;

    const contenuWordDoc = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset='utf-8'>
<title>Fiche Demande de Stage - ${escHtml(ref)}</title>
<style>
  @page { margin: 2.2cm; }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #111827;
    margin: 0;
    padding: 0;
  }
  .entete-texte {
    border-bottom: 1.5pt solid #1e293b;
    padding-bottom: 8pt;
    margin-bottom: 14pt;
  }
  .sur-titre {
    font-family: "Times New Roman", Times, serif;
    font-size: 10pt;
    letter-spacing: 0.6pt;
    text-transform: uppercase;
    color: #475569;
    margin: 0 0 3pt 0;
  }
  .titre-principal {
    font-family: "Times New Roman", Times, serif;
    font-size: 18pt;
    font-weight: bold;
    color: #0f172a;
    margin: 0 0 4pt 0;
  }
  .meta-ligne {
    font-family: "Times New Roman", Times, serif;
    font-size: 11pt;
    color: #334155;
    margin: 0;
  }
  .titre-partie {
    font-family: "Times New Roman", Times, serif;
    font-size: 13pt;
    font-weight: bold;
    color: #0f172a;
    border-bottom: 0.75pt solid #cbd5e1;
    padding-bottom: 3pt;
    margin: 14pt 0 7pt 0;
  }
  .ligne-info {
    font-family: "Times New Roman", Times, serif;
    font-size: 12pt;
    margin: 0 0 6pt 0;
    line-height: 1.5;
  }
  .pied-texte {
    margin-top: 18pt;
    padding-top: 8pt;
    border-top: 0.75pt solid #cbd5e1;
    font-family: "Times New Roman", Times, serif;
    font-size: 10pt;
    color: #64748b;
  }
</style>
</head>
<body>
  <div class="entete-texte">
    <p class="sur-titre">Gestion des Stagiaires</p>
    <h1 class="titre-principal">Fiche Détaillée de Demande de Stage</h1>
    <p class="meta-ligne">Référence : ${escHtml(ref)} &nbsp;|&nbsp; Identifiant : ${escHtml(idStr)} &nbsp;|&nbsp; Statut : ${escHtml(statutTxt)}</p>
  </div>

  <p class="titre-partie">I. Informations du Candidat</p>
  ${ligneTexteHtml("Nom complet", nomComplet)}
  ${ligneTexteHtml("Adresse e-mail", demande?.candidat_email || demande?.email || "-")}
  ${ligneTexteHtml("Téléphone", demande?.candidat_telephone || demande?.telephone || "-")}

  <p class="titre-partie">II. Parcours Académique</p>
  ${ligneTexteHtml("Établissement d'origine", demande?.institution_origine || demande?.etablissement || demande?.universite || "-")}
  ${ligneTexteHtml("Filière", demande?.filiere || "-")}
  ${ligneTexteHtml("Niveau d'études", demande?.niveau_etude || demande?.niveau || "-")}
  ${ligneTexteHtml("Année académique", demande?.annee_academique || "-")}

  <p class="titre-partie">III. Affectation et Période de Stage</p>
  ${ligneTexteHtml("Service souhaité", serviceTxt)}
  ${ligneTexteHtml("Encadreur affecté", encadreurTxt)}
  ${ligneTexteHtml("Domaine", demande?.domaine || "-")}
  ${ligneTexteHtml("Type de stage", demande?.type_stage || "-")}
  ${ligneTexteHtml("Date de début souhaitée", demande?.date_debut_souhaitee || "-")}
  ${ligneTexteHtml("Date de fin souhaitée", demande?.date_fin_souhaitee || "-")}
  ${ligneTexteHtml("Date de création", demande?.date_creation || demande?.created_at || "-")}

  <p class="titre-partie">IV. Avis, Observation et Objectifs</p>
  ${ligneTexteHtml("Avis / Décision / Observation", obsTxt)}
  ${ligneTexteHtml("Objectifs du stage", objectifsTxt)}

  <p class="titre-partie">V. Documents Associés</p>
  ${docsHtml}

  <p class="pied-texte">Document généré en police Times New Roman — ${escHtml(new Date().toLocaleString("fr-FR"))}</p>
</body>
</html>`;

    const lignesTxt = [
      "FICHE DETAILLEE DE LA DEMANDE DE STAGE",
      "------------------------------------------------------------",
      `Reference         : ${ref}`,
      `Identifiant       : ${idStr}`,
      `Statut actuel     : ${statutTxt}`,
      "",
      "I. INFORMATIONS DU CANDIDAT",
      `Nom complet       : ${nomComplet}`,
      `E-mail            : ${demande?.candidat_email || demande?.email || "-"}`,
      `Telephone         : ${demande?.candidat_telephone || demande?.telephone || "-"}`,
      "",
      "II. PARCOURS ACADEMIQUE",
      `Etablissement     : ${demande?.institution_origine || demande?.etablissement || demande?.universite || "-"}`,
      `Filiere           : ${demande?.filiere || "-"}`,
      `Niveau d'etudes   : ${demande?.niveau_etude || demande?.niveau || "-"}`,
      `Annee academique  : ${demande?.annee_academique || "-"}`,
      "",
      "III. AFFECTATION ET PERIODE DE STAGE",
      `Service souhaite  : ${serviceTxt}`,
      `Encadreur affecte : ${encadreurTxt}`,
      `Domaine           : ${demande?.domaine || "-"}`,
      `Type de stage     : ${demande?.type_stage || "-"}`,
      `Date debut        : ${demande?.date_debut_souhaitee || "-"}`,
      `Date fin          : ${demande?.date_fin_souhaitee || "-"}`,
      `Date creation     : ${demande?.date_creation || demande?.created_at || "-"}`,
      "",
      "IV. AVIS, OBSERVATION ET OBJECTIFS",
      `Avis / Motif      : ${obsTxt}`,
      `Objectifs         : ${objectifsTxt}`,
      "",
      "V. DOCUMENTS ASSOCIES",
      docsJoints.length ? docsJoints.map((d) => `- ${d}`).join("\r\n") : "- Aucun document joint repertorie sur la fiche"
    ].join("\r\n");

    const contenuFichier = ext === "doc" ? `\uFEFF${contenuWordDoc}` : lignesTxt;
    const mimeType = ext === "doc" ? "application/msword;charset=utf-8" : "text/plain;charset=utf-8";
    const nomFichierSecurise = `Resultat_Demande_${String(ref).replace(/[^a-zA-Z0-9_-]/g, "_")}.${ext}`;

    const zoneRes = document.getElementById("dm-resultat-telechargement-stage");
    const afficherEtat = (typeEtat, messageEtat) => {
      if (zoneRes) {
        const styles = {
          info: "background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;",
          ok: "background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;",
          err: "background:#fef2f2;border:1px solid #fecaca;color:#991b1b;"
        };
        zoneRes.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;padding:11px 14px;border-radius:9px;font-size:13px;font-weight:600;${styles[typeEtat] || styles.info}`;
        zoneRes.textContent = messageEtat;
      }
      if (typeEtat === "ok" && typeof Notifications !== "undefined" && typeof Notifications.succes === "function") {
        Notifications.succes(messageEtat);
      } else if (typeEtat === "err" && typeof Notifications !== "undefined" && typeof Notifications.erreur === "function") {
        Notifications.erreur(messageEtat);
      }
    };

    afficherEtat("info", `Préparation du document texte (Times New Roman) : ${nomFichierSecurise}...`);

    try {
      const blob = new Blob([contenuFichier], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = nomFichierSecurise;
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      const tailleKo = Math.max(0.1, (blob.size / 1024)).toFixed(1);
      afficherEtat("ok", `Téléchargement réussi : "${nomFichierSecurise}" (${tailleKo} Ko) — Design texte en Times New Roman.`);
    } catch (err) {
      afficherEtat("err", `Échec du téléchargement : ${err?.message || "Erreur inconnue"}`);
    }
  };

  window.ouvrirDetailsDemande = async function ouvrirDetailsDemande(idDemande) {
    const idStr = String(idDemande ?? "");
    const liste = Array.isArray(window.__dernieresDemandesStage)
      ? window.__dernieresDemandesStage
      : (typeof cacheDemandes !== "undefined" && Array.isArray(cacheDemandes) ? cacheDemandes : []);

    let demande = liste.find((item) => String(item?.id_demande ?? item?.id ?? "") === idStr) || { id_demande: idStr };

    if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function" && idStr) {
      try {
        const resp = await ApiClient.requete(`/demandes/${encodeURIComponent(idStr)}`, { methode: "GET" });
        const detailServeur = resp?.data || resp?.demande || (resp && typeof resp === "object" && !Array.isArray(resp) ? resp : null);
        if (detailServeur && typeof detailServeur === "object") {
          demande = Object.assign({}, demande, detailServeur);
        }
      } catch (_) {}
    }

    const esc = (v) => {
      if (typeof Formatage !== "undefined" && typeof Formatage.echapper === "function") {
        return Formatage.echapper(String(v ?? ""));
      }
      return String(v ?? "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
    };

    const valOuTiret = (v) => {
      const s = v === null || v === undefined ? "" : String(v).trim();
      return s ? esc(s) : "-";
    };

    const ancien = document.getElementById("modale-detail-demande-stage");
    if (ancien) ancien.remove();

    const ref = demande.reference_demande || demande.reference || (`DEM-${idStr}`);
    const nomComplet = [
      demande.candidat_prenom || demande.prenom || "",
      demande.candidat_nom || demande.nom || ""
    ].join(" ").trim() || demande.nom_complet || demande.candidat_email || demande.id_utilisateur || "-";

    const badgeHtml = (typeof Formatage !== "undefined" && typeof Formatage.badgeStatut === "function")
      ? Formatage.badgeStatut(demande.statut || demande.etat || "en_attente")
      : `<span>${valOuTiret(demande.statut || demande.etat || "en_attente")}</span>`;

    const periodeDebut = (typeof Formatage !== "undefined" && typeof Formatage.dateCourte === "function" && demande.date_debut_souhaitee)
      ? Formatage.dateCourte(demande.date_debut_souhaitee)
      : (demande.date_debut_souhaitee || "-");

    const periodeFin = (typeof Formatage !== "undefined" && typeof Formatage.dateCourte === "function" && demande.date_fin_souhaitee)
      ? Formatage.dateCourte(demande.date_fin_souhaitee)
      : (demande.date_fin_souhaitee || "-");

    const dureeTxt = demande.duree_souhaitee ? ` (${esc(demande.duree_souhaitee)} j)` : "";
    const serviceTxt = demande.service_souhaite_nom || demande.nom_service || demande.service_souhaite || demande.service || "-";
    const encadreurTxt = demande.encadreur_nom || demande.encadreur || "-";
    const obsTxt = demande.observation_responsable || demande.observation || demande.motif_refus || demande.avis || "-";
    const objectifsTxt = demande.objectifs || demande.description || "";

    const overlay = document.createElement("div");
    overlay.id = "modale-detail-demande-stage";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,0.65);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:18px;overflow-y:auto;";

    overlay.innerHTML = `
      <div class="dm-modal-carte" style="position:relative;width:100%;max-width:760px;max-height:90vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:14px;box-shadow:0 24px 60px rgba(15,23,42,0.38);border:1px solid #e2e8f0;padding:22px 24px;font-family:inherit;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;">
          <div>
            <div style="font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#2563eb;">Référence : ${esc(ref)}</div>
            <h2 style="margin:4px 0 2px;font-size:19px;font-weight:700;color:#0f172a;">${esc(nomComplet)}</h2>
            <div style="font-size:13px;color:#475569;">${valOuTiret(demande.institution_origine || demande.etablissement || demande.universite)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <div>${badgeHtml}</div>
            <button type="button" id="btn-fermer-detail-stage-x" aria-label="Fermer" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:16px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;">✕</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:16px;">
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Identifiant demande</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${valOuTiret(demande.id_demande ?? demande.id)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Service souhaité</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${esc(serviceTxt)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Encadreur affecté</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${esc(encadreurTxt)}</div>
          </div>

          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Filière</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${valOuTiret(demande.filiere)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Niveau d'études</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${valOuTiret(demande.niveau_etude || demande.niveau)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Année académique</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${valOuTiret(demande.annee_academique)}</div>
          </div>

          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Domaine</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${valOuTiret(demande.domaine)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Type de stage</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${valOuTiret(demande.type_stage)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Période souhaitée</div>
            <div style="margin-top:3px;font-size:13.5px;font-weight:600;">${esc(periodeDebut)} → ${esc(periodeFin)}${dureeTxt}</div>
          </div>

          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">E-mail candidat</div>
            <div style="margin-top:3px;font-size:13px;word-break:break-word;">${valOuTiret(demande.candidat_email || demande.email)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Téléphone</div>
            <div style="margin-top:3px;font-size:13px;">${valOuTiret(demande.candidat_telephone || demande.telephone)}</div>
          </div>
          <div style="padding:10px 12px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;">Date de création</div>
            <div style="margin-top:3px;font-size:13px;">${valOuTiret(demande.date_creation || demande.created_at)}</div>
          </div>
        </div>

        <div style="margin-top:14px;padding:12px 14px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
          <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;">Avis / Décision / Observation</div>
          <div style="margin-top:4px;font-size:13.5px;color:#0f172a;white-space:pre-wrap;">${esc(obsTxt)}</div>
        </div>

        ${objectifsTxt ? `
        <div style="margin-top:12px;padding:12px 14px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;">
          <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;">Objectifs du stage</div>
          <div style="margin-top:4px;font-size:13.5px;color:#0f172a;white-space:pre-wrap;">${esc(objectifsTxt)}</div>
        </div>` : ""}

        <div id="dm-resultat-telechargement-stage" style="display:none;"></div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid #e2e8f0;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" id="btn-telecharger-voir-txt" style="padding:8px 14px;border-radius:8px;border:1px solid #1d4ed8;background:#2563eb;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;">⬇ Télécharger document (.txt)</button>
            <button type="button" id="btn-telecharger-voir-doc" style="padding:8px 14px;border-radius:8px;border:1px solid #1e3a8a;background:#1e40af;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;font-family:'Times New Roman',Times,serif;">⬇ Télécharger Word (Times New Roman)</button>
          </div>
          <button type="button" id="btn-fermer-detail-stage" style="padding:8px 16px;border-radius:8px;border:1px solid #cbd5e1;background:#0f172a;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;">Fermer</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const btnTxt = document.getElementById("btn-telecharger-voir-txt");
    const btnDoc = document.getElementById("btn-telecharger-voir-doc");
    if (btnTxt) btnTxt.addEventListener("click", () => window.telechargerResultatVoirStage(demande, "txt"));
    if (btnDoc) btnDoc.addEventListener("click", () => window.telechargerResultatVoirStage(demande, "doc"));

    const fermer = () => {
      overlay.remove();
      document.removeEventListener("keydown", onEsc);
    };
    const onEsc = (ev) => {
      if (ev.key === "Escape") fermer();
    };
    document.addEventListener("keydown", onEsc);

    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) fermer();
    });
    const btnX = document.getElementById("btn-fermer-detail-stage-x");
    const btnF = document.getElementById("btn-fermer-detail-stage");
    if (btnX) btnX.addEventListener("click", fermer);
    if (btnF) btnF.addEventListener("click", fermer);
  };


  window.executerActionCircuitStage = async function executerActionCircuitStage(event, actionCode, idDemande) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const role = obtenirRoleCourantStage();
    const liste = Array.isArray(window.__dernieresDemandesStage) ? window.__dernieresDemandesStage : (Array.isArray(cacheDemandes) ? cacheDemandes : []);
    let demande = liste.find((item) => String(item?.id_demande ?? item?.id ?? "") === String(idDemande)) || null;
    if (!demande && typeof window.obtenirDemandeLocaleStage === "function") {
      demande = window.obtenirDemandeLocaleStage(String(idDemande));
    }
    if (!demande && typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
      try {
        const repD = await ApiClient.requete(`/demandes/${encodeURIComponent(String(idDemande))}`, { methode: "GET" });
        demande = repD?.data || repD?.demande || repD || null;
      } catch (_) {}
    }
    demande = Object.assign({ id_demande: idDemande }, demande || {});
    if (actionCode === "voir") {
      return window.ouvrirDetailsDemande(idDemande);
    }

    let patchLocal = null;

    if (actionCode === "modifier" || actionCode === "soumettre") {
      const statutActuelDemande = String(demande?.statut || demande?.etat || "").trim().toLowerCase();
      if (actionCode === "soumettre" && !["brouillon", "incomplete", "complement_demande"].includes(statutActuelDemande)) {
        notifierErreurActionStage(null, "Cette demande a déjà été soumise ou ne peut pas être soumise dans son statut actuel.");
        return;
      }
      if (actionCode === "soumettre" && typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        try {
          await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}/soumettre`, { methode: "POST", corps: {} });
          patchLocal = { statut: "soumise" };
        } catch (err) {
          notifierErreurActionStage(err, err?.message || "Erreur lors de la soumission.");
          return;
        }
      } else if (typeof window.ouvrirEditionDemande === "function") {
        return window.ouvrirEditionDemande(idDemande, actionCode === "soumettre");
      } else if (typeof window.editerDemande === "function") {
        return window.editerDemande(idDemande);
      }
    } else if (actionCode === "refuser") {
      const motif = window.prompt("Motif du refus de la demande de stage (obligatoire) :");
      if (!motif || !motif.trim()) return;
      try {
        if (!estIdDemandeValide(idDemande, demande)) { if (typeof notifierErreurActionStage === "function") notifierErreurActionStage(null, "Demande non synchronisée avec la base de données. Actualisation en cours..."); if (typeof chargerDemandesDepuisBase === "function") { await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), typeof BarreSuperieure !== "undefined" && BarreSuperieure.obtenirRecherche ? BarreSuperieure.obtenirRecherche() : ""); } return; }
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}/decision`, {
            methode: "POST",
            corps: { decision_directeur: "refusee", statut: "refusee", observation: motif.trim(), motif_refus: motif.trim() }
          });
        }
        patchLocal = { statut: "refusee", observation_responsable: motif.trim(), observation: motif.trim() };
      } catch (err) {
        notifierErreurActionStage(err, err?.message || "Erreur lors du refus.");
        return;
      }
    } else if (actionCode === "valider") {
      try {
        if (!estIdDemandeValide(idDemande, demande)) { if (typeof notifierErreurActionStage === "function") notifierErreurActionStage(null, "Demande non synchronisée avec la base de données. Actualisation en cours..."); if (typeof chargerDemandesDepuisBase === "function") { await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), typeof BarreSuperieure !== "undefined" && BarreSuperieure.obtenirRecherche ? BarreSuperieure.obtenirRecherche() : ""); } return; }
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          if (role === "responsable") {
            await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}/avis`, {
              methode: "POST",
              corps: { statut: "avis_favorable", observation_responsable: "Avis favorable" }
            });
            patchLocal = { statut: "avis_favorable", observation_responsable: "Avis favorable" };
          } else {
            await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}/decision`, {
              methode: "POST",
              corps: { decision_directeur: "approuvee", statut: "approuvee", observation: "Approuvée" }
            });
            patchLocal = { statut: "approuvee", decision_directeur: "approuvee", observation: "Approuvée" };
          }
        }
      } catch (err) {
        notifierErreurActionStage(err, err?.message || "Erreur lors de la validation.");
        return;
      }
    } else if (actionCode === "encadreur") {
      const nomEncadreur = window.prompt("Nom ou identifiant de l'encadreur à affecter :", demande.encadreur_nom || demande.encadreur || "");
      if (nomEncadreur === null || !nomEncadreur.trim()) return;
      try {
        if (!estIdDemandeValide(idDemande, demande)) { if (typeof notifierErreurActionStage === "function") notifierErreurActionStage(null, "Demande non synchronisée avec la base de données. Actualisation en cours..."); if (typeof chargerDemandesDepuisBase === "function") { await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), typeof BarreSuperieure !== "undefined" && BarreSuperieure.obtenirRecherche ? BarreSuperieure.obtenirRecherche() : ""); } return; }
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}`, {
            methode: "PUT",
            corps: { encadreur_nom: nomEncadreur.trim(), encadreur: nomEncadreur.trim() }
          });
        }
        patchLocal = { encadreur_nom: nomEncadreur.trim(), encadreur: nomEncadreur.trim() };
      } catch (err) {
        notifierErreurActionStage(err, err?.message || "Erreur lors de l'affectation de l'encadreur.");
        return;
      }
    } else if (actionCode === "complement") {
      const msg = window.prompt("Complément d'information demandé :");
      if (!msg || !msg.trim()) return;
      try {
        if (!estIdDemandeValide(idDemande, demande)) { if (typeof notifierErreurActionStage === "function") notifierErreurActionStage(null, "Demande non synchronisée avec la base de données. Actualisation en cours..."); if (typeof chargerDemandesDepuisBase === "function") { await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), typeof BarreSuperieure !== "undefined" && BarreSuperieure.obtenirRecherche ? BarreSuperieure.obtenirRecherche() : ""); } return; }
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}/complement`, {
            methode: "POST",
            corps: { observation_responsable: msg.trim(), observation: msg.trim(), statut: "complement_demande" }
          });
        }
        patchLocal = { statut: "complement_demande", observation_responsable: msg.trim() };
      } catch (err) {
        notifierErreurActionStage(err, err?.message || "Erreur lors de la demande de complément.");
        return;
      }
    } else if (actionCode === "avis") {
      const avis = window.prompt("Avis du responsable sur cette demande :");
      if (avis === null) return;
      try {
        if (!estIdDemandeValide(idDemande, demande)) { if (typeof notifierErreurActionStage === "function") notifierErreurActionStage(null, "Demande non synchronisée avec la base de données. Actualisation en cours..."); if (typeof chargerDemandesDepuisBase === "function") { await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), typeof BarreSuperieure !== "undefined" && BarreSuperieure.obtenirRecherche ? BarreSuperieure.obtenirRecherche() : ""); } return; }
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}/avis`, {
            methode: "POST",
            corps: { statut: "avis_favorable", observation_responsable: avis.trim() || "Avis favorable" }
          });
        }
        patchLocal = { statut: "avis_favorable", observation_responsable: avis.trim() || "Avis favorable" };
      } catch (err) {
        notifierErreurActionStage(err, err?.message || "Erreur lors de l'enregistrement de l'avis.");
        return;
      }
    } else if (actionCode === "supprimer") {
      const ok = window.confirm("Supprimer définitivement cette demande de stage de la base de données ?");
      if (!ok) return;
      try {
        if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          await ApiClient.requete(`/demandes/${encodeURIComponent(idDemande)}`, { methode: "DELETE" });
        }
        
function supprimerDemandeLocalementEtDom(idCible) {
  const cibleStr = String(idCible ?? "").trim();
  if (!cibleStr) return;
  try {
    if (Array.isArray(cacheDemandes)) {
      cacheDemandes = cacheDemandes.filter((item) => {
        const ids = [item?.id_demande, item?.id, item?.reference_demande].map((v) => String(v ?? "").trim());
        return !ids.includes(cibleStr);
      });
      window.__dernieresDemandesStage = cacheDemandes.slice();
    }
  } catch (_) {}
  try {
    document.querySelectorAll(`[data-id-demande="${cibleStr}"], [data-demande-id="${cibleStr}"], tr[data-id="${cibleStr}"]`).forEach((el) => el.remove());
  } catch (_) {}
}

supprimerDemandeLocalementEtDom(idDemande);
        if (Array.isArray(cacheDemandes)) {
          cacheDemandes = cacheDemandes.filter((item) => String(item?.id_demande ?? item?.id ?? item?.reference_demande ?? "") !== String(idDemande));
          window.__dernieresDemandesStage = cacheDemandes.slice();
          try {
            if (window.localStorage) {
              window.localStorage.setItem("__dm_cache_demandes_stage", JSON.stringify(cacheDemandes.slice(0, 100)));
            }
          } catch (_) {}
        }
        if (typeof dessinerTableauDemandes === "function") {
          const cont = typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal");
          const flt = typeof BarreSuperieure !== "undefined" && typeof BarreSuperieure.obtenirRecherche === "function" ? BarreSuperieure.obtenirRecherche() : "";
          dessinerTableauDemandes(cont, flt);
        }
        if (typeof Notifications !== "undefined" && typeof Notifications.succes === "function") {
          Notifications.succes("Demande supprimée définitivement.");
        }
      } catch (err) {
        notifierErreurActionStage(err, err?.message || "Erreur lors de la suppression en base de données.");
        return;
      }
    }

    if (patchLocal && typeof patchLocal === "object") {
      if (!patchLocal.statut && demande && (demande.statut || demande.etat)) {
        patchLocal.statut = demande.statut || demande.etat;
      }
      appliquerMiseAJourLocaleDemande(idDemande, patchLocal);
      if (Array.isArray(cacheDemandes)) {
        cacheDemandes = cacheDemandes.map((item) => {
          const idItem = String(item?.id_demande ?? item?.id ?? item?.reference_demande ?? "");
          return idItem === String(idDemande) ? Object.assign({}, item, patchLocal) : item;
        });
        window.__dernieresDemandesStage = cacheDemandes.slice();
        try {
          if (window.localStorage) {
            window.localStorage.setItem("__dm_cache_demandes_stage", JSON.stringify(cacheDemandes.slice(0, 100)));
          }
        } catch (_) {}
      }
      if (typeof dessinerTableauDemandes === "function") {
        const cont = typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal");
        const flt = typeof BarreSuperieure !== "undefined" && typeof BarreSuperieure.obtenirRecherche === "function" ? BarreSuperieure.obtenirRecherche() : "";
        dessinerTableauDemandes(cont, flt);
      }
      if (typeof Notifications !== "undefined" && typeof Notifications.succes === "function") {
        Notifications.succes("Action enregistrée avec succès.");
      }
    }

    if (typeof chargerDemandesDepuisBase === "function") {
      const filtreActuel = typeof BarreSuperieure !== "undefined" && typeof BarreSuperieure.obtenirRecherche === "function"
        ? BarreSuperieure.obtenirRecherche()
        : "";
      await chargerDemandesDepuisBase(typeof conteneurCourant !== "undefined" ? conteneurCourant : document.getElementById("contenu-principal"), filtreActuel);
    }
  };

  function construirePayloadDemande(statutCible = 'brouillon') {
    const user = typeof AuthService !== 'undefined' && typeof AuthService.obtenirUtilisateur === 'function'
      ? AuthService.obtenirUtilisateur()
      : null;
    const perso = obtenirInfosPersonnelles();
    const dateDebut = document.getElementById('s-date-debut')?.value || '';
    const dateFin = document.getElementById('s-date-fin')?.value || '';
    const serviceVal = document.getElementById('s-service')?.value || '';

    return {
      id_utilisateur: user?.id_utilisateur ?? user?.id ?? null,
      nom: perso.nom,
      prenom: perso.prenom,
      sexe: perso.sexe,
      date_naissance: perso.date_naissance,
      telephone: perso.telephone,
      email: perso.email,
      adresse: perso.adresse,
      ville: perso.ville,
      institution_origine: document.getElementById('a-institution')?.value.trim() || '',
      faculte: document.getElementById('a-faculte')?.value.trim() || null,
      departement: document.getElementById('a-departement')?.value.trim() || null,
      filiere: document.getElementById('a-filiere')?.value.trim() || null,
      niveau_etude: document.getElementById('a-niveau')?.value || '',
      annee_academique: document.getElementById('a-annee')?.value.trim() || '',
      diplome_prepare: document.getElementById('a-diplome')?.value.trim() || null,
      type_stage: document.getElementById('s-type')?.value || '',
      domaine: document.getElementById('s-domaine')?.value.trim() || '',
      service_souhaite: (serviceVal && Number(serviceVal) > 0) ? Number(serviceVal) : null,
      date_debut_souhaitee: dateDebut,
      date_fin_souhaitee: dateFin,
      duree_souhaitee: calculerDureeJours(dateDebut, dateFin),
      objectifs: document.getElementById('s-objectifs')?.value.trim() || null,
      motivation: document.getElementById('s-motivation')?.value.trim() || null,
      statut: statutCible
    };
  }

  function traduireLabelsEtChamps() {
    const mapLabels = {
      'p-nom': 'lbl_nom',
      'p-prenom': 'lbl_prenom',
      'p-sexe': 'lbl_sexe',
      'p-date-naissance': 'lbl_date_naissance',
      'p-telephone': 'lbl_telephone',
      'p-email': 'lbl_email',
      'p-adresse': 'lbl_adresse',
      'p-ville': 'lbl_ville',
      'a-institution': 'lbl_institution',
      'a-faculte': 'lbl_faculte',
      'a-departement': 'lbl_departement',
      'a-filiere': 'lbl_filiere',
      'a-niveau': 'lbl_niveau',
      'a-annee': 'lbl_annee',
      'a-diplome': 'lbl_diplome',
      's-type': 'lbl_type',
      's-domaine': 'lbl_domaine',
      's-service': 'lbl_service',
      's-date-debut': 'lbl_date_debut',
      's-date-fin': 'lbl_date_fin',
      's-objectifs': 'lbl_objectifs',
      's-motivation': 'lbl_motivation'
    };
    Object.entries(mapLabels).forEach(([idChamp, cleTrad]) => {
      const lbl = document.querySelector(`label[for="${idChamp}"]`);
      if (lbl) lbl.textContent = t(cleTrad);
    });
  }

  function appliquerTraductionsZonePrincipale() {
    const setText = (sel, texte) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = texte;
    };

    traduireZonePrincipaleDemandes();
    setText('#btn-export-demandes', t('export_csv'));
    setText('#btn-afficher-wizard', t('nouvelle_demande'));
    setText('.dm-titre', t('titre_wizard'));
    setText('.dm-sous-titre', t('sous_titre_wizard'));
    setText('.dm-progression-top span', t('progression'));

    const titresEtapes = ['etape_1_titre', 'etape_2_titre', 'etape_3_titre', 'etape_4_titre', 'etape_5_titre'];
    document.querySelectorAll('.dm-step').forEach((stepEl, idx) => {
      const strong = stepEl.querySelector('.dm-step-txt strong');
      if (strong && titresEtapes[idx]) strong.textContent = t(titresEtapes[idx]);
    });

    const panneauxMeta = [
      ['p1_titre', 'p1_desc'],
      ['p2_titre', 'p2_desc'],
      ['p3_titre', 'p3_desc'],
      ['p4_titre', 'p4_desc'],
      ['p5_titre', 'p5_desc']
    ];
    document.querySelectorAll('.dm-panel').forEach((panelEl, idx) => {
      const meta = panneauxMeta[idx];
      if (!meta) return;
      const h2 = panelEl.querySelector('.dm-panel-entete h2');
      const p = panelEl.querySelector('.dm-panel-entete p');
      if (h2) h2.textContent = t(meta[0]);
      if (p) p.textContent = t(meta[1]);
    });

    traduireLabelsEtChamps();

    setText('#btn-precedent span', t('precedent'));
    setText('#btn-brouillon span', t('brouillon'));
    setText('#btn-suivant span', t('suivant'));
    setText('#btn-soumettre span', t('soumettre'));

    const label = document.getElementById('dm-etape-label');
    if (label) label.textContent = t('etape_sur_5').replace('{n}', String(etapeCourante));

    if (etapeCourante === 5) construireRecapitulatif();
    if (conteneurCourant) {
      const q = typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function'
        ? BarreSuperieure.obtenirRecherche()
        : '';
      dessinerTableauDemandes(conteneurCourant, q);
    }
  }

  function allerEtape(num) {
    etapeCourante = Math.max(1, Math.min(5, Number(num) || 1));
    document.querySelectorAll('.dm-panel').forEach((p) => {
      const actif = Number(p.dataset.panel) === etapeCourante;
      p.classList.toggle('actif', actif);
      p.classList.remove('masque', 'hidden');
      p.style.display = actif ? 'block' : 'none';
    });
    document.querySelectorAll('.dm-step').forEach((s) => {
      const n = Number(s.dataset.step);
      s.classList.toggle('actif', n === etapeCourante);
      s.classList.toggle('termine', n < etapeCourante);
    });

    const label = document.getElementById('dm-etape-label');
    const fill = document.getElementById('dm-progression-fill');
    const btnPrec = document.getElementById('btn-precedent');
    const btnSuiv = document.getElementById('btn-suivant');
    const btnSub = document.getElementById('btn-soumettre');

    if (label) label.textContent = t('etape_sur_5').replace('{n}', String(etapeCourante));
    if (fill) fill.style.width = `${etapeCourante * 20}%`;
    if (btnPrec) btnPrec.disabled = etapeCourante === 1;
    if (btnSuiv) btnSuiv.style.display = etapeCourante < 5 ? '' : 'none';
    if (btnSub) btnSub.style.display = etapeCourante === 5 ? '' : 'none';

    if (etapeCourante === 5) construireRecapitulatif();
  }

  async function manifesterInformationsPersonnelles() {
    const blocWizard = document.getElementById('bloc-wizard-demande');
    if (blocWizard) {
      blocWizard.style.display = 'block';
      blocWizard.classList.remove('masque', 'hidden');
    }
    ['.dm-entete', '.dm-progression', '.dm-steps'].forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.style.display = '';
        el.classList.remove('masque', 'hidden');
      });
    });
    allerEtape(1);
    const panel1 = document.querySelector('.dm-panel[data-panel="1"]');
    if (panel1) {
      panel1.style.display = 'block';
      panel1.classList.add('actif');
    }
    const user = typeof AuthService !== 'undefined' && typeof AuthService.obtenirUtilisateur === 'function'
      ? AuthService.obtenirUtilisateur()
      : null;
    if (user) remplirInfosPersonnelles(user);
    try {
      const servicesRep = await ApiClient.requete('/services');
      const listeServices = normaliserListe(servicesRep);
      const selService = document.getElementById('s-service');
      if (selService && listeServices.length > 0 && selService.options.length <= 1) {
        selService.innerHTML = `<option value="">—</option>` + listeServices.map((s) =>
          `<option value="${s.id_service}">${Formatage.echapper(s.nom_service)}</option>`
        ).join('');
      }
    } catch (_) {}
    if (conteneurCourant) {
      const q = typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function'
        ? BarreSuperieure.obtenirRecherche()
        : '';
      await chargerDemandesDepuisBase(conteneurCourant, q);
    }
    appliquerTraductionsZonePrincipale();
    const cibleScroll = blocWizard || panel1;
    if (cibleScroll && typeof cibleScroll.scrollIntoView === 'function') {
      cibleScroll.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const premierChamp = document.getElementById('p-nom') || document.getElementById('p-prenom');
    if (premierChamp && typeof premierChamp.focus === 'function') {
      setTimeout(() => premierChamp.focus(), 120);
    }
  }

  function afficherErreurEtapeStage(message) {
    const texte = message || (typeof t === "function" ? t("msg_requis") : "Veuillez remplir tous les champs obligatoires (*) avant de continuer.");
    if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") {
      try { Alertes.afficher(texte, "erreur"); } catch (_) {}
    }
    const form = document.getElementById("form-demande") || document.getElementById("bloc-wizard-demande") || document.body;
    let bande = document.getElementById("dm-erreur-etape-bandeau");
    if (!bande) {
      bande = document.createElement("div");
      bande.id = "dm-erreur-etape-bandeau";
      bande.setAttribute("role", "alert");
      bande.style.cssText = "margin:10px 0 14px;padding:11px 14px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:space-between;gap:10px;";
      form.prepend(bande);
    }
    bande.innerHTML = `<span>⚠ ${String(texte).replace(/[<>&"]/g, (m) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[m]))}</span><button type="button" onclick="this.parentElement.style.display='none'" style="background:none;border:none;color:#991b1b;font-weight:700;cursor:pointer;font-size:14px;">✕</button>`;
    bande.style.display = "flex";
    bande.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function effacerErreurEtapeStage() {
    const bande = document.getElementById("dm-erreur-etape-bandeau");
    if (bande) bande.style.display = "none";
    document.querySelectorAll(".dm-champ-invalide").forEach((el) => {
      el.classList.remove("dm-champ-invalide");
      el.style.borderColor = "";
      el.style.boxShadow = "";
    });
  }

    function validerEtape(num) {
    effacerErreurEtapeStage();
    const panel = document.querySelector(`.dm-panel[data-panel="${num}"]`);
    if (!panel) return true;
    const requis = panel.querySelectorAll("[required]");
    const champsVides = [];
    for (const champ of requis) {
      if (champ.disabled) continue;
      const styleChamp = window.getComputedStyle(champ);
      if (styleChamp.display === "none" || styleChamp.visibility === "hidden") continue;
      const val = champ.type === "checkbox" ? champ.checked : String(champ.value || "").trim();
      if (!val) {
        champsVides.push(champ);
        champ.classList.add("dm-champ-invalide");
        champ.style.borderColor = "#dc2626";
        champ.style.boxShadow = "0 0 0 2px rgba(220,38,38,0.14)";
      }
    }
    if (champsVides.length > 0) {
      const premier = champsVides[0];
      if (typeof premier.focus === "function") premier.focus({ preventScroll: true });
      const labels = champsVides
        .map((c) => c.labels && c.labels[0] ? c.labels[0].textContent.replace(/\*/g, "").trim() : (c.getAttribute("aria-label") || c.name || c.id || ""))
        .filter(Boolean)
        .slice(0, 4);
      const baseMsg = typeof t === "function" ? t("msg_requis") : "Veuillez remplir tous les champs obligatoires (*) avant de continuer.";
      afficherErreurEtapeStage(labels.length ? `${baseMsg} (${labels.join(", ")})` : baseMsg);
      return false;
    }
    if (num === 3) {
      const d1El = document.getElementById("s-date-debut");
      const d2El = document.getElementById("s-date-fin");
      const d1 = d1El?.value || "";
      const d2 = d2El?.value || "";
      if (!d1 || !d2) {
        if (!d1 && d1El) { d1El.style.borderColor = "#dc2626"; }
        if (!d2 && d2El) { d2El.style.borderColor = "#dc2626"; }
        afficherErreurEtapeStage("Veuillez renseigner la date de début et la date de fin du stage avant de passer à l'étape 4.");
        return false;
      }
      if (d2 < d1) {
        if (d2El) { d2El.style.borderColor = "#dc2626"; }
        afficherErreurEtapeStage(typeof t === "function" ? t("msg_dates") : "La date de fin doit être postérieure ou égale à la date de début.");
        return false;
      }
    }
    if (num === 4) {
      if (typeof synchroniserTousLesDocuments === "function") {
        synchroniserTousLesDocuments();
      }
      const manquants = [];
      if (!fichiersChoisis.cv) manquants.push("CV");
      if (!fichiersChoisis.lettre) manquants.push("Lettre de demande");
      if (!fichiersChoisis.attestation) manquants.push("Attestation");
      if (manquants.length > 0) {
        const msgBase = typeof t === "function" && t("msg_docs") !== "msg_docs"
          ? t("msg_docs")
          : "Veuillez joindre les 3 documents obligatoires (CV, Lettre de demande, Attestation).";
        afficherErreurEtapeStage(`${msgBase} [Manquant : ${manquants.join(", ")}]`);
        return false;
      }
      if (typeof construireRecapitulatif === "function") {
        construireRecapitulatif();
      }
    }
    return true;
  }

  function construireRecapitulatif() {
    const recap = document.getElementById('dm-recap');
    if (!recap) return;
    const perso = obtenirInfosPersonnelles();
    const esc = (val) => Formatage.echapper(val || '-');
    const v = (id) => Formatage.echapper(document.getElementById(id)?.value || '-');

    recap.innerHTML = `
      <div class="dm-recap-bloc">
        <h4>1. ${Formatage.echapper(t('p1_titre'))}</h4>
        <p><strong>${esc(perso.nom)} ${esc(perso.prenom)}</strong> (${esc(perso.sexe)}) — ${esc(perso.date_naissance)}</p>
        <p>${esc(perso.telephone)} | ${esc(perso.email)}</p>
        <p>${esc(perso.adresse)}, ${esc(perso.ville)}</p>
      </div>
      <div class="dm-recap-bloc">
        <h4>2. ${Formatage.echapper(t('p2_titre'))}</h4>
        <p>${v('a-institution')} — ${v('a-faculte')} (${v('a-departement')})</p>
        <p>${v('a-filiere')} (${v('a-niveau')}) — ${v('a-annee')} — ${v('a-diplome')}</p>
      </div>
      <div class="dm-recap-bloc">
        <h4>3. ${Formatage.echapper(t('p3_titre'))}</h4>
        <p>${v('s-type')} — ${v('s-domaine')}</p>
        <p>${v('s-date-debut')} → ${v('s-date-fin')}</p>
        <p>${v('s-objectifs')}</p>
        <p>${v('s-motivation')}</p>
      </div>
      <div class="dm-recap-bloc">
        <h4>4. ${Formatage.echapper(t('p4_titre'))}</h4>
        <p>CV : ${Formatage.echapper(fichiersChoisis.cv?.name || '-')} | ${Formatage.echapper(fichiersChoisis.lettre?.name || '-')}</p>
        <p>${Formatage.echapper(fichiersChoisis.attestation?.name || '-')} | ${Formatage.echapper(fichiersChoisis.carte?.name || '-')}</p>
      </div>
    `;
  }

  function synchroniserTousLesDocuments() {
    if (typeof GenerateurDocuments === 'undefined') return;
    const mapDocs = {
      lettre: { idx: 0, nomFichier: 'Lettre_Demande_Stage.txt', label: 'Lettre' },
      attestation: { idx: 12, nomFichier: 'Attestation_Debut_Stage.txt', label: 'Attestation' },
      cv: { idx: 16, nomFichier: 'CV_Structure_Stagiaire.txt', label: 'CV' }
    };
    Object.entries(mapDocs).forEach(([cle, cfg]) => {
      if (fichiersChoisis[cle]) return;
      const gen = GenerateurDocuments.genererDocument(cfg.idx);
      if (!gen || !gen.texte) return;
      const fichier = new File([gen.texte], cfg.nomFichier, { type: 'text/plain' });
      fichiersChoisis[cle] = fichier;
      const prev = document.getElementById(`preview-${cle}`);
      if (prev) prev.textContent = `✓ ${fichier.name} (${cfg.label})`;
    });
  }

  function initialiserGenerateurLettres() {
    const modale = document.getElementById('modale-generateur');
    const listeEl = document.getElementById('lettre-modeles');
    const zoneEl = document.getElementById('lettre-zone');
    const titreEl = document.getElementById('lettre-titre-actif');
    if (!modale || !listeEl || !zoneEl || typeof GenerateurDocuments === 'undefined') return;

    const modeles = GenerateurDocuments.obtenirModeles();

    const majCompteurs = () => {
      const txt = zoneEl.value || '';
      const mots = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      const elMots = document.getElementById('lettre-nb-mots');
      const elChars = document.getElementById('lettre-nb-caracteres');
      if (elMots) elMots.textContent = `${mots} mots`;
      if (elChars) elChars.textContent = `${txt.length} caractères`;
    };

    const chargerModele = (idx) => {
      modeleActifIndex = idx;
      const gen = GenerateurDocuments.genererDocument(idx);
      if (titreEl) titreEl.textContent = gen.modele.titre;
      zoneEl.value = gen.texte;
      listeEl.querySelectorAll('.dm-modele-btn').forEach((b, i) => b.classList.toggle('actif', i === idx));
      majCompteurs();
    };

    listeEl.innerHTML = modeles.map((m, i) =>
      `<button type="button" class="dm-modele-btn ${i === 0 ? 'actif' : ''}" data-idx="${i}">${Formatage.echapper(m.titre)}</button>`
    ).join('');

    listeEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-idx]');
      if (btn) chargerModele(Number(btn.dataset.idx));
    });

    zoneEl.addEventListener('input', majCompteurs);

        document.getElementById('btn-ouvrir-generateur')?.addEventListener('click', () => {
      if (typeof afficherEtape === 'function') {
        afficherEtape(4);
      }
      modale.style.cssText = "display:flex !important;position:fixed !important;inset:0 !important;z-index:2147483645 !important;background:rgba(15,23,42,0.65) !important;backdrop-filter:blur(2px);align-items:center;justify-content:center;padding:18px;overflow-y:auto;";
      const carteGen = modale.querySelector('.dm-modal-carte, .dm-modale-contenu, .modale-contenu, .modal-content');
      if (carteGen) {
        carteGen.style.position = "relative";
        carteGen.style.zIndex = "2147483646";
        carteGen.style.maxHeight = "90vh";
        carteGen.style.overflowY = "auto";
      }
      chargerModele(modeleActifIndex);
    });

    modale.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', () => { modale.style.display = 'none'; });
    });
    modale.addEventListener('click', (ev) => {
      if (ev.target === modale) modale.style.display = 'none';
    });

    document.getElementById('btn-lettre-reset')?.addEventListener('click', () => chargerModele(modeleActifIndex));

    document.getElementById('btn-lettre-txt')?.addEventListener('click', () => {
      const blob = new Blob([zoneEl.value], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `document_${modeleActifIndex + 1}.txt`;
      a.click();
    });

    document.getElementById('btn-lettre-word')?.addEventListener('click', () => {
      const blob = new Blob([zoneEl.value], { type: 'application/msword;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `document_${modeleActifIndex + 1}.doc`;
      a.click();
    });

    document.getElementById('btn-lettre-utiliser')?.addEventListener('click', () => {
      const genActuel = GenerateurDocuments.genererDocument(modeleActifIndex);
      const cibleDoc = genActuel.modele.docTarget || 'lettre';
      const fichierGenere = new File([zoneEl.value], `Document_${modeleActifIndex + 1}.txt`, { type: 'text/plain' });
      fichiersChoisis[cibleDoc] = fichierGenere;
      const prev = document.getElementById(`preview-${cibleDoc}`);
      if (prev) prev.textContent = `✓ ${fichierGenere.name}`;
      modale.style.display = 'none';
    });
  }

  function normaliserListe(reponse) {
    if (Array.isArray(reponse)) return reponse;
    if (Array.isArray(reponse?.donnees)) return reponse.donnees;
    if (Array.isArray(reponse?.data)) return reponse.data;
    if (Array.isArray(reponse?.demandes)) return reponse.demandes;
    return [];
  }

  function dessinerTableauDemandes(conteneur, filtre = '') {
    mettreAJourStatistiquesDemandes(cacheDemandes);
    const cible = conteneur?.querySelector('#zone-tableau-demandes') || document.getElementById('zone-tableau-demandes');
    if (!cible) return;

    const blocListe = document.getElementById('bloc-liste-demandes');
    if (blocListe) blocListe.style.display = 'block';

    const lignes = typeof Formatage !== 'undefined' && typeof Formatage.filtrerLignes === 'function'
      ? Formatage.filtrerLignes(cacheDemandes, filtre, [
          'reference_demande', 'candidat_nom', 'candidat_prenom', 'candidat_email', 'institution_origine', 'faculte', 'filiere', 'niveau_etude', 'type_stage', 'domaine', 'statut'
        ])
      : cacheDemandes;

    if (!Array.isArray(lignes) || lignes.length === 0) {
      cible.innerHTML = `<p class="texte-vide" style="padding:12px 0;">${Formatage.echapper(t('liste_vide'))}</p>`;
      return;
    }

    window.__dernieresDemandesStage = Array.isArray(lignes) ? lignes : [];
    cible.innerHTML = Tableau.rendre({
      lignes,
      colonnes: [
        { label: t('col_reference'), cle: 'reference_demande' },
        {
          label: t('col_stagiaire'),
          rendu: (r) => {
            const nomComplet = `${r.candidat_prenom || r.prenom || ''} ${r.candidat_nom || r.nom || ''}`.trim();
            const libelle = nomComplet || r.candidat_email || r.id_utilisateur || '-';
            const texteSecurise = Formatage.echapper(libelle);
            const initiales = Formatage.echapper(obtenirInitialesStage(nomComplet || r.candidat_email || "ST"));
            const photoUrl = obtenirPhotoDemandeurStage(r);
            const photoSecurisee = photoUrl ? Formatage.echapper(photoUrl) : "";
            const avatarHtml = photoSecurisee
              ? `<img src="${photoSecurisee}" alt="${texteSecurise}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;flex-shrink:0;border:1px solid rgba(148,163,184,0.35);cursor:zoom-in;" title="Cliquer pour agrandir" onclick="window.ouvrirApercuPhotoStage(event, this.getAttribute('src'), this.getAttribute('alt'))" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';" /><span style="display:none;width:28px;height:28px;border-radius:50%;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;background:#2563eb;color:#fff;flex-shrink:0;">${initiales}</span>`
              : `<span style="display:inline-flex;width:28px;height:28px;border-radius:50%;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;background:#2563eb;color:#fff;flex-shrink:0;">${initiales}</span>`;
            return `<div style="display:inline-flex;align-items:center;gap:8px;">${avatarHtml}<span>${texteSecurise}</span></div>`;
          }
        },
        {
          label: t('col_contact'),
          rendu: (r) => {
            const info = r.candidat_telephone || r.telephone || r.candidat_email || r.email || '';
            return Formatage.echapper(info || '-');
          }
        },
        {
          label: t('col_etablissement'),
          rendu: (r) => {
            const et = r.institution_origine || '-';
            const fac = r.faculte ? ` (${r.faculte})` : '';
            return Formatage.echapper(`${et}${fac}`);
          }
        },
        {
          label: t('col_filiere'),
          rendu: (r) => {
            const fil = r.filiere || '-';
            const niv = r.niveau_etude ? ` • ${r.niveau_etude}` : '';
            return Formatage.echapper(`${fil}${niv}`);
          }
        },
        {
          label: t('col_domaine'),
          rendu: (r) => {
            const tp = r.type_stage ? `${r.type_stage} : ` : '';
            return Formatage.echapper(`${tp}${r.domaine || '-'}`);
          }
        },
        {
          label: t('col_periode'),
          rendu: (r) => {
            const dur = r.duree_souhaitee ? ` (${r.duree_souhaitee}j)` : '';
            return `${Formatage.dateCourte(r.date_debut_souhaitee)} → ${Formatage.dateCourte(r.date_fin_souhaitee)}${Formatage.echapper(dur)}`;
          }
        },
        { label: t('col_statut'), rendu: (r) => Formatage.badgeStatut(r.statut) },
        { label: t('col_avis'), rendu: (r) => Formatage.echapper(r.observation_responsable || r.observation || '-') },
        {
          label: (typeof t === 'function' && t('col_actions') !== 'col_actions') ? t('col_actions') : 'Actions',
          rendu: (r) => rendreBoutonsActionsStage(r)
        }
      ]
    });
  }

  function mettreAJourStatistiquesDemandes(listeSource) {
    try {
      const liste = Array.isArray(listeSource)
        ? listeSource
        : (Array.isArray(cacheDemandes) ? cacheDemandes : []);

      const total = liste.length;
      let enAttente = 0;
      let approuvees = 0;
      let refusees = 0;

      for (const item of liste) {
        const st = String(item?.statut || item?.etat || item?.decision_directeur || "")
          .trim()
          .toLowerCase();

        if (["refusee", "refuse", "rejetee", "rejete", "refuse_final"].includes(st)) {
          refusees += 1;
        } else if (["approuvee", "approuve", "validee", "valide", "acceptee", "accepte"].includes(st)) {
          approuvees += 1;
        } else {
          enAttente += 1;
        }
      }

      const mapIds = {
        "stat-val-total": total,
        "stat-val-soumises": enAttente,
        "stat-val-validees": approuvees,
        "stat-val-refusees": refusees
      };

      for (const [id, val] of Object.entries(mapIds)) {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      }

      const cartes = document.querySelectorAll("#bloc-stats-demandes .carte-stat-mq .mq-chiffre");
      const vals = [total, enAttente, approuvees, refusees];
      cartes.forEach((el, idx) => {
        if (idx < vals.length) el.textContent = String(vals[idx]);
      });
    } catch (_) {}
  }

  async function chargerDemandesDepuisBase(conteneur, filtre = '') {
    let listeLocale = [];
    try {
      const rawLocal = window.localStorage ? window.localStorage.getItem("__dm_cache_demandes_stage") : null;
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal);
        if (Array.isArray(parsed)) listeLocale = parsed;
      }
    } catch (_) {}

    if (!Array.isArray(cacheDemandes) || cacheDemandes.length === 0) {
      cacheDemandes = listeLocale.slice();
    }

    try {
      const rep = (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function")
        ? await ApiClient.requete("/demandes", { methode: "GET" })
        : null;
      const serveurListe = normaliserListe(rep);
      if (Array.isArray(serveurListe)) {
        const idsServeur = new Set(
          serveurListe.map((x) => String(x?.id_demande ?? x?.id ?? x?.reference_demande ?? ""))
        );
        const ajoutsLocauxNonVu = (Array.isArray(cacheDemandes) ? cacheDemandes : []).filter((item) => {
          const k = String(item?.id_demande ?? item?.id ?? item?.reference_demande ?? "");
          return k && !idsServeur.has(k) && Boolean(item && item.__localOnly);
        });
        cacheDemandes = [...ajoutsLocauxNonVu, ...serveurListe];
        window.__dernieresDemandesStage = cacheDemandes.slice();
      }
    } catch (_) {}

    try {
      if (window.localStorage && Array.isArray(cacheDemandes)) {
        window.localStorage.setItem("__dm_cache_demandes_stage", JSON.stringify(cacheDemandes.slice(0, 100)));
      }
    } catch (_) {}

    dessinerTableauDemandes(conteneur, filtre);
  }

      window.soumettreDemandeStageSecurisee = async function soumettreDemandeStageSecurisee(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (event && typeof event.stopPropagation === "function") event.stopPropagation();
    if (typeof effacerErreurEtapeStage === "function") effacerErreurEtapeStage();

    for (const etapeNum of [1, 2, 3, 4]) {
      if (typeof validerEtape === "function" && !validerEtape(etapeNum)) {
        if (typeof afficherEtape === "function") afficherEtape(etapeNum);
        return;
      }
    }

    const payload = typeof construirePayloadDemande === "function"
      ? construirePayloadDemande("soumise")
      : { statut: "soumise" };

    if (!payload.service_souhaite || Number(payload.service_souhaite) < 1) {
      payload.service_souhaite = null;
    }
    if (!payload.reference_demande) {
      payload.reference_demande = "DEM-" + Date.now().toString().slice(-6);
    }
    if (!payload.date_creation) {
      payload.date_creation = new Date().toISOString().slice(0, 10);
    }
    payload.statut = "soumise";

    let demandeEnregistree = Object.assign({ id_demande: Date.now(), __localOnly: true }, payload);
    let erreurServeur = null;

    try {
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        const repCreation = await ApiClient.requete("/demandes", { methode: "POST", corps: payload });
        let retour = repCreation?.data || repCreation?.demande || repCreation?.donnees || (repCreation && typeof repCreation === "object" && !Array.isArray(repCreation) ? repCreation : null);

        const idCree = retour?.id_demande ?? retour?.id ?? null;
        if (idCree) {
          try {
            const repSoumis = await ApiClient.requete(`/demandes/${idCree}/soumettre`, { methode: "POST" });
            const retourSoumis = repSoumis?.data || repSoumis?.demande || repSoumis?.donnees || (repSoumis && typeof repSoumis === "object" && !Array.isArray(repSoumis) ? repSoumis : null);
            if (retourSoumis && typeof retourSoumis === "object") {
              retour = Object.assign({}, retour, retourSoumis);
            } else {
              retour = Object.assign({}, retour, { statut: "soumise" });
            }
          } catch (_) {
            retour = Object.assign({}, retour, { statut: retour?.statut || "soumise" });
          }
        }

        if (retour && typeof retour === "object") {
          demandeEnregistree = Object.assign({}, demandeEnregistree, retour, { __localOnly: false });
        } else {
          demandeEnregistree.__localOnly = false;
        }

        const idFinal = demandeEnregistree.id_demande ?? demandeEnregistree.id ?? null;
        if (idFinal && typeof fichiersChoisis === "object" && fichiersChoisis) {
          for (const [typeDoc, fichier] of Object.entries(fichiersChoisis)) {
            if (!fichier) continue;
            const fd = new FormData();
            fd.append("id_demande", String(idFinal));
            fd.append("type_document", typeDoc === "lettre" ? "lettre_motivation" : typeDoc);
            fd.append("titre", fichier.name);
            fd.append("fichier", fichier);
            await ApiClient.requete("/documents", { methode: "POST", corps: fd, estFormData: true }).catch(() => null);
          }
        }
      }
    } catch (err) {
      console.error("[SOUMISSION ERREUR]", err);
      erreurServeur = err?.message || "Erreur lors de l'enregistrement en base de données.";
      demandeEnregistree.__localOnly = false;
    }

    if (!Array.isArray(cacheDemandes)) {
      cacheDemandes = [];
    }
    if (!erreurServeur && typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") {
      Alertes.afficher("Votre demande de stage a été enregistrée avec succès. Veuillez attendre la décision du responsable chargé de valider ou de refuser les demandes.", "succes");
    }
    const idCible = String(demandeEnregistree.id_demande ?? demandeEnregistree.id ?? demandeEnregistree.reference_demande);
    const idxExistant = cacheDemandes.findIndex(
      (d) => String(d?.id_demande ?? d?.id ?? d?.reference_demande ?? "") === idCible
    );
    if (idxExistant >= 0) {
      cacheDemandes[idxExistant] = Object.assign({}, cacheDemandes[idxExistant], demandeEnregistree);
    } else {
      cacheDemandes.unshift(demandeEnregistree);
    }

    try {
      if (window.localStorage) {
        window.localStorage.setItem("__dm_cache_demandes_stage", JSON.stringify(cacheDemandes.slice(0, 100)));
      }
    } catch (_) {}

    const inputRecherche = document.getElementById("filtre-recherche-demandes");
    if (inputRecherche && inputRecherche.value) {
      inputRecherche.value = "";
    }

    const cont = typeof conteneurCourant !== "undefined" && conteneurCourant
      ? conteneurCourant
      : document.getElementById("contenu-principal");
    await chargerDemandesDepuisBase(cont, "");
    dessinerTableauDemandes(cont, "");

    if (erreurServeur) {
      if (typeof afficherErreurEtapeStage === "function") {
        afficherErreurEtapeStage("Enregistrement base de données à vérifier : " + erreurServeur);
      }
    } else {
      if (typeof definirEtatModaleWizard === "function") {
        definirEtatModaleWizard(false);
      }
      if (typeof Notifications !== "undefined" && typeof Notifications.succes === "function") {
        Notifications.succes("Demande enregistrée dans la base de données et affichée dans la liste.");
      }
    }
  };

  async function initialiser(conteneur = document.getElementById('contenu-principal') || document.body) {
  traduireZonePrincipaleDemandes();
    conteneurCourant = conteneur;

    const formDemande = document.getElementById('form-demande');
    if (formDemande) {
      formDemande.onsubmit = (e) => { e.preventDefault(); return false; };
    }

    const user = typeof AuthService !== 'undefined' && typeof AuthService.obtenirUtilisateur === 'function'
      ? AuthService.obtenirUtilisateur()
      : null;
    if (user) remplirInfosPersonnelles(user);

    try {
      const brut = localStorage.getItem(CLE_BROUILLON);
      if (brut) {
        const saved = JSON.parse(brut);
        remplirFormulaireDepuisDemande(saved);
        Object.entries(saved).forEach(([id, val]) => {
          const el = document.getElementById(id);
          if (el && !el.value) el.value = val;
        });
      }
    } catch (_) {}

    const servicesRep = await ApiClient.requete('/services').catch(() => []);
    const listeServices = normaliserListe(servicesRep);
    const selService = document.getElementById('s-service');
    if (selService && listeServices.length > 0) {
      selService.innerHTML = `<option value="">—</option>` + listeServices.map((s) =>
        `<option value="${s.id_service}">${Formatage.echapper(s.nom_service)}</option>`
      ).join('');
    }

    const rechercheInitiale = typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function'
      ? BarreSuperieure.obtenirRecherche()
      : '';
    await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), rechercheInitiale);
    if (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.lierRecherche === 'function') {
      BarreSuperieure.lierRecherche((q) => dessinerTableauDemandes(conteneur, q));
    }

    ['s-objectifs', 's-motivation'].forEach((id) => {
      const ta = document.getElementById(id);
      const badge = document.querySelector(`.dm-compteur[data-pour="${id}"]`);
      ta?.addEventListener('input', () => {
        if (badge) badge.textContent = `${ta.value.length} / ${ta.maxLength}`;
      });
    });

    document.querySelectorAll('.dm-doc-upload').forEach((btn) => {
      btn.addEventListener('click', () => document.getElementById(btn.dataset.target)?.click());
    });

    ['cv', 'lettre', 'attestation', 'carte'].forEach((cle) => {
      const input = document.getElementById(`file-${cle}`);
      const prev = document.getElementById(`preview-${cle}`);
      input?.addEventListener('change', () => {
        const f = input.files?.[0];
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) {
          Alertes.afficher('5 Mo max', 'erreur');
          input.value = '';
          return;
        }
        fichiersChoisis[cle] = f;
        if (prev) prev.textContent = `✓ ${f.name} (${Math.round(f.size / 1024)} Ko)`;
      });
    });

    const btnAfficherWizard = document.getElementById('btn-afficher-wizard');
    if (btnAfficherWizard) {
      btnAfficherWizard.onclick = async (e) => {
        e.preventDefault();
        await manifesterInformationsPersonnelles();
      };
    }

    document.querySelectorAll('.dm-step').forEach((s) => {
      s.onclick = (e) => {
        e.preventDefault();
        const cible = Number(s.dataset.step);
        if (!cible) return;
        if (cible <= etapeCourante || validerEtape(etapeCourante)) {
          if (cible >= 4) synchroniserTousLesDocuments();
          allerEtape(cible);
        }
      };
    });

    const btnPrec = document.getElementById('btn-precedent');
    if (btnPrec) {
      btnPrec.onclick = (e) => {
        e.preventDefault();
        allerEtape(etapeCourante - 1);
      };
    }

    const btnSuiv = document.getElementById('btn-suivant');
    if (btnSuiv) {
      btnSuiv.type = 'button';
      btnSuiv.style.display = etapeCourante < 5 ? 'inline-flex' : 'none';
      btnSuiv.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (validerEtape(etapeCourante)) {
          const prochaine = Math.min(5, etapeCourante + 1);
          if (prochaine >= 4) synchroniserTousLesDocuments();
          allerEtape(prochaine);
        }
      };
    }

    const btnBrouillon = document.getElementById('btn-brouillon');
    if (btnBrouillon) {
      btnBrouillon.onclick = async (e) => {
        e.preventDefault();
        const data = obtenirInfosPersonnelles();
        document.querySelectorAll('#form-demande input:not([type="file"]), #form-demande select, #form-demande textarea').forEach((el) => {
          if (el.id) data[el.id] = el.value;
        });
        localStorage.setItem(CLE_BROUILLON, JSON.stringify(data));
        const info = document.getElementById('dm-sauvegarde');
        if (info) info.textContent = new Date().toLocaleTimeString();
        try {
          await ApiClient.requete('/demandes', { methode: 'POST', corps: construirePayloadDemande('brouillon') });
          await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), rechercheInitiale);
        } catch (_) {}
        if (typeof Alertes !== 'undefined' && typeof Alertes.afficher === 'function') {
          Alertes.afficher(t('msg_brouillon_ok'), 'info');
        }
      };
    }

    const btnSoumettre = document.getElementById('btn-soumettre');
    if (btnSoumettre) {
      btnSoumettre.onclick = async (e) => {
        if (typeof synchroniserTousLesDocuments === 'function') {
          synchroniserTousLesDocuments();
        }
        btnSoumettre.disabled = true;
        try {
          if (typeof window.soumettreDemandeStageSecurisee === 'function') {
            await window.soumettreDemandeStageSecurisee(e);
          }
        } finally {
          btnSoumettre.disabled = false;
        }
      };
    }

    conteneur.addEventListener('click', async (e) => {
      const btnComp = e.target.closest('[data-complement-demande]');
      const btnAvis = e.target.closest('[data-avis-demande]');
      const btnApp = e.target.closest('[data-approuver-demande]');
      const btnRej = e.target.closest('[data-rejeter-demande]');

      try {
        if (btnComp) {
          const id = String(btnComp.dataset.complementDemande || '').trim();
          const msg = prompt(t('btn_complement'));
          if (!msg || !id) return;
          await ApiClient.requete(`/demandes/${id}/complement`, {
            methode: 'POST',
            corps: { observation_responsable: msg, observation: msg, statut: 'complement_demande' }
          });
          await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche());
        } else if (btnAvis) {
          const id = String(btnAvis.dataset.avisDemande || '').trim();
          const avis = prompt(t('btn_avis'), 'OK');
          if (!avis || !id) return;
          if (!estIdDemandeValide(id)) { if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") Alertes.afficher("Identifiant de demande invalide ou non enregistré en base.", "erreur"); if (typeof chargerDemandesDepuisBase === "function") await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche()); return; }
          await ApiClient.requete(`/demandes/${id}/avis`, {
            methode: 'POST',
            corps: { statut: 'avis_favorable', observation_responsable: avis }
          });
          await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche());
        } else if (btnApp) {
          const id = String(btnApp.dataset.approuverDemande || '').trim();
          if (!id) return;
          if (!estIdDemandeValide(id)) { if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") Alertes.afficher("Identifiant de demande invalide ou non enregistré en base.", "erreur"); if (typeof chargerDemandesDepuisBase === "function") await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche()); return; }
          await ApiClient.requete(`/demandes/${id}/decision`, {
            methode: 'POST',
            corps: { decision_directeur: 'approuvee' }
          });
  if (!stagiaireEstConnectePourLettre()) {
    redirigerVersConnexionPourLettre(demande?.id_demande || id);
  } else if (typeof window.recupererEtAfficherLettreParActionOuStatut === "function") {
    window.recupererEtAfficherLettreParActionOuStatut(demande?.id_demande || id, "valider", {
      statut: "approuvee",
      decision_directeur: "approuvee",
      observation: "Approuvée"
    });
  }
          await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche());
        } else if (btnRej) {
          const id = String(btnRej.dataset.rejeterDemande || '').trim();
          const motif = prompt(t('btn_refuser'));
          if (!motif || !id) return;
          if (!estIdDemandeValide(id)) { if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") Alertes.afficher("Identifiant de demande invalide ou non enregistré en base.", "erreur"); if (typeof chargerDemandesDepuisBase === "function") await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche()); return; }
          await ApiClient.requete(`/demandes/${id}/decision`, {
            methode: 'POST',
            corps: { decision_directeur: 'refusee', observation: motif }
          });
  if (typeof window.recupererEtAfficherLettreParActionOuStatut === "function") {
    const motifPropre = typeof motif === "string" && motif.trim() ? motif.trim() : (demande?.motif_refus || demande?.observation_responsable || demande?.observation || "");
    window.recupererEtAfficherLettreParActionOuStatut(demande?.id_demande || id, "refuser", {
      statut: "refusee",
      decision_directeur: "refusee",
      motif: motifPropre,
      motif_refus: motifPropre,
      observation_responsable: motifPropre,
      observation: motifPropre
    });
  }
          await chargerDemandesDepuisBase((typeof conteneurCourant !== "undefined" && conteneurCourant ? conteneurCourant : document.getElementById("contenu-principal")), BarreSuperieure.obtenirRecherche());
        }
      } catch (err) {
        if (typeof Alertes !== 'undefined' && typeof Alertes.afficher === 'function') {
          Alertes.afficher(err?.message || t('msg_erreur'), 'erreur');
        }
      }
    });

    document.getElementById('btn-export-demandes')?.addEventListener('click', () => {
      Exportation.exporterCsvDepuisObjet('demandes_stage', [
        { label: t('col_reference'), cle: 'reference_demande' },
        { label: t('col_stagiaire'), cle: 'candidat_nom' },
        { label: t('col_etablissement'), cle: 'institution_origine' },
        { label: t('col_filiere'), cle: 'filiere' },
        { label: t('col_domaine'), cle: 'domaine' },
        { label: t('col_statut'), cle: 'statut' }
      ], cacheDemandes);
    });

    initialiserGenerateurLettres();
    allerEtape(1);
    appliquerTraductionsZonePrincipale();
  }

  return {
    initialiser,
    rendre: appliquerTraductionsZonePrincipale,
    rafraichir: () => chargerDemandesDepuisBase(conteneurCourant),
    remplirDepuisBase: remplirFormulaireDepuisDemande,
    ouvrirInformationsPersonnelles: manifesterInformationsPersonnelles
  };
})();


function traduireZonePrincipaleDemandes() {
  const tz = (cle, secours) => {
    if (typeof window.tDemandeZone === 'function') return window.tDemandeZone(cle, secours);
    if (typeof t === 'function') {
      const v = t(cle);
      if (v && v !== cle) return v;
    }
    return secours;
  };

  const appliquer = (sel, val) => {
    document.querySelectorAll(sel).forEach((el) => {
      if (el) el.textContent = val;
    });
  };

  appliquer('#titre-page-demandes', tz('titre_page_demandes', 'Liste des demandes de stage'));
  appliquer('#sous-titre-page-demandes', tz('sous_titre_page_demandes', 'Consultez et gérez toutes les demandes de stage'));
  appliquer('#stat-lbl-total', tz('stat_total_demandes', 'Total demandes'));
  appliquer('#stat-lbl-soumises', tz('stat_en_attente', 'En attente'));
  appliquer('#stat-lbl-validees', tz('stat_approuvees', 'Approuvées'));
  appliquer('#stat-lbl-refusees', tz('stat_refusees', 'Refusées'));
  appliquer('#titre-liste-demandes', tz('titre_suivi', 'Suivi des demandes de stage'));
  appliquer('#btn-export-demandes', tz('export_csv', 'Export CSV'));
  appliquer('#btn-afficher-wizard', tz('nouvelle_demande', '+ Nouvelle demande (5 étapes)'));
}

if (!window.__listenerTradDemandesActif) {
  window.__listenerTradDemandesActif = true;
  document.addEventListener('click', (e) => {
    if (e.target && (e.target.closest('#bouton-langue') || e.target.closest('[data-lang]'))) {
      setTimeout(() => {
        traduireZonePrincipaleDemandes();
        if (typeof dessinerTableauDemandes === 'function') {
          dessinerTableauDemandes(
            typeof conteneurCourant !== 'undefined' ? conteneurCourant : document.getElementById('contenu-principal'),
            document.getElementById('filtre-recherche-demandes')?.value || ''
          );
        }
      }, 40);
    }
  });
  window.addEventListener('langue:changee', traduireZonePrincipaleDemandes);
  window.addEventListener('i18n:change', traduireZonePrincipaleDemandes);
}




// === WIZARD MODALE SUPERPOSEE ===
window.__modeWizardActif = false;

function preparerFenetreModaleWizard() {
  const wizard = document.getElementById("bloc-wizard-demande");
  if (!wizard) return null;

  let fenetre = wizard.querySelector(".dm-wizard-fenetre");
  if (!fenetre) {
    fenetre = document.createElement("div");
    fenetre.className = "dm-wizard-fenetre";

    const btnClose = document.createElement("button");
    btnClose.type = "button";
    btnClose.className = "dm-btn-fermer-modale";
    btnClose.setAttribute("aria-label", "Fermer");
    btnClose.innerHTML = "&times;";
    btnClose.addEventListener("click", () => definirEtatModaleWizard(false));
    fenetre.appendChild(btnClose);

    const corps = document.createElement("div");
    corps.className = "dm-wizard-corps-scroll";

    const enfants = Array.from(wizard.children).filter((el) => el !== fenetre);
    enfants.forEach((el) => corps.appendChild(el));
    fenetre.appendChild(corps);
    wizard.appendChild(fenetre);
  }
  return wizard;
}

function reinitialiserEtape1Wizard() {
  const wizard = document.getElementById("bloc-wizard-demande");
  if (!wizard) return;
  if (typeof etapeCourante !== "undefined") etapeCourante = 1;

  wizard.querySelectorAll(".dm-panel").forEach((panel) => {
    const estUn = panel.getAttribute("data-panel") === "1";
    panel.classList.toggle("actif", estUn);
    panel.style.display = estUn ? "block" : "none";
  });
  wizard.querySelectorAll("#dm-stepper .dm-step").forEach((stepEl) => {
    const num = stepEl.getAttribute("data-step");
    stepEl.classList.toggle("actif", num === "1");
    stepEl.classList.remove("termine");
  });
  const lbl = document.getElementById("dm-etape-label");
  if (lbl) lbl.textContent = "Étape 1 sur 5";
  const fill = document.getElementById("dm-progression-fill");
  if (fill) fill.style.width = "20%";
  const btnPrev = document.getElementById("btn-precedent");
  const btnNext = document.getElementById("btn-suivant");
  const btnSubmit = document.getElementById("btn-soumettre");
  if (btnPrev) btnPrev.disabled = true;
  if (btnNext) btnNext.style.display = "";
  if (btnSubmit) btnSubmit.style.display = "none";
}

function definirEtatModaleWizard(ouvert) {
  window.__modeWizardActif = Boolean(ouvert);
  if (typeof wizardActif !== "undefined") wizardActif = window.__modeWizardActif;

  const blocStats = document.getElementById("bloc-stats-demandes");
  const blocListe = document.getElementById("bloc-liste-demandes");
  const enteteListePage = document.querySelector("#contenu-principal .dm-entete-page");
  const wizard = preparerFenetreModaleWizard();

  if (enteteListePage) enteteListePage.style.removeProperty("display");
  if (blocStats) blocStats.style.setProperty("display", "grid", "important");
  if (blocListe) blocListe.style.setProperty("display", "block", "important");

  if (!wizard) return;
  if (window.__modeWizardActif) {
    wizard.classList.add("dm-wizard-modale-ouverte");
    wizard.style.setProperty("display", "flex", "important");
    reinitialiserEtape1Wizard();
  } else {
    wizard.classList.remove("dm-wizard-modale-ouverte");
    wizard.style.setProperty("display", "none", "important");
  }
}

if (!window.__listenerModaleWizardActif) {
  window.__listenerModaleWizardActif = true;

  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest("#btn-afficher-wizard")) {
      setTimeout(() => {
        definirEtatModaleWizard(true);
      }, 30);
      return;
    }

    const wizard = document.getElementById("bloc-wizard-demande");
    if (window.__modeWizardActif && wizard && e.target === wizard) {
      definirEtatModaleWizard(false);
      return;
    }

    if (e.target && e.target.closest("#btn-soumettre")) {
      setTimeout(() => {
        const erreurVisible = document.querySelector(".alerte.erreur:not(.hidden), .toast-erreur");
        if (!erreurVisible) {
          definirEtatModaleWizard(false);
          if (typeof dessinerTableauDemandes === "function") {
            dessinerTableauDemandes(
              typeof conteneurCourant !== "undefined" ? conteneurCourant : document.getElementById("contenu-principal"),
              document.getElementById("filtre-recherche-demandes")?.value || ""
            );
          }
        }
      }, 700);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && window.__modeWizardActif) {
      definirEtatModaleWizard(false);
    }
  });
}
// === FIN WIZARD MODALE SUPERPOSEE ===


window.voirLettreReponseDemande = function voirLettreReponseDemande(demande) {
  if (!demande) return;
  const statutNorm = String(demande.statut || demande.etat || "").toLowerCase();
  const estRefusee = statutNorm.includes("refus");
  const estValidee = statutNorm.includes("approuv") || statutNorm.includes("valid") || statutNorm.includes("accept");

  if (estValidee && !stagiaireEstConnectePourLettre()) {
    const cibleRetour = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = "/pages/login.html?redirect=" + cibleRetour;
    return;
  }

  if (!estRefusee && !estValidee) {
    if (typeof Alertes !== "undefined" && typeof Alertes.afficher === "function") {
      Alertes.afficher("La lettre de réponse sera disponible dès que le responsable aura pris sa décision.", "info");
    }
    return;
  }

  if (typeof ouvrirApercuLettre === "function") {
    ouvrirApercuLettre(demande);
  } else if (typeof genererLettreDemande === "function") {
    genererLettreDemande(demande);
  }
};
