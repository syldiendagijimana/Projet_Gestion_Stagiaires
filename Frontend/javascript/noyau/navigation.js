const Navigation = (() => {
  const conteneurPrincipal = () => document.getElementById('contenu-principal') || document.body;
  const menuNavigation = () => document.getElementById('menu-navigation');
  const titrePage = () => document.getElementById('titre-page');
  const infosUtilisateur = () => document.getElementById('infos-utilisateur');
  const roleUtilisateur = () => document.getElementById('role-utilisateur');
  const compteurNotifications = () => document.getElementById('compteur-notifications');

  const ROUTES = [
    { id: 'tableau_de_bord', cle: 'tableau_de_bord', module: () => typeof PageTableauDeBord !== 'undefined' ? PageTableauDeBord : null },
    { id: 'affectations', cle: 'affectations', module: () => typeof PageAffectations !== 'undefined' ? PageAffectations : null },
    { id: 'mouvements', cle: 'mouvements', module: () => typeof PageMouvements !== 'undefined' ? PageMouvements : null },
    { id: 'activites', cle: 'activites', module: () => typeof PageActivites !== 'undefined' ? PageActivites : null },
    { id: 'presences', cle: 'presences', module: () => typeof PagePresences !== 'undefined' ? PagePresences : null },
    { id: 'evaluations', cle: 'evaluations', module: () => typeof PageEvaluations !== 'undefined' ? PageEvaluations : null },
    { id: 'notifications', cle: 'notifications', module: () => typeof PageNotifications !== 'undefined' ? PageNotifications : null },
    { id: 'historique', cle: 'historique', module: () => typeof PageHistorique !== 'undefined' ? PageHistorique : null, roles: ['admin', 'directeur'] },
    { id: 'parametres', cle: 'parametres', module: () => typeof PageParametres !== 'undefined' ? PageParametres : null }
  ];

  let routeCourante = 'tableau_de_bord';

  async function rafraichirNotifications() {
    try {
      const donnees = await ApiClient.requete('/notifications');
      if (compteurNotifications()) {
        compteurNotifications().textContent = donnees?.non_lues ?? 0;
      }
    } catch (_) {
      if (compteurNotifications()) compteurNotifications().textContent = '0';
    }
  }

  function rendreMenu() {
    const nav = menuNavigation();
    if (!nav) return;
    const role = AuthService.obtenirUtilisateur()?.role;
    const visibles = ROUTES.filter((r) => !r.roles || (role && r.roles.includes(role)));
    nav.innerHTML = visibles.map((r) => `
      <button type="button" class="bouton-nav ${r.id === routeCourante ? 'actif' : ''}" data-route="${r.id}">
        ${Trads.t(r.cle)}
      </button>
    `).join('');
  }

  async function naviguerVers(idRoute) {
    routeCourante = idRoute;
    rendreMenu();
    Trads.appliquerTraductionsDom();
    const route = ROUTES.find((r) => r.id === idRoute) || ROUTES[0];
    if (titrePage()) titrePage().textContent = Trads.t(route.cle);

    const mod = route.module();
    const cible = conteneurPrincipal();
    if (mod && typeof mod.initialiser === 'function') {
      await mod.initialiser(cible);
    } else {
      cible.innerHTML = `<div class="carte"><p>${Trads.t(route.cle)}</p></div>`;
    }
    await rafraichirNotifications();
  }

  async function rafraichirLangue() {
    await naviguerVers(routeCourante);
  }

  function attacherEvenements() {
    const nav = menuNavigation();
    if (nav && !nav.dataset.lie) {
      nav.dataset.lie = '1';
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-route]');
        if (btn) naviguerVers(btn.dataset.route);
      });
    }

    const btnNotif = document.getElementById('bouton-notifications');
    if (btnNotif && !btnNotif.dataset.lie) {
      btnNotif.dataset.lie = '1';
      btnNotif.addEventListener('click', () => naviguerVers('notifications'));
    }

    const btnFermerModale = document.getElementById('modale-fermer');
    const backdrop = document.getElementById('modale-backdrop');
    if (btnFermerModale && backdrop && !btnFermerModale.dataset.lie) {
      btnFermerModale.dataset.lie = '1';
      btnFermerModale.addEventListener('click', () => backdrop.classList.add('hidden'));
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    }
  }

  async function demarrer() {
    const user = AuthService.obtenirUtilisateur();
    if (!user) return;
    if (infosUtilisateur()) infosUtilisateur().textContent = `${user.prenom} ${user.nom}`;
    if (roleUtilisateur()) roleUtilisateur().textContent = user.role;
    attacherEvenements();
    await naviguerVers('tableau_de_bord');
  }

  return { demarrer, naviguerVers, rafraichirNotifications, rafraichirLangue };
})();

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof ThemeService !== 'undefined') ThemeService.appliquer();
  if (typeof Trads !== 'undefined') Trads.appliquerTraductionsDom();

  document.getElementById('bouton-theme')?.addEventListener('click', () => {
    if (typeof ThemeService !== 'undefined') ThemeService.basculerMode();
  });

  document.getElementById('bouton-couleur')?.addEventListener('click', () => {
    if (typeof ThemeService !== 'undefined') ThemeService.couleurSuivante();
  });

  document.getElementById('bouton-langue')?.addEventListener('click', async () => {
    if (typeof Trads !== 'undefined') {
      Trads.definirLangue(Trads.langueSuivante());
      if (typeof Navigation !== 'undefined' && AuthService.obtenirUtilisateur()) {
        await Navigation.rafraichirLangue();
      }
    }
  });

  if (typeof PageConnexion !== 'undefined' && PageConnexion.initialiser) {
    PageConnexion.initialiser();
  }
  const profil = await AuthService.chargerProfil();
  if (profil) {
    const vueConnexion = document.getElementById('vue-connexion');
    const appShell = document.getElementById('app-shell');
    if (vueConnexion) vueConnexion.classList.add('hidden');
    if (appShell) appShell.classList.remove('hidden');
    await Navigation.demarrer();
  }
});
