(() => {
  function initToggleMotDePasse() {
    const btn = document.getElementById('toggle-mdp-moderne');
    const champ = document.getElementById('mot-de-passe-connexion');
    const ouvert = document.getElementById('icone-oeil-ouvert');
    const ferme = document.getElementById('icone-oeil-ferme');
    if (!btn || !champ || btn.dataset.lie === '1') return;
    btn.dataset.lie = '1';

    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      const visible = champ.type === 'text';
      champ.type = visible ? 'password' : 'text';
      if (ouvert) ouvert.classList.toggle('hidden', !visible);
      if (ferme) ferme.classList.toggle('hidden', visible);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToggleMotDePasse);
  } else {
    initToggleMotDePasse();
  }
})();
