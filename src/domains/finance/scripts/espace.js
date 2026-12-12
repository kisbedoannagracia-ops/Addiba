import { financeSupabase } from "/Addiba/src/domains/finance/client.js";

const $ = id => document.getElementById(id);
const withTimeout = (promise, message, ms = 15000) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))
]);
const notice = (message, type = "info") => {
  const node = $("notice");
  node.textContent = message;
  node.className = "notice " + type;
  node.hidden = false;
};
const tile = (title, detail, status) => {
  const node = document.createElement("article");
  node.className = "tile";
  const heading = document.createElement("b");
  heading.textContent = title;
  const description = document.createElement("small");
  description.textContent = detail;
  const state = document.createElement("p");
  state.textContent = status;
  node.append(heading, description, state);
  return node;
};

async function loadSpace() {
  $("welcome").textContent = "Vérification de ta session…";
  const { data, error } = await withTimeout(
    financeSupabase.auth.getUser(),
    "La vérification de session prend trop de temps. Actualise la page ou reconnecte-toi."
  );
  if (error) throw error;
  if (!data.user) {
    location.replace("/Addiba/pages/finance/connexion.html");
    return;
  }
  const user = data.user;
  $("welcome").textContent = "Connecté : " + (user.email || "compte ADDIBA FINANCE");

  try {
    const result = await withTimeout(financeSupabase.rpc("est_fondateur"), "Vérification fondateur indisponible.");
    if (result.data === true && !document.querySelector("[data-founder-finance-link]")) {
      const link = document.createElement("a");
      link.className = "service-card";
      link.href = "/Addiba/pages/finance/administration.html";
      link.dataset.founderFinanceLink = "true";
      link.append(document.createTextNode("Administration fondateur"));
      const detail = document.createElement("span");
      detail.textContent = "Demandes, accès et journal d’audit";
      link.append(detail);
      document.querySelector(".services").append(link);
    }
  } catch (error) {
    console.warn("ADDIBA FINANCE · vérification fondateur :", error);
  }

  let pending = null;
  try {
    const saved = localStorage.getItem("finance_pending_request");
    if (saved) pending = JSON.parse(saved);
  } catch {
    localStorage.removeItem("finance_pending_request");
  }
  const meta = user.user_metadata || {};
  if (!pending && meta.finance_account_type && meta.full_name && meta.country_code && meta.currency_code) {
    pending = {
      account_type: meta.finance_account_type,
      legal_name: meta.full_name,
      country_code: meta.country_code,
      currency_code: meta.currency_code,
      contact_phone: meta.contact_phone || ""
    };
  }

  const [requestResult, accountResult] = await Promise.all([
    withTimeout(
      financeSupabase.from("finance_account_requests")
        .select("id,account_type,legal_name,status,review_note,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      "Le chargement des demandes a dépassé le délai prévu."
    ),
    withTimeout(
      financeSupabase.from("finance_accounts")
        .select("id,display_name,account_type,status,currency_code,created_at")
        .eq("owner_user_id", user.id)
        .order("created_at", { ascending: false }),
      "Le chargement des comptes a dépassé le délai prévu."
    )
  ]);
  if (requestResult.error) throw requestResult.error;
  if (accountResult.error) throw accountResult.error;

  const requests = requestResult.data || [];
  const accounts = accountResult.data || [];
  const alreadySubmitted = !!pending && requests.some(row =>
    row.account_type === pending.account_type &&
    String(row.legal_name || "").trim().toLocaleLowerCase("fr") ===
      String(pending.legal_name || "").trim().toLocaleLowerCase("fr") &&
    !["rejected", "cancelled"].includes(row.status)
  );

  if (pending && !alreadySubmitted) {
    $("kind").value = pending.account_type;
    $("name").value = pending.legal_name;
    $("country").value = pending.country_code;
    $("currency").value = pending.currency_code;
    $("phone").value = pending.contact_phone || "";
    $("requestPanel").hidden = false;
  } else if (alreadySubmitted) {
    $("requestPanel").hidden = true;
    localStorage.removeItem("finance_pending_request");
  }

  const labels = {
    pending: "En attente de validation",
    under_review: "En cours de vérification",
    approved: "Approuvée",
    rejected: "Refusée",
    cancelled: "Annulée",
    active: "Actif",
    restricted: "Restreint",
    suspended: "Suspendu",
    closed: "Fermé"
  };
  const box = $("accounts");
  box.replaceChildren();
  for (const item of requests) {
    box.append(tile(item.legal_name || "Demande de compte", item.account_type.replaceAll("_", " "), labels[item.status] || item.status));
  }
  for (const item of accounts) {
    box.append(tile(item.display_name || "Compte ADDIBA FINANCE",
      [item.account_type.replaceAll("_", " "), item.currency_code].filter(Boolean).join(" · "),
      labels[item.status] || item.status));
  }

  if (!requests.length && !accounts.length) {
    box.append(tile(
      "Aucun compte financier pour le moment",
      "Ton accès ADDIBA est reconnu, mais aucun compte FINANCE n’a encore été demandé ou créé.",
      "Dépose une demande d’ouverture ci-dessous."
    ));
    $("requestPanel").hidden = false;
    notice("Tu es connecté. Remplis la demande d’ouverture, puis attends sa vérification et son approbation.", "info");
  } else if (!accounts.some(item => item.status === "active")) {
    notice("Ton espace est connecté, mais aucun compte actif n’est encore disponible. Consulte le statut de ta demande ci-dessus.", "info");
  }
}

$("requestForm").addEventListener("submit", async event => {
  event.preventDefault();
  const button = $("send");
  button.disabled = true;
  try {
    const { data, error } = await withTimeout(financeSupabase.auth.getUser(), "La vérification de session a dépassé le délai prévu.");
    if (error) throw error;
    if (!data.user) {
      location.replace("/Addiba/pages/finance/connexion.html");
      return;
    }
    const payload = {
      user_id: data.user.id,
      account_type: $("kind").value,
      legal_name: $("name").value.trim(),
      country_code: $("country").value.trim().toUpperCase(),
      currency_code: $("currency").value.trim().toUpperCase(),
      contact_phone: $("phone").value.trim() || null
    };
    if (payload.legal_name.length < 2) throw new Error("Indique un nom ou une raison sociale valide.");
    if (!/^[A-Z]{2}$/.test(payload.country_code)) throw new Error("Le code pays doit contenir exactement 2 lettres (ex. BF).");
    if (!/^[A-Z]{3}$/.test(payload.currency_code)) throw new Error("Le code devise doit contenir exactement 3 lettres (ex. XOF).");
    const result = await withTimeout(
      financeSupabase.from("finance_account_requests").insert(payload),
      "L’envoi de la demande a dépassé le délai prévu."
    );
    if (result.error) throw result.error;
    localStorage.removeItem("finance_pending_request");
    notice("Ta demande a été envoyée. Elle doit maintenant être examinée avant la création d’un compte.", "success");
    $("requestPanel").hidden = true;
    await loadSpace();
  } catch (error) {
    notice(error.message || "Envoi impossible. Vérifie ta connexion et réessaie.", "error");
  } finally {
    button.disabled = false;
  }
});

$("logout").addEventListener("click", async () => {
  $("logout").disabled = true;
  try {
    const { error } = await withTimeout(financeSupabase.auth.signOut(), "La déconnexion a dépassé le délai prévu.");
    if (error) throw error;
    location.replace("/Addiba/pages/finance/index.html");
  } catch (error) {
    notice(error.message || "Déconnexion impossible. Réessaie.", "error");
    $("logout").disabled = false;
  }
});

loadSpace().catch(error => {
  console.error("ADDIBA FINANCE · espace personnel :", error);
  $("welcome").textContent = "Espace partiellement chargé";
  $("accounts").replaceChildren(tile(
    "Impossible de charger les comptes",
    error.message || "Erreur de connexion ou d’autorisation.",
    "Actualise la page ou reconnecte-toi. Aucun mouvement financier n’a été exécuté."
  ));
  notice(error.message || "Impossible de charger ton espace. Réessaie dans quelques instants.", "error");
});
