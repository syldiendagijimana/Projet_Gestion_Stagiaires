// Pont mon_profil.js -> PageProfil
const PageMonProfil = (() => {
  return {
    initialiser: (zone) => (window.PageProfil ? window.PageProfil.initialiser(zone) : undefined),
    recharger: () => (window.PageProfil ? window.PageProfil.recharger() : undefined)
  };
})();
if (typeof window !== "undefined") {
  window.PageMonProfil = PageMonProfil;
}
