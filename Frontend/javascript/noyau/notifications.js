const NotifService = (() => {

  let derniereListeNotifs = [];

  function estConnecte() {
    return Boolean(
      localStorage.getItem("token") ||
      localStorage.getItem("access_token") ||
      sessionStorage.getItem("token") ||
      document.cookie.includes("token=")
    );
  }

  function echapHtml(v) {
    return String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formaterDateCourte(d) {
    if (!d) return "";
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return String(d);
    return dt.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }

  function assurerPopover() {
    let pop = document.getElementById("notif-global-popover");
    if (pop) return pop;
    pop = document.createElement("div");
    pop.id = "notif-global-popover";
    pop.style.cssText = [
      "display:none",
      "position:fixed",
      "top:62px",
      "right:20px",
      "width:370px",
      "max-width:calc(100vw - 24px)",
      "max-height:460px",
      "background:#ffffff",
      "border:1px solid #e2e8f0",
      "border-radius:12px",
      "box-shadow:0 16px 40px rgba(15,23,42,0.18)",
      "z-index:2500",
      "overflow:hidden",
      "flex-direction:column"
    ].join(";");
    document.body.appendChild(pop);
    return pop;
  }

  function rendrePopover() {
    const pop = assurerPopover();
    const liste = Array.isArray(derniereListeNotifs) ? derniereListeNotifs.slice(0, 12) : [];
    const nonLues = liste.filter((n) => !Boolean(Number(n?.lu))).length;

    const itemsHtml = liste.length
      ? liste.map((n) => {
          const estLu = Boolean(Number(n?.lu));
          const id = Number(n?.id_notification || 0);
          return `
            <div data-pop-id="${id}" style="padding:10px 14px;border-bottom:1px solid #f1f5f9;background:${estLu ? "#ffffff" : "#f8fbff"};display:flex;gap:10px;align-items:flex-start;">
              <span style="width:8px;height:8px;border-radius:50%;margin-top:6px;flex-shrink:0;background:${estLu ? "transparent" : "#2563eb"};"></span>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;font-weight:${estLu ? "600" : "700"};color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${echapHtml(n.titre || "Notification")}</div>
                <div style="font-size:12px;color:#475569;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${echapHtml(n.message || "")}</div>
                <div style="font-size:11px;color:#94a3b8;margin-top:4px;">${echapHtml(formaterDateCourte(n.date_creation))}</div>
              </div>
              ${!estLu && id ? `<button type="button" data-pop-lu="${id}" title="Marquer comme lu" style="border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:6px;padding:3px 7px;font-size:11px;cursor:pointer;flex-shrink:0;">Lu</button>` : ""}
            </div>
          `;
        }).join("")
      : `<div style="padding:28px 16px;text-align:center;color:#64748b;font-size:13px;">Aucune notification</div>`;

    pop.innerHTML = `
      <div style="padding:12px 14px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#f8fafc;">
        <div style="font-weight:700;font-size:13.5px;color:#0f172a;">Notifications (${nonLues} non lue(s))</div>
        <button type="button" id="notif-pop-tout-lire" style="border:none;background:transparent;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;">Tout lire</button>
      </div>
      <div style="overflow-y:auto;max-height:350px;">${itemsHtml}</div>
      <div style="padding:10px 14px;border-top:1px solid #e2e8f0;background:#f8fafc;text-align:center;">
        <a href="/pages/notifications.html" style="font-size:12.5px;font-weight:600;color:#2563eb;text-decoration:none;">Voir toutes les notifications</a>
      </div>
    `;

    pop.querySelector("#notif-pop-tout-lire")?.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      if (typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
        await ApiClient.requete("/notifications/tout-lire", { methode: "PATCH", corps: {} }).catch(() => null);
      }
      await actualiserCompteur();
      rendrePopover();
    });

    pop.querySelectorAll("[data-pop-lu]").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        const id = Number(btn.getAttribute("data-pop-lu"));
        if (id && typeof ApiClient !== "undefined" && typeof ApiClient.requete === "function") {
          await ApiClient.requete("/notifications/" + id + "/lire", { methode: "PATCH", corps: {} }).catch(() => null);
        }
        await actualiserCompteur();
        rendrePopover();
      });
    });
  }

  function basculerPopover(e) {
    if (!estConnecte()) return;
    const declencheur = e.target.closest("#compteur-notifications, .badge-notifications, [data-badge-notifications], [data-action='notifications'], a[href*='notifications']");
    if (!declencheur) return;
    if (declencheur.tagName === "A" && declencheur.getAttribute("href") && declencheur.getAttribute("href").includes("notifications.html")) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const pop = assurerPopover();
    const estVisible = pop.style.display === "flex";
    if (estVisible) {
      pop.style.display = "none";
    } else {
      actualiserCompteur().then(() => {
        rendrePopover();
        pop.style.display = "flex";
      });
    }
  }

  function installerPopoverCloche() {
    if (window.__notifPopoverInstalle) return;
    window.__notifPopoverInstalle = true;
    document.addEventListener("click", basculerPopover);
    document.addEventListener("click", (e) => {
      const pop = document.getElementById("notif-global-popover");
      if (!pop || pop.style.display !== "flex") return;
      if (!pop.contains(e.target)) {
        pop.style.display = "none";
      }
    });
  }

  let dernierCompte = 0;
  let enCours = false;
  let intervalleId = null;

  function aJetonActif() {
    if (typeof window === "undefined") return false;
    const token =
      (typeof ApiClient !== "undefined" && typeof ApiClient.obtenirJeton === "function" && ApiClient.obtenirJeton()) ||
      localStorage.getItem("bbs_jeton") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("token") ||
      "";
    return Boolean(String(token).trim());
  }

  function extraireListe(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.donnees?.notifications)) return data.donnees.notifications;
    if (Array.isArray(data?.data?.notifications)) return data.data.notifications;
    if (Array.isArray(data?.notifications)) return data.notifications;
    if (Array.isArray(data?.donnees)) return data.donnees;
    return null;
  }

  function obtenirIdUtilisateurActif() {
    try {
      const clesAuth = ["utilisateur", "user", "profil", "auth_user", "currentUser"];
      for (const cle of clesAuth) {
        const raw = localStorage.getItem(cle) || sessionStorage.getItem(cle);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const obj = parsed?.utilisateur || parsed?.user || parsed?.donnees || parsed;
        const id = obj?.id_utilisateur ?? obj?.id ?? obj?.user_id ?? null;
        if (id !== null && id !== undefined && String(id).trim() !== "") return String(id).trim();
      }
    } catch (_) {}
    return null;
  }

  function estNotifNonLue(n) {
    if (!n || typeof n !== "object") return false;
    const val = (n.lu !== undefined) ? n.lu : ((n.est_lu !== undefined) ? n.est_lu : ((n.lue !== undefined) ? n.lue : n.read));
    if (typeof val === "boolean") return !val;
    if (typeof val === "number") return val === 0;
    if (typeof val === "string") {
      const s = val.trim().toLowerCase();
      if (["1", "true", "lu", "lue", "read"].includes(s)) return false;
      if (["0", "false", "", "non_lu", "non_lue", "unread"].includes(s)) return true;
    }
    if (typeof n.statut === "string") {
      const st = n.statut.trim().toLowerCase();
      if (["lu", "lue", "read", "traitee"].includes(st)) return false;
      if (["non_lu", "non_lue", "unread", "nouveau", "nouvelle"].includes(st)) return true;
    }
    return !Boolean(Number(val));
  }

  function extraireNonLues(data, liste) {
    if (Array.isArray(liste)) {
      const userId = obtenirIdUtilisateurActif();
      const base = userId
        ? liste.filter((n) => {
            const cibleId = n?.id_utilisateur ?? n?.utilisateur_id ?? n?.user_id ?? n?.destinataire_id;
            return cibleId === undefined || cibleId === null || String(cibleId).trim() === "" || String(cibleId).trim() === userId;
          })
        : liste;
      return base.filter(estNotifNonLue).length;
    }
    const candidats = [
      data?.non_lues,
      data?.donnees?.non_lues,
      data?.data?.non_lues
    ];
    for (const val of candidats) {
      if (typeof val === "number" && !Number.isNaN(val)) return val;
      if (typeof val === "string" && val.trim() !== "" && !Number.isNaN(Number(val))) return Number(val);
    }
    return dernierCompte;
  }

  function appliquerBadge(count) {
    if (typeof document === "undefined") return;
    const valeur = Math.max(0, Number(count) || 0);
    document.querySelectorAll("#compteur-notifications, .badge-notifications, [data-badge-notifications]").forEach((el) => {
      el.textContent = String(valeur);
      el.style.display = valeur > 0 ? "" : "none";
    });
  }

  async function actualiserCompteur(options = {}) {
    if (!aJetonActif()) {
      return dernierCompte;
    }
    if (enCours) {
      return dernierCompte;
    }
    enCours = true;
    try {
      if (typeof ApiClient === "undefined" || typeof ApiClient.requete !== "function") {
        return dernierCompte;
      }
      const data = await ApiClient.requete("/notifications");
      const liste = extraireListe(data);
      derniereListeNotifs = Array.isArray(liste) ? liste : [];
      const nonLues = extraireNonLues(data, liste);
      const aChange = nonLues !== dernierCompte || Boolean(options.forcerRafraichir);
      dernierCompte = nonLues;
      appliquerBadge(nonLues);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("notifications:mise-a-jour", {
          detail: { nonLues, count: nonLues, notifications: liste || [] }
        }));
        if (aChange) {
          window.dispatchEvent(new CustomEvent("notifications:rafraichir", {
            detail: { nonLues, count: nonLues, notifications: liste || [] }
          }));
        }
      }
      return nonLues;
    } catch (_) {
      return dernierCompte;
    } finally {
      enCours = false;
    }
  }

  function obtenirDernierCompte() {
    return dernierCompte;
  }

  function demarrerTempsReel(delaiMs = 15000) {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (intervalleId) clearInterval(intervalleId);

    if (aJetonActif() && document.visibilityState === "visible") {
      actualiserCompteur();
    }

    intervalleId = setInterval(() => {
      if (document.visibilityState === "visible" && aJetonActif()) {
        actualiserCompteur();
      }
    }, Math.max(5000, Number(delaiMs) || 15000));

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && aJetonActif()) {
        actualiserCompteur();
      }
    });

    window.addEventListener("focus", () => {
      if (document.visibilityState === "visible" && aJetonActif()) {
        actualiserCompteur();
      }
    });
  }

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        if (estConnecte()) {
          demarrerTempsReel(15000);
          installerPopoverCloche();
        }
      }, { once: true });
    } else {
      demarrerTempsReel(15000);
    }
  }

  return { actualiserCompteur, obtenirDernierCompte, demarrerTempsReel };
})();

if (typeof window !== "undefined") {
  window.NotifService = NotifService;
  window.addEventListener("notifications:mise-a-jour", (ev) => {
    const count = ev && ev.detail && typeof ev.detail.nonLues === "number" ? ev.detail.nonLues : null;
    if (count === null || typeof document === "undefined") return;
    document.querySelectorAll("#compteur-notifications, .badge-notifications, [data-badge-notifications]").forEach((el) => {
      el.textContent = String(count);
      el.style.display = count > 0 ? "" : "none";
    });
  });
}
