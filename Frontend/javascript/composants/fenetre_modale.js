const FenetreModale = (() => {
  let ecouteursInitialises = false;

  function fermer() {
    const backdrop = document.getElementById('modale-backdrop');
    const corpsEl = document.getElementById('modale-corps');
    if (backdrop) {
      backdrop.classList.add('hidden');
      backdrop.style.display = 'none';
    }
    if (corpsEl) corpsEl.innerHTML = '';
  }

  function initialiserEcouteurs() {
    if (ecouteursInitialises) return;
    ecouteursInitialises = true;

    document.addEventListener('click', (e) => {
      const backdrop = document.getElementById('modale-backdrop');
      if (!backdrop || backdrop.classList.contains('hidden')) return;

      if (e.target === backdrop) {
        fermer();
        return;
      }

      const boutonFermer = e.target.closest(
        '#modale-fermer, #fermer-modale, .modale-fermer, .btn-fermer-modale, [data-fermer-modale], [aria-label="Fermer"]'
      );
      if (boutonFermer && backdrop.contains(boutonFermer)) {
        e.preventDefault();
        fermer();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const backdrop = document.getElementById('modale-backdrop');
      if (backdrop && !backdrop.classList.contains('hidden')) {
        fermer();
      }
    });
  }

  function ouvrir(titre, htmlCorps, onApresOuverture = null) {
    initialiserEcouteurs();
    const backdrop = document.getElementById('modale-backdrop');
    const titreEl = document.getElementById('modale-titre');
    const corpsEl = document.getElementById('modale-corps');
    if (!backdrop || !corpsEl) return;

    if (titreEl) titreEl.textContent = titre;
    corpsEl.innerHTML = htmlCorps;
    backdrop.classList.remove('hidden');
    backdrop.style.display = 'flex';

    if (typeof onApresOuverture === 'function') {
      onApresOuverture(corpsEl);
    }
  }

  return { ouvrir, fermer };
})();
