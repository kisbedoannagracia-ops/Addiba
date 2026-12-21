import { supabase } from "/Addiba/src/core/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const notice = $("#notice");

// Ajoute un contrôle accessible afficher/masquer à chaque champ mot de passe
// présent sur les pages qui chargent ce module (connexion et inscriptions).
function installPasswordVisibility() {
  const eyeOpen = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const eyeClosed = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.5 0 2.8-.4 4-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  document.querySelectorAll('input[type="password"]').forEach((input) => {
    if (input.dataset.visibilityReady === "true") return;
    input.dataset.visibilityReady = "true";

    const wrapper = document.createElement("div");
    wrapper.className = "password-control";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "password-toggle";
    toggle.innerHTML = eyeOpen;
    toggle.setAttribute("aria-label", "Afficher le mot de passe");
    toggle.setAttribute("aria-pressed", "false");
    toggle.title = "Afficher le mot de passe";
    toggle.addEventListener("click", () => {
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      toggle.innerHTML = reveal ? eyeClosed : eyeOpen;
      toggle.setAttribute("aria-label", reveal ? "Masquer le mot de passe" : "Afficher le mot de passe");
      toggle.setAttribute("aria-pressed", String(reveal));
      toggle.title = reveal ? "Masquer le mot de passe" : "Afficher le mot de passe";
    });
    wrapper.appendChild(toggle);
  });
}

installPasswordVisibility();

const showNotice = (message, type = "error") => {
  if (!notice) return;
  notice.textContent = message;
  notice.className = `notice show ${type}`;
};

const setBusy = (button, busy, label) => {
  if (!button) return;
  button.disabled = busy;
  button.textContent = busy ? "Veuillez patienter…" : label;
};

const friendlyError = (error) => {
  const message = String(error?.message || "").toLowerCase();
  if (message.includes("invalid login credentials")) return "Adresse e-mail ou mot de passe incorrect.";
  if (message.includes("email not confirmed")) return "Confirmez votre adresse e-mail avant de vous connecter.";
  if (message.includes("duplicate key")) return "Cette demande semble déjà enregistrée.";
  if (message.includes("row-level security") || message.includes("permission denied")) return "Votre session ou vos autorisations ne permettent pas cette opération. Reconnectez-vous puis réessayez.";
  if (message.includes("password")) return "Le mot de passe doit respecter les exigences de Supabase.";
  return "L'opération n'a pas abouti. Vérifiez les informations puis réessayez.";
};

