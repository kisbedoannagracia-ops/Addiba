import { supabase } from "/Addiba/src/core/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const authPanel = $("#auth-panel");
const dashboard = $("#dashboard");
const loginForm = $("#login-form");
const registerForm = $("#register-form");
let currentUser = null;

function message(selector, text, kind = "error") {
  const node = $(selector);
  if (!node) return;
  node.textContent = text;
  node.className = "message show " + kind;
}
function tab(name) {
  const login = name === "login";
  $("#login-panel")?.classList.toggle("hidden", !login);
  $("#register-panel")?.classList.toggle("hidden", login);
  $("#tab-login")?.classList.toggle("active", login);
  $("#tab-register")?.classList.toggle("active", !login);
}
$("#tab-login")?.addEventListener("click", () => tab("login"));
$("#tab-register")?.addEventListener("click", () => tab("register"));

const labels = {
  nouvelle:"Nouvelle", en_examen:"En examen", besoin_precision:"Précisions requises",
  acceptee:"Acceptée", en_cours:"En cours", terminee:"Terminée",
  refusee:"Refusée", annulee:"Annulée"
};
const serviceLabels={transport_personnes:"Transport de personnes",location_vehicule:"Location de véhicules",livraison_colis:"Livraison & distribution",transport_marchandises:"Transport de marchandises",logistique:"Logistique & entreposage",mobilite_intelligente:"Mobilité intelligente",partenariat:"Partenariat transporteur"};
function render(rows) {
  const host = $("#client-requests");
  if (!host) return;
  host.replaceChildren();
  $("#request-count").textContent = String(rows.length);
  if (!rows.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aucune demande TURINEX n'est encore associée à ce compte.";
    host.append(empty);
    return;
  }
  for (const item of rows) {
    const card = document.createElement("article");
    card.className = "request-card";
    const top = document.createElement("div");
    top.className = "request-top";
    const ref = document.createElement("strong");
    ref.textContent = item.reference;
    const status = document.createElement("span");
    status.className = "status";
    status.textContent = labels[item.status] || item.status || "Non précisé";
    top.append(ref, status);
    const title = document.createElement("h3");
    title.textContent = serviceLabels[item.service_type] || (item.service_type || "Demande").replaceAll("_", " ");
    const route = document.createElement("p");
    route.textContent = [item.origin, item.destination].filter(Boolean).join(" → ") || "Parcours non précisé";
    const desc = document.createElement("p");
    desc.textContent = item.description || "";
    const date = document.createElement("small");
    date.textContent = "Envoyée le " + new Date(item.created_at).toLocaleString("fr-FR");
    card.append(top, title, route, desc, date);
    host.append(card);
  }
}
async function loadRequests(user) {
  const host = $("#client-requests");
  host.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "empty";
  loading.textContent = "Chargement de vos demandes…";
  host.append(loading);
  const pageSize = 500;
  let from = 0;
  const rows = [];
  while (true) {
    const { data, error } = await supabase.from("addiba_service_requests")
      .select("reference,service_type,description,status,created_at,origin,destination")
      .eq("brand", "TURINEX")
      .eq("created_by", user.id)
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    const page = data || [];
    rows.push(...page);
    if (page.length < pageSize) break;
    from += pageSize;
  }
  render(rows);
}
async function showDashboard(user) {
  currentUser = user;
  authPanel.hidden = true;
  dashboard.hidden = false;
  $("#client-email").textContent = user.email || "Compte client";
  try {
    await loadRequests(user);
    message("#client-message", "Votre espace TURINEX est à jour.", "success");
  } catch (error) {
    console.error("TURINEX client requests:", error);
    message("#client-message", "Impossible de charger vos demandes. Réessayez plus tard.");
  }
}
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;
  const button = loginForm.querySelector('[type="submit"]');
  button.disabled = true;
  message("#login-message", "Connexion en cours…", "success");
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: $("#login-email").value.trim(),
      password: $("#login-password").value
    });
    if (error) throw error;
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) throw userError || new Error("Session introuvable");
    await showDashboard(data.user);
  } catch (error) {
    console.error("TURINEX login:", error);
    message("#login-message", "Connexion impossible. Vérifiez vos identifiants et la confirmation de votre compte.");
  } finally { button.disabled = false; }
});
registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!registerForm.reportValidity()) return;
  if ($("#register-password").value !== $("#register-confirm").value) {
    message("#register-message", "Les deux mots de passe ne correspondent pas.");
    return;
  }
  const button = registerForm.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const { data, error } = await supabase.auth.signUp({
      email: $("#register-email").value.trim(),
      password: $("#register-password").value,
      options: { data: { nom_complet: $("#register-name").value.trim() } }
    });
    if (error) throw error;
    if (data.session && data.user) await showDashboard(data.user);
    else {
      message("#register-message", "Compte créé. Consultez votre e-mail pour confirmer l'inscription, puis connectez-vous.", "success");
      tab("login");
    }
  } catch (error) {
    console.error("TURINEX signup:", error);
    message("#register-message", "Création du compte impossible. Vérifiez les informations et réessayez.");
  } finally { button.disabled = false; }
});
$("#refresh-requests")?.addEventListener("click", async () => {
  if (!currentUser) return;
  const button = $("#refresh-requests");
  button.disabled = true;
  try { await loadRequests(currentUser); message("#client-message", "Demandes actualisées.", "success"); }
  catch (error) { console.error(error); message("#client-message", "Actualisation impossible. Réessayez."); }
  finally { button.disabled = false; }
});
$("#logout")?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) { message("#client-message", "Déconnexion impossible. Réessayez."); return; }
  currentUser = null;
  dashboard.hidden = true;
  authPanel.hidden = false;
  loginForm?.reset();
  render([]);
  tab("login");
});
const { data: initial, error: initialError } = await supabase.auth.getUser();
if (!initialError && initial.user) await showDashboard(initial.user);
else { authPanel.hidden = false; dashboard.hidden = true; }
supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user && session.user.id !== currentUser?.id) showDashboard(session.user);
  else if (!session?.user && currentUser) {
    currentUser = null;
    dashboard.hidden = true;
    authPanel.hidden = false;
  }
});
