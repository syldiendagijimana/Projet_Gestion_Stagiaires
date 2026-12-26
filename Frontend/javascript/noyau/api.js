const ApiClient = (() => {

  let derniereErreurMs = 0;
  function afficherErreurSurEcranApi(message) {
    if (typeof document === "undefined" || !document.body) return;
    const maintenant = Date.now();
    if (maintenant - derniereErreurMs < 1500) return;
    derniereErreurMs = maintenant;

    const texte = String(message || "Erreur de communication avec le serveur.");
    if (typeof window !== "undefined" && typeof window.Alertes?.afficher === "function") {
      try { window.Alertes.afficher(texte, "erreur"); } catch (_) {}
    }

    let boite = document.getElementById("api-erreur-ecran-banniere");
    if (!boite) {
      boite = document.createElement("div");
      boite.id = "api-erreur-ecran-banniere";
      boite.setAttribute("role", "alert");
      boite.style.cssText = [
        "position:fixed",
        "bottom:18px",
        "right:18px",
        "z-index:10000",
        "max-width:440px",
        "padding:12px 14px",
        "border-radius:10px",
        "background:#fef2f2",
        "border:1px solid #fca5a5",
        "color:#991b1b",
        "box-shadow:0 10px 25px rgba(15,23,42,0.18)",
        "font-size:13px",
        "font-weight:600",
        "display:flex",
        "align-items:center",
        "justify-content:space-between",
        "gap:10px"
      ].join(";");

      const spanMsg = document.createElement("span");
      spanMsg.className = "api-err-texte";

      const btnClose = document.createElement("button");
      btnClose.type = "button";
      btnClose.innerHTML = "&times;";
      btnClose.setAttribute("aria-label", "Fermer");
      btnClose.style.cssText = "border:none;background:transparent;color:#991b1b;font-size:18px;line-height:1;cursor:pointer;padding:0 4px;";
      btnClose.addEventListener("click", () => boite.remove());

      boite.appendChild(spanMsg);
      boite.appendChild(btnClose);
      document.body.appendChild(boite);
    }
    const zoneTxt = boite.querySelector(".api-err-texte");
    if (zoneTxt) zoneTxt.textContent = texte;
  }

  const CLE_JETON = 'bbs_jeton';
  const BASE_API = '/api';

  function obtenirJeton() {
    return localStorage.getItem(CLE_JETON) || '';
  }

  function definirJeton(jeton) {
    if (jeton) {
      localStorage.setItem(CLE_JETON, String(jeton));
    } else {
      localStorage.removeItem(CLE_JETON);
    }
  }

  async function requete(chemin, options = {}) {
    const url = chemin.startsWith('http') ? chemin : `${BASE_API}${chemin.startsWith('/') ? '' : '/'}${chemin}`;
    const headers = new Headers(options.headers || {});
    const jeton = obtenirJeton();

    if (jeton) {
      headers.set('Authorization', `Bearer ${jeton}`);
    }

    const config = {
      method: options.methode || options.method || 'GET',
      headers
    };

    if (options.corps !== undefined && options.corps !== null) {
      if (options.estFormData || options.corps instanceof FormData) {
        config.body = options.corps;
      } else {
        headers.set('Content-Type', 'application/json');
        config.body = typeof options.corps === 'string' ? options.corps : JSON.stringify(options.corps);
      }
    }

    let reponse;
    try {
      reponse = await fetch(url, config);
    } catch (_) {
      const msgReseau = "Impossible de joindre le serveur API (connexion refusée). Démarrez le backend sur le port 3000.";
      if (!options.silencieux) afficherErreurSurEcranApi(msgReseau);
      throw new Error(msgReseau);
    }

    const contentType = reponse.headers.get('content-type') || '';
    if (contentType.includes('text/csv') || contentType.includes('application/octet-stream')) {
      if (!reponse.ok) throw new Error(`Erreur export (${reponse.status})`);
      return await reponse.blob();
    }

    let payload = null;
    const texte = await reponse.text();
    if (texte) {
      try {
        payload = JSON.parse(texte);
      } catch (_) {
        payload = { message: texte };
      }
    }

    if (!reponse.ok) {
      const msg = payload?.message || payload?.erreur || payload?.error || `Erreur serveur (${reponse.status})`;
      if (!options.silencieux) afficherErreurSurEcranApi(msg);
      throw new Error(msg);
    }

    return payload;
  }

  return { obtenirJeton, definirJeton, requete };
})();
if (typeof window !== 'undefined') { window.ApiClient = ApiClient; }