async function getAccountState(userId) {
  const { data: profile, error: profileError } = await supabase
    .from("profils").select("id,nom_complet,role").eq("id", userId).maybeSingle();
  if (profileError) throw profileError;
  if (!profile) return { kind: "profile_missing" };
  if (profile.role === "fondateur") return { kind: "founder", profile };

  const { data: membershipRows, error: membershipError } = await supabase
    .from("membres_entreprises").select("entreprise_id,role,statut")
    .eq("utilisateur_id", userId).order("created_at", { ascending: true }).limit(100);
  if (membershipError) throw membershipError;
  const activeMemberships = (membershipRows || []).filter(row => row.statut === "actif");

  if (activeMemberships.length) {
    const companyIds = [...new Set(activeMemberships.map(row => row.entreprise_id))];
    const { data: memberCompanies, error: memberCompaniesError } = await supabase
      .from("entreprises").select("id,nom,statut").in("id", companyIds);
    if (memberCompaniesError) throw memberCompaniesError;
    const approvedCompany = (memberCompanies || []).find(row => row.statut === "approuvee");
    if (approvedCompany) {
      const membership = activeMemberships.find(row => row.entreprise_id === approvedCompany.id);
      return { kind: "company_approved", profile, company: approvedCompany, membership };
    }
    const pendingCompany = (memberCompanies || []).find(row => row.statut === "en_attente");
    if (pendingCompany) {
      const membership = activeMemberships.find(row => row.entreprise_id === pendingCompany.id);
      return { kind: "company_pending", profile, company: pendingCompany, membership };
    }
    const refusedCompany = (memberCompanies || []).find(row => row.statut === "refusee");
    if (refusedCompany) return { kind: "company_refused", profile, company: refusedCompany };
    const suspendedCompany = (memberCompanies || []).find(row => row.statut === "suspendue");
    if (suspendedCompany) return { kind: "company_suspended", profile, company: suspendedCompany };
    return { kind: "company_unavailable", profile };
  }

  const inactiveMembership = (membershipRows || [])[0];
  if (inactiveMembership) return { kind: "company_suspended", profile, membership: inactiveMembership };

  const { data: company, error: companyError } = await supabase
    .from("entreprises").select("id,nom,statut")
    .eq("created_by", userId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (companyError) throw companyError;
  if (company?.statut === "approuvee") return { kind: "company_approved", profile, company };
  if (company?.statut === "en_attente") return { kind: "company_pending", profile, company };
  if (company?.statut === "refusee") return { kind: "company_refused", profile, company };
  if (company?.statut === "suspendue") return { kind: "company_suspended", profile, company };
  return { kind: "no_company", profile };
}

// Sur la page d'inscription, le fondateur utilise sa session existante.
// Aucun deuxième compte Auth n'est créé dans ce parcours.
const registerForm = $("#register-form");
let founderUser = null;

if (registerForm) {
  const passwordField = $("#password-field");
  const passwordInput = $("#password");
  const emailInput = $("#email");

  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from("profils").select("id,role").eq("id", user.id).maybeSingle();
      if (profileError) throw profileError;

      if (profile?.role === "fondateur") {
        founderUser = user;
        if (emailInput && !emailInput.value) emailInput.value = user.email || "";
        if (passwordField) passwordField.hidden = true;
        if (passwordInput) passwordInput.required = false;
        const intro = $(".intro");
        if (intro) intro.textContent = "Vous êtes connecté en tant que fondateur ADDIBA. Enregistrez une entreprise avec votre session actuelle : aucun nouveau compte ne sera créé.";
        const submitButton = registerForm.querySelector("button[type=submit]");
        if (submitButton) submitButton.textContent = "Enregistrer l'entreprise";
      }
    }
  } catch (error) {
    console.error("Vérification de la session ADDIBA impossible", error);
    showNotice("Impossible de vérifier votre session. Actualisez la page ou reconnectez-vous.");
  }

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = registerForm.querySelector("button[type=submit]");
    const defaultLabel = founderUser ? "Enregistrer l'entreprise" : "Créer ma demande";
    setBusy(button, true, defaultLabel);
    notice?.classList.remove("show");

    try {
      const form = new FormData(registerForm);
      const nomResponsable = String(form.get("nomResponsable") || "").trim();
      const nom = String(form.get("nom") || "").trim();
      const email = String(form.get("email") || "").trim().toLowerCase();
      const pays = String(form.get("pays") || "Burkina Faso").trim();
      const secteur = String(form.get("secteur") || "").trim();
      const telephone = String(form.get("telephone") || "").trim();

      if (!nomResponsable || !nom || !pays) {
        showNotice("Veuillez remplir les champs obligatoires.");
        return;
      }

      if (founderUser) {
        // Revalider l'identité auprès d'Auth avant toute insertion.
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user || user.id !== founderUser.id) {
          throw authError || new Error("Session fondateur expirée.");
        }

        const { data: profile, error: profileError } = await supabase
          .from("profils").select("role").eq("id", user.id).maybeSingle();
        if (profileError) throw profileError;
        if (profile?.role !== "fondateur") throw new Error("Autorisation fondateur introuvable.");

        const { data: existing, error: existingError } = await supabase
          .from("entreprises").select("id").eq("created_by", user.id).eq("nom", nom).limit(1).maybeSingle();
        if (existingError) throw existingError;
        if (existing) {
          showNotice("Une entreprise portant déjà ce nom est enregistrée sur votre compte fondateur.");
          return;
        }

        const { error: insertError } = await supabase.from("entreprises").insert({
          nom,
          pays,
          secteur: secteur || null,
          telephone: telephone || null,
          email: email || user.email || null,
          statut: "en_attente",
          created_by: user.id
        });
        if (insertError) throw insertError;

        showNotice("Entreprise enregistrée. Son statut est « En attente » ; retrouvez-la dans Espace fondateur > Gestion des entreprises.", "success");
        registerForm.reset();
        if (emailInput) emailInput.value = user.email || email;
        return;
      }

      const password = String(form.get("password") || "");
      const passwordConfirm = String(form.get("password-confirm") || "");
      if (password.length < 8) {
        showNotice("Choisissez un mot de passe d'au moins 8 caractères.");
        return;
      }
      if (password !== passwordConfirm) {
        showNotice("Les deux mots de passe ne correspondent pas.");
        $("#password-confirm")?.focus();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: new URL("/Addiba/pages/auth/demande-attente.html", window.location.href).href,
          data: { nomResponsable, nom, pays, secteur, telephone, emailEntreprise: email }
        }
      });

      if (error) throw error;

      // Le trigger privé creer_profil_apres_inscription() crée les données du nouvel utilisateur.
      if (data.session) {
        window.location.href = "/Addiba/pages/auth/demande-attente.html";
        return;
      }

      showNotice("Votre compte a été créé. Consultez votre boîte e-mail pour confirmer l'adresse. Ensuite, connectez-vous pour suivre la demande.", "success");
      registerForm.reset();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement ADDIBA", error);
      showNotice(friendlyError(error));
    } finally {
      setBusy(button, false, defaultLabel);
    }
  });
}

