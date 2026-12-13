import { financeSupabase } from "/Addiba/src/domains/finance/client.js?v=20261213cdn3";

const form = document.getElementById("loginForm");
const msg = document.getElementById("message");
const btn = document.getElementById("submit");
const forgot = document.getElementById("forgotPassword");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

function show(text) {
  if (!msg) return;
  msg.textContent = text;
  msg.hidden = false;
}

if (!form || !msg || !btn || !forgot || !emailInput || !passwordInput) {
  console.error("ADDIBA FINANCE: formulaire de connexion incomplet.");
  throw new Error("Formulaire de connexion incomplet.");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  btn.disabled = true;
  btn.textContent = "Connexion…";
  msg.hidden = true;
  try {
    const { error } = await financeSupabase.auth.signInWithPassword({
      email: emailInput.value.trim(),
      password: passwordInput.value
    });
    if (error) throw error;
    location.href = "/Addiba/pages/finance/espace.html";
  } catch (error) {
    show(error?.message || "Connexion impossible. Vérifie tes identifiants.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Se connecter";
  }
});

forgot.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  if (!email) {
    show("Saisis d'abord ton adresse e-mail pour recevoir le lien de réinitialisation.");
    emailInput.focus();
    return;
  }

  forgot.disabled = true;
  const originalText = forgot.textContent;
  forgot.textContent = "Envoi…";
  try {
    const redirectTo = new URL("/Addiba/pages/finance/mot-de-passe.html", window.location.href).href;
    const { error } = await financeSupabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
    show("Si cette adresse correspond à un compte, un e-mail de réinitialisation a été demandé. Vérifie ta boîte de réception et les courriers indésirables.");
  } catch (error) {
    console.error("ADDIBA FINANCE recovery request failed:", error);
    show("Envoi impossible : " + (error?.message || "vérifie ta connexion puis réessaie."));
  } finally {
    forgot.disabled = false;
    forgot.textContent = originalText;
  }
});

forgot.dataset.handlerReady = "true";
