import { supabase } from "../../lib/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const authPanel = $("#auth-panel");
const dashboard = $("#dashboard");
const loginForm = $("#login-form");
const registerForm = $("#register-form");

function message(id, text, kind = "error") {
  const node = $(id);
  if (!node) return;
  node.textContent = text;
  node.className = "message " + kind;
}
function setTab(tab) {
  const login = tab === "login";
  $("#login-panel")?.classList.toggle("hidden", !login);
  $("#register-panel")?.classList.toggle("hidden", login);
  $("#tab-login")?.classList.toggle("active", login);
  $("#tab-register")?.classList.toggle("active", !login);
}
$("#tab-login")?.addEventListener("click", () => setTab("login"));
$("#tab-register")?.addEventListener("click", () => setTab("register"));

function addText(parent, tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text ?? "";
  if (className) node.className = className;
  parent.append(node);
  return node;
}
const serviceLabels={developpement_web:"Développement web",applications_mobiles:"Applications mobiles",intelligence_artificielle:"Intelligence artificielle",cybersecurite:"Cybersécurité",transformation_numerique:"Transformation numérique",recherche_innovation:"Recherche & innovation",autre:"Autre besoin"};
function statusLabel(status) {
  return ({
    nouvelle: "Nouvelle", en_examen: "En examen", besoin_precision: "Précisions requises",
    acceptee: "Acceptée", en_cours: "En cours", terminee: "Terminée",
    refusee: "Refusée", annulee: "Annulée"
  })[status] || status || "Non précisé";
}
function renderRequests(rows) {
  const host = $("#client-requests");
  if (!host) return;
  host.replaceChildren();
  if (!rows?.length) {
    addText(host, "p", "Aucune demande ALTEVA n'est encore associée à ce compte.", "intro");
    return;
  }
  for (const item of rows) {
    const card = document.createElement("article");
    card.className = "request-card";
    addText(card, "strong", item.reference);
    addText(card, "span", statusLabel(item.status), "profile-status");
    addText(card, "h3", serviceLabels[item.service_type] || item.service_type?.replaceAll("_", " ") || "Demande de service");
    addText(card, "p", item.description);
    addText(card, "small", "Envoyée le " + new Date(item.created_at).toLocaleString("fr-FR"));
    host.append(card);
  }
}
async function loadRequests(userId) {
  const { data, error } = await supabase
    .from("addiba_service_requests")
    .select("reference,service_type,description,status,created_at")
    .eq("brand", "ALTEVA")
    .eq("created_by", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  renderRequests(data);
}
async function showDashboard(user) {
  if (authPanel) authPanel.hidden = true;
  if (dashboard) dashboard.style.display = "block";
  try {
    const { data: profile, error } = await supabase.from("alteva_client_profiles")
      .select("*").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    const fields = {
      "profile-name": "nom_complet", "profile-phone": "telephone",
      "profile-type": "type_client", "profile-org": "organisation",
      "profile-country": "pays", "profile-language": "langue_preferee",
      "profile-timezone": "fuseau_horaire", "profile-site": "site_web",
      "profile-address": "adresse", "profile-city": "ville",
      "profile-region": "region", "profile-postal": "code_postal"
    };
    for (const [id, key] of Object.entries(fields)) {
      const field = $("#" + id);
      if (field) field.value = profile?.[key] ?? (key === "nom_complet" ? user.email?.split("@")[0] || "" : key === "pays" ? "Burkina Faso" : "");
    }
    $("#client-name").textContent = "Bonjour, " + ($("#profile-name").value || user.email || "client") + ".";
  } catch (error) {
    console.error("ALTEVA profile:", error);
    message("#profile-message", "Impossible de charger le profil pour le moment.");
  }
  loadRequests(user.id).catch((error) => {
    console.error("ALTEVA load requests:", error);
    message("#client-message", "Impossible de charger les demandes. Réessayez plus tard.");
  });
}

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = loginForm.querySelector('[type="submit"]');
  button.disabled = true;
  message("#login-message", "Connexion en cours…", "success");
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: $("#login-email").value.trim(),
      password: $("#login-password").value
    });
    if (error) throw error;
    const { data } = await supabase.auth.getUser();
    if (data.user) showDashboard(data.user);
  } catch (error) {
    console.error(error);
    message("#login-message", "Connexion impossible. Vérifiez l'adresse e-mail, le mot de passe et la confirmation de votre compte.");
  } finally {
    button.disabled = false;
  }
});

registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = registerForm.querySelector('[type="submit"]');
  const password = $("#register-password").value;
  if (password !== $("#register-confirm").value) {
    message("#register-message", "Les deux mots de passe ne correspondent pas.");
    return;
  }
  button.disabled = true;
  try {
    const { data, error } = await supabase.auth.signUp({
      email: $("#register-email").value.trim(),
      password,
      options: { data: { nom_complet: $("#register-name").value.trim() } }
    });
    if (error) throw error;
    if (data.session && data.user) {
      showDashboard(data.user);
    } else {
      message("#register-message", "Compte créé. Consultez votre boîte e-mail pour confirmer l'inscription, puis connectez-vous.", "success");
      setTab("login");
    }
  } catch (error) {
    console.error(error);
    message("#register-message", "Création du compte impossible. Vérifiez les informations et réessayez.");
  } finally {
    button.disabled = false;
  }
});

$("#profile-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const values = Object.fromEntries(new FormData(form).entries());
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) throw authError || new Error("Session expirée");
    const { error } = await supabase.from("alteva_client_profiles").upsert(
      { user_id: authData.user.id, ...values, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
    if (error) throw error;
    $("#client-name").textContent = "Bonjour, " + values.nom_complet + ".";
    message("#profile-message", "Votre profil a été enregistré.", "success");
  } catch (error) {
    console.error(error);
    message("#profile-message", "Impossible d'enregistrer le profil. Réessayez.");
  } finally {
    button.disabled = false;
  }
});

$("#logout")?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    message("#client-message", "Déconnexion impossible. Réessayez.");
    return;
  }
  if (dashboard) dashboard.style.display = "none";
  if (authPanel) authPanel.hidden = false;
  loginForm?.reset();
  renderRequests([]);
});

const { data: initial } = await supabase.auth.getUser();
if (initial.user) showDashboard(initial.user);
else {
  if (authPanel) authPanel.hidden = false;
  if (dashboard) dashboard.style.display = "none";
}
supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) showDashboard(session.user);
});
