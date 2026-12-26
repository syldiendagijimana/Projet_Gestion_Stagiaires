const fs = require("fs");
const lines = fs.readFileSync("frontend/javascript/pages/demandes_stage.js", "utf8").split(/\r?\n/);

console.log("=== L580-L704 (styles + positionnement dropdown) ===");
for (let i = 579; i < Math.min(lines.length, 704); i++) {
  console.log(`L${i + 1}: ${lines[i]}`);
}

console.log("\n=== Recherche Tableau.rendre ===");
lines.forEach((l, idx) => {
  if (/Tableau\.rendre/i.test(l)) {
    for (let k = Math.max(0, idx - 2); k < Math.min(lines.length, idx + 15); k++) {
      console.log(`L${k + 1}: ${lines[k]}`);
    }
  }
});
