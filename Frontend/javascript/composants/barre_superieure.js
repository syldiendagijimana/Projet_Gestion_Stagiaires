const BarreSuperieure = (() => {
  function mettreAJourTitre(cleTraduction, sousTitre = '') {
    const titreEl = document.getElementById('titre-page');
    const sousTitreEl = document.getElementById('sous-titre-page');
    if (titreEl) titreEl.textContent = Trads.t(cleTraduction);
    if (sousTitreEl) sousTitreEl.textContent = sousTitre;
  }

  function obtenirRecherche() {
    return document.getElementById('recherche-globale')?.value || '';
  }

  function lierRecherche(callback) {
    const input = document.getElementById('recherche-globale');
    if (!input) return;
    input.oninput = (e) => {
      if (typeof callback === 'function') callback(e.target.value);
    };
  }

  return { mettreAJourTitre, obtenirRecherche, lierRecherche };
})();

if (typeof window !== "undefined") {
  window.addEventListener("notifications:mise-a-jour", (ev) => {
    const count = ev && ev.detail && typeof ev.detail.nonLues === "number" ? ev.detail.nonLues : null;
    if (count === null) return;
    document.querySelectorAll("#compteur-notifications, .badge-notifications, [data-badge-notifications]").forEach((el) => {
      el.textContent = String(count);
      el.style.display = count > 0 ? "" : "none";
    });
  });
}
