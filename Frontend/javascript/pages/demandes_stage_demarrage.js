document.addEventListener('DOMContentLoaded', async () => {
  if (typeof PageHote !== 'undefined' && typeof PageHote.demarrerPage === 'function') {
    await PageHote.demarrerPage('demandes_stage');
  } else if (typeof PageDemandesStage !== 'undefined' && typeof PageDemandesStage.initialiser === 'function') {
    await PageDemandesStage.initialiser(document.getElementById('contenu-principal'));
  }
});

window.addEventListener('changement-langue', () => {
  if (typeof PageDemandesStage !== 'undefined' && typeof PageDemandesStage.rendre === 'function') {
    PageDemandesStage.rendre();
  }
});
