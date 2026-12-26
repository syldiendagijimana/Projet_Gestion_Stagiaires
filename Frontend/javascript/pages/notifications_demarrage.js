window.addEventListener("load", async () => {
  const conteneur = document.getElementById("contenu-principal");
  try {
    if (window.PageHote && typeof window.PageHote.demarrerPage === "function") {
      await window.PageHote.demarrerPage("notifications");
    }
    if (conteneur && !conteneur.querySelector(".notif-page-wrap") && window.PageNotifications && typeof window.PageNotifications.initialiser === "function") {
      await window.PageNotifications.initialiser(conteneur);
    }
  } catch (err) {
    console.error("[notifications_demarrage] Erreur:", err);
  }
});
