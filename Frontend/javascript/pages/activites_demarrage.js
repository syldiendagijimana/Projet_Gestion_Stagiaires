(() => {
  let lance = false;

  async function demarrerPageActivites() {
    if (lance) return;
    lance = true;

    const conteneur = document.getElementById("contenu-principal");
    if (!conteneur) return;

    if (window.PageActivites && typeof window.PageActivites.initialiser === "function") {
      window.Pages = window.Pages || {};
      window.Pages.activites = window.PageActivites;
    }

    if (window.PageHote && typeof window.PageHote.demarrerPage === "function") {
      try {
        await window.PageHote.demarrerPage("activites");
      } catch (err) {
        console.warn("[activites_demarrage] PageHote.demarrerPage:", err);
      }
    }

    const cible = document.getElementById("contenu-principal");
    if (cible && (!cible.innerHTML || !cible.innerHTML.trim() || !cible.querySelector("#act-zone-tableau"))) {
      if (window.PageActivites && typeof window.PageActivites.initialiser === "function") {
        try {
          await window.PageActivites.initialiser(cible);
        } catch (err) {
          console.error("[activites_demarrage] Erreur initialisation directe:", err);
        }
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrerPageActivites, { once: true });
  } else {
    demarrerPageActivites();
  }
})();
