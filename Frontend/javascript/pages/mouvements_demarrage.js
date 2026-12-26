document.addEventListener("DOMContentLoaded", async () => {
  if (window.PageHote && typeof window.PageHote.demarrerPage === "function") {
    await window.PageHote.demarrerPage("mouvements");
  } else if (window.PageMouvements && typeof window.PageMouvements.initialiser === "function") {
    await window.PageMouvements.initialiser(document.getElementById("contenu-principal"));
  }
});
