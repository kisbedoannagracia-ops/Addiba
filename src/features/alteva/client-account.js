import { supabase } from "../../lib/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const authPanel = $("#auth-panel");
function installPasswordVisibility() {
  const eyeOpen = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const eyeClosed = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.5 0 2.8-.4 4-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  document.querySelectorAll('input[type="password"]').forEach(input => {
    const wrap = document.createElement("div");
    wrap.className = "password-control";
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "password-toggle";
    button.innerHTML = eyeOpen;
    button.setAttribute("aria-label", "Afficher le mot de passe");
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      button.innerHTML = reveal ? eyeClosed : eyeOpen;
      button.setAttribute("aria-label", reveal ? "Masquer le mot de passe" : "Afficher le mot de passe");
      button.setAttribute("aria-pressed", String(reveal));
    });
    wrap.appendChild(button);
  });
}
installPasswordVisibility();

const dashboard = $("#dashboard");
const loginMessage = $("#login-message");
const registerMessage = $("#register-message");
const clientMessage = $("#client-message");
const statusLabels = {
  nouvelle:"Nouvelle demande",
  en_examen:"En cours d'examen",
  besoin_precision:"Informations complémentaires demandées",
  acceptee:"Demande acceptée",
  en_cours:"Travail en cours",
  terminee:"Terminée",
  refusee:"Demande non retenue"
};
const trackingSteps = [
  { key:"nouvelle", label:"Demande reçue" },
  { key:"en_examen", label:"Examen" },
  { key:"acceptee", label:"Acceptée" },
  { key:"en_cours", label:"Réalisation" },
  { key:"terminee", label:"Terminée" }
];
const statusDescriptions = {
  nouvelle:"Votre demande a bien été reçue par ALTEVA. Notre équipe doit encore l’examiner.",
  en_examen:"Votre demande est en cours d’étude. ALTEVA analyse votre besoin.",
  besoin_precision:"ALTEVA a besoin d’informations complémentaires pour poursuivre l’étude de votre demande.",
  acceptee:"Votre demande a été acceptée. Les prochaines étapes de réalisation seront préparées.",
  en_cours:"La réalisation de votre demande est en cours.",
  terminee:"Le traitement de votre demande est terminé.",
  refusee:"Après examen, ALTEVA ne peut pas donner une suite favorable à cette demande."
};
function renderTracking(status) {
  const special = status === "besoin_precision" || status === "refusee";
  const currentIndex = trackingSteps.findIndex(step => step.key === status);
  const activeIndex = status === "besoin_precision" ? 1 : currentIndex;
  const steps = trackingSteps.map((step, index) => {
    const complete = !special && activeIndex > index;
    const active = !special && activeIndex === index;
    return '<div class="tracking-step ' + (complete ? "complete" : "") + ' ' + (active ? "active" : "") + '"><span class="tracking-dot">' + (complete ? "✓" : index + 1) + '</span><span class="tracking-label">' + step.label + '</span></div>';
  }).join("");
  const description = statusDescriptions[status] || "Le statut de votre demande a été mis à jour. Consultez cette page pour suivre son évolution.";
  const className = status === "refusee" ? "tracking-note refused" : status === "besoin_precision" ? "tracking-note attention" : "tracking-note";
  return '<section class="request-tracking" aria-label="Suivi de la demande"><strong class="tracking-heading">Suivi de votre demande</strong>' + (special ? "" : '<div class="tracking-steps">' + steps + '</div>') + '<div class="' + className + '">' + esc(description) + '</div></section>';
}
const domainLabels = {
  developpement_web:"Développement web",
  applications_mobiles:"Applications mobiles",
  intelligence_artificielle:"Intelligence artificielle",
  cybersecurite:"Cybersécurité",
  transformation_numerique:"Transformation numérique",
  recherche_innovation:"Recherche & innovation",
  autre:"Autre besoin"
};
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
const formatDate = (value) => new Date(value).toLocaleString("fr-FR", {
  dateStyle:"medium", timeStyle:"short"
});
function message(target, text, type="error") {
  target.textContent = text;
  target.className = `message show ${type}`;
}
function setBusy(button, busy, normalText) {
  button.disabled = busy;
  button.textContent = busy ? "Veuillez patienter…" : normalText;
}
function switchTab(tab) {
  const login = tab === "login";
  $("#tab-login").classList.toggle("active", login);
  $("#tab-register").classList.toggle("active", !login);
  $("#login-panel").classList.toggle("hidden", !login);
  $("#register-panel").classList.toggle("hidden", login);
}
function showDashboard(user, profile) {
  authPanel.classList.add("hidden");
  dashboard.classList.add("show");
  $("#client-name").textContent = "Bonjour.";
  loadClientProfile(user, profile);
  loadRequests(user, profile);
}
async function loadClientProfile(user, profile) {
  const form = $("#profile-form");
  if (!form) return;
  try {
    let {data:clientProfile,error} = await supabase.from("alteva_client_profiles")
      .select("nom_complet,telephone,type_client,pays,langue_preferee,fuseau_horaire,organisation,site_web,adresse,ville,region,code_postal")
      .eq("user_id",user.id).maybeSingle();
    if (error) throw error;
    if (!clientProfile) {
      const created = await supabase.from("alteva_client_profiles")
        .insert({user_id:user.id,nom_complet:profile?.nom_complet||user.user_metadata?.nom_complet||user.email?.split("@")[0]||"Client ALTEVA",pays:"Burkina Faso",langue_preferee:"fr"})
        .select("nom_complet,telephone,type_client,pays,langue_preferee,fuseau_horaire,organisation,site_web,adresse,ville,region,code_postal")
        .single();
      if (created.error) throw created.error;
      clientProfile = created.data;
    }
    // Le profil client est indépendant du profil du fondateur.
    form.elements.nom_complet.value = clientProfile.nom_complet || "";
    form.elements.telephone.value = clientProfile.telephone || "";
    for (const [key,value] of Object.entries(clientProfile)) {
      if (form.elements[key]) form.elements[key].value = value ?? "";
    }
    $("#profile-status").textContent = ({prospect:"Prospect",actif:"Client actif",inactif:"Relation inactive"})[prospect] || "Prospect";
    $("#profile-status").className = "profile-status " + (prospect || "prospect");
    $("#profile-message").className = "message";
  } catch(error) {
    console.error("Chargement du profil ALTEVA",error);
    message($("#profile-message"),"Impossible de charger votre profil. Actualisez la page ou réessayez plus tard.");
  }
}
async function saveClientProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const userResult = await supabase.auth.getUser();
  const user = userResult.data?.user;
  if (userResult.error || !user) return message($("#profile-message"),"Votre session a expiré. Reconnectez-vous.");
  const values = new FormData(form);
  const clean = key => String(values.get(key) || "").trim();
  const fullName = clean("nom_complet");
  const phone = clean("telephone");
  if (fullName.length < 2 || fullName.length > 120) return message($("#profile-message"),"Le nom doit contenir entre 2 et 120 caractères.");
  if (phone.length > 40) return message($("#profile-message"),"Le numéro de téléphone est trop long.");
  const payload = {
    nom_complet:fullName,
    telephone:phone || null,
    type_client:clean("type_client"),
    pays:clean("pays") || null,
    langue_preferee:clean("langue_preferee") || "fr",
    fuseau_horaire:clean("fuseau_horaire") || null,
    organisation:clean("organisation") || null,
    site_web:clean("site_web") || null,
    adresse:clean("adresse") || null,
    ville:clean("ville") || null,
    region:clean("region") || null,
    code_postal:clean("code_postal") || null
  };
  if (payload.type_client === "entreprise" && !payload.organisation) return message($("#profile-message"),"Indiquez le nom de votre organisation.");
  button.disabled = true;
  button.textContent = "Enregistrement…";
  try {
    const {data:existing,error:readError} = await supabase.from("alteva_client_profiles")
      .select("user_id").eq("user_id",user.id).maybeSingle();
    if (readError) throw readError;
    const result = existing
      ? await supabase.from("alteva_client_profiles").update(payload).eq("user_id",user.id)
      : await supabase.from("alteva_client_profiles").insert({user_id:user.id,...payload});
    if (result.error) throw result.error;
    $("#client-name").textContent = "Bonjour " + fullName + ".";
    message($("#profile-message"),"Votre profil ALTEVA a été enregistré.", "success");
  } catch(error) {
    console.error("Enregistrement du profil ALTEVA",error);
    message($("#profile-message"),"Enregistrement impossible. Vérifiez votre connexion puis réessayez.");
  } finally {
    button.disabled = false;
    button.textContent = "Enregistrer mon profil";
  }
}
async function loadRequests(user, profile) {
  const container = $("#client-requests");
  container.innerHTML = '<p class="intro">Chargement de vos demandes…</p>';
  const pageSize = 500;
  let offset = 0;
  const data = [];
  try {
    while (true) {
      let requestQuery = supabase
        .from("addiba_service_requests")
        .select("id,reference,domaine:service_type,type_demande:request_type,description,statut:status,created_at,updated_at")
        .order("created_at", { ascending:false })
        .range(offset, offset + pageSize - 1);
      requestQuery = requestQuery.eq("brand","ALTEVA").eq("created_by",user.id);
      const { data: page, error } = await requestQuery;
      if (error) throw error;
      const rows = page || [];
      data.push(...rows);
      if (rows.length < pageSize) break;
      offset += pageSize;
    }
  } catch (error) {
    console.error("Chargement espace client ALTEVA", error);
    message(clientMessage, "Impossible de charger vos demandes. Vérifiez votre connexion puis actualisez la page.");
    container.innerHTML = "";
    return;
  }
  if (!data?.length) {
    container.innerHTML = '<div class="request"><strong>Aucune demande rattachée à votre compte.</strong><p>Pour retrouver une demande dans cet espace, connectez-vous avant de l’envoyer depuis le formulaire ALTEVA.</p></div>';
    return;
  }
  const visibleMessages = [];
  for (let index = 0; index < data.length; index += 100) {
    const ids = data.slice(index, index + 100).map(item => item.id);
    const {data:batch,error:messagesError} = await supabase.from("alteva_messages")
      .select("id,demande_id,message,created_at")
      .in("demande_id",ids)
      .order("created_at",{ascending:true});
    if (messagesError) {
      console.error("Messages visibles ALTEVA", messagesError);
      continue;
    }
    visibleMessages.push(...(batch || []));
  }
  container.innerHTML = data.map(item => `
    <article class="request">
      <div class="request-top">
        <strong>Référence : ${esc(item.reference)}</strong>
        <span class="pill">${esc(statusLabels[item.statut] || item.statut)}</span>
      </div>
      <p><strong>Domaine :</strong> ${esc(domainLabels[item.domaine] || item.domaine)}<br>
      <strong>Type :</strong> ${esc(item.type_demande)}<br>
      <strong>Envoyée le :</strong> ${formatDate(item.created_at)}</p>
      <p>${esc(item.description)}</p>
      ${visibleMessages.some(msg=>msg.demande_id===item.id) ? '<section class="client-visible-messages"><strong>Messages de l’équipe ALTEVA</strong>' + visibleMessages.filter(msg=>msg.demande_id===item.id).map(msg=>'<article class="client-visible-message"><p>' + esc(msg.message) + '</p><small>' + formatDate(msg.created_at) + '</small></article>').join("") + '</section>' : ""}
      ${renderTracking(item.statut)}
      <small>Dernière mise à jour : ${formatDate(item.updated_at || item.created_at)}</small>
      ${item.statut === "nouvelle" ? `<div class="request-actions"><button type="button" class="delete-request" data-delete-id="${esc(item.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Supprimer la demande</span></button></div>` : ""}
    </article>
  `).join("");

  container.querySelectorAll(".delete-request").forEach(button => {
    button.addEventListener("click", async () => {
      const requestId = button.dataset.deleteId;
      if (!requestId || !window.confirm("Voulez-vous vraiment supprimer cette demande ? Cette action est définitive.")) return;
      button.disabled = true;
      button.textContent = "Suppression…";
      const { data: deleted, error: deleteError } = await supabase
        .from("addiba_service_requests")
        .delete()
        .eq("id", requestId)
        .eq("brand","ALTEVA")
        .eq("created_by",user.id)
        .eq("status","nouvelle")
        .select("id")
        .maybeSingle();
      if (deleteError) {
        console.error("Suppression demande ALTEVA", deleteError);
        message(clientMessage, "La suppression a échoué. Réessayez ou contactez ALTEVA.");
        button.disabled = false;
        button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Supprimer la demande</span>';
        return;
      }
      if (!deleted) {
        message(clientMessage, "Cette demande ne peut pas être supprimée. Seules les nouvelles demandes appartenant à votre compte peuvent être supprimées.");
        button.disabled = false;
        button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Supprimer la demande</span>';
        return;
      }
      message(clientMessage, "Votre demande a été supprimée.", "success");
      await loadRequests(user, profile);
    });
  });
}

$("#profile-form").addEventListener("submit",saveClientProfile);

$("#tab-login").addEventListener("click", () => switchTab("login"));
$("#tab-register").addEventListener("click", () => switchTab("register"));

$("#register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const values = new FormData(form);
  const name = String(values.get("name") || "").trim();
  const email = String(values.get("email") || "").trim().toLowerCase();
  const password = String(values.get("password") || "");
  const confirm = String(values.get("confirm") || "");
  registerMessage.classList.remove("show");

  if (name.length < 2) return message(registerMessage, "Saisissez votre nom complet.");
  if (password.length < 8) return message(registerMessage, "Le mot de passe doit contenir au moins 8 caractères.");
  if (password !== confirm) return message(registerMessage, "Les deux mots de passe ne correspondent pas.");

  setBusy(button, true, "Créer mon compte");
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nom_complet:name } }
    });
    if (error) throw error;

    if (data.session && data.user) {
      const { data: profile, error: profileError } = await supabase
        .from("profils").select("id,nom_complet,role").eq("id", data.user.id).maybeSingle();
      if (profileError) throw profileError;
      showDashboard(data.user, profile);
      return;
    }

    form.reset();
    switchTab("login");
    message(loginMessage, "Votre compte a été créé. Consultez votre boîte e-mail pour confirmer votre adresse, puis connectez-vous ici.", "success");
  } catch (error) {
    console.error("Inscription client ALTEVA", error);
    const detail = String(error?.message || "").toLowerCase();
    if (detail.includes("already registered") || detail.includes("already been registered")) {
      message(registerMessage, "Un compte existe déjà avec cette adresse e-mail. Essayez de vous connecter.");
    } else if (detail.includes("password")) {
      message(registerMessage, "Le mot de passe ne respecte pas les exigences de sécurité.");
    } else {
      message(registerMessage, "La création du compte a échoué. Vérifiez les informations et réessayez.");
    }
  } finally {
    setBusy(button, false, "Créer mon compte");
  }
});

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const values = new FormData(form);
  const email = String(values.get("email") || "").trim().toLowerCase();
  const password = String(values.get("password") || "");
  loginMessage.classList.remove("show");
  setBusy(button, true, "Se connecter");
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { data: profile, error: profileError } = await supabase
      .from("profils").select("id,nom_complet,role").eq("id", data.user.id).maybeSingle();
    if (profileError) throw profileError;
    showDashboard(data.user, profile);
  } catch (error) {
    console.error("Connexion espace client ALTEVA", error);
    const detail = String(error?.message || "").toLowerCase();
    if (detail.includes("invalid login credentials")) {
      message(loginMessage, "Adresse e-mail ou mot de passe incorrect.");
    } else if (detail.includes("email not confirmed")) {
      message(loginMessage, "Confirmez votre adresse e-mail avant de vous connecter.");
    } else {
      message(loginMessage, "Connexion impossible pour le moment. Vérifiez vos informations puis réessayez.");
    }
  } finally {
    setBusy(button, false, "Se connecter");
  }
});

$("#logout").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    message(clientMessage, "La déconnexion a échoué. Réessayez.");
    return;
  }
  window.location.reload();
});

async function init() {
  // Le client doit rester dans son propre portail, sans ouvrir l'administration.
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return;
  const { data: profile, error: profileError } = await supabase
    .from("profils").select("id,nom_complet,role").eq("id", user.id).maybeSingle();
  if (profileError) {
    console.error("Lecture du profil client ALTEVA", profileError);
    return;
  }
  showDashboard(user, profile);
}

init().catch(error => console.error("Initialisation espace client ALTEVA", error));
