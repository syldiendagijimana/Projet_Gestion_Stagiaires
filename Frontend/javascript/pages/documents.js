const PageDocuments = (() => {
  let cacheDocs = [];
  let conteneurCourant = null;
  let menuOuvertId = null;


  const TRADS_ZONES_DOCUMENTS = {
    fr: {
      titre_page: 'Documents & Livres numériques',
      sous_titre_page: 'Déposez, consultez et lisez vos documents et livres numériques (jusqu’à 50 Mo).',
      stat_total: 'Documents total',
      stat_valides: 'Validés',
      stat_attente: 'En attente',
      stat_rejetes: 'Rejetés',
      titre_liste: 'Liste des documents & livres',
      btn_televerser: 'Téléverser un document',
      col_fichier: 'Fichier',
      col_type: 'Type',
      col_deposant: 'Déposant',
      col_date: 'Date',
      col_statut: 'Statut',
      col_actions: 'Actions',
      statut_valide: 'Validé',
      statut_refuse: 'Rejeté',
      statut_remplace: 'Remplacé',
      statut_depose: 'En attente',
      info_banner: 'Formats acceptés : PDF, EPUB, MOBI, AZW, AZW3, FB2, DJVU, CBZ, CBR, DOC, DOCX, TXT, RTF, ODT, JPG, JPEG, PNG, WEBP (max 50 Mo).',
      titre_mes_documents: "Mes documents",
      btn_ajouter_doc: '+ Ajouter un document',
      col_document: "Document",
      col_taille: "Taille",
      col_date_ajout: "Date d'ajout",
      modale_titre_depot: "Ajouter un document",
      label_type_doc: 'Type de document / livre',
      dropzone_titre: 'Glissez-déposez votre livre ou document ici',
      dropzone_sous: 'ou cliquez pour sélectionner',
      dropzone_meta: 'Livres & documents : PDF, EPUB, MOBI, AZW3, FB2, DJVU, CBZ, CBR, DOCX, TXT, JPG, PNG · Max 50 Mo',
      btn_annuler: '✕ Annuler',
      btn_enregistrer: '✓ Enregistrer'
    },
    en: {
      titre_page: 'Documents & E-Books',
      sous_titre_page: 'Upload, browse and read your documents and e-books (up to 50 MB).',
      stat_total: 'Total documents',
      stat_valides: 'Approved',
      stat_attente: 'Pending',
      stat_rejetes: 'Rejected',
      titre_liste: 'Documents & e-books list',
      btn_televerser: 'Upload document',
      col_fichier: 'File',
      col_type: 'Type',
      col_deposant: 'Uploaded by',
      col_date: 'Date',
      col_statut: 'Status',
      col_actions: 'Actions',
      statut_valide: 'Approved',
      statut_refuse: 'Rejected',
      statut_remplace: 'Replaced',
      statut_depose: 'Pending',
      info_banner: 'Supported formats: PDF, EPUB, MOBI, AZW, AZW3, FB2, DJVU, CBZ, CBR, DOC, DOCX, TXT, RTF, ODT, JPG, JPEG, PNG, WEBP (max 50 MB).',
      titre_mes_documents: "My documents",
      btn_ajouter_doc: "+ Add document",
      col_document: "Document",
      col_taille: "Size",
      col_date_ajout: "Date added",
      modale_titre_depot: "Add a document",
      label_type_doc: "Document / book type",
      dropzone_titre: "Drag and drop your book or document here",
      dropzone_sous: "or click to select",
      dropzone_meta: "Books & documents: PDF, EPUB, MOBI, AZW3, FB2, DJVU, CBZ, CBR, DOCX, TXT, JPG, PNG · Max 50 MB",
      btn_annuler: "✕ Cancel",
      btn_enregistrer: "✓ Save"
    },
    sw: {
      titre_page: 'Nyaraka na Vitabu vya Kielektroniki',
      sous_titre_page: 'Pakia, tazama na soma nyaraka na vitabu vyako (hadi MB 50).',
      stat_total: 'Jumla ya nyaraka',
      stat_valides: 'Zilizoidhinishwa',
      stat_attente: 'Zinasubiri',
      stat_rejetes: 'Zilizokataliwa',
      titre_liste: 'Orodha ya nyaraka na vitabu',
      btn_televerser: 'Pakia waraka',
      col_fichier: 'Faili',
      col_type: 'Aina',
      col_deposant: 'Aliyepakia',
      col_date: 'Tarehe',
      col_statut: 'Hali',
      col_actions: 'Vitendo',
      statut_valide: 'Imeidhinishwa',
      statut_refuse: 'Imekataliwa',
      statut_remplace: 'Imebadilishwa',
      statut_depose: 'Inasubiri',
      info_banner: 'Miundo inayokubaliwa: PDF, EPUB, MOBI, AZW, AZW3, FB2, DJVU, CBZ, CBR, DOC, DOCX, TXT, RTF, ODT, JPG, JPEG, PNG, WEBP (upeo MB 50).',
      titre_mes_documents: "Nyaraka zangu",
      btn_ajouter_doc: "+ Ongeza waraka",
      col_document: "Waraka",
      col_taille: "Ukubwa",
      col_date_ajout: "Tarehe ya kupakia",
      modale_titre_depot: "Ongeza waraka",
      label_type_doc: "Aina ya waraka / kitabu",
      dropzone_titre: "Buruta na udondoshe kitabu au waraka wako hapa",
      dropzone_sous: "au bofya ili kuchagua",
      dropzone_meta: "Vitabu na nyaraka: PDF, EPUB, MOBI, AZW3, FB2, DJVU, CBZ, CBR, DOCX, TXT, JPG, PNG · Upeo MB 50",
      btn_annuler: "✕ Ghairi",
      btn_enregistrer: "✓ Hifadhi"
    },
    rn: {
      titre_page: 'Impapuro n’Ibitabu vy’Ubuhinga',
      sous_titre_page: 'Shiraho, raba kandi some impapuro n’ibitabu vyawe (gushika kuri 50 Mo).',
      stat_total: 'Impapuro zose',
      stat_valides: 'Zemewe',
      stat_attente: 'Zirindiriye',
      stat_rejetes: 'Zanzwe',
      titre_liste: 'Urutonde rw’impapuro n’ibitabu',
      btn_televerser: 'Shiraho urupapuro',
      col_fichier: 'Idosiye',
      col_type: 'Ubwoko',
      col_deposant: 'Uwushizeko',
      col_date: 'Itariki',
      col_statut: 'Imimerere',
      col_actions: 'Ibikorwa',
      statut_valide: 'Vyemewe',
      statut_refuse: 'Vyanzwe',
      statut_remplace: 'Vyarasubirijwe',
      statut_depose: 'Birindiriye',
      info_banner: 'Imiterere yemewe: PDF, EPUB, MOBI, AZW, AZW3, FB2, DJVU, CBZ, CBR, DOC, DOCX, TXT, RTF, ODT, JPG, JPEG, PNG, WEBP (ntarengwa 50 Mo).',
      titre_mes_documents: "Impapuro zanje",
      btn_ajouter_doc: "+ Ongerako urupapuro",
      col_document: "Urupapuro",
      col_taille: "Ingano",
      col_date_ajout: "Itariki yashizweko",
      modale_titre_depot: "Ongerako urupapuro",
      label_type_doc: "Ubwoko bw’urupapuro / igitabu",
      dropzone_titre: "Kurura ushire igitabu canke urupapuro rwawe ngaha",
      dropzone_sous: "canke fyonda kugira uhitemwo",
      dropzone_meta: "Ibitabu n’impapuro: PDF, EPUB, MOBI, AZW3, FB2, DJVU, CBZ, CBR, DOCX, TXT, JPG, PNG · Ntirengwa 50 Mo",
      btn_annuler: "✕ Hagarika",
      btn_enregistrer: "✓ Bika"
    }
  };

  
  if (typeof window !== 'undefined' && !window.__docEcouteLangueAjoute) {
    window.__docEcouteLangueAjoute = true;
    window.addEventListener('changement-langue', () => {
      if (conteneurCourant && document.body && document.body.contains(conteneurCourant)) {
        initialiser(conteneurCourant);
      }
    });
  }

  function obtenirLangueActive() {
    const brute = String(
      localStorage.getItem('langue') ||
      (typeof Trads !== 'undefined' && typeof Trads.obtenirLangue === 'function' ? Trads.obtenirLangue() : '') ||
      window.LangueCourante ||
      window.langueActuelle ||
      localStorage.getItem('bbs_langue') ||
      document.documentElement.lang ||
      'fr'
    ).toLowerCase();
    if (brute.startsWith('en')) return 'en';
    if (brute.startsWith('sw')) return 'sw';
    if (brute.startsWith('rn')) return 'rn';
    return 'fr';
  }

    function tDocZone(cle, secours = '') {
    const lang = obtenirLangueActive();
    const dico = TRADS_ZONES_DOCUMENTS[lang] || TRADS_ZONES_DOCUMENTS.fr;
    const texteLocal = dico[cle] || TRADS_ZONES_DOCUMENTS.fr[cle] || secours || cle;
    if (typeof Trads !== 'undefined' && typeof Trads.t === 'function') {
      const rep = Trads.t(cle, '');
      if (rep && rep !== cle) return rep;
    }
    return texteLocal;
  }

  const TYPES_DOCUMENTS = [
    { valeur: 'livre_numerique', libelle: 'Livre / Ebook', badgeClass: 'badge-type-indigo' },
    { valeur: 'carte_etudiant', libelle: "Pièce d'identité", badgeClass: 'badge-type-bleu' },
    { valeur: 'attestation_frequentation', libelle: 'Attestation', badgeClass: 'badge-type-violet' },
    { valeur: 'lettre_demande', libelle: 'Demande', badgeClass: 'badge-type-vert' },
    { valeur: 'document_administratif', libelle: 'Certificat', badgeClass: 'badge-type-orange' },
    { valeur: 'cv', libelle: 'CV', badgeClass: 'badge-type-indigo' },
    { valeur: 'lettre_recommandation', libelle: 'Recommandation', badgeClass: 'badge-type-violet' },
    { valeur: 'rapport_quotidien', libelle: 'Rapport quotidien', badgeClass: 'badge-type-bleu' },
    { valeur: 'rapport_hebdomadaire', libelle: 'Rapport hebdo', badgeClass: 'badge-type-bleu' },
    { valeur: 'rapport_mensuel', libelle: 'Rapport mensuel', badgeClass: 'badge-type-indigo' },
    { valeur: 'rapport_final', libelle: 'Rapport final', badgeClass: 'badge-type-vert' },
    { valeur: 'document_mouvement', libelle: 'Mouvement', badgeClass: 'badge-type-orange' },
    { valeur: 'document_evaluation', libelle: 'Évaluation', badgeClass: 'badge-type-violet' },
    { valeur: 'autre', libelle: 'Autre / Image', badgeClass: 'badge-type-violet' }
  ];

  const FORMATS_LIVRE_ET_DOCS = [
    '.pdf', '.epub', '.mobi', '.azw', '.azw3', '.fb2', '.djvu', '.cbz', '.cbr',
    '.doc', '.docx', '.txt', '.rtf', '.odt',
    '.jpg', '.jpeg', '.png', '.webp'
  ];

  const FORMATS_OUVRABLES_ONGLET = ['.pdf', '.txt', '.jpg', '.jpeg', '.png', '.webp'];
  const TAILLE_MAX_OCTETS = 50 * 1024 * 1024;

  function injecterStyles() {
    if (document.getElementById('styles-page-documents-mq')) return;
    const style = document.createElement('style');
    style.id = 'styles-page-documents-mq';
    style.textContent = `
      .doc-page-wrap { display: flex; flex-direction: column; gap: 20px; }
      .doc-hero { display: flex; align-items: center; gap: 14px; }
      .doc-hero-icon {
        width: 48px; height: 48px; border-radius: 12px;
        background: #e8f1ff; color: #1d6ef2;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .doc-hero-titre { margin: 0; font-size: 1.55rem; font-weight: 700; color: #0f172a; line-height: 1.2; }
      .doc-hero-sous-titre { margin: 3px 0 0; font-size: 0.9rem; color: #64748b; }

      .doc-stats-grid {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px;
      }
      @media (max-width: 900px) { .doc-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 520px) { .doc-stats-grid { grid-template-columns: 1fr; } }

      .doc-stat-card {
        display: flex; align-items: center; gap: 14px;
        padding: 16px 18px; border-radius: 14px;
        border: 1px solid #e2e8f0; background: #fff;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      }
      .doc-stat-card.bleu { background: linear-gradient(120deg, #f0f6ff 0%, #ffffff 70%); border-color: #dbeafe; }
      .doc-stat-card.vert { background: linear-gradient(120deg, #ecfdf5 0%, #ffffff 70%); border-color: #d1fae5; }
      .doc-stat-card.ambre { background: linear-gradient(120deg, #fffbeb 0%, #ffffff 70%); border-color: #fef3c7; }
      .doc-stat-card.rouge { background: linear-gradient(120deg, #fef2f2 0%, #ffffff 70%); border-color: #fee2e2; }

      .doc-stat-badge {
        width: 42px; height: 42px; border-radius: 11px;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .doc-stat-card.bleu .doc-stat-badge { background: #dbeafe; color: #1d6ef2; }
      .doc-stat-card.vert .doc-stat-badge { background: #d1fae5; color: #059669; }
      .doc-stat-card.ambre .doc-stat-badge { background: #fef3c7; color: #d97706; }
      .doc-stat-card.rouge .doc-stat-badge { background: #fee2e2; color: #dc2626; }

      .doc-stat-chiffre { font-size: 1.45rem; font-weight: 700; color: #0f172a; line-height: 1.1; }
      .doc-stat-libelle { font-size: 0.84rem; color: #64748b; margin-top: 2px; }

      .doc-card {
        background: #fff; border: 1px solid #e2e8f0; border-radius: 14px;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05); overflow: visible;
      }
      .doc-card-header {
        display: flex; align-items: center; justify-content: space-between;
        gap: 12px; padding: 16px 20px; border-bottom: 1px solid #f1f5f9;
        flex-wrap: wrap;
      }
      .doc-card-title-wrap { display: flex; align-items: center; gap: 10px; }
      .doc-card-title { margin: 0; font-size: 1.05rem; font-weight: 700; color: #0f172a; }

      .doc-btn-primaire {
        display: inline-flex; align-items: center; gap: 7px;
        background: #1d6ef2; color: #fff; border: none; border-radius: 9px;
        padding: 9px 15px; font-size: 0.86rem; font-weight: 600; cursor: pointer;
        transition: background 0.15s ease;
      }
      .doc-btn-primaire:hover { background: #1558c7; }
      .doc-btn-secondaire {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; border-radius: 9px;
        padding: 9px 15px; font-size: 0.86rem; font-weight: 600; cursor: pointer;
      }
      .doc-btn-secondaire:hover { background: #e2e8f0; }

      .doc-table-wrap { width: 100%; overflow-x: auto; }
      .doc-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
      .doc-table thead th {
        text-align: left; padding: 11px 16px;
        background: #f8fafc; color: #334155; font-weight: 600;
        border-bottom: 1px solid #e2e8f0; white-space: nowrap;
      }
      .doc-table tbody td {
        padding: 13px 16px; border-bottom: 1px solid #f1f5f9;
        color: #1e293b; vertical-align: middle; white-space: nowrap;
      }
      .doc-table tbody tr:hover { background: #f8fafc; }

      .doc-pill-type {
        display: inline-block; padding: 4px 10px; border-radius: 999px;
        font-size: 0.76rem; font-weight: 600;
      }
      .badge-type-bleu { background: #dbeafe; color: #1d4ed8; }
      .badge-type-violet { background: #ede9fe; color: #6d28d9; }
      .badge-type-vert { background: #dcfce7; color: #15803d; }
      .badge-type-orange { background: #ffedd5; color: #c2410c; }
      .badge-type-indigo { background: #e0e7ff; color: #3730a3; }

      .doc-pill-statut {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 4px 10px; border-radius: 999px;
        font-size: 0.76rem; font-weight: 600;
      }
      .doc-statut-valide { background: #dcfce7; color: #15803d; }
      .doc-statut-depose { background: #fef3c7; color: #b45309; }
      .doc-statut-refuse { background: #fee2e2; color: #b91c1c; }
      .doc-statut-remplace { background: #e2e8f0; color: #475569; }

      .doc-actions-cell { position: relative; display: flex; align-items: center; gap: 8px; }
      .doc-icon-btn {
        width: 28px; height: 28px; border-radius: 7px;
        border: 1px solid transparent; background: transparent;
        color: #2563eb; display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; transition: background 0.15s ease;
      }
      .doc-icon-btn:hover { background: #eff6ff; border-color: #dbeafe; }
      .doc-icon-btn.neutre { color: #64748b; }
      .doc-icon-btn.neutre:hover { background: #f1f5f9; color: #0f172a; }

      .doc-menu-contextuel {
        position: absolute; right: 0; top: 34px; z-index: 40;
        min-width: 155px; background: #fff; border: 1px solid #e2e8f0;
        border-radius: 10px; box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
        padding: 5px; display: flex; flex-direction: column; gap: 2px;
      }
      .doc-menu-item {
        text-align: left; background: transparent; border: none; border-radius: 7px;
        padding: 7px 10px; font-size: 0.82rem; color: #1e293b; cursor: pointer;
      }
      .doc-menu-item:hover { background: #f1f5f9; }
      .doc-menu-item.danger { color: #dc2626; }
      .doc-menu-item.danger:hover { background: #fef2f2; }

      .doc-info-banner {
        position: relative; overflow: hidden;
        display: flex; align-items: center; justify-content: space-between; gap: 16px;
        background: #eef4fc; border: 1px solid #dbeafe; border-radius: 14px;
        padding: 16px 22px;
      }
      .doc-info-left { display: flex; align-items: center; gap: 12px; z-index: 1; }
      .doc-info-badge {
        width: 24px; height: 24px; border-radius: 999px;
        background: #2563eb; color: #fff; font-weight: 700; font-size: 0.82rem;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .doc-info-titre { font-weight: 700; font-size: 0.9rem; color: #0f172a; }
      .doc-info-texte { font-size: 0.84rem; color: #475569; margin-top: 2px; }
      .doc-info-deco { font-size: 2.2rem; opacity: 0.85; user-select: none; z-index: 1; }

      .doc-dropzone {
        border: 1.5px dashed #3b82f6; border-radius: 12px;
        background: #f8fbff; padding: 24px 16px; text-align: center;
        cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease;
      }
      .doc-dropzone.survol { background: #eff6ff; border-color: #1d6ef2; }
      .doc-dropzone-titre { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-top: 8px; }
      .doc-dropzone-sous { font-size: 0.82rem; color: #64748b; margin-top: 2px; }
      .doc-dropzone-meta { font-size: 0.78rem; color: #475569; margin-top: 10px; }

      .doc-lecteur-toolbar {
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px; flex-wrap: wrap; margin-bottom: 12px;
        padding: 8px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;
      }
      .doc-lecteur-zone {
        max-height: 62vh; overflow: auto; padding: 16px;
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px;
        line-height: 1.65; color: #0f172a; white-space: pre-wrap; word-break: break-word;
      }
      .doc-lecteur-iframe {
        width: 100%; height: 62vh; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc;
      }
      .doc-lecteur-img {
        max-width: 100%; max-height: 62vh; object-fit: contain; display: block; margin: 0 auto; border-radius: 8px;
      }

      .doc-modal-footer {
        display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px;
      }
    `;
    document.head.appendChild(style);
  }

  function obtenirExtension(nomFichier = '') {
    const clean = String(nomFichier).trim().toLowerCase();
    return clean.includes('.') ? '.' + clean.split('.').pop() : '';
  }

  function infoType(typeDoc, nomFichier = '') {
    if (typeDoc) {
      const trouve = TYPES_DOCUMENTS.find((item) => item.valeur === typeDoc);
      if (trouve) return trouve;
    }
    const ext = obtenirExtension(nomFichier);
    if (['.epub', '.mobi', '.azw', '.azw3', '.fb2', '.djvu', '.cbz', '.cbr'].includes(ext)) {
      return { valeur: 'livre_numerique', libelle: `Livre (${ext.replace('.', '').toUpperCase()})`, badgeClass: 'badge-type-indigo' };
    }
    return { valeur: typeDoc || 'autre', libelle: typeDoc || 'Document', badgeClass: 'badge-type-bleu' };
  }

  function formaterTaille(octets) {
    const n = Number(octets);
    if (!Number.isFinite(n) || n <= 0) return '-';
    if (n < 1024) return `${n} o`;
    if (n < 1024 * 1024) return `${Math.round(n / 1024)} Ko`;
    return `${(n / (1024 * 1024)).toFixed(2)} Mo`;
  }

  function formaterDateDepot(val) {
    if (!val) return '-';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function renduBadgeStatut(statut) {
    const s = String(statut || 'depose').toLowerCase();
    if (s === 'valide') return `<span class="doc-pill-statut doc-statut-valide">✓ ${tDocZone('statut_valide')}</span>`;
    if (s === 'refuse') return `<span class="doc-pill-statut doc-statut-refuse">✕ ${tDocZone('statut_refuse')}</span>`;
    if (s === 'remplace') return `<span class="doc-pill-statut doc-statut-remplace">↻ ${tDocZone('statut_remplace')}</span>`;
    return `<span class="doc-pill-statut doc-statut-depose">⏳ ${tDocZone('statut_depose')}</span>`;
  }

  function normaliserListe(reponse) {
    if (Array.isArray(reponse)) return reponse;
    if (Array.isArray(reponse?.donnees)) return reponse.donnees;
    if (Array.isArray(reponse?.documents)) return reponse.documents;
    if (Array.isArray(reponse?.data)) return reponse.data;
    return [];
  }

  function mettreAJourStatistiques(liste) {
    const items = Array.isArray(liste) ? liste : [];
    const total = items.length;
    const valides = items.filter((d) => d.statut === 'valide').length;
    const enAttente = items.filter((d) => !d.statut || d.statut === 'depose').length;
    const rejetes = items.filter((d) => d.statut === 'refuse').length;

    const map = {
      'doc-stat-total': total,
      'doc-stat-valides': valides,
      'doc-stat-attente': enAttente,
      'doc-stat-rejetes': rejetes
    };

    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    });
  }

  function filtrerDocuments(recherche = '') {
    const base = Array.isArray(cacheDocs) ? cacheDocs : [];
    const q = String(recherche || '').trim().toLowerCase();
    if (!q) return base;
    return base.filter((doc) => {
      const tInfo = infoType(doc.type_document, doc.nom_fichier);
      return [doc.nom_fichier, doc.description, doc.type_document, tInfo.libelle, doc.statut]
        .some((v) => String(v || '').toLowerCase().includes(q));
    });
  }

  
  window.ouvrirPhotoProfilAgrandi = function ouvrirPhotoProfilAgrandi(event, urlPhoto, nomComplet) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const url = String(urlPhoto || "").trim();
    if (!url) return;
    const titre = String(nomComplet || "Photo de profil");

    const existante = document.getElementById("modale-apercu-photo-deposant");
    if (existante) existante.remove();

    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (m) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]
    ));

    const overlay = document.createElement("div");
    overlay.id = "modale-apercu-photo-deposant";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:9999",
      "background:rgba(15,23,42,0.78)",
      "backdrop-filter:blur(4px)",
      "display:flex",
      "align-items:center",
      "justify-content:center",
      "padding:20px"
    ].join(";");

    overlay.innerHTML = `
      <div style="position:relative;max-width:92vw;max-height:90vh;background:#ffffff;border-radius:14px;padding:16px 18px 18px;box-shadow:0 24px 60px rgba(0,0,0,0.45);display:flex;flex-direction:column;align-items:center;gap:12px;">
        <div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:16px;">
          <strong style="font-size:15px;color:#0f172a;">${esc(titre)}</strong>
          <button type="button" id="fermer-apercu-photo-deposant" aria-label="Fermer" style="border:none;background:#f1f5f9;color:#0f172a;width:32px;height:32px;border-radius:8px;font-size:18px;line-height:1;cursor:pointer;">&times;</button>
        </div>
        <img src="${esc(url)}" alt="${esc(titre)}" style="max-width:80vw;max-height:74vh;width:auto;height:auto;border-radius:10px;object-fit:contain;display:block;" />
      </div>
    `;

    const fermer = () => {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
    };
    const onKey = (ev) => {
      if (ev.key === "Escape") fermer();
    };

    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) fermer();
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    const btnFermer = document.getElementById("fermer-apercu-photo-deposant");
    if (btnFermer) btnFermer.addEventListener("click", fermer);
  };

  function extraireBrutePhotoCompte(obj) {
    if (!obj || typeof obj !== "object") return "";
    const candidats = [
      obj.deposant_photo, obj.deposantPhoto, obj.deposant_avatar,
      obj.photo_profil, obj.photoProfil, obj.photo, obj.avatar,
      obj.avatar_url, obj.avatarUrl, obj.photo_url, obj.photoUrl,
      obj.url_photo, obj.chemin_photo, obj.image
    ];
    for (const c of candidats) {
      if (typeof c === "string" && c.trim()) return c.trim();
      if (c && typeof c === "object") {
        const imbriquee = c.url || c.src || c.data || c.chemin || c.path;
        if (typeof imbriquee === "string" && imbriquee.trim()) return imbriquee.trim();
      }
    }
    return "";
  }

  function normaliserSrcPhotoCompte(val) {
    const v = String(val || "").trim();
    if (!v) return "";
    if (
      v.startsWith("data:image/") ||
      v.startsWith("blob:") ||
      v.startsWith("http://") ||
      v.startsWith("https://") ||
      v.startsWith("/")
    ) {
      return v;
    }
    const nettoye = v.replace(/^\.?\//, "");
    if (nettoye.startsWith("uploads/") || nettoye.startsWith("api/")) {
      return "/" + nettoye;
    }
    return "/uploads/photos/" + nettoye;
  }

  function chercherPhotoDansLocalStoragePourDoc(doc) {
    if (typeof window === "undefined" || !window.localStorage) return "";
    const idDoc = String(doc?.id_utilisateur ?? doc?.deposant_id ?? doc?.idAuteur ?? doc?.auteur_id ?? "").trim();
    const emailDoc = String(doc?.deposant_email ?? doc?.email ?? "").trim().toLowerCase();
    const roleDoc = String(doc?.deposant_role ?? doc?.role ?? "").trim().toLowerCase();

    let profilCourant = null;
    try {
      profilCourant = (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function")
        ? Authentification.obtenirUtilisateur()
        : null;
    } catch (_) {}

    if (!profilCourant) {
      try {
        for (const cleU of ["bbs_utilisateur", "utilisateur"]) {
          const brutU = window.localStorage.getItem(cleU);
          if (!brutU) continue;
          const parsed = JSON.parse(brutU);
          const u = parsed?.utilisateur || parsed?.user || parsed;
          if (u && typeof u === "object") {
            profilCourant = u;
            break;
          }
        }
      } catch (_) {}
    }

    const idCourant = String(profilCourant?.id_utilisateur ?? profilCourant?.id ?? "").trim();
    const emailCourant = String(profilCourant?.email ?? "").trim().toLowerCase();
    const roleCourant = String(profilCourant?.role ?? "").trim().toLowerCase();

    const estMemeActeur =
      (idDoc && idCourant && idDoc === idCourant) ||
      (emailDoc && emailCourant && emailDoc === emailCourant) ||
      (!idDoc && !emailDoc && Boolean(idCourant || emailCourant));

    const candidatsCles = [];
    if (estMemeActeur && profilCourant) {
      const cleExacteCourante = [idCourant, emailCourant, roleCourant].filter(Boolean).join("_") || "invite";
      candidatsCles.push(`bbs_photo_acteur_${cleExacteCourante}`);
    }
    if (idDoc && emailDoc && roleDoc) {
      candidatsCles.push(`bbs_photo_acteur_${idDoc}_${emailDoc}_${roleDoc}`);
    }
    if (idDoc && emailDoc) {
      candidatsCles.push(`bbs_photo_acteur_${idDoc}_${emailDoc}`);
    }
    if (idDoc && roleDoc) {
      candidatsCles.push(`bbs_photo_acteur_${idDoc}_${roleDoc}`);
    }
    if (idDoc) {
      candidatsCles.push(`bbs_photo_acteur_${idDoc}`, `photo_profil_${idDoc}`);
    }
    if (emailDoc) {
      candidatsCles.push(`bbs_photo_acteur_${emailDoc}`, `photo_profil_${emailDoc}`);
    }

    for (const cle of candidatsCles) {
      try {
        const val = window.localStorage.getItem(cle);
        if (typeof val === "string" && val.trim()) return val.trim();
      } catch (_) {}
    }

    const photosActeurs = [];
    try {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i) || "";
        if (!k.startsWith("bbs_photo_acteur_") && !/photo|avatar/i.test(k)) continue;
        const v = window.localStorage.getItem(k);
        if (typeof v !== "string" || !v.trim()) continue;
        photosActeurs.push({ cle: k.toLowerCase(), val: v.trim() });
      }
    } catch (_) {}

    const cibleId = (idDoc || (estMemeActeur ? idCourant : "")).toLowerCase();
    const cibleEmail = (emailDoc || (estMemeActeur ? emailCourant : "")).toLowerCase();

    if (cibleId || cibleEmail) {
      for (const item of photosActeurs) {
        if (
          (cibleId && (item.cle.includes(`_${cibleId}_`) || item.cle.endsWith(`_${cibleId}`))) ||
          (cibleEmail && item.cle.includes(cibleEmail))
        ) {
          return item.val;
        }
      }
    }

    if (estMemeActeur && photosActeurs.length === 1) {
      return photosActeurs[0].val;
    }

    return "";
  }

  function resoudreUrlPhotoDocument(rawPhoto, doc = null) {
    const photoLocale = chercherPhotoDansLocalStoragePourDoc(doc);
    const brute = photoLocale || String(rawPhoto || "").trim() || extraireBrutePhotoCompte(doc);
    return normaliserSrcPhotoCompte(brute);
  }

  if (typeof window !== "undefined" && !window.__docEcoutePhotoProfilAjoute) {
    window.__docEcoutePhotoProfilAjoute = true;
    const rafraichirSurChangementPhoto = () => {
      if (!conteneurCourant || !document.body || !document.body.contains(conteneurCourant)) return;
      const q = (typeof BarreSuperieure !== "undefined" && typeof BarreSuperieure.obtenirRecherche === "function")
        ? BarreSuperieure.obtenirRecherche()
        : "";
      dessinerTableau(conteneurCourant, q);
    };
    window.addEventListener("storage", (ev) => {
      if (!ev || !ev.key || /photo|avatar|bbs_photo_acteur/i.test(ev.key)) {
        rafraichirSurChangementPhoto();
      }
    });
    document.addEventListener("change", (ev) => {
      const idEl = ev?.target?.id || "";
      if (idEl === "input-galerie-photo" || idEl === "input-camera-photo") {
        setTimeout(rafraichirSurChangementPhoto, 120);
      }
    });
    document.addEventListener("click", (ev) => {
      if (ev?.target?.closest && ev.target.closest("#btn-prendre-photo")) {
        setTimeout(rafraichirSurChangementPhoto, 120);
      }
    });
  }

  function obtenirProfilCourantSecurise() {
    if (typeof window === "undefined") return null;
    try {
      if (typeof Authentification !== "undefined" && typeof Authentification.obtenirUtilisateur === "function") {
        const u = Authentification.obtenirUtilisateur();
        if (u && typeof u === "object") return u;
      }
    } catch (_) {}
    try {
      for (const cleU of ["bbs_utilisateur", "utilisateur"]) {
        const brut = window.localStorage?.getItem(cleU);
        if (!brut) continue;
        const parsed = JSON.parse(brut);
        const u = parsed?.utilisateur || parsed?.user || parsed;
        if (u && typeof u === "object") return u;
      }
    } catch (_) {}
    return null;
  }

  function renduCelluleDeposantDocument(doc, echap) {
    const courant = obtenirProfilCourantSecurise();
    const idDoc = String(doc?.id_utilisateur ?? doc?.deposant_id ?? doc?.idAuteur ?? doc?.auteur_id ?? "").trim();
    const emailDoc = String(doc?.deposant_email ?? doc?.email ?? "").trim().toLowerCase();
    const idCourant = String(courant?.id_utilisateur ?? courant?.id ?? "").trim();
    const emailCourant = String(courant?.email ?? "").trim().toLowerCase();
    const estMemeUtilisateur = Boolean(
      courant && ((idDoc && idCourant && idDoc === idCourant) || (emailDoc && emailCourant && emailDoc === emailCourant))
    );

    const prenom = String(
      (estMemeUtilisateur ? courant?.prenom : "") ||
      doc?.deposant_prenom ||
      doc?.prenom ||
      ""
    ).trim();
    const nom = String(
      (estMemeUtilisateur ? courant?.nom : "") ||
      doc?.deposant_nom ||
      doc?.nom ||
      ""
    ).trim();

    const nomComplet = [prenom, nom].filter(Boolean).join(" ") || doc?.deposant_email || courant?.email || "Utilisateur";
    const initiales = ((prenom[0] || "") + (nom[0] || "") || "U").toUpperCase();
    const brutePhoto = doc?.deposant_photo || doc?.photo_profil || doc?.photo || doc?.avatar || "";
    const urlPhoto = resoudreUrlPhotoDocument(brutePhoto, doc);

    const badgeInitiales = `<span style="display:inline-flex;width:32px;height:32px;border-radius:50%;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:#e2e8f0;color:#1e293b;flex-shrink:0;">${echap(initiales)}</span>`;

    const avatarHtml = urlPhoto
      ? `<img src="${echap(urlPhoto)}" alt="${echap(nomComplet)}" title="Cliquer pour agrandir" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;border:1px solid rgba(148,163,184,0.45);cursor:pointer;" onclick="window.ouvrirPhotoProfilAgrandi(event, '${echap(urlPhoto)}', '${echap(nomComplet)}')" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';" /><span style="display:none;width:32px;height:32px;border-radius:50%;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:#e2e8f0;color:#1e293b;flex-shrink:0;">${echap(initiales)}</span>`
      : badgeInitiales;

    const actionClicNom = urlPhoto
      ? ` onclick="window.ouvrirPhotoProfilAgrandi(event, '${echap(urlPhoto)}', '${echap(nomComplet)}')" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;" title="Cliquer pour agrandir la photo de ${echap(nomComplet)}"`
      : ` style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${echap(nomComplet)}"`;

    return `<div style="display:inline-flex;align-items:center;gap:8px;max-width:220px;">${avatarHtml}<span${actionClicNom}>${echap(nomComplet)}</span></div>`;
  }

  function dessinerTableau(conteneur, filtre = '') {
    const cible = conteneur?.querySelector('#zone-tableau-documents');
    if (!cible) return;

    const echap = (txt) => (typeof Formatage !== 'undefined' && Formatage.echapper)
      ? Formatage.echapper(txt)
      : String(txt ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    const lignes = filtrerDocuments(filtre);

    if (!lignes.length) {
      cible.innerHTML = `
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>${tDocZone('col_document')}</th>
                <th>${tDocZone('col_deposant')}</th>
                <th>${tDocZone('col_type')}</th>
                <th>${tDocZone('col_taille')}</th>
                <th>${tDocZone('col_date_ajout')}</th>
                <th>${tDocZone('col_statut')}</th>
                <th>${tDocZone('col_actions')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colspan="8" style="text-align:center;color:#64748b;padding:24px;">Aucun document trouvé.</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
      return;
    }

    const corpsHtml = lignes.map((doc, idx) => {
      const id = Number(doc.id_document);
      const nom = echap(doc.nom_fichier || 'document');
      const tInfo = infoType(doc.type_document, doc.nom_fichier);
      const menuEstOuvert = menuOuvertId === id;

      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${nom}</td>
          <td>${renduCelluleDeposantDocument(doc, echap)}</td>
          <td><span class="doc-pill-type ${tInfo.badgeClass}">${echap(tInfo.libelle)}</span></td>
          <td>${echap(formaterTaille(doc.taille))}</td>
          <td>${echap(formaterDateDepot(doc.date_depot))}</td>
          <td>${renduBadgeStatut(doc.statut)}</td>
          <td>
            <div class="doc-actions-cell">
              <button type="button" class="doc-icon-btn" title="Lire le document" data-action-doc="lire" data-id-doc="${id}" data-nom-doc="${nom}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              </button>
              <button type="button" class="doc-icon-btn" title="Aperçu / Récupérer" data-action-doc="apercu" data-id-doc="${id}" data-nom-doc="${nom}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button type="button" class="doc-icon-btn" title="Télécharger / Récupérer" data-action-doc="telecharger" data-id-doc="${id}" data-nom-doc="${nom}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              </button>
              <button type="button" class="doc-icon-btn neutre" title="Plus d'actions" data-action-doc="menu" data-id-doc="${id}" data-nom-doc="${nom}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
              </button>
              ${menuEstOuvert ? `
                <div class="doc-menu-contextuel">
                  <button type="button" class="doc-menu-item" data-action-doc="lire" data-id-doc="${id}" data-nom-doc="${nom}">📖 Lire</button>
                  <button type="button" class="doc-menu-item" data-action-doc="valider" data-id-doc="${id}">✓ Valider</button>
                  <button type="button" class="doc-menu-item" data-action-doc="refuser" data-id-doc="${id}">✕ Rejeter</button>
                  <button type="button" class="doc-menu-item danger" data-action-doc="supprimer" data-id-doc="${id}">🗑 Supprimer</button>
                </div>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    cible.innerHTML = `
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${tDocZone('col_document')}</th>
                <th>${tDocZone('col_deposant')}</th>
                <th>${tDocZone('col_type')}</th>
              <th>${tDocZone('col_taille')}</th>
              <th>${tDocZone('col_date_ajout')}</th>
              <th>${tDocZone('col_statut')}</th>
              <th>${tDocZone('col_actions')}</th>
            </tr>
          </thead>
          <tbody>${corpsHtml}</tbody>
        </table>
      </div>
    `;
  }

  async function chargerDocuments() {
    const rep = await ApiClient.requete('/documents').catch(() => []);
    cacheDocs = normaliserListe(rep);
    mettreAJourStatistiques(cacheDocs);
  }

  function ouvrirModaleDepot(conteneur) {
    const echap = (txt) => (typeof Formatage !== 'undefined' && Formatage.echapper) ? Formatage.echapper(txt) : txt;
    const optionsTypes = TYPES_DOCUMENTS
      .map((opt) => `<option value="${opt.valeur}">${echap(opt.libelle)}</option>`)
      .join('');
    const acceptAttr = FORMATS_LIVRE_ET_DOCS.join(',');

    const html = `
      <form id="form-doc-modal" class="formulaire">
        <div class="champ">
          <label for="doc-type">${tDocZone('label_type_doc')}</label>
          <select id="doc-type" name="type_document">${optionsTypes}</select>
        </div>
        <div class="champ">
          <input id="doc-fichier" name="fichier" type="file" accept="${acceptAttr}" style="display:none;" />
          <div id="doc-dropzone" class="doc-dropzone">
            <div style="color:#1d6ef2;">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <div class="doc-dropzone-titre" id="doc-dropzone-titre">${tDocZone('dropzone_titre')}</div>
            <div class="doc-dropzone-sous" id="doc-dropzone-sous">${tDocZone('dropzone_sous')}</div>
            <div class="doc-dropzone-meta">${tDocZone('dropzone_meta')}</div>
          </div>
        </div>
        <div class="doc-modal-footer">
          <button type="button" class="doc-btn-secondaire" id="doc-btn-annuler">${tDocZone('btn_annuler')}</button>
          <button type="submit" class="doc-btn-primaire" id="doc-btn-enregistrer">${tDocZone('btn_enregistrer')}</button>
        </div>
      </form>
    `;

    FenetreModale.ouvrir(tDocZone('modale_titre_depot'), html, () => {
      let fichierSelectionne = null;
      const form = document.getElementById('form-doc-modal');
      const selectType = document.getElementById('doc-type');
      const inputFichier = document.getElementById('doc-fichier');
      const dropzone = document.getElementById('doc-dropzone');
      const titreZone = document.getElementById('doc-dropzone-titre');
      const sousZone = document.getElementById('doc-dropzone-sous');
      const btnAnnuler = document.getElementById('doc-btn-annuler');

      function appliquerFichier(fichier) {
        if (!fichier) return;
        const ext = obtenirExtension(fichier.name);
        if (!FORMATS_LIVRE_ET_DOCS.includes(ext)) {
          Alertes.afficher('Format non pris en charge pour ce fichier.', 'erreur');
          return;
        }
        if (fichier.size > TAILLE_MAX_OCTETS) {
          Alertes.afficher('La taille du fichier dépasse la limite de 50 Mo.', 'erreur');
          return;
        }
        fichierSelectionne = fichier;
        if (['.epub', '.mobi', '.azw', '.azw3', '.fb2', '.djvu', '.cbz', '.cbr'].includes(ext) && selectType) {
          selectType.value = 'livre_numerique';
        }
        if (titreZone) titreZone.textContent = fichier.name;
        if (sousZone) sousZone.textContent = `${formaterTaille(fichier.size)} · Prêt à être enregistré`;
      }

      dropzone?.addEventListener('click', () => inputFichier?.click());
      inputFichier?.addEventListener('change', (e) => appliquerFichier(e.target.files?.[0]));

      ['dragenter', 'dragover'].forEach((evt) => {
        dropzone?.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.add('survol');
        });
      });

      ['dragleave', 'drop'].forEach((evt) => {
        dropzone?.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.remove('survol');
        });
      });

      dropzone?.addEventListener('drop', (e) => {
        appliquerFichier(e.dataTransfer?.files?.[0]);
      });

      btnAnnuler?.addEventListener('click', () => FenetreModale.fermer());

      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const boutonSubmit = document.getElementById('doc-btn-enregistrer');
        try {
          const typeDoc = selectType?.value || 'autre';
          if (!fichierSelectionne) {
            throw new Error('Veuillez sélectionner un livre ou un document.');
          }
          if (boutonSubmit) boutonSubmit.disabled = true;

          const extSansPoint = obtenirExtension(fichierSelectionne.name).replace('.', '');
          const fd = new FormData();
          fd.append('type_document', typeDoc);
          fd.append('nom_fichier', fichierSelectionne.name);
          fd.append('extension', extSansPoint);
          fd.append('taille', String(fichierSelectionne.size));
          fd.append('fichier', fichierSelectionne);

          await ApiClient.requete('/documents', {
            methode: 'POST',
            corps: fd,
            estFormData: true
          });

          Alertes.afficher('Document enregistré avec succès.', 'succes');
          FenetreModale.fermer();
          await chargerDocuments();
          const recherche = (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function')
            ? BarreSuperieure.obtenirRecherche()
            : '';
          dessinerTableau(conteneur, recherche);
        } catch (err) {
          Alertes.afficher(err?.message || 'Erreur lors du dépôt du document.', 'erreur');
        } finally {
          if (boutonSubmit) boutonSubmit.disabled = false;
        }
      });
    });
  }

  async function recupererDocument(idDoc, nomFichier = 'document', ouvrirOnglet = false) {
    const resultat = await recupererBlobDocument(idDoc);
    if (resultat instanceof Blob) {
      const ext = obtenirExtension(nomFichier);
      const urlBlob = URL.createObjectURL(resultat);
      if (ouvrirOnglet && FORMATS_OUVRABLES_ONGLET.includes(ext)) {
        window.open(urlBlob, '_blank', 'noopener,noreferrer');
      } else {
        const lien = document.createElement('a');
        lien.href = urlBlob;
        lien.download = nomFichier;
        document.body.appendChild(lien);
        lien.click();
        lien.remove();
      }
      setTimeout(() => URL.revokeObjectURL(urlBlob), 4000);
    }
  }


  function nettoyerTexteXml(texteXml = '') {
    return String(texteXml)
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<\/(p|div|h[1-6]|li|tr|br)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s*\n+/g, '\n\n')
      .trim();
  }

  async function extraireTexteArchiveZip(blob) {
    try {
      const buffer = await blob.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const view = new DataView(buffer);
      const decoder = new TextDecoder('utf-8', { fatal: false });
      const fragments = [];
      let offset = 0;

      while (offset + 30 <= bytes.length) {
        const signature = view.getUint32(offset, true);
        if (signature !== 0x04034b50) break;
        const methode = view.getUint16(offset + 8, true);
        const tailleComp = view.getUint32(offset + 18, true);
        const tailleNom = view.getUint16(offset + 26, true);
        const tailleExtra = view.getUint16(offset + 28, true);
        const debutNom = offset + 30;
        const finNom = debutNom + tailleNom;
        const debutDonnees = finNom + tailleExtra;
        const finDonnees = debutDonnees + tailleComp;
        if (finDonnees > bytes.length) break;

        const nomEntree = decoder.decode(bytes.subarray(debutNom, finNom)).toLowerCase();
        const estTexteCandidat =
          (nomEntree.endsWith('.xhtml') || nomEntree.endsWith('.html') || nomEntree.endsWith('.htm') ||
           nomEntree.endsWith('.xml') || nomEntree.endsWith('.txt')) &&
          !nomEntree.includes('toc') && !nomEntree.includes('nav') && !nomEntree.endsWith('.opf');

        if (methode === 0 && estTexteCandidat) {
          const brut = decoder.decode(bytes.subarray(debutDonnees, finDonnees));
          const propre = nettoyerTexteXml(brut);
          if (propre) fragments.push(propre);
        } else if (methode === 8 && estTexteCandidat && typeof DecompressionStream !== 'undefined') {
          try {
            const ds = new DecompressionStream('raw');
            const stream = new Blob([bytes.subarray(debutDonnees, finDonnees)]).stream().pipeThrough(ds);
            const texteDecomp = await new Response(stream).text();
            const propre = nettoyerTexteXml(texteDecomp);
            if (propre) fragments.push(propre);
          } catch (_) {}
        }

        offset = finDonnees;
        if (fragments.join('\n\n').length > 60000) break;
      }

      return fragments.join('\n\n').trim();
    } catch (_) {
      return '';
    }
  }

  async function recupererBlobDocument(idDoc) {
    const jeton = (typeof ApiClient !== 'undefined' && typeof ApiClient.obtenirJeton === 'function')
      ? ApiClient.obtenirJeton()
      : (localStorage.getItem('bbs_jeton') || '');
    const headers = {};
    if (jeton) headers['Authorization'] = `Bearer ${jeton}`;

    const resp = await fetch(`/api/documents/${idDoc}?telecharger=1&inline=1`, { headers });
    if (!resp.ok) {
      let msg = `Erreur chargement (${resp.status})`;
      try {
        const errJson = await resp.json();
        msg = errJson?.message || errJson?.erreur || msg;
      } catch (_) {}
      throw new Error(msg);
    }
    return await resp.blob();
  }

  async function lireDocument(idDoc, nomFichier = 'document') {
    let resultat;
    try {
      resultat = await recupererBlobDocument(idDoc);
    } catch (err) {
      Alertes.afficher(err?.message || 'Impossible de charger le contenu du document.', 'erreur');
      return;
    }

    if (!(resultat instanceof Blob) || resultat.size === 0) {
      Alertes.afficher('Le document est vide ou illisible.', 'erreur');
      return;
    }

    const echap = (txt) => (typeof Formatage !== 'undefined' && Formatage.echapper)
      ? Formatage.echapper(txt)
      : String(txt ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    const ext = obtenirExtension(nomFichier);
    const mimeParFormat = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.txt': 'text/plain; charset=utf-8',
      '.fb2': 'application/xml; charset=utf-8'
    };
    const blobType = mimeParFormat[ext]
      ? new Blob([resultat], { type: mimeParFormat[ext] })
      : resultat;
    const urlBlob = URL.createObjectURL(blobType);

    let corpsHtml = '';

    if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      corpsHtml = `
        <div class="doc-lecteur-toolbar">
          <span style="font-size:0.82rem;color:#475569;">Format image (${echap(ext.replace('.', '').toUpperCase())})</span>
        </div>
        <img src="${urlBlob}" alt="${echap(nomFichier)}" class="doc-lecteur-img" />
      `;
    } else if (ext === '.pdf') {
      corpsHtml = `
        <div class="doc-lecteur-toolbar">
          <span style="font-size:0.82rem;color:#475569;">Lecteur PDF intégré</span>
        </div>
        <iframe src="${urlBlob}" class="doc-lecteur-iframe" title="${echap(nomFichier)}"></iframe>
      `;
    } else if (['.txt', '.fb2', '.rtf'].includes(ext)) {
      const brut = await resultat.text();
      const texte = ext === '.txt' ? brut : nettoyerTexteXml(brut);
      corpsHtml = `
        <div class="doc-lecteur-toolbar">
          <span style="font-size:0.82rem;color:#475569;">Lecteur texte (${echap(ext.replace('.', '').toUpperCase())})</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="doc-btn-secondaire" id="doc-zoom-moins" style="padding:4px 10px;">A-</button>
            <button type="button" class="doc-btn-secondaire" id="doc-zoom-plus" style="padding:4px 10px;">A+</button>
          </div>
        </div>
        <div id="doc-zone-lecture-texte" class="doc-lecteur-zone" style="font-size:1.02rem;">${echap(texte || 'Document vide.')}</div>
      `;
    } else if (['.epub', '.docx', '.odt', '.cbz'].includes(ext)) {
      const texteExtrait = await extraireTexteArchiveZip(resultat);
      if (texteExtrait) {
        corpsHtml = `
          <div class="doc-lecteur-toolbar">
            <span style="font-size:0.82rem;color:#475569;">Lecteur livre / document (${echap(ext.replace('.', '').toUpperCase())})</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="doc-btn-secondaire" id="doc-zoom-moins-2" style="padding:4px 10px;">A-</button>
              <button type="button" class="doc-btn-secondaire" id="doc-zoom-plus-2" style="padding:4px 10px;">A+</button>
            </div>
          </div>
          <div id="doc-zone-lecture-texte-2" class="doc-lecteur-zone" style="font-size:1.02rem;">${echap(texteExtrait)}</div>
        `;
      } else {
        corpsHtml = `
          <div class="doc-lecteur-zone">
            <strong>Format ${echap(ext.replace('.', '').toUpperCase())} :</strong> ce livre ne contient pas de texte brut extractible directement dans la modale. Utilisez <strong>Télécharger</strong> pour l'ouvrir dans votre lecteur dédié.
          </div>
        `;
      }
    } else {
      corpsHtml = `
        <div class="doc-lecteur-zone">
          <strong>Format ${echap((ext || 'inconnu').replace('.', '').toUpperCase())} :</strong> ce format de livre s'ouvre dans votre lecteur dédié après téléchargement.
        </div>
      `;
    }

    const htmlModale = `
      <div>
        ${corpsHtml}
        <div class="doc-modal-footer">
          <a href="${urlBlob}" download="${echap(nomFichier)}" class="doc-btn-secondaire" style="text-decoration:none;">⬇ Télécharger</a>
          <button type="button" class="doc-btn-primaire" id="doc-btn-fermer-lecture">Fermer</button>
        </div>
      </div>
    `;

    FenetreModale.ouvrir(`Lecture : ${nomFichier}`, htmlModale, () => {
      let taillePolice = 1.02;
      const zoneTexte = document.getElementById("doc-zone-lecture-texte-2");
      document.getElementById("doc-zoom-moins-2")?.addEventListener('click', () => {
        taillePolice = Math.max(0.8, Number((taillePolice - 0.1).toFixed(2)));
        if (zoneTexte) zoneTexte.style.fontSize = `${taillePolice}rem`;
      });
      document.getElementById("doc-zoom-plus-2")?.addEventListener('click', () => {
        taillePolice = Math.min(1.6, Number((taillePolice + 0.1).toFixed(2)));
        if (zoneTexte) zoneTexte.style.fontSize = `${taillePolice}rem`;
      });
      document.getElementById('doc-btn-fermer-lecture')?.addEventListener('click', () => {
        FenetreModale.fermer();
        URL.revokeObjectURL(urlBlob);
      });
    });
  }

  async function executerActionDocument(action, idDoc, conteneur, nomDoc = 'document') {
    if (!idDoc) return;

    if (action === 'menu') {
      menuOuvertId = (menuOuvertId === idDoc) ? null : idDoc;
      const q = (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function')
        ? BarreSuperieure.obtenirRecherche()
        : '';
      dessinerTableau(conteneur, q);
      return;
    }

    menuOuvertId = null;
    const rechercheActuelle = (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function')
      ? BarreSuperieure.obtenirRecherche()
      : '';

    try {
      if (action === 'lire') {
        await lireDocument(idDoc, nomDoc);
        return;
      }
      if (action === 'apercu') {
        await recupererDocument(idDoc, nomDoc, true);
        return;
      }
      if (action === 'telecharger') {
        await recupererDocument(idDoc, nomDoc, false);
        return;
      }
      if (action === 'valider') {
        await ApiClient.requete(`/documents/${idDoc}/statut`, {
          methode: 'PATCH',
          corps: { statut: 'valide' }
        });
        Alertes.afficher('Document validé.', 'succes');
      } else if (action === 'refuser') {
        const motif = window.prompt('Motif du rejet (optionnel) :') ?? '';
        await ApiClient.requete(`/documents/${idDoc}/statut`, {
          methode: 'PATCH',
          corps: { statut: 'refuse', description: motif.trim() || undefined }
        });
        Alertes.afficher('Document marqué comme rejeté.', 'avertissement');
      } else if (action === 'supprimer') {
        const ok = window.confirm('Supprimer définitivement ce document ?');
        if (!ok) {
          dessinerTableau(conteneur, rechercheActuelle);
          return;
        }
        await ApiClient.requete(`/documents/${idDoc}`, { methode: 'DELETE' });
        Alertes.afficher('Document supprimé.', 'succes');
      }

      await chargerDocuments();
      dessinerTableau(conteneur, rechercheActuelle);
    } catch (err) {
      Alertes.afficher(err?.message || "Impossible d'effectuer cette action.", 'erreur');
      dessinerTableau(conteneur, rechercheActuelle);
    }
  }

  function rendreStructure(conteneur) {
    injecterStyles();
    conteneur.innerHTML = `
      <div class="doc-page-wrap">
        <div class="doc-hero">
          <div class="doc-hero-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>
          </div>
          <div>
            <h1 class="doc-hero-titre">${tDocZone('titre_page')}</h1>
            <p class="doc-hero-sous-titre">${tDocZone('sous_titre_page')}</p>
          </div>
        </div>

        <div class="doc-stats-grid">
          <div class="doc-stat-card bleu">
            <div class="doc-stat-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div>
              <div class="doc-stat-chiffre" id="doc-stat-total">0</div>
              <div class="doc-stat-libelle">${tDocZone('stat_total')}</div>
            </div>
          </div>

          <div class="doc-stat-card vert">
            <div class="doc-stat-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div>
              <div class="doc-stat-chiffre" id="doc-stat-valides">0</div>
              <div class="doc-stat-libelle">${tDocZone('stat_valides')}</div>
            </div>
          </div>

          <div class="doc-stat-card ambre">
            <div class="doc-stat-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg>
            </div>
            <div>
              <div class="doc-stat-chiffre" id="doc-stat-attente">0</div>
              <div class="doc-stat-libelle">${tDocZone('stat_attente')}</div>
            </div>
          </div>

          <div class="doc-stat-card rouge">
            <div class="doc-stat-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </div>
            <div>
              <div class="doc-stat-chiffre" id="doc-stat-rejetes">0</div>
              <div class="doc-stat-libelle">${tDocZone('stat_rejetes')}</div>
            </div>
          </div>
        </div>

        <div class="doc-card">
          <div class="doc-card-header">
            <div class="doc-card-title-wrap">
              <span style="color:#1d6ef2;">☰</span>
              <h2 class="doc-card-title">${tDocZone('titre_mes_documents')}</h2>
            </div>
            <button type="button" class="doc-btn-primaire" id="btn-ajouter-doc">${tDocZone('btn_ajouter_doc')}</button>
          </div>
          <div id="zone-tableau-documents"></div>
        </div>

        <div class="doc-info-banner">
          <div class="doc-info-left">
            <div class="doc-info-badge">i</div>
            <div>
              <div class="doc-info-titre">Bon à savoir</div>
              <div class="doc-info-texte">Vos documents seront vérifiés et validés par l'administration dans le cadre de votre demande.</div>
            </div>
          </div>
          <div class="doc-info-deco">📁</div>
        </div>
      </div>
    `;
  }

  async function initialiser(conteneur = document.getElementById('contenu-principal') || document.body) {
    conteneurCourant = conteneur;
    menuOuvertId = null;
    rendreStructure(conteneur);
    await chargerDocuments();

    const rechercheInitiale = (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function')
      ? BarreSuperieure.obtenirRecherche()
      : '';

    dessinerTableau(conteneur, rechercheInitiale);

    if (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.lierRecherche === 'function') {
      BarreSuperieure.lierRecherche((q) => dessinerTableau(conteneur, q));
    }

    conteneur.querySelector('#btn-ajouter-doc')?.addEventListener('click', () => {
      ouvrirModaleDepot(conteneur);
    });

    conteneur.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action-doc]');
      if (!btn) {
        if (menuOuvertId !== null) {
          menuOuvertId = null;
          const q = (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function')
            ? BarreSuperieure.obtenirRecherche()
            : '';
          dessinerTableau(conteneur, q);
        }
        return;
      }
      const action = btn.dataset.actionDoc;
      const idDoc = Number(btn.dataset.idDoc);
      const nomDoc = btn.dataset.nomDoc || 'document';
      await executerActionDocument(action, idDoc, conteneur, nomDoc);
    });
  }

  return {
    initialiser,
    rafraichir: async () => {
      if (!conteneurCourant) return;
      await chargerDocuments();
      const q = (typeof BarreSuperieure !== 'undefined' && typeof BarreSuperieure.obtenirRecherche === 'function')
        ? BarreSuperieure.obtenirRecherche()
        : '';
      dessinerTableau(conteneurCourant, q);
    }
  };
})();