const loginForm = $("#login-form");
if (loginForm) {
  loginForm.dataset.authModuleReady = "true";
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector("button[type=submit]");
    setBusy(button, true, "Se connecter");
    notice?.classList.remove("show");

    try {
      const form = new FormData(loginForm);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(form.get("email") || "").trim().toLowerCase(),
        password: String(form.get("password") || "")
      });
      if (error) throw error;

      const requestedNext = new URLSearchParams(window.location.search).get("next");
      // Ne reprendre qu'une destination interne explicitement autorisée.
      // Le paramètre de version utilisé pour le cache reste compatible.
      if (requestedNext) {
        try {
          const destination = new URL(requestedNext, window.location.href);
          const allowedTools = new Set([
            "developpement_web",
            "applications_mobiles",
            "intelligence_artificielle",
            "cybersecurite",
            "transformation_numerique",
            "recherche_innovation"
          ]);
          const safeAltevaDestination =
            destination.origin === window.location.origin &&
            destination.pathname === "/Addiba/pages/alteva/outils.html" &&
            allowedTools.has(destination.searchParams.get("outil"));
          if (safeAltevaDestination) {
            window.location.assign(destination.pathname + destination.search);
            return;
          }
        } catch {
          // Une destination mal formée ne doit pas interrompre la connexion.
        }
      }

      const state = await getAccountState(data.user.id);
      if (state.kind === "company_pending") window.location.href = "/Addiba/pages/auth/demande-attente.html";
      else if (state.kind === "founder") window.location.href = "/Addiba/pages/app/espace-fondateur.html";
      else if (state.kind === "company_approved") window.location.href = "/Addiba/pages/app/espace-entreprise.html";
      else if (state.kind === "company_refused") showNotice("La demande de votre entreprise a été refusée. Contactez l’administration ADDIBA.");
      else if (state.kind === "company_suspended" || state.kind === "company_unavailable") showNotice("L’accès professionnel de votre entreprise n’est pas actif. Contactez l’administration ADDIBA.");
      else if (state.kind === "no_company") showNotice("Compte connecté. Aucun dossier entreprise n'est associé à ce compte.", "success");
      else showNotice("Compte connecté, mais le profil n'est pas encore disponible. Contactez l'administration ADDIBA.");
    } catch (error) {
      console.error("Erreur de connexion ADDIBA", error);
      showNotice(friendlyError(error));
    } finally {
      setBusy(button, false, "Se connecter");
    }
  });
}

const waitingStatus = $("#waiting-status");
if (waitingStatus) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      waitingStatus.textContent = "Connectez-vous pour consulter l'état de votre demande.";
    } else {
      const state = await getAccountState(user.id);
      if (state.kind === "company_pending") {
        waitingStatus.textContent = `Votre demande pour « ${state.company.nom} » est enregistrée et en attente de validation par ADDIBA.`;
      } else if (state.kind === "company_approved") {
        waitingStatus.textContent = "L’entreprise « " + state.company.nom + " » est approuvée. Votre espace professionnel est disponible.";
        const access = document.querySelector("#company-workspace-link");
        if (access) access.hidden = false;
      } else if (state.kind === "company_refused") {
        waitingStatus.textContent = "La demande de votre entreprise a été refusée. Contactez l’administration ADDIBA.";
      } else if (state.kind === "company_suspended" || state.kind === "company_unavailable") {
        waitingStatus.textContent = "L’accès professionnel de votre entreprise n’est pas actif. Contactez l’administration ADDIBA.";
      } else if (state.kind === "founder") {
        waitingStatus.textContent = "Vous êtes connecté en tant que fondateur ADDIBA.";
      } else {
        waitingStatus.textContent = "Aucune demande d'entreprise en attente n'a été trouvée pour ce compte.";
      }
    }
  } catch (error) {
    console.error("Erreur de vérification de la demande", error);
    waitingStatus.textContent = "Impossible de vérifier votre demande pour le moment. Réessayez plus tard.";
  }
}

const logoutButton = $("#logout-button");
logoutButton?.addEventListener("click", async () => {
  logoutButton.disabled = true;
  logoutButton.textContent = "Déconnexion…";
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    window.location.href = "/Addiba/pages/auth/connexion.html";
  } catch (error) {
    console.error("Erreur de déconnexion ADDIBA", error);
    showNotice("La déconnexion a échoué. Vérifiez votre connexion puis réessayez.");
    logoutButton.disabled = false;
    logoutButton.textContent = "Se déconnecter";
  }
});
