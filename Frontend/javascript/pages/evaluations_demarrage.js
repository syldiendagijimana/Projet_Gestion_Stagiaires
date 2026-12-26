document.addEventListener("DOMContentLoaded", async () => {
  if (typeof PageHote !== "undefined" && typeof PageHote.demarrerPage === "function") {
    await PageHote.demarrerPage("evaluations");
  }
});
