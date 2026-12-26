(function () {
  let enCours = false;

  async function monterAffectations() {
    if (enCours) return;
    enCours = true;
    try {
      const zone = document.getElementById("contenu-principal");
      if (!zone) {
        console.warn("[Affectations] #contenu-principal introuvable dans le DOM.");
        return;
      }

      zone.classList.remove("hidden");
      zone.style.setProperty("display", "block", "important");
      zone.style.setProperty("visibility", "visible", "important");
      zone.style.setProperty("opacity", "1", "important");
      zone.style.setProperty("min-height", "520px", "important");
      zone.style.setProperty("background-color", "#f8fafc", "important");

      if (window.PageHote && typeof window.PageHote.demarrerPage === "function") {
        try {
          await window.PageHote.demarrerPage("affectations");
        } catch (errHote) {
          console.error("[Affectations] Erreur PageHote.demarrerPage:", errHote);
        }
      }

      const cible = document.getElementById("contenu-principal");
      const estVideOuErreur = !cible || !cible.innerHTML.trim() || cible.textContent.includes("introuvable");

      if (estVideOuErreur && window.PageAffectations && typeof window.PageAffectations.initialiser === "function") {
        await window.PageAffectations.initialiser(cible);
      }
    } catch (err) {
      console.error("[Affectations] Erreur critique montage:", err);
    } finally {
      enCours = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      monterAffectations();
    });
  } else {
    monterAffectations();
  }

  window.addEventListener("load", () => {
    const cible = document.getElementById("contenu-principal");
    if (cible && (!cible.innerHTML.trim() || cible.textContent.includes("introuvable"))) {
      enCours = false;
      monterAffectations();
    }
  });
})();
