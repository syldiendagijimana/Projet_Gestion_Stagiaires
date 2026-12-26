const Alertes = (() => {
  let minuteur = null;

  function afficher(message, type = 'info', dureeMs = 4500) {
    const bande = document.getElementById('bandeau-alerte');
    if (!bande) return;
    clearTimeout(minuteur);
    bande.className = `alerte alerte-${type}`;
    bande.textContent = message;
    bande.classList.remove('hidden');

    if (dureeMs > 0) {
      minuteur = setTimeout(() => masquer(), dureeMs);
    }
  }

  function masquer() {
    const bande = document.getElementById('bandeau-alerte');
    if (bande) {
      bande.classList.add('hidden');
      bande.textContent = '';
    }
  }

  return { afficher, masquer };
})();
