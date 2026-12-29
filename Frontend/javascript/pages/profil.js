// Page Mon Profil - Complet (Photo + Theme + Langue au survol/clic + Infos + Securite)
const PageProfil = (() => {
  let conteneurActif = null;
  let messageRetour = null;

  let etatProfil = {
    prenom: "Syldie",
    nom: "NDAGIJIMANA",
    email: "syldie.ndagijimana@ult.bi",
    telephone: "+257 65 35 15 23",
    service: "Direction de GLOBAL TECHNOLOGY",
    role: "admin",
    matricule: "SN-2026-001",
    derniereConnexion: "24/11/2026 à 14:30",
    photo: "",
    langue: "fr",
    theme: "clair"
  };

  let notificationsBanniere = [
    { id: "notif-1", type: "info", titre: "Nouvelle demande de stage", detail: "Dossier en attente de validation" },
    { id: "notif-2", type: "success", titre: "Mouvement enregistré", detail: "Affectation mise à jour" }
  ];

  const DICT = {
    fr: {
      titre: "Mon Profil",
      sousTitre: "Consultez et mettez à jour vos informations personnelles, votre photo et vos préférences.",
      infosTitre: "Informations personnelles",
      prenom: "Prénom",
      nom: "Nom",
      email: "Adresse e-mail",
      telephone: "Téléphone",
      service: "Service / Département",
      languePref: "Langue préférée (survol ou clic)",
      enregistrerProfil: "Enregistrer le profil",
      reinitialiser: "Réinitialiser",
      changerPhoto: "Choisir une photo",
      retirerPhoto: "Retirer",
      matriculeLbl: "SN",
      emailLbl: "Email",
      telLbl: "Téléphone",
      serviceLbl: "Service",
      preferencesLbl: "Préférences",
      langueLbl: "Langue",
      themeLbl: "Thème",
      themeClair: "Mode clair",
      themeSombre: "Mode sombre",
      compteActif: "Compte actif",
      derniereCo: "Dernière connexion",
      securiteTitre: "Sécurité du compte",
      mdpActuel: "Mot de passe actuel",
      mdpActuelPh: "Saisir votre mot de passe actuel",
      nouveauMdp: "Nouveau mot de passe",
      nouveauMdpPh: "Saisir un nouveau mot de passe",
      confirmerMdp: "Confirmer le nouveau mot de passe",
      confirmerMdpPh: "Confirmer le nouveau mot de passe",
      mettreAJourMdp: "Mettre à jour le mot de passe",
      profilOk: "Profil mis à jour avec succès.",
      photoOk: "Photo de profil mise à jour.",
      photoRetiree: "Photo de profil retirée.",
      champsRequis: "Veuillez renseigner le prénom, le nom et l'adresse e-mail.",
      mdpOk: "Mot de passe mis à jour avec succès.",
      mdpErreur: "Vérifiez que le mot de passe actuel est saisi et que les deux nouveaux mots de passe correspondent (6 caractères minimum)."
    },
    en: {
      titre: "My Profile",
      sousTitre: "View and update your personal information, photo, and preferences.",
      infosTitre: "Personal Information",
      prenom: "First Name",
      nom: "Last Name",
      email: "Email Address",
      telephone: "Phone",
      service: "Department / Service",
      languePref: "Preferred Language (hover or click)",
      enregistrerProfil: "Save Profile",
      reinitialiser: "Reset",
      changerPhoto: "Choose photo",
      retirerPhoto: "Remove",
      matriculeLbl: "ID",
      emailLbl: "Email",
      telLbl: "Phone",
      serviceLbl: "Department",
      preferencesLbl: "Preferences",
      langueLbl: "Language",
      themeLbl: "Theme",
      themeClair: "Light mode",
      themeSombre: "Dark mode",
      compteActif: "Active account",
      derniereCo: "Last login",
      securiteTitre: "Account Security",
      mdpActuel: "Current Password",
      mdpActuelPh: "Enter your current password",
      nouveauMdp: "New Password",
      nouveauMdpPh: "Enter a new password",
      confirmerMdp: "Confirm New Password",
      confirmerMdpPh: "Confirm new password",
      mettreAJourMdp: "Update Password",
      profilOk: "Profile updated successfully.",
      photoOk: "Profile photo updated.",
      photoRetiree: "Profile photo removed.",
      champsRequis: "Please fill in first name, last name, and email address.",
      mdpOk: "Password updated successfully.",
      mdpErreur: "Check that current password is entered and both new passwords match (at least 6 characters)."
    },
    sw: {
      titre: "Wasifu Wangu",
      sousTitre: "Angalia na usasishe taarifa zako binafsi, picha na mapendeleo yako.",
      infosTitre: "Taarifa Binafsi",
      prenom: "Jina la kwanza",
      nom: "Jina la ukoo",
      email: "Barua pepe",
      telephone: "Simu",
      service: "Idara / Huduma",
      languePref: "Lugha unayopendelea (gusa au bofya)",
      enregistrerProfil: "Hifadhi wasifu",
      reinitialiser: "Weka upya",
      changerPhoto: "Chagua picha",
      retirerPhoto: "Ondoa",
      matriculeLbl: "SN",
      emailLbl: "Barua pepe",
      telLbl: "Simu",
      serviceLbl: "Idara",
      preferencesLbl: "Mapendeleo",
      langueLbl: "Lugha",
      themeLbl: "Muonekano",
      themeClair: "Mwanga",
      themeSombre: "Giza",
      compteActif: "Akaunti inaendelea",
      derniereCo: "Kuingia mwisho",
      securiteTitre: "Usalama wa Akaunti",
      mdpActuel: "Nenosiri la sasa",
      mdpActuelPh: "Weka nenosiri lako la sasa",
      nouveauMdp: "Nenosiri jipya",
      nouveauMdpPh: "Weka nenosiri jipya",
      confirmerMdp: "Thibitisha nenosiri jipya",
      confirmerMdpPh: "Thibitisha nenosiri jipya",
      mettreAJourMdp: "Sasisha nenosiri",
      profilOk: "Wasifu umesasishwa kwa mafanikio.",
      photoOk: "Picha ya wasifu imesasishwa.",
      photoRetiree: "Picha ya wasifu imeondolewa.",
      champsRequis: "Tafadhali jaza jina la kwanza, jina la ukoo na barua pepe.",
      mdpOk: "Nenosiri limesasishwa kwa mafanikio.",
      mdpErreur: "Hakikisha nenosiri la sasa limewekwa na manenosiri mapya yanafanana (angalau herufi 6)."
    }
  };

  const LANG_META = {
    fr: { drapeau: "🇫🇷", libelle: "Français (FR)", court: "FR" },
    en: { drapeau: "🇬🇧", libelle: "English (EN)", court: "EN" },
    sw: { drapeau: "🇹🇿", libelle: "Kiswahili (SW)", court: "SW" }
  };

  function normLang(val) {
    const low = String(val || "fr").trim().toLowerCase();
    if (low === "en" || low.startsWith("en-")) return "en";
    if (low === "sw" || low.startsWith("sw-")) return "sw";
    if (DICT[low]) return low;
    return "fr";
  }

  function obtenirLanguesDisponibles() {
    const codes = new Set(["fr", "en", "sw"]);
    try {
      if (typeof window.TRADUCTIONS === "object" && window.TRADUCTIONS) {
        Object.keys(window.TRADUCTIONS).forEach((k) => {
          const n = normLang(k);
          codes.add(n);
          if (!DICT[n] && typeof window.TRADUCTIONS[k] === "object") {
            const tr = window.TRADUCTIONS[k];
            DICT[n] = Object.assign({}, DICT.fr, {
              titre: tr.mon_profil || tr.profil || DICT.fr.titre,
              enregistrerProfil: tr.enregistrer || tr.sauvegarder || DICT.fr.enregistrerProfil,
              reinitialiser: tr.reinitialiser || DICT.fr.reinitialiser
            });
          }
        });
      }
    } catch (_) {}
    return Array.from(codes);
  }

  function langCourante() {
    try {
      if (typeof window.Trads !== "undefined" && typeof window.Trads.obtenirLangue === "function" && !window.__lectureLangProfil) {
        window.__lectureLangProfil = true;
        try { return normLang(window.Trads.obtenirLangue()); } finally { window.__lectureLangProfil = false; }
      }
      return normLang(localStorage.getItem("bbs_langue") || localStorage.getItem("langue") || etatProfil.langue || "fr");
    } catch (_) {
      return "fr";
    }
  }

  function t(cle) {
    const l = langCourante();
    return (DICT[l] && DICT[l][cle]) || DICT.fr[cle] || cle;
  }

  function echap(v) {
    if (typeof Formatage !== "undefined" && typeof Formatage.echapper === "function") return Formatage.echapper(v ?? "");
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initiales() {
    const a = String(etatProfil.prenom || "").trim()[0] || "";
    const b = String(etatProfil.nom || "").trim()[0] || "";
    return (a + b).toUpperCase() || "SN";
  }

  function libelleLangue(code) {
    const l = normLang(code);
    if (LANG_META[l]) return LANG_META[l].libelle;
    return l.toUpperCase();
  }

  function extrairePhoto(obj) {
    if (!obj || typeof obj !== "object") return "";
    const val = obj.photo ?? obj.avatar ?? obj.photo_profil ?? obj.photoProfil ?? obj.photo_url ?? obj.avatar_url ?? obj.image ?? "";
    return typeof val === "string" ? val.trim() : "";
  }

  function lirePhotoDepuisSidebar() {
    try {
      const zones = [
        document.getElementById("infos-utilisateur"),
        document.querySelector(".barre-laterale"),
        document.querySelector("aside")
      ].filter(Boolean);

      for (const z of zones) {
        if (conteneurActif && conteneurActif.contains(z)) continue;
        const img = z.querySelector("img");
        if (img) {
          const s = (img.getAttribute("src") || img.currentSrc || "").trim();
          if (s && !s.startsWith("data:image/svg+xml")) return s;
        }
        const bgEl = z.querySelector("[style*='background-image']");
        if (bgEl) {
          const bg = bgEl.style.backgroundImage || "";
          const m = bg.match(/url\(["']?(.*?)["']?\)/i);
          if (m && m[1] && !m[1].startsWith("data:image/svg+xml")) return m[1].trim();
        }
      }
    } catch (_) {}
    return "";
  }

  function sauvegarderPhotoLocale(photoVal) {
    const propre = typeof photoVal === "string" ? photoVal.trim() : "";
    etatProfil.photo = propre;
    try {
      localStorage.setItem("bbs_profil_utilisateur", JSON.stringify(etatProfil));
    } catch (_) {}

    for (const k of ["utilisateur", "user", "profil", "bbs_utilisateur"]) {
      for (const store of [localStorage, sessionStorage]) {
        try {
          const raw = store.getItem(k);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== "object") continue;
          const u = parsed.utilisateur || parsed.user || parsed.profil || parsed;
          if (u && typeof u === "object") {
            u.photo = propre;
            u.avatar = propre;
          }
          store.setItem(k, JSON.stringify(parsed));
        } catch (_) {}
      }
    }
  }

  function chargerCacheLocal() {
    let photoTrouvee = "";
    try {
      const raw = localStorage.getItem("bbs_profil_utilisateur");
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          etatProfil = Object.assign({}, etatProfil, p);
          photoTrouvee = extrairePhoto(p) || photoTrouvee;
        }
      }
    } catch (_) {}

    try {
      for (const k of ["utilisateur", "user", "profil", "bbs_utilisateur"]) {
        const rawUser = localStorage.getItem(k) || sessionStorage.getItem(k);
        if (!rawUser) continue;
        const obj = JSON.parse(rawUser);
        const u = obj && (obj.utilisateur || obj.user || obj.profil || obj);
        if (u && typeof u === "object") {
          if (u.prenom || u.firstName) etatProfil.prenom = u.prenom || u.firstName;
          if (u.nom || u.lastName) etatProfil.nom = u.nom || u.lastName;
          if (u.email) etatProfil.email = u.email;
          if (u.telephone || u.phone) etatProfil.telephone = u.telephone || u.phone;
          if (u.role) etatProfil.role = u.role;
          if (u.service || u.departement) etatProfil.service = u.service || u.departement;
          if (u.matricule || u.code) etatProfil.matricule = u.matricule || u.code;
          const pUser = extrairePhoto(u);
          if (pUser) photoTrouvee = pUser;
        }
      }
    } catch (_) {}

    if (!photoTrouvee) {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const cle = localStorage.key(i);
          if (!cle || !/photo|avatar|profil|user/i.test(cle)) continue;
          const val = localStorage.getItem(cle);
          if (!val) continue;
          if (val.startsWith("data:image/") || val.startsWith("http") || val.startsWith("/")) {
            photoTrouvee = val.trim();
            break;
          }
          if (val.trim().startsWith("{")) {
            const p = JSON.parse(val);
            const ex = extrairePhoto(p) || extrairePhoto(p && p.utilisateur) || extrairePhoto(p && p.user) || extrairePhoto(p && p.data);
            if (ex) {
              photoTrouvee = ex;
              break;
            }
          }
        }
      } catch (_) {}
    }

    if (!photoTrouvee) {
      photoTrouvee = lirePhotoDepuisSidebar();
    }

    etatProfil.photo = photoTrouvee || extrairePhoto(etatProfil) || "";
    etatProfil.langue = langCourante();
    etatProfil.theme = document.body.classList.contains("theme-sombre") || etatProfil.theme === "sombre" ? "sombre" : "clair";
  }

  async function synchroniserApiArrierePlan() {
    if (typeof Api === "undefined" || typeof Api.get !== "function") return;
    try {
      const rep = await Promise.race([
        Api.get("/profil").catch(() => null),
        new Promise((r) => setTimeout(() => r(null), 900))
      ]);
      const d = rep && (rep.data || rep.profil || rep);
      if (d && typeof d === "object" && (d.email || d.nom || d.prenom || extrairePhoto(d))) {
        const photoApi = extrairePhoto(d);
        etatProfil = Object.assign({}, etatProfil, {
          prenom: d.prenom ?? etatProfil.prenom,
          nom: d.nom ?? etatProfil.nom,
          email: d.email ?? etatProfil.email,
          telephone: d.telephone ?? etatProfil.telephone,
          role: d.role ?? etatProfil.role,
          service: d.service ?? d.departement ?? etatProfil.service,
          matricule: d.matricule ?? etatProfil.matricule,
          photo: photoApi || etatProfil.photo || ""
        });
        sauvegarderPhotoLocale(etatProfil.photo);
      }
    } catch (_) {}
  }

  function appliquerTheme(nouveauTheme) {
    const mode = nouveauTheme === "sombre" ? "sombre" : "clair";
    etatProfil.theme = mode;
    document.body.classList.toggle("theme-sombre", mode === "sombre");
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem("bbs_profil_utilisateur", JSON.stringify(etatProfil));
      localStorage.setItem("bbs_theme", mode);
      localStorage.setItem("theme", mode);
    } catch (_) {}
    const btnTheme = document.getElementById("bouton-theme");
    if (btnTheme) {
      const ico = btnTheme.querySelector("i");
      if (ico) {
        ico.classList.toggle("fa-sun", mode === "sombre");
        ico.classList.toggle("fa-moon", mode !== "sombre");
      }
    }
  }

  function appliquerLangueGlobale(nouvelleLangue) {
    const cible = normLang(nouvelleLangue);
    etatProfil.langue = cible;
    try {
      localStorage.setItem("bbs_langue", cible);
      localStorage.setItem("langue", cible);
    } catch (_) {}
    const btnLang = document.getElementById("bouton-langue");
    if (btnLang) {
      btnLang.textContent = (LANG_META[cible] && LANG_META[cible].court) || cible.toUpperCase();
    }
    if (typeof window.Trads !== "undefined" && typeof window.Trads.definirLangue === "function" && !window.__enCoursDefLangProfil) {
      window.__enCoursDefLangProfil = true;
      try { window.Trads.definirLangue(cible); } finally { window.__enCoursDefLangProfil = false; }
    }
  }

  function injecterStyles() {
    const ancien = document.getElementById("style-mon-profil-maj");
    if (ancien) ancien.remove();
    const style = document.createElement("style");
    style.id = "style-mon-profil-maj";
    style.textContent = [
      ".mp-page { padding: 14px 18px 26px; display: flex; flex-direction: column; gap: 18px; width: 100%; max-width: 100%; box-sizing: border-box; }",
      ".mp-hero { border-radius: 14px; padding: 18px 22px; color: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 16px; background: linear-gradient(92deg, #1d4ed8 0%, #2563eb 45%, #38bdf8 100%); box-shadow: 0 8px 24px rgba(29, 78, 216, 0.2); }",
      ".mp-hero-left { display: flex; align-items: center; gap: 14px; min-width: 0; }",
      ".mp-hero-icon { width: 58px; height: 58px; border-radius: 50%; background: rgba(255, 255, 255, 0.22); display: flex; align-items: center; justify-content: center; font-size: 25px; flex-shrink: 0; border: 2px solid rgba(255,255,255,0.45); overflow: hidden; }",
      ".mp-hero-icon img { width: 100%; height: 100%; object-fit: cover; }",
      ".mp-hero h1 { margin: 0 0 4px; font-size: 24px; font-weight: 800; color: #ffffff; }",
      ".mp-hero p { margin: 0; font-size: 13px; color: #ffffff; opacity: 0.95; max-width: 560px; }",
      ".mp-toasts { display: flex; flex-direction: column; gap: 8px; width: 290px; max-width: 100%; flex-shrink: 0; }",
      ".mp-toast { background: #ffffff; color: #0f172a; border-radius: 10px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14); border-left: 4px solid #2563eb; font-size: 12px; }",
      ".mp-toast.ok { border-left-color: #16a34a; }",
      ".mp-toast-ico { width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; flex-shrink: 0; background: #dbeafe; color: #1d4ed8; }",
      ".mp-toast.ok .mp-toast-ico { background: #dcfce7; color: #16a34a; }",
      ".mp-toast-body { flex: 1; min-width: 0; } .mp-toast-title { font-weight: 700; color: #0f172a; line-height: 1.2; } .mp-toast-sub { color: #64748b; font-size: 11px; line-height: 1.2; margin-top: 2px; }",
      ".mp-toast-close { background: none; border: none; color: #64748b; cursor: pointer; font-size: 13px; padding: 2px 4px; }",
      ".mp-grid { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 20px; align-items: start; }",
      "@media (max-width: 1024px) { .mp-hero { flex-direction: column; align-items: stretch; } .mp-toasts { width: 100%; } .mp-grid { grid-template-columns: 1fr; } }",
      ".mp-side-card { background: #ffffff; border: 1px solid #dbeafe; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06); display: flex; flex-direction: column; }",
      ".mp-side-top { background: linear-gradient(180deg, #1d4ed8 0%, #3b82f6 65%, #93c5fd 100%); padding: 22px 16px 18px; text-align: center; color: #ffffff; display: flex; flex-direction: column; align-items: center; gap: 6px; }",
      ".mp-avatar-wrap { position: relative; width: 104px; height: 104px; margin: 0 auto 6px; }",
      ".mp-avatar { width: 104px; height: 104px; border-radius: 50%; background: #eff6ff; color: #1d4ed8; border: 4px solid #ffffff; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 800; overflow: hidden; box-shadow: 0 6px 16px rgba(15, 23, 42, 0.2); }",
      ".mp-avatar img { width: 100%; height: 100%; object-fit: cover; }",
      ".mp-cam-btn { position: absolute; right: 0; bottom: 0; width: 32px; height: 32px; border-radius: 50%; border: 2px solid #ffffff; background: #2563eb; color: #ffffff; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 13px; }",
      ".mp-side-name { font-size: 17px; font-weight: 800; margin: 0; line-height: 1.25; }",
      ".mp-role-pill { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 4px 12px; border-radius: 999px; background: rgba(15, 23, 42, 0.35); font-size: 11.5px; font-weight: 600; max-width: 100%; }",
      ".mp-side-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px; }",
      ".mp-meta-list { display: flex; flex-direction: column; gap: 8px; }",
      ".mp-meta-row { display: grid; grid-template-columns: 18px minmax(0, 1fr); align-items: center; gap: 8px; font-size: 12.5px; color: #334155; padding-bottom: 8px; border-bottom: 1px solid #f1f5f9; }",
      ".mp-meta-row i { color: #2563eb; text-align: center; }",
      ".mp-meta-txt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".mp-pref-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 11px 12px; display: flex; flex-direction: column; gap: 8px; }",
      ".mp-pref-title { font-size: 12.5px; font-weight: 700; color: #1e3a8a; display: flex; align-items: center; gap: 6px; }",
      ".mp-pref-line { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #475569; gap: 8px; }",
      ".mp-select-mini { padding: 4px 8px; border-radius: 7px; border: 1px solid #cbd5e1; background: #ffffff; font-size: 12px; color: #0f172a; cursor: pointer; }",
      ".mp-status-box { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 9px 12px; text-align: center; }",
      ".mp-status-dot { color: #059669; font-weight: 700; font-size: 12.5px; } .mp-status-sub { font-size: 11px; color: #475569; margin-top: 2px; }",
      ".mp-main-col { display: flex; flex-direction: column; gap: 18px; min-width: 0; }",
      ".mp-section { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05); }",
      ".mp-sec-head { padding: 12px 20px; color: #ffffff; font-weight: 700; font-size: 15px; display: flex; align-items: center; justify-content: space-between; }",
      ".mp-sec-head-blue { background: linear-gradient(90deg, #1d4ed8 0%, #3b82f6 100%); } .mp-sec-head-teal { background: linear-gradient(90deg, #0d9488 0%, #14b8a6 100%); }",
      ".mp-sec-body { padding: 20px; display: flex; flex-direction: column; gap: 16px; }",
      ".mp-row-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; } .mp-row-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }",
      "@media (max-width: 780px) { .mp-row-3, .mp-row-2 { grid-template-columns: 1fr; } }",
      ".mp-field { display: flex; flex-direction: column; gap: 6px; } .mp-label { font-size: 13px; font-weight: 700; color: #1e293b; } .mp-req { color: #dc2626; }",
      ".mp-input-wrap { position: relative; display: flex; align-items: center; } .mp-input-ico { position: absolute; left: 12px; color: #64748b; font-size: 13.5px; pointer-events: none; }",
      ".mp-input { width: 100%; height: 40px; padding: 0 38px 0 36px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13.5px; color: #0f172a; background: #ffffff; box-sizing: border-box; }",
      ".mp-eye-btn { position: absolute; right: 10px; background: none; border: none; color: #64748b; cursor: pointer; font-size: 14px; padding: 4px; }",
      ".mp-lang-bar { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; background: #f8fafc; padding: 8px; border-radius: 10px; border: 1px solid #e2e8f0; }",
      ".mp-lang-opt { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 9px 12px; border-radius: 8px; cursor: pointer; font-size: 13.5px; font-weight: 600; color: #334155; border: 1px solid transparent; transition: all 0.15s ease; }",
      ".mp-lang-opt:hover { background: #e0f2fe; border-color: #38bdf8; color: #0369a1; }",
      ".mp-lang-opt.actif { background: #eff6ff; border-color: #3b82f6; color: #1d4ed8; } .mp-lang-opt input { display: none; }",
      ".mp-btn-row { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 6px; }",
      ".mp-btn { height: 40px; padding: 0 20px; border-radius: 8px; font-size: 13.5px; font-weight: 700; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }",
      ".mp-btn-blue { background: #2563eb; color: #ffffff; } .mp-btn-light { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; } .mp-btn-green { background: #16a34a; color: #ffffff; min-width: 240px; }",
      ".mp-alert { padding: 12px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 700; } .mp-alert-ok { background: #dcfce7; color: #166534; border: 1px solid #86efac; } .mp-alert-err { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }",
      "body.theme-sombre .mp-side-card, body.theme-sombre .mp-section, body.theme-sombre .mp-toast { background: #1e293b; color: #f8fafc; border-color: #334155; }",
      "body.theme-sombre .mp-meta-row, body.theme-sombre .mp-pref-line, body.theme-sombre .mp-label, body.theme-sombre .mp-toast-title { color: #f1f5f9; }",
      "body.theme-sombre .mp-pref-box, body.theme-sombre .mp-lang-bar { background: #0f172a; border-color: #334155; }",
      "body.theme-sombre .mp-input, body.theme-sombre .mp-select-mini { background: #0f172a; color: #f8fafc; border-color: #475569; }",
      "body.theme-sombre .mp-lang-opt { color: #cbd5e1; }",
      "body.theme-sombre .mp-lang-opt.actif { background: #1d4ed8; color: #ffffff; border-color: #60a5fa; }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function rendreVue(conteneur) {
    if (!conteneur) return;
    injecterStyles();
    const lang = langCourante();
    const languesDispo = obtenirLanguesDisponibles();
    const nomComplet = [etatProfil.prenom, etatProfil.nom].filter(Boolean).join(" ").trim() || t("titre");

    const toastsHtml = notificationsBanniere.length
      ? '<div class="mp-toasts">' + notificationsBanniere.map((n) => '<div class="mp-toast ' + (n.type === "success" ? "ok" : "") + '" data-notif-id="' + echap(n.id) + '"><div class="mp-toast-ico"><i class="fas ' + (n.type === "success" ? "fa-check" : "fa-info") + '"></i></div><div class="mp-toast-body"><div class="mp-toast-title">' + echap(n.titre) + '</div><div class="mp-toast-sub">' + echap(n.detail) + '</div></div><button type="button" class="mp-toast-close" data-close-notif="' + echap(n.id) + '" aria-label="Fermer">&times;</button></div>').join("") + "</div>"
      : "";

    const alerteHtml = messageRetour
      ? '<div class="mp-alert ' + (messageRetour.type === "err" ? "mp-alert-err" : "mp-alert-ok") + '">' + echap(messageRetour.texte) + "</div>"
      : "";

    const heroIconHtml = etatProfil.photo
      ? '<img src="' + echap(etatProfil.photo) + '" alt="' + echap(nomComplet) + '" />'
      : '<i class="fas fa-user"></i>';

    const avatarContenu = etatProfil.photo
      ? '<img src="' + echap(etatProfil.photo) + '" alt="' + echap(nomComplet) + '" />'
      : "<span>" + echap(initiales()) + "</span>";

    const btnRetirerPhoto = etatProfil.photo
      ? '<button type="button" class="mp-btn mp-btn-light" id="mp-btn-retirer-photo" style="height:30px;padding:0 12px;font-size:12px;"><i class="fas fa-trash"></i> ' + echap(t("retirerPhoto")) + "</button>"
      : "";

    const boutonsLangueHtml = languesDispo.map((code) => {
      const meta = LANG_META[code] || { drapeau: "🌐", libelle: code.toUpperCase() };
      const actif = lang === code;
      return '<label class="mp-lang-opt ' + (actif ? "actif" : "") + '" data-lang-hover="' + echap(code) + '" title="' + echap(meta.libelle) + '"><input type="radio" name="langue_pref" value="' + echap(code) + '"' + (actif ? " checked" : "") + ' /><span>' + echap(meta.drapeau) + " " + echap(meta.libelle) + "</span></label>";
    }).join("");

    conteneur.innerHTML = [
      '<div class="mp-page"><div class="mp-hero"><div class="mp-hero-left"><div class="mp-hero-icon">' + heroIconHtml + '</div><div><h1>' + echap(t("titre")) + "</h1><p>" + echap(t("sousTitre")) + "</p></div></div>" + toastsHtml + "</div>",
      alerteHtml,
      '<div class="mp-grid"><aside class="mp-side-card"><div class="mp-side-top"><div class="mp-avatar-wrap"><div class="mp-avatar" id="mp-avatar-box">' + avatarContenu + '</div><button type="button" class="mp-cam-btn" id="mp-cam-btn" title="' + echap(t("changerPhoto")) + '"><i class="fas fa-camera"></i></button><input type="file" id="mp-file-photo" accept="image/*" style="display:none;" /></div><div class="mp-side-name">' + echap(nomComplet) + '</div><div class="mp-role-pill"><i class="fas fa-crown"></i> <span>' + echap(etatProfil.role || "admin") + " • " + echap(etatProfil.service || "") + "</span></div>" + (btnRetirerPhoto ? "<div>" + btnRetirerPhoto + "</div>" : "") + '</div><div class="mp-side-body"><div class="mp-meta-list">',
      '<div class="mp-meta-row"><i class="fas fa-id-card"></i><span class="mp-meta-txt"><strong>' + echap(t("matriculeLbl")) + " :</strong> " + echap(etatProfil.matricule || "SN-2026-001") + "</span></div>",
      '<div class="mp-meta-row"><i class="fas fa-envelope"></i><span class="mp-meta-txt"><strong>' + echap(t("emailLbl")) + " :</strong> " + echap(etatProfil.email || "") + "</span></div>",
      '<div class="mp-meta-row"><i class="fas fa-phone"></i><span class="mp-meta-txt"><strong>' + echap(t("telLbl")) + " :</strong> " + echap(etatProfil.telephone || "") + "</span></div>",
      '<div class="mp-meta-row"><i class="fas fa-building"></i><span class="mp-meta-txt"><strong>' + echap(t("serviceLbl")) + " :</strong> " + echap(etatProfil.service || "") + "</span></div>",
      '</div><div class="mp-pref-box"><div class="mp-pref-title"><i class="fas fa-sliders-h"></i> <span>' + echap(t("preferencesLbl")) + '</span></div><div class="mp-pref-line"><span><i class="fas fa-globe"></i> ' + echap(t("langueLbl")) + " :</span><strong>" + echap(libelleLangue(lang)) + '</strong></div><div class="mp-pref-line"><span><i class="fas fa-sun" style="color:#f59e0b;"></i> ' + echap(t("themeLbl")) + ' :</span><select id="mp-select-theme" class="mp-select-mini"><option value="clair"' + (etatProfil.theme !== "sombre" ? " selected" : "") + ">" + echap(t("themeClair")) + '</option><option value="sombre"' + (etatProfil.theme === "sombre" ? " selected" : "") + ">" + echap(t("themeSombre")) + "</option></select></div></div>",
      '<div class="mp-status-box"><div class="mp-status-dot">● ' + echap(t("compteActif")) + '</div><div class="mp-status-sub">' + echap(t("derniereCo")) + " : " + echap(etatProfil.derniereConnexion || "24/11/2026 à 14:30") + "</div></div></div></aside>",
      '<div class="mp-main-col"><form class="mp-section" id="mp-form-infos"><div class="mp-sec-head mp-sec-head-blue"><span><i class="fas fa-user-edit"></i> ' + echap(t("infosTitre")) + '</span><i class="fas fa-pen"></i></div><div class="mp-sec-body">',
      '<div class="mp-row-3"><div class="mp-field"><label class="mp-label" for="mp-prenom">' + echap(t("prenom")) + ' <span class="mp-req">*</span></label><div class="mp-input-wrap"><i class="fas fa-user mp-input-ico"></i><input id="mp-prenom" name="prenom" type="text" class="mp-input" required value="' + echap(etatProfil.prenom) + '" /></div></div><div class="mp-field"><label class="mp-label" for="mp-nom">' + echap(t("nom")) + ' <span class="mp-req">*</span></label><div class="mp-input-wrap"><i class="fas fa-user mp-input-ico"></i><input id="mp-nom" name="nom" type="text" class="mp-input" required value="' + echap(etatProfil.nom) + '" /></div></div><div class="mp-field"><label class="mp-label" for="mp-email">' + echap(t("email")) + ' <span class="mp-req">*</span></label><div class="mp-input-wrap"><i class="fas fa-envelope mp-input-ico"></i><input id="mp-email" name="email" type="email" class="mp-input" required value="' + echap(etatProfil.email) + '" /></div></div></div>',
      '<div class="mp-row-2"><div class="mp-field"><label class="mp-label" for="mp-telephone">' + echap(t("telephone")) + '</label><div class="mp-input-wrap"><i class="fas fa-phone mp-input-ico"></i><input id="mp-telephone" name="telephone" type="text" class="mp-input" value="' + echap(etatProfil.telephone) + '" /></div></div><div class="mp-field"><label class="mp-label" for="mp-service">' + echap(t("service")) + '</label><div class="mp-input-wrap"><i class="fas fa-building mp-input-ico"></i><input id="mp-service" name="service" type="text" class="mp-input" value="' + echap(etatProfil.service) + '" /></div></div></div>',
      '<div class="mp-field"><span class="mp-label">' + echap(t("languePref")) + '</span><div class="mp-lang-bar">' + boutonsLangueHtml + "</div></div>",
      '<div class="mp-btn-row"><button type="submit" class="mp-btn mp-btn-blue" id="mp-btn-save"><i class="fas fa-file-alt"></i> ' + echap(t("enregistrerProfil")) + '</button><button type="button" class="mp-btn mp-btn-light" id="mp-btn-reset"><i class="fas fa-sync-alt"></i> ' + echap(t("reinitialiser")) + "</button></div></div></form>",
      '<form class="mp-section" id="mp-form-mdp"><div class="mp-sec-head mp-sec-head-teal"><span><i class="fas fa-shield-alt"></i> ' + echap(t("securiteTitre")) + '</span><i class="fas fa-lock"></i></div><div class="mp-sec-body"><div class="mp-row-3"><div class="mp-field"><label class="mp-label" for="mp-mdp-actuel">' + echap(t("mdpActuel")) + ' <span class="mp-req">*</span></label><div class="mp-input-wrap"><i class="fas fa-lock mp-input-ico"></i><input id="mp-mdp-actuel" name="mdp_actuel" type="password" class="mp-input" placeholder="' + echap(t("mdpActuelPh")) + '" autocomplete="current-password" /><button type="button" class="mp-eye-btn" data-toggle-pwd="mp-mdp-actuel" aria-label="Afficher"><i class="fas fa-eye"></i></button></div></div><div class="mp-field"><label class="mp-label" for="mp-mdp-nouveau">' + echap(t("nouveauMdp")) + ' <span class="mp-req">*</span></label><div class="mp-input-wrap"><i class="fas fa-lock mp-input-ico"></i><input id="mp-mdp-nouveau" name="mdp_nouveau" type="password" class="mp-input" placeholder="' + echap(t("nouveauMdpPh")) + '" autocomplete="new-password" /><button type="button" class="mp-eye-btn" data-toggle-pwd="mp-mdp-nouveau" aria-label="Afficher"><i class="fas fa-eye"></i></button></div></div><div class="mp-field"><label class="mp-label" for="mp-mdp-confirm">' + echap(t("confirmerMdp")) + ' <span class="mp-req">*</span></label><div class="mp-input-wrap"><i class="fas fa-lock mp-input-ico"></i><input id="mp-mdp-confirm" name="mdp_confirm" type="password" class="mp-input" placeholder="' + echap(t("confirmerMdpPh")) + '" autocomplete="new-password" /><button type="button" class="mp-eye-btn" data-toggle-pwd="mp-mdp-confirm" aria-label="Afficher"><i class="fas fa-eye"></i></button></div></div></div><div class="mp-btn-row"><button type="submit" class="mp-btn mp-btn-green" id="mp-btn-mdp"><i class="fas fa-shield-alt"></i> ' + echap(t("mettreAJourMdp")) + "</button></div></div></form></div></div></div>"
    ].join("\n");

    attacherEvenements(conteneur);
  }

  function attacherEvenements(conteneur) {
    conteneur.querySelectorAll("[data-close-notif]").forEach((btn) => {
      btn.addEventListener("click", () => {
        notificationsBanniere = notificationsBanniere.filter((x) => x.id !== btn.getAttribute("data-close-notif"));
        rendreVue(conteneur);
      });
    });

    const camBtn = conteneur.querySelector("#mp-cam-btn");
    const filePhoto = conteneur.querySelector("#mp-file-photo");
    const btnRetirerPhoto = conteneur.querySelector("#mp-btn-retirer-photo");
    const selTheme = conteneur.querySelector("#mp-select-theme");
    const formInfos = conteneur.querySelector("#mp-form-infos");
    const formMdp = conteneur.querySelector("#mp-form-mdp");
    const btnReset = conteneur.querySelector("#mp-btn-reset");

    if (camBtn && filePhoto) {
      camBtn.addEventListener("click", () => filePhoto.click());
      filePhoto.addEventListener("change", () => {
        const f = filePhoto.files && filePhoto.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = async () => {
          const dataUrl = String(r.result || "");
          if (!dataUrl) return;
          sauvegarderPhotoLocale(dataUrl);
          messageRetour = { type: "ok", texte: t("photoOk") };
          rendreVue(conteneur);
          if (typeof Api !== "undefined" && typeof Api.put === "function") {
            try { await Api.put("/profil", { photo: dataUrl, avatar: dataUrl }); } catch (_) {}
          }
        };
        r.readAsDataURL(f);
      });
    }

    if (btnRetirerPhoto) {
      btnRetirerPhoto.addEventListener("click", async () => {
        sauvegarderPhotoLocale("");
        messageRetour = { type: "ok", texte: t("photoRetiree") };
        rendreVue(conteneur);
        if (typeof Api !== "undefined" && typeof Api.put === "function") {
          try { await Api.put("/profil", { photo: "", avatar: "" }); } catch (_) {}
        }
      });
    }

    if (selTheme) {
      selTheme.addEventListener("change", () => {
        appliquerTheme(selTheme.value);
        rendreVue(conteneur);
      });
    }

    conteneur.querySelectorAll("[data-lang-hover]").forEach((opt) => {
      const codeLang = opt.getAttribute("data-lang-hover");
      const radio = opt.querySelector('input[name="langue_pref"]');
      opt.addEventListener("mouseenter", () => {
        if (!codeLang || normLang(codeLang) === langCourante()) return;
        if (radio) radio.checked = true;
        appliquerLangueGlobale(codeLang);
        rendreVue(conteneur);
      });
      if (radio) {
        radio.addEventListener("change", () => {
          if (!radio.checked) return;
          appliquerLangueGlobale(radio.value);
          rendreVue(conteneur);
        });
      }
    });

    conteneur.querySelectorAll("[data-toggle-pwd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inp = conteneur.querySelector("#" + btn.getAttribute("data-toggle-pwd"));
        if (!inp) return;
        const m = inp.getAttribute("type") === "password";
        inp.setAttribute("type", m ? "text" : "password");
        const ico = btn.querySelector("i");
        if (ico) {
          ico.classList.toggle("fa-eye", !m);
          ico.classList.toggle("fa-eye-slash", m);
        }
      });
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        messageRetour = null;
        chargerCacheLocal();
        rendreVue(conteneur);
      });
    }

    if (formInfos) {
      formInfos.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(formInfos);
        const prenom = String(fd.get("prenom") || "").trim();
        const nom = String(fd.get("nom") || "").trim();
        const email = String(fd.get("email") || "").trim();
        const telephone = String(fd.get("telephone") || "").trim();
        const service = String(fd.get("service") || "").trim();
        const langue = normLang(fd.get("langue_pref") || langCourante());

        if (!prenom || !nom || !email) {
          messageRetour = { type: "err", texte: t("champsRequis") };
          rendreVue(conteneur);
          return;
        }

        etatProfil = Object.assign({}, etatProfil, { prenom, nom, email, telephone, service, langue });
        sauvegarderPhotoLocale(etatProfil.photo);
        appliquerLangueGlobale(langue);

        if (typeof Api !== "undefined" && typeof Api.put === "function") {
          try { await Api.put("/profil", etatProfil); } catch (_) {}
        }

        messageRetour = { type: "ok", texte: t("profilOk") };
        rendreVue(conteneur);
      });
    }

    if (formMdp) {
      formMdp.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(formMdp);
        const actuel = String(fd.get("mdp_actuel") || "");
        const nouveau = String(fd.get("mdp_nouveau") || "");
        const confirm = String(fd.get("mdp_confirm") || "");

        if (!actuel || !nouveau || nouveau.length < 6 || nouveau !== confirm) {
          messageRetour = { type: "err", texte: t("mdpErreur") };
          rendreVue(conteneur);
          return;
        }

        if (typeof Api !== "undefined" && typeof Api.put === "function") {
          try { await Api.put("/profil/mot-de-passe", { actuel, nouveau }); } catch (_) {}
        }

        messageRetour = { type: "ok", texte: t("mdpOk") };
        rendreVue(conteneur);
      });
    }
  }

  async function initialiser(arg1) {
    if (window.__profilInitLock) return;
    window.__profilInitLock = true;
    try {
      const zone = (arg1 && typeof arg1 === "object" && arg1.nodeType === 1)
        ? arg1
        : (conteneurActif && document.body && document.body.contains(conteneurActif)
            ? conteneurActif
            : (document.getElementById("contenu-principal") || document.body));
      conteneurActif = zone;
      chargerCacheLocal();
      appliquerTheme(etatProfil.theme);
      rendreVue(zone);
      await synchroniserApiArrierePlan();
      rendreVue(zone);
    } finally {
      setTimeout(() => { window.__profilInitLock = false; }, 100);
    }
  }

  return { initialiser, recharger: () => initialiser(conteneurActif) };
})();

