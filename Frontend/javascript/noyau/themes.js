const ThemeService = (() => {
  const CLE_MODE = 'bbs_theme_mode';
  const CLE_COULEUR = 'bbs_theme_couleur';
  const CLE_COULEUR_PERSO = 'bbs_theme_couleur_perso';

  const COULEURS_MODERNES = [
    { id: 'bleu-royal',    nom: 'Bleu royal',    couleur: '#2563EB' },
    { id: 'bleu-nuit',     nom: 'Bleu nuit',     couleur: '#1E293B' },
    { id: 'bleu-ciel',     nom: 'Bleu ciel',     couleur: '#0EA5E9' },
    { id: 'indigo',        nom: 'Indigo',        couleur: '#4F46E5' },
    { id: 'violet',        nom: 'Violet',        couleur: '#7C3AED' },
    { id: 'pourpre',       nom: 'Pourpre',       couleur: '#9333EA' },
    { id: 'turquoise',     nom: 'Turquoise',     couleur: '#14B8A6' },
    { id: 'vert-emeraude', nom: 'Vert émeraude', couleur: '#10B981' },
    { id: 'vert',          nom: 'Vert',          couleur: '#16A34A' },
    { id: 'lime',          nom: 'Lime',          couleur: '#84CC16' },
    { id: 'orange',        nom: 'Orange',        couleur: '#F97316' },
    { id: 'ambre',         nom: 'Ambre',         couleur: '#F59E0B' },
    { id: 'jaune',         nom: 'Jaune',         couleur: '#EAB308' },
    { id: 'rouge',         nom: 'Rouge',         couleur: '#EF4444' },
    { id: 'rose',          nom: 'Rose',          couleur: '#EC4899' },
    { id: 'rose-clair',    nom: 'Rose clair',    couleur: '#F472B6' },
    { id: 'corail',        nom: 'Corail',        couleur: '#FB7185' },
    { id: 'gris',          nom: 'Gris',          couleur: '#64748B' },
    { id: 'gris-fonce',    nom: 'Gris foncé',    couleur: '#334155' },
    { id: 'gris-clair',    nom: 'Gris clair',    couleur: '#F1F5F9' },
    { id: 'blanc',         nom: 'Blanc',         couleur: '#FFFFFF' },
    { id: 'noir',          nom: 'Noir',          couleur: '#0F172A' },
    { id: 'cyan',          nom: 'Cyan',          couleur: '#06B6D4' },
    { id: 'mauve',         nom: 'Mauve',         couleur: '#A855F7' }
  ];

  const COULEURS_STATUTS = {
    accepte:       '#16A34A',
    approuvee:     '#16A34A',
    validee:       '#16A34A',
    en_attente:    '#F59E0B',
    soumise:       '#F59E0B',
    refuse:        '#EF4444',
    refusee:       '#EF4444',
    en_cours:      '#2563EB',
    termine:       '#64748B',
    terminee:      '#64748B',
    en_evaluation: '#7C3AED',
    urgent:        '#F97316',
    information:   '#06B6D4'
  };

  const COULEURS_CARTES_DASHBOARD = {
    total_stagiaires:    '#2563EB',
    demandes_en_attente: '#F59E0B',
    stages_actifs:       '#10B981',
    demandes_refusees:   '#EF4444',
    services:            '#7C3AED',
    encadreurs:          '#0EA5E9',
    presences:           '#14B8A6',
    evaluations:         '#EC4899'
  };

  const listeners = new Set();

  function sAbonner(fn) {
    if (typeof fn === 'function') listeners.add(fn);
  }

  function notifierChangement(etat) {
    listeners.forEach((fn) => {
      try { fn(etat); } catch (_) {}
    });
    window.dispatchEvent(new CustomEvent('bbs:theme-change', { detail: etat }));
  }

  function normaliserHex(hex, fallback = '#2563EB') {
    const brut = String(hex || '').trim();
    const match = brut.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (!match) return fallback;
    let c = match[1].toUpperCase();
    if (c.length === 3) {
      c = c.split('').map((ch) => ch + ch).join('');
    }
    return `#${c}`;
  }

  function obtenirMode() {
    const m = (localStorage.getItem(CLE_MODE) || '').toLowerCase();
    return m === 'sombre' ? 'sombre' : 'clair';
  }

  function obtenirCouleur() {
    const id = (localStorage.getItem(CLE_COULEUR) || 'bleu-royal').toLowerCase();
    if (id === 'personnalise') {
      const perso = normaliserHex(localStorage.getItem(CLE_COULEUR_PERSO) || '#2563EB');
      return { id: 'personnalise', nom: `Personnalisée (${perso})`, couleur: perso };
    }
    return COULEURS_MODERNES.find((c) => c.id === id) || COULEURS_MODERNES[0];
  }

  function hexVersRgb(hex) {
    const propre = normaliserHex(hex).replace('#', '');
    const num = parseInt(propre, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function luminanceRelative({ r, g, b }) {
    const canal = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
  }

  function couleurContraste(hex) {
    return luminanceRelative(hexVersRgb(hex)) > 0.42 ? '#0F172A' : '#FFFFFF';
  }

  function appliquer(mode = obtenirMode(), couleurId = obtenirCouleur().id, hexPerso = null) {
    const modeValide = mode === 'sombre' ? 'sombre' : 'clair';
    let couleurObj;

    if (couleurId === 'personnalise' || hexPerso) {
      const hexValide = normaliserHex(hexPerso || localStorage.getItem(CLE_COULEUR_PERSO) || '#2563EB');
      localStorage.setItem(CLE_COULEUR, 'personnalise');
      localStorage.setItem(CLE_COULEUR_PERSO, hexValide);
      couleurObj = { id: 'personnalise', nom: `Personnalisée (${hexValide})`, couleur: hexValide };
    } else {
      couleurObj = COULEURS_MODERNES.find((c) => c.id === couleurId) || COULEURS_MODERNES[0];
      localStorage.setItem(CLE_COULEUR, couleurObj.id);
    }

    localStorage.setItem(CLE_MODE, modeValide);

    const root = document.documentElement;
    root.setAttribute('data-theme', modeValide);
    root.setAttribute('data-couleur', couleurObj.id);

    const { r, g, b } = hexVersRgb(couleurObj.couleur);
    const contraste = couleurContraste(couleurObj.couleur);

    // Variables globales appliquées à toute l'application
    root.style.setProperty('--primaire', couleurObj.couleur);
    root.style.setProperty('--primaire-rgb', `${r}, ${g}, ${b}`);
    root.style.setProperty('--primaire-doux', `rgba(${r}, ${g}, ${b}, 0.14)`);
    root.style.setProperty('--texte-sur-primaire', contraste);
    root.style.setProperty('--bouton-principal-bg', couleurObj.couleur);
    root.style.setProperty('--bouton-principal-texte', contraste);
    root.style.setProperty('--menu-actif-bg', couleurObj.couleur);
    root.style.setProperty('--menu-actif-texte', contraste);
    root.style.setProperty('--lien-couleur', couleurObj.couleur);
    root.style.setProperty('--accent-couleur', couleurObj.couleur);
    root.style.setProperty('--sidebar-bg', modeValide === 'sombre' ? '#0F172A' : '#1E293B');

    const btnTheme = document.getElementById('bouton-theme');
    if (btnTheme) {
      btnTheme.innerHTML = modeValide === 'sombre'
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
    }

    const inputCouleur = document.getElementById('selecteur-couleur-libre');
    if (inputCouleur && inputCouleur.value.toUpperCase() !== couleurObj.couleur.toUpperCase()) {
      inputCouleur.value = couleurObj.couleur;
    }

    const etat = { mode: modeValide, couleur: couleurObj };
    notifierChangement(etat);
    return etat;
  }

  function appliquerCouleurHex(hex) {
    return appliquer(obtenirMode(), 'personnalise', hex);
  }

  function basculerMode() {
    const suivant = obtenirMode() === 'clair' ? 'sombre' : 'clair';
    return appliquer(suivant, obtenirCouleur().id);
  }

  function couleurSuivante() {
    const actuelle = obtenirCouleur();
    const idx = COULEURS_MODERNES.findIndex((c) => c.id === actuelle.id);
    const suivante = COULEURS_MODERNES[(idx + 1) % COULEURS_MODERNES.length];
    return appliquer(obtenirMode(), suivante.id);
  }

  return {
    COULEURS_MODERNES,
    COULEURS_STATUTS,
    COULEURS_CARTES_DASHBOARD,
    obtenirMode,
    obtenirCouleur,
    appliquer,
    appliquerCouleurHex,
    basculerMode,
    couleurSuivante,
    sAbonner
  };
})();