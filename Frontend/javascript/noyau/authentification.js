const AuthService = (() => {
  const CLE_UTILISATEUR = 'bbs_utilisateur';
  let utilisateurCourant = null;

  function lireCacheUtilisateur() {
    try {
      const brut = localStorage.getItem(CLE_UTILISATEUR);
      return brut ? JSON.parse(brut) : null;
    } catch (_) {
      return null;
    }
  }

  function sauverCacheUtilisateur(u) {
    utilisateurCourant = u || null;
    if (utilisateurCourant) {
      localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(utilisateurCourant));
    } else {
      localStorage.removeItem(CLE_UTILISATEUR);
    }
  }

  function obtenirUtilisateur() {
    if (!utilisateurCourant) {
      utilisateurCourant = lireCacheUtilisateur();
    }
    return utilisateurCourant;
  }

  async function connecter(email, motDePasse) {
    sauverCacheUtilisateur(null);
    if (typeof ApiClient !== 'undefined' && typeof ApiClient.definirJeton === 'function') {
      ApiClient.definirJeton(null);
    }
    const donnees = await ApiClient.requete('/auth/login', {
      methode: 'POST',
      corps: { email, mot_de_passe: motDePasse }
    });

    const charge = donnees?.donnees || donnees || {};
    const jeton = charge.jeton || charge.token || charge.accessToken || donnees?.jeton || donnees?.token || '';
    const utilisateur = charge.utilisateur || charge.user || charge.profil || donnees?.utilisateur || null;

    if (!jeton) {
      throw new Error('Réponse de connexion invalide : jeton manquant.');
    }

    ApiClient.definirJeton(jeton);

    if (utilisateur) {
      sauverCacheUtilisateur(utilisateur);
    } else {
      await chargerProfil();
    }

    return obtenirUtilisateur();
  }

    async function chargerProfil() {
    const jeton = ApiClient.obtenirJeton();
    if (!jeton) {
      sauverCacheUtilisateur(null);
      return null;
    }

    try {
      const rep = await ApiClient.requete('/auth/me');
      const profil = rep?.donnees?.utilisateur || rep?.donnees || rep?.utilisateur || rep?.user || rep || null;
      if (profil && (profil.email || profil.role || profil.id_utilisateur)) {
        sauverCacheUtilisateur(profil);
        return profil;
      }
    } catch (err) {
      if (String(err?.message || '').includes('401') || String(err?.message || '').includes('403')) {
        deconnecter();
        return null;
      }
    }

    return obtenirUtilisateur();
  }

  function deconnecter() {
    ApiClient.definirJeton(null);
    sauverCacheUtilisateur(null);
  }

  return { obtenirUtilisateur, connecter, chargerProfil, deconnecter };
})();

