import { supabase } from "../../lib/supabase-client.js";

const form = document.querySelector("#alteva-request-form");
const feedback = document.querySelector("#request-feedback");
const submit = form?.querySelector('[type="submit"]');
const requestedDomain = new URLSearchParams(window.location.search).get("domaine");
const allowedDomains = new Set(["developpement_web","applications_mobiles","intelligence_artificielle","cybersecurite","transformation_numerique","recherche_innovation","autre"]);
const domainField = form?.querySelector('[name="domaine"]');
if (domainField && allowedDomains.has(requestedDomain)) domainField.value = requestedDomain;

function show(message, type = "error") {
  if (!feedback) return;
  feedback.textContent = message;
  feedback.className = "request-feedback show " + type;
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  if (submit) submit.disabled = true;
  show("Enregistrement sécurisé de votre demande…", "success");

  try {
    const values = Object.fromEntries(new FormData(form).entries());
    const { data: authData } = await supabase.auth.getUser();
    const payload = {
      brand: "ALTEVA",
      service_type: String(values.domaine || "autre").slice(0, 80),
      request_type: String(values.type_demande || "information").slice(0, 50),
      full_name: String(values.nom_complet || "").trim(),
      email: String(values.email || "").trim().toLowerCase(),
      phone: String(values.telephone || "").trim() || null,
      organization: String(values.organisation || "").trim() || null,
      country: String(values.pays || "").trim(),
      description: String(values.description || "").trim(),
      urgency: ["faible", "normale", "haute"].includes(values.urgence) ? values.urgence : "normale",
      created_by: authData.user?.id || null
    };
    const { data, error } = await supabase
      .from("addiba_service_requests")
      .insert(payload)
      .select("reference")
      .single();

    if (error) throw error;
    form.reset();
    const country = form.querySelector('[name="pays"]');
    if (country) country.value = "Burkina Faso";
    show("Votre demande ALTEVA a bien été enregistrée. Référence : " + data.reference + ". Conservez cette référence. " +
      (authData.user ? "Elle est associée à votre compte client." : "Cette demande n’est pas associée à un compte. Conservez sa référence ; elle ne sera pas automatiquement ajoutée à un espace client créé ultérieurement."), "success");
  } catch (error) {
    console.error("ALTEVA request:", error);
    show(error?.code === "42P01" || error?.message?.includes("addiba_service_requests")
      ? "Le service de demandes est momentanément indisponible. Réessayez plus tard ou contactez ADDIBA."
      : "Impossible d'enregistrer votre demande pour le moment. Vérifiez votre connexion et réessayez.");
  } finally {
    if (submit) submit.disabled = false;
  }
});
