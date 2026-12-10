import { supabase } from "/Addiba/src/core/supabase-client.js";

const form = document.querySelector("#contact-form");
const notice = document.querySelector("#contact-notice");

function showNotice(message, success = false) {
  if (!notice) return;
  notice.textContent = message;
  notice.style.color = success ? "#08734d" : "#a02a2a";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  if (!button || button.disabled) return;

  const originalLabel = button.textContent || "Envoyer un message";
  const data = new FormData(form);
  const nom = String(data.get("Nom") || "").trim();
  const email = String(data.get("Email") || "").trim().toLowerCase();
  const sujet = String(data.get("Objet") || "").trim();
  const message = String(data.get("Message") || "").trim();

  if (!nom || !email || !sujet || !message) {
    showNotice("Veuillez remplir tous les champs obligatoires.");
    return;
  }

  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  button.textContent = "Envoi en cours…";

  try {
    const { error } = await supabase.from("contact_messages").insert({
      nom,
      email,
      sujet,
      message
    });

    if (error) throw error;

    form.reset();
    showNotice("Merci. Votre message a bien été transmis à l'équipe ADDIBA.", true);
  } catch (error) {
    console.error("Erreur lors de l'envoi du message ADDIBA", error);
    showNotice("Le message n'a pas pu être envoyé. Vérifiez votre connexion puis réessayez.");
  } finally {
    button.disabled = false;
    button.removeAttribute("aria-busy");
    button.textContent = originalLabel;
  }
});
