const PageInscription = (() => {
  function initialiser(conteneur = document.getElementById('contenu-principal') || document.body) {
    conteneur.innerHTML = `
      <div class="carte">
        <div class="carte-entete">
          <h3><i class="fas fa-user-plus" style="color:var(--primaire);margin-right:6px;"></i> Inscription nouveau stagiaire</h3>
          <span class="badge-statut badge-info">Étape 1 : Création de compte</span>
        </div>
        <p style="color:var(--texte-secondaire);margin-bottom:14px;">
          Créez votre compte stagiaire pour ensuite soumettre votre demande de stage, déposer vos documents et attendre la validation.
        </p>
        <form id="form-inscription-stagiaire" class="formulaire">
          <div class="grille-2">
            <div class="champ">
              <label for="ins-nom">Nom *</label>
              <input id="ins-nom" name="nom" type="text" required />
            </div>
            <div class="champ">
              <label for="ins-prenom">Prénom *</label>
              <input id="ins-prenom" name="prenom" type="text" required />
            </div>
          </div>
          <div class="grille-2">
            <div class="champ">
              <label for="ins-email">Adresse e-mail *</label>
              <input id="ins-email" name="email" type="email" required />
            </div>
            <div class="champ">
              <label for="ins-telephone">Téléphone</label>
              <input id="ins-telephone" name="telephone" type="tel" />
            </div>
          </div>
          <div class="champ">
            <label for="ins-mdp">Mot de passe *</label>
            <input id="ins-mdp" name="mot_de_passe" type="password" minlength="6" required />
          </div>
          <button type="submit" class="bouton primaire pleine-largeur">Créer mon compte et passer à la demande de stage</button>
        </form>
      </div>
    `;

    const form = conteneur.querySelector('#form-inscription-stagiaire');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const corps = {
          nom: document.getElementById('ins-nom').value.trim(),
          prenom: document.getElementById('ins-prenom').value.trim(),
          email: document.getElementById('ins-email').value.trim(),
          telephone: document.getElementById('ins-telephone').value.trim(),
          mot_de_passe: document.getElementById('ins-mdp').value,
          role: 'stagiaire'
        };

        await ApiClient.requete('/auth/register', { methode: 'POST', corps }).catch(async () => {
          return await ApiClient.requete('/utilisateurs', { methode: 'POST', corps });
        });

        await AuthService.connecter(corps.email, corps.mot_de_passe).catch(() => null);
        Alertes.afficher('Compte créé ! Vous pouvez maintenant soumettre votre demande de stage et vos documents.', 'succes');
        window.location.href = '/pages/demandes_stage.html';
      } catch (err) {
        Alertes.afficher(err?.message || 'Erreur lors de l’inscription en base de données.', 'erreur');
      }
    });
  }

  return { initialiser };
})();