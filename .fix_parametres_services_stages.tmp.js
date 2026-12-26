const fs = require("fs");
const { execFileSync } = require("child_process");

// 1. Corriger le filet de sécurité dans amorcage_pages.js
const amorcagePath = "Frontend/javascript/noyau/amorcage_pages.js";
if (fs.existsSync(amorcagePath)) {
  let txt = fs.readFileSync(amorcagePath, "utf8");
  txt = txt.replace(/\n\/\/ Filet de sécurité anti-zone-vide[\s\S]*$/m, "");

  const filetCorrige = `
// Filet de sécurité anti-zone-vide uniquement si contenu-principal est vide après démarrage complet
(function () {
  if (window.__secoursZoneVideV3) return;
  window.__secoursZoneVideV3 = true;

  function afficherErreurZone(zone, msg) {
    if (!zone) return;
    zone.innerHTML = '<div style="padding:20px;margin:16px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13.5px;">' +
      '<strong>Erreur de chargement :</strong> ' + String(msg || 'Erreur inconnue').replace(/</g, '&lt;') +
      '</div>';
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      const zone = document.getElementById("contenu-principal");
      if (!zone) return;
      if (zone.innerHTML && zone.innerHTML.trim().length > 30) return;

      const nomPage = (window.location.pathname.split("/").pop() || "").replace(/\\.html$/i, "");
      if (!nomPage || nomPage === "login" || nomPage === "inscription") return;

      const carte = {
        services: window.PageServices,
        stages: window.PageStages,
        notifications: window.PageNotifications,
        historique: window.PageHistorique,
        parametres: window.PageParametres
      };
      const mod = carte[nomPage];
      if (mod && typeof mod.initialiser === "function" && !mod.__enCoursInit) {
        mod.__enCoursInit = true;
        Promise.resolve(mod.initialiser(zone))
          .catch(function (err) {
            afficherErreurZone(zone, err && err.message ? err.message : err);
          })
          .finally(function () {
            mod.__enCoursInit = false;
          });
      }
    }, 1200);
  });
})();
`;

  fs.writeFileSync(amorcagePath, txt.trimEnd() + "\n" + filetCorrige, "utf8");
  execFileSync(process.execPath, ["--check", amorcagePath], { stdio: "inherit" });
  console.log("[OK] amorcage_pages.js mis à jour (délai 1200ms, sans faux positif).");
}

// 2. S'assurer que PageParametres.initialiser accepte un élément DOM comme conteneur
const paramPath = "Frontend/javascript/pages/parametres.js";
if (fs.existsSync(paramPath)) {
  let pTxt = fs.readFileSync(paramPath, "utf8");
  if (!pTxt.includes("__conteneurParametres")) {
    pTxt = pTxt.replace(
      /async function initialiser\(([^)]*)\)\s*\{/,
      `async function initialiser(arg1 = false) {
    // __conteneurParametres
    const silencieux = typeof arg1 === "boolean" ? arg1 : false;
    const conteneurCible = (arg1 && typeof arg1 === "object" && arg1.nodeType === 1)
      ? arg1
      : (document.getElementById("contenu-principal") || document.body);`
    );
    fs.writeFileSync(paramPath, pTxt, "utf8");
    execFileSync(process.execPath, ["--check", paramPath], { stdio: "inherit" });
    console.log("[OK] PageParametres.initialiser sécurisé pour accepter un conteneur DOM.");
  }
}
