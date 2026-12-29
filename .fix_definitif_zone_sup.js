const fs = require("fs");
const { execFileSync } = require("child_process");

// 1. Afficher les blocs CSS liés à .barre-superieure et .zone-principale dans fixe_navigation.css
const fixNavPath = "Frontend/styles/fixe_navigation.css";
if (fs.existsSync(fixNavPath)) {
  console.log("=== fixe_navigation.css ===");
  console.log(fs.readFileSync(fixNavPath, "utf8"));
}

// 2. Écrire une règle propre et définitive dans fixe_navigation.css
if (fs.existsSync(fixNavPath)) {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  fs.copyFileSync(fixNavPath, `${fixNavPath}.bak_${stamp}`);

  const cssPropre = `
/* --- Positionnement définitif de la zone supérieure tout en haut --- */
html,
body,
#app-shell,
.app-shell,
.zone-principale {
  margin-top: 0 !important;
  padding-top: 0 !important;
}

.zone-principale {
  display: flex !important;
  flex-direction: column !important;
  justify-content: flex-start !important;
  align-items: stretch !important;
  gap: 0 !important;
  min-height: 100vh !important;
}

header.barre-superieure,
.barre-superieure {
  position: sticky !important;
  top: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 12px !important;
  z-index: 250 !important;
}

#bandeau-alerte.hidden {
  display: none !important;
  height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}
`;

  let navCss = fs.readFileSync(fixNavPath, "utf8");
  navCss = navCss.replace(/\/\* --- Positionnement définitif de la zone supérieure tout en haut --- \*\/[\s\S]*?#bandeau-alerte\.hidden\s*\{[\s\S]*?\}/g, "");
  navCss = navCss.trim() + "\n" + cssPropre.trim() + "\n";
  fs.writeFileSync(fixNavPath, navCss, "utf8");
  console.log("[OK] fixe_navigation.css mis à jour.");
}

// 3. Sécuriser aussi côté JS dans barre_superieure.js pour neutraliser tout décalage dynamique
const topbarJsPath = "Frontend/javascript/composants/barre_superieure.js";
if (fs.existsSync(topbarJsPath)) {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  fs.copyFileSync(topbarJsPath, `${topbarJsPath}.bak_${stamp}`);

  let jsSrc = fs.readFileSync(topbarJsPath, "utf8");
  const blocDefinitif = `
// --- Verrouillage définitif de la position de la barre supérieure en haut ---
if (typeof window !== "undefined") {
  const verrouillerZoneSuperieure = () => {
    const topbar = document.querySelector("header.barre-superieure, .barre-superieure");
    if (!topbar) return;

    const zone = topbar.closest(".zone-principale") || topbar.parentElement;
    if (zone) {
      zone.style.setProperty("margin-top", "0px", "important");
      zone.style.setProperty("padding-top", "0px", "important");

      // Supprimer/réduire tout nœud vide ou élément parasite situé avant .barre-superieure
      let courant = zone.firstElementChild;
      while (courant && courant !== topbar) {
        const suivant = courant.nextElementSibling;
        const texte = (courant.textContent || "").trim();
        const aElementsInteractifs = courant.querySelector("input, select, button, a, h1, h2, h3, h4, table, form, nav, ul, img");
        if (!aElementsInteractifs && texte.length === 0) {
          courant.remove();
        } else {
          courant.style.setProperty("margin-top", "0px", "important");
          courant.style.setProperty("padding-top", "0px", "important");
        }
        courant = suivant;
      }
    }

    topbar.style.setProperty("position", "sticky", "important");
    topbar.style.setProperty("top", "0px", "important");
    topbar.style.setProperty("margin-top", "0px", "important");
    topbar.style.setProperty("z-index", "250", "important");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      verrouillerZoneSuperieure();
      setTimeout(verrouillerZoneSuperieure, 150);
      setTimeout(verrouillerZoneSuperieure, 500);
    });
  } else {
    verrouillerZoneSuperieure();
    setTimeout(verrouillerZoneSuperieure, 150);
    setTimeout(verrouillerZoneSuperieure, 500);
  }
}
`;

  if (!jsSrc.includes("verrouillerZoneSuperieure")) {
    jsSrc = jsSrc + "\n" + blocDefinitif;
    fs.writeFileSync(topbarJsPath, jsSrc, "utf8");
  }
  execFileSync(process.execPath, ["--check", topbarJsPath], { stdio: "inherit" });
  console.log("[OK] barre_superieure.js vérifié et mis à jour.");
}
