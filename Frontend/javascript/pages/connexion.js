const PageConnexion = (() => {
  const CIBLE_DASHBOARD = '/pages/tableau_de_bord.html';
  let enCours = false;

  function afficherMessage(zone, texte, type = 'erreur') {
    if (!zone) return;
    zone.textContent = texte || '';
    zone.classList.remove('hidden');
    zone.style.display = 'block';
    zone.style.padding = '10px 12px';
    zone.style.margin = '10px 0';
    zone.style.borderRadius = '8px';
    zone.style.fontSize = '0.9rem';
    zone.style.lineHeight = '1.4';
    zone.style.whiteSpace = 'pre-line';

    if (type === 'succes') {
      zone.style.background = '#ecfdf5';
      zone.style.color = '#065f46';
      zone.style.border = '1px solid #a7f3d0';
    } else if (type === 'info') {
      zone.style.background = '#eff6ff';
      zone.style.color = '#1e40af';
      zone.style.border = '1px solid #bfdbfe';
    } else {
      zone.style.background = '#fef2f2';
      zone.style.color = '#991b1b';
      zone.style.border = '1px solid #fecaca';
    }
  }

  function cacherMessage(zone) {
    if (!zone) return;
    zone.textContent = '';
    zone.classList.add('hidden');
    zone.style.display = 'none';
  }

  function ajouterBoutonOeil(champMdp) {
    if (!champMdp || document.getElementById('btn-oeil-mdp')) return;
    const parent = champMdp.parentElement;
    if (!parent) return;

    const boite = document.createElement('div');
    boite.style.position = 'relative';
    boite.style.display = 'flex';
    boite.style.alignItems = 'center';
    boite.style.width = '100%';

    parent.insertBefore(boite, champMdp);
    boite.appendChild(champMdp);

    champMdp.style.width = '100%';
    champMdp.style.paddingRight = '44px';
    champMdp.style.boxSizing = 'border-box';

    const btnOeil = document.createElement('button');
    btnOeil.type = 'button';
    btnOeil.id = 'btn-oeil-mdp';
    btnOeil.textContent = '👁';
    btnOeil.title = 'Afficher le mot de passe';
    btnOeil.style.position = 'absolute';
    btnOeil.style.right = '10px';
    btnOeil.style.top = '50%';
    btnOeil.style.transform = 'translateY(-50%)';
    btnOeil.style.background = 'none';
    btnOeil.style.border = 'none';
    btnOeil.style.cursor = 'pointer';
    btnOeil.style.fontSize = '1.1rem';
    btnOeil.style.padding = '4px';

    btnOeil.addEventListener('click', (ev) => {
      ev.preventDefault();
      const estCache = champMdp.type === 'password';
      champMdp.type = estCache ? 'text' : 'password';
      btnOeil.textContent = estCache ? '🙈' : '👁';
      btnOeil.title = estCache ? 'Masquer le mot de passe' : 'Afficher le mot de passe';
    });

    boite.appendChild(btnOeil);
  }

  function initialiser() {
    const form = document.getElementById('formulaire-connexion');
    const champEmail = document.getElementById('email-connexion');
    const champMdp = document.getElementById('mot-de-passe-connexion');
    const zoneErr = document.getElementById('erreur-connexion');
    const btnSubmit = document.getElementById('bouton-connexion');

    if (!form || !champEmail || !champMdp || !btnSubmit) return;
    if (form.dataset.initialise === 'oui') return;
    form.dataset.initialise = 'oui';

    ajouterBoutonOeil(champMdp);

    try {
      if (typeof ThemeService !== 'undefined' && typeof ThemeService.appliquer === 'function') {
        ThemeService.appliquer();
      }
    } catch (_) {}

    try {
      if (typeof Trads !== 'undefined') {
        const lang = localStorage.getItem('langue');
        if (lang && typeof Trads.definirLangue === 'function') {
          Trads.definirLangue(lang);
        }
        if (typeof Trads.appliquerTraductionsDom === 'function') {
          Trads.appliquerTraductionsDom();
        } else if (typeof Trads.appliquerDom === 'function') {
          Trads.appliquerDom(document.body);
        }
      }
    } catch (_) {}

    document.querySelectorAll('[data-email]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        champEmail.value = (btn.getAttribute('data-email') || '').trim();
        champMdp.value = 'Test@1234';
        cacherMessage(zoneErr);
      });
    });

    champEmail.addEventListener('input', () => cacherMessage(zoneErr));
    champMdp.addEventListener('input', () => cacherMessage(zoneErr));

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (enCours) return;

      const email = (champEmail.value || '').trim();
      const motDePasse = champMdp.value || '';

      if (!email || !motDePasse) {
        afficherMessage(zoneErr, 'Veuillez saisir votre adresse e-mail et votre mot de passe.', 'erreur');
        return;
      }

      enCours = true;
      const labelInitial = btnSubmit.textContent;
      btnSubmit.disabled = true;
      btnSubmit.textContent = 'Connexion...';
      afficherMessage(zoneErr, 'Connexion au serveur en cours...', 'info');

      try {
        await AuthService.connecter(email, motDePasse);
        afficherMessage(zoneErr, 'Connexion réussie ! Redirection vers le tableau de bord...', 'succes');
        window.location.assign(CIBLE_DASHBOARD);
      } catch (err) {
        const msg = err?.message || 'Erreur lors de la connexion.';
        afficherMessage(zoneErr, msg, 'erreur');
      } finally {
        enCours = false;
        btnSubmit.disabled = false;
        btnSubmit.textContent = labelInitial;
      }
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialiser);
  } else {
    initialiser();
  }

  return { initialiser };
})();
