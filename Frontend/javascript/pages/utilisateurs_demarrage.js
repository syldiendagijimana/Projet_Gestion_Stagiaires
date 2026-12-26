document.addEventListener('DOMContentLoaded', async () => {
  if (typeof PageHote !== 'undefined' && typeof PageHote.demarrerPage === 'function') {
    await PageHote.demarrerPage('utilisateurs');
  } else if (typeof PageUtilisateurs !== 'undefined' && typeof PageUtilisateurs.initialiser === 'function') {
    await PageUtilisateurs.initialiser(document.getElementById('contenu-principal'));
  }
});

window.addEventListener('changement-langue', () => {
  if (typeof PageUtilisateurs !== 'undefined') {
    if (typeof PageUtilisateurs.rendre === 'function') PageUtilisateurs.rendre();
    else if (typeof PageUtilisateurs.rafraichir === 'function') PageUtilisateurs.rafraichir();
  }
});