if (typeof window !== "undefined") {
  window.PageProfil = PageProfil;
  window.PageMonProfil = PageProfil;
  document.addEventListener("DOMContentLoaded", () => {
    const fichier = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (fichier === "profil.html" || fichier === "mon_profil.html") {
      PageProfil.initialiser(document.getElementById("contenu-principal") || document.body);
    }
  });
}

if (typeof window !== "undefined") {
  document.addEventListener("click", (ev) => {
    const cible = ev.target && ev.target.closest && ev.target.closest("#mp-btn-remove-photo, [data-action='supprimer-photo'], .btn-supprimer-photo");
    if (cible) {
      ev.preventDefault();
      if (typeof window.supprimerPhotoProfilGlobale === "function") {
        window.supprimerPhotoProfilGlobale();
      }
    }
  });
}
// === PROFIL : CHANGEMENT MOT DE PASSE SYNCHRONISE BD ===
(() => {
  try {
    function extraireJetonDepuisValeur(val) {
      if (!val) return "";
      if (typeof val === "string") {
        const s = val.trim().replace(/^"|"$/g, "").replace(/^Bearer\s+/i, "").trim();
        if (!s || s === "null" || s === "undefined") return "";
        if (/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/.test(s)) return s;
        try {
          const obj = JSON.parse(s);
          return extraireJetonDepuisValeur(obj);
        } catch (_) {}
        return s.length > 20 ? s : "";
      }
      if (typeof val === "object") {
        for (const k of ["jeton", "token", "accessToken", "access_token", "jwt", "bearer"]) {
          if (val[k]) {
            const t = extraireJetonDepuisValeur(val[k]);
            if (t) return t;
          }
        }
        for (const k of ["donnees", "data", "utilisateur", "user", "auth"]) {
          if (val[k]) {
            const t = extraireJetonDepuisValeur(val[k]);
            if (t) return t;
          }
        }
      }
      return "";
    }

    function trouverJetonAuthentification() {
      try {
        if (typeof ApiClient !== "undefined" && typeof ApiClient.obtenirJeton === "function") {
          const jt = extraireJetonDepuisValeur(ApiClient.obtenirJeton());
          if (jt) return jt;
        }
      } catch (_) {}

      for (const store of [localStorage, sessionStorage]) {
        try {
          for (let i = 0; i < store.length; i++) {
            const cle = store.key(i);
            if (!cle) continue;
            const raw = store.getItem(cle);
            if (/token|jeton|auth|jwt|session|bbs/i.test(cle) || (raw && raw.includes("eyJ"))) {
              const jt = extraireJetonDepuisValeur(raw);
              if (jt) return jt;
            }
          }
        } catch (_) {}
      }
      return "";
    }

    async function envoyerChangementMotDePasse(actuel, nouveau) {
      const charge = { ancien_mot_de_passe: actuel, nouveau_mot_de_passe: nouveau };
      const jeton = trouverJetonAuthentification();
      if (jeton && typeof ApiClient !== "undefined" && typeof ApiClient.definirJeton === "function") {
        try { ApiClient.definirJeton(jeton); } catch (_) {}
      }
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function" && jeton) {
        return await ApiClient.requete("/auth/change-password", { methode: "PUT", corps: charge });
      }
      const orig = window.location.origin;
      const base = (orig && orig !== "null" && !orig.includes(":3000")) ? "http://localhost:3000/api" : "/api";
      const headers = { "Content-Type": "application/json", "Accept": "application/json" };
      if (jeton) headers["Authorization"] = "Bearer " + jeton;
      const resp = await fetch(base + "/auth/change-password", {
        method: "PUT",
        headers,
        credentials: "include",
        body: JSON.stringify(charge)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const err = new Error(data.message || data.erreur || ("Erreur HTTP " + resp.status));
        err.donnees = data;
        throw err;
      }
      return data;
    }

    document.addEventListener("submit", async (e) => {
      try {
        const form = e && e.target && e.target.id === "mp-form-mdp" ? e.target : null;
        if (!form) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        const inpActuel = form.querySelector("#mp-mdp-actuel, [name='mdp_actuel']");
        const inpNouveau = form.querySelector("#mp-mdp-nouveau, [name='mdp_nouveau']");
        const inpConfirm = form.querySelector("#mp-mdp-confirm, [name='mdp_confirm']");
        const btnSubmit = form.querySelector("#mp-btn-mdp, button[type='submit']");

        const actuel = inpActuel ? String(inpActuel.value || "") : "";
        const nouveau = inpNouveau ? String(inpNouveau.value || "") : "";
        const confirm = inpConfirm ? String(inpConfirm.value || "") : "";

        let zoneMsg = form.querySelector(".mp-mdp-feedback");
        if (!zoneMsg) {
          zoneMsg = document.createElement("div");
          zoneMsg.className = "mp-mdp-feedback";
          zoneMsg.style.marginTop = "10px";
          zoneMsg.style.fontSize = "13px";
          zoneMsg.style.fontWeight = "600";
          form.appendChild(zoneMsg);
        }

        const afficherMsg = (texte, estErreur) => {
          zoneMsg.textContent = texte;
          zoneMsg.style.color = estErreur ? "#b91c1c" : "#15803d";
        };

        if (!actuel || !nouveau || nouveau.length < 8 || nouveau !== confirm) {
          afficherMsg("Vérifiez que le mot de passe actuel est saisi et que les deux nouveaux mots de passe correspondent (8 caractères minimum).", true);
          return;
        }

        if (btnSubmit) btnSubmit.disabled = true;
        try {
          const rep = await envoyerChangementMotDePasse(actuel, nouveau);
          if (rep && (rep.succes === false || rep.success === false || rep.erreur || rep.error)) {
            const msgErr = rep.message || rep.erreur || rep.error || "Impossible de mettre à jour le mot de passe.";
            afficherMsg(String(msgErr), true);
            return;
          }
          if (inpActuel) inpActuel.value = "";
          if (inpNouveau) inpNouveau.value = "";
          if (inpConfirm) inpConfirm.value = "";
          afficherMsg((rep && rep.message) ? String(rep.message) : "Mot de passe mis à jour avec succès dans la base de données.", false);
        } catch (err) {
          const msg = (err && (err.message || (err.donnees && err.donnees.message))) || "Erreur lors de la mise à jour du mot de passe.";
          afficherMsg(String(msg), true);
        } finally {
          if (btnSubmit) btnSubmit.disabled = false;
        }
      } catch (_) {}
    }, true);
  } catch (_) {}
})();
// === PROFIL : SYNCHRONISATION PHOTO PROFIL ET LISTES ===
(() => {
  try {
    function lireUtilisateurActif() {
      try {
        if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
          const u = Authentification.obtenirUtilisateur();
          if (u && (u.id_utilisateur || u.id || u.email)) return u;
        }
      } catch (_) {}
      for (const cle of ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur"]) {
        try {
          const raw = localStorage.getItem(cle);
          if (!raw) continue;
          const p = JSON.parse(raw);
          const u = p && (p.utilisateur || p.user || p.profil || p.data || p);
          if (u && (u.id_utilisateur || u.id || u.email)) return u;
        } catch (_) {}
      }
      return null;
    }

    function propagerPhotoUtilisateur(dataUrl) {
      const u = lireUtilisateurActif() || {};
      const idStr = String(u.id_utilisateur ?? u.id ?? "").trim();
      const emailStr = String(u.email || "").trim().toLowerCase();
      const val = String(dataUrl || "").trim();

      const cles = ["bbs_photo_profil"];
      if (idStr) {
        cles.push("bbs_photo_acteur_" + idStr, "photo_profil_" + idStr);
      }
      if (emailStr) {
        cles.push("bbs_photo_acteur_" + emailStr, "photo_profil_" + emailStr);
      }

      for (const k of cles) {
        try {
          if (val) localStorage.setItem(k, val);
          else localStorage.removeItem(k);
        } catch (_) {}
      }

      for (const cleCache of ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur"]) {
        try {
          const raw = localStorage.getItem(cleCache);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          const cible = parsed && (parsed.utilisateur || parsed.user || parsed.profil || parsed.data || parsed);
          if (cible && typeof cible === "object") {
            cible.photo = val || null;
            cible.photo_profil = val || null;
            localStorage.setItem(cleCache, JSON.stringify(parsed));
          }
        } catch (_) {}
      }

      try {
        if (typeof window.rafraichirProfilBarreLaterale === "function") {
          window.rafraichirProfilBarreLaterale();
        }
      } catch (_) {}

      try {
        window.dispatchEvent(new CustomEvent("profil-mis-a-jour", {
          detail: { profil: Object.assign({}, u, { photo: val || null, photo_profil: val || null }), photo: val || "" }
        }));
      } catch (_) {}
    }

    document.addEventListener("change", (e) => {
      try {
        const inp = e && e.target && e.target.id === "mp-file-photo" ? e.target : null;
        const fichier = inp && inp.files && inp.files[0];
        if (!fichier) return;
        const lecteur = new FileReader();
        lecteur.onload = () => {
          if (typeof lecteur.result === "string" && lecteur.result) {
            propagerPhotoUtilisateur(lecteur.result);
          }
        };
        lecteur.readAsDataURL(fichier);
      } catch (_) {}
    }, true);

    document.addEventListener("click", (e) => {
      try {
        const btn = e && e.target && e.target.closest && e.target.closest("#mp-btn-retirer-photo");
        if (!btn) return;
        setTimeout(() => propagerPhotoUtilisateur(""), 50);
      } catch (_) {}
    }, true);
  } catch (_) {}
})();
// === VISIONNEUSE AGRANDISSEMENT PHOTO AU CLIC ===
(() => {
  try {
    const ID_OVERLAY = "bbs-visionneuse-photo-overlay";

    function fermerVisionneuse() {
      const el = document.getElementById(ID_OVERLAY);
      if (el) el.remove();
    }

    function extraireNomLigne(img) {
      const attrNom = (img.getAttribute("data-photo-nom") || img.getAttribute("alt") || "").trim();
      if (attrNom && attrNom.toLowerCase() !== "avatar" && attrNom.toLowerCase() !== "photo de profil") {
        return attrNom;
      }
      const tr = img.closest ? img.closest("tr") : null;
      if (tr) {
        const txt = (tr.innerText || tr.textContent || "").replace(/\s+/g, " ").trim();
        const mEmail = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        if (mEmail) {
          const avantEmail = txt.slice(0, txt.indexOf(mEmail[0])).trim();
          if (avantEmail) return avantEmail;
          return mEmail[0];
        }
      }
      return attrNom || "Photo de profil";
    }

    function ouvrirVisionneuse(src, titre) {
      const cleanSrc = String(src || "").trim();
      if (!cleanSrc || cleanSrc === "null" || cleanSrc === "undefined") return;
      fermerVisionneuse();

      const overlay = document.createElement("div");
      overlay.id = ID_OVERLAY;
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:99999",
        "background:rgba(15,23,42,0.84)",
        "display:flex",
        "flex-direction:column",
        "align-items:center",
        "justify-content:center",
        "padding:24px",
        "gap:12px"
      ].join(";");

      const barre = document.createElement("div");
      barre.style.cssText = "display:flex;align-items:center;justify-content:space-between;width:100%;max-width:720px;color:#f8fafc;gap:12px;";

      const lbl = document.createElement("span");
      lbl.textContent = titre || "Aperçu de la photo";
      lbl.style.cssText = "font-size:0.95rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";

      const btnFermer = document.createElement("button");
      btnFermer.type = "button";
      btnFermer.textContent = "✕ Fermer";
      btnFermer.style.cssText = "background:#ffffff;color:#0f172a;border:none;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer;flex-shrink:0;";
      btnFermer.addEventListener("click", (e) => { e.stopPropagation(); fermerVisionneuse(); });

      barre.appendChild(lbl);
      barre.appendChild(btnFermer);

      const imgGrand = document.createElement("img");
      imgGrand.src = cleanSrc;
      imgGrand.alt = titre || "Photo agrandie";
      imgGrand.style.cssText = [
        "max-width:90vw",
        "max-height:80vh",
        "width:auto",
        "height:auto",
        "border-radius:14px",
        "object-fit:contain",
        "background:#ffffff",
        "box-shadow:0 20px 50px rgba(0,0,0,0.45)",
        "border:2px solid rgba(255,255,255,0.25)"
      ].join(";");
      imgGrand.addEventListener("click", (e) => e.stopPropagation());

      overlay.addEventListener("click", fermerVisionneuse);
      overlay.appendChild(barre);
      overlay.appendChild(imgGrand);
      document.body.appendChild(overlay);
    }

    function marquerCurseurs() {
      document.querySelectorAll("img").forEach((img) => {
        if (img.closest && img.closest("#" + ID_OVERLAY)) return;
        const src = (img.currentSrc || img.getAttribute("src") || "").trim();
        if (!src || src.startsWith("data:image/svg")) return;
        img.style.cursor = "zoom-in";
        if (!img.title) img.title = "Cliquer pour agrandir";
      });
    }

    if (!window.__visionneusePhotoClicBound) {
      window.__visionneusePhotoClicBound = true;
      document.addEventListener("click", (e) => {
        const cible = e && e.target;
        if (!cible) return;
        if (cible.closest && cible.closest("#" + ID_OVERLAY)) return;

        const img = cible.tagName === "IMG" ? cible : (cible.closest ? cible.closest("img") : null);
        if (!img) return;

        const src = (img.getAttribute("data-photo-agrandir") || img.currentSrc || img.getAttribute("src") || "").trim();
        if (!src || src.startsWith("data:image/svg")) return;

        const estZonePhoto = Boolean(
          img.hasAttribute("data-photo-agrandir") ||
          img.closest("table") ||
          img.closest("aside, .sidebar, .barre-laterale, #carte-profil-sidebar, .carte-profil-sidebar") ||
          img.closest("#page-profil, .page-profil, [data-page='profil'], #modale-corps")
        );
        if (!estZonePhoto) return;

        e.preventDefault();
        e.stopPropagation();
        ouvrirVisionneuse(src, extraireNomLigne(img));
      }, true);

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") fermerVisionneuse();
      });
    }

    marquerCurseurs();
    setTimeout(marquerCurseurs, 150);
    setTimeout(marquerCurseurs, 500);
  } catch (_) {}
})();
// === ISOLATION STRICTE : UN EMAIL = SA PROPRE PHOTO ===
(() => {
  try {
    function nettoyerPhoto(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function cleEmail(email) {
      return String(email || "").trim().toLowerCase();
    }

    function lirePhotoParEmail(email) {
      const em = cleEmail(email);
      if (!em) return "";
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          const p = nettoyerPhoto(localStorage.getItem(cle) || "");
          if (p) return p;
        } catch (_) {}
      }
      return "";
    }

    function ecrirePhotoParEmail(email, photo) {
      const em = cleEmail(email);
      if (!em) return;
      const propre = nettoyerPhoto(photo);
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          if (propre) localStorage.setItem(cle, propre);
          else localStorage.removeItem(cle);
        } catch (_) {}
      }
    }

    function synchroniserPhotoConnecteDepuisSidebar() {
      try {
        const uRaw = localStorage.getItem("bbs_utilisateur") || localStorage.getItem("utilisateur") || "";
        if (!uRaw) return;
        const parsed = JSON.parse(uRaw);
        const u = parsed && (parsed.utilisateur || parsed.user || parsed.profil || parsed);
        const em = cleEmail(u && u.email);
        if (!em) return;
        if (lirePhotoParEmail(em)) return;
        const imgSide = document.querySelector("#carte-profil-sidebar img[src], .carte-profil-sidebar img[src], aside img[src], .sidebar img[src]");
        const srcSide = imgSide ? nettoyerPhoto(imgSide.currentSrc || imgSide.getAttribute("src") || "") : "";
        if (srcSide && !srcSide.startsWith("data:image/svg")) {
          ecrirePhotoParEmail(em, srcSide);
        }
      } catch (_) {}
    }

    function extraireEmailLigne(tr) {
      const txt = tr.textContent || "";
      const m = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
      return m ? cleEmail(m[0]) : "";
    }

    function synchroniserCartesEtLignesParEmail() {
      synchroniserPhotoConnecteDepuisSidebar();

      document.querySelectorAll("table tbody tr").forEach((tr) => {
        const em = extraireEmailLigne(tr);
        if (!em) return;
        const td = tr.querySelector("td");
        if (!td) return;
        const photo = lirePhotoParEmail(em);
        let img = td.querySelector("img");
        const spanInit = td.querySelector("span");
        if (photo) {
          if (!img) {
            img = document.createElement("img");
            img.alt = em;
            img.setAttribute("data-photo-nom", em);
            img.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;flex-shrink:0;cursor:zoom-in;";
            if (spanInit && spanInit.parentElement) {
              spanInit.style.display = "none";
              spanInit.parentElement.insertBefore(img, spanInit);
            } else {
              td.prepend(img);
            }
          }
          if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
          img.setAttribute("data-photo-agrandir", photo);
          img.style.display = "";
          img.style.cursor = "zoom-in";
          if (spanInit) spanInit.style.display = "none";
        } else {
          if (img) img.remove();
          if (spanInit) spanInit.style.display = "";
        }
      });
    }

    document.addEventListener("change", (e) => {
      const inp = e && e.target && e.target.id === "mp-file-photo" ? e.target : null;
      const fichier = inp && inp.files && inp.files[0];
      if (!fichier) return;
      let em = "";
      try {
        if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
          em = cleEmail(Authentification.obtenirUtilisateur()?.email);
        }
      } catch (_) {}
      if (!em) {
        for (const k of ["bbs_utilisateur", "utilisateur", "user"]) {
          try {
            const raw = localStorage.getItem(k);
            if (!raw) continue;
            const p = JSON.parse(raw);
            const u = p && (p.utilisateur || p.user || p.profil || p);
            if (u && u.email) { em = cleEmail(u.email); break; }
          } catch (_) {}
        }
      }
      if (!em) return;
      const lecteur = new FileReader();
      lecteur.onload = () => {
        if (typeof lecteur.result === "string" && lecteur.result.startsWith("data:image/")) {
          ecrirePhotoParEmail(em, lecteur.result);
          synchroniserCartesEtLignesParEmail();
        }
      };
      lecteur.readAsDataURL(fichier);
    }, true);

    window.appliquerPhotosIndividuelles = synchroniserCartesEtLignesParEmail;
    window.declencherSyncImmediate = synchroniserCartesEtLignesParEmail;
    synchroniserCartesEtLignesParEmail();
    setTimeout(synchroniserCartesEtLignesParEmail, 150);
    setTimeout(synchroniserCartesEtLignesParEmail, 500);
  } catch (_) {}
})();
// === SYNCHRONISATION TEMPS REEL MODIFICATION & SUPPRESSION PHOTO ===
(() => {
  try {
    function nettoyerPhoto(v) {
      if (typeof v !== "string") return "";
      const s = v.trim();
      if (!s || s === "null" || s === "undefined") return "";
      if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(s)) return s;
      return "/" + s.replace(/^\.?\//, "");
    }

    function cleEmail(em) {
      return String(em || "").trim().toLowerCase();
    }

    function emailCourant() {
      try {
        if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
          const u = Authentification.obtenirUtilisateur();
          if (u && u.email) return cleEmail(u.email);
        }
      } catch (_) {}
      for (const k of ["bbs_utilisateur", "utilisateur", "user", "bbs_profil_utilisateur"]) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const p = JSON.parse(raw);
          const u = p && (p.utilisateur || p.user || p.profil || p.data || p);
          if (u && u.email) return cleEmail(u.email);
        } catch (_) {}
      }
      return "";
    }

    function definirPhotoEmail(email, photo) {
      const em = cleEmail(email);
      if (!em) return;
      const propre = nettoyerPhoto(photo);
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          if (propre) localStorage.setItem(cle, propre);
          else localStorage.removeItem(cle);
        } catch (_) {}
      }
      if (em === emailCourant()) {
        try {
          if (propre) localStorage.setItem("bbs_photo_profil", propre);
          else localStorage.removeItem("bbs_photo_profil");
        } catch (_) {}
      }
    }

    function lirePhotoEmail(email) {
      const em = cleEmail(email);
      if (!em) return "";
      for (const cle of ["bbs_photo_acteur_" + em, "photo_profil_" + em]) {
        try {
          const p = nettoyerPhoto(localStorage.getItem(cle) || "");
          if (p) return p;
        } catch (_) {}
      }
      return "";
    }

    function mettreAJourSidebarPourEmail(em) {
      const cibleEm = cleEmail(em) || emailCourant();
      if (!cibleEm) return;
      const photo = lirePhotoEmail(cibleEm);
      const cartes = document.querySelectorAll("#carte-profil-sidebar, .carte-profil-sidebar, aside, .sidebar");
      cartes.forEach((carte) => {
        const txt = carte.textContent || "";
        const matchEm = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        const carteEm = matchEm ? cleEmail(matchEm[0]) : emailCourant();
        if (carteEm && carteEm !== cibleEm) return;
        const img = carte.querySelector("img");
        const spans = Array.from(carte.querySelectorAll("span")).filter((s) => {
          const t = (s.textContent || "").trim();
          return /^[A-Za-zÀ-ÿ]{1,3}$/.test(t) && s.children.length === 0;
        });
        if (photo) {
          if (img) {
            if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
            img.setAttribute("data-photo-agrandir", photo);
            img.style.display = "";
            img.style.cursor = "zoom-in";
          }
          spans.forEach((sp) => { sp.style.display = "none"; });
        } else {
          if (img) {
            img.removeAttribute("src");
            img.removeAttribute("data-photo-agrandir");
            img.style.display = "none";
          }
          spans.forEach((sp) => { sp.style.display = "inline-flex"; });
        }
      });
    }

    function mettreAJourListeUtilisateurs() {
      document.querySelectorAll("table tbody tr").forEach((tr) => {
        const txt = tr.textContent || "";
        const m = txt.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        const em = m ? cleEmail(m[0]) : "";
        if (!em) return;
        const td = tr.querySelector("td");
        if (!td) return;
        const photo = lirePhotoEmail(em);
        let img = td.querySelector("img");
        const spanInit = Array.from(td.querySelectorAll("span")).find((s) => {
          const t = (s.textContent || "").trim();
          return /^[A-Za-zÀ-ÿ]{1,3}$/.test(t) && s.children.length === 0;
        });
        if (photo) {
          if (!img) {
            img = document.createElement("img");
            img.alt = em;
            img.setAttribute("data-photo-nom", em);
            img.style.cssText = "width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;cursor:zoom-in;";
            if (spanInit && spanInit.parentElement) {
              spanInit.style.display = "none";
              spanInit.parentElement.insertBefore(img, spanInit);
            } else {
              td.prepend(img);
            }
          }
          if (img.getAttribute("src") !== photo) img.setAttribute("src", photo);
          img.setAttribute("data-photo-agrandir", photo);
          img.style.display = "";
          img.style.cursor = "zoom-in";
          if (spanInit) spanInit.style.display = "none";
        } else {
          if (img) img.remove();
          if (spanInit) {
            spanInit.style.setProperty("display", "inline-flex", "important");
            spanInit.style.setProperty("align-items", "center", "important");
            spanInit.style.setProperty("justify-content", "center", "important");
            spanInit.style.setProperty("line-height", "1", "important");
          }
        }
      });
    }

    function synchroniserToutTempsReel(emailCible) {
      mettreAJourSidebarPourEmail(emailCible);
      mettreAJourListeUtilisateurs();
    }

    // Ne jamais re-creer une photo supprimee si une suppression explicite a eu lieu
    window.restaurerPhotoSyldieSiPresente = function () { synchroniserToutTempsReel(); };
    window.appliquerPhotosIndividuelles = synchroniserToutTempsReel;
    window.declencherSyncImmediate = synchroniserToutTempsReel;

    // Ecouteur changement fichier photo (profil ou formulaire)
    document.addEventListener("change", (e) => {
      const inp = e && e.target;
      if (!inp || inp.type !== "file") return;
      const fichier = inp.files && inp.files[0];
      if (!fichier) return;
      const form = inp.closest ? inp.closest("form, .modale, #modale-corps, #page-profil, .page-profil") : null;
      const mForm = form ? (form.textContent || "").match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i) : null;
      const em = cleEmail(mForm ? mForm[0] : emailCourant());
      if (!em) return;
      const lecteur = new FileReader();
      lecteur.onload = () => {
        if (typeof lecteur.result === "string" && lecteur.result.startsWith("data:image/")) {
          definirPhotoEmail(em, lecteur.result);
          synchroniserToutTempsReel(em);
        }
      };
      lecteur.readAsDataURL(fichier);
    }, true);

    // Ecouteur clic sur bouton de suppression de photo
    document.addEventListener("click", (e) => {
      const btn = e && e.target && e.target.closest ? e.target.closest("button, a") : null;
      if (!btn) return;
      const txt = (btn.textContent || btn.getAttribute("aria-label") || btn.title || "").toLowerCase();
      if (/supprim|retir|effac|remove|delete/.test(txt) && /photo|avatar|image|profil/.test(txt + " " + (btn.closest("form, #page-profil, .page-profil, .modale")?.textContent || "").toLowerCase())) {
        const zone = btn.closest("form, #page-profil, .page-profil, .modale, #modale-corps");
        const mZone = zone ? (zone.textContent || "").match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i) : null;
        const em = cleEmail(mZone ? mZone[0] : emailCourant());
        if (em) {
          definirPhotoEmail(em, "");
          setTimeout(() => synchroniserToutTempsReel(em), 40);
          setTimeout(() => synchroniserToutTempsReel(em), 200);
        }
      }
    }, true);

    window.addEventListener("profil-mis-a-jour", (ev) => {
      const d = ev && ev.detail;
      const em = cleEmail(d?.profil?.email || d?.email || emailCourant());
      if (em && d && Object.prototype.hasOwnProperty.call(d, "photo")) {
        definirPhotoEmail(em, d.photo || "");
      }
      synchroniserToutTempsReel(em);
    });

    window.addEventListener("storage", (ev) => {
      if (!ev || typeof ev.key !== "string") return;
      const m = ev.key.match(/^(?:bbs_photo_acteur_|photo_profil_)(.+)$/i);
      const em = m ? cleEmail(m[1]) : emailCourant();
      if (m) {
        definirPhotoEmail(em, ev.newValue || "");
      }
      synchroniserToutTempsReel(em);
    });

    synchroniserToutTempsReel();
    setTimeout(synchroniserToutTempsReel, 150);
  } catch (_) {}
})();
