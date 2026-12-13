// Client ADDIBA FINANCE : réutilise le projet Supabase ADDIBA existant.
// Aucun secret service_role n'est inclus dans le navigateur.
// Certains réseaux/navigateurs ne chargent pas correctement esm.sh.
// On tente jsDelivr en premier, puis esm.sh en secours.
let supabaseModule;
try {
  supabaseModule = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
} catch (primaryError) {
  console.warn("ADDIBA FINANCE: jsDelivr indisponible, tentative du CDN de secours.", primaryError);
  try {
    supabaseModule = await import("https://esm.sh/@supabase/supabase-js@2");
  } catch (fallbackError) {
    console.error("ADDIBA FINANCE: impossible de charger Supabase depuis les deux CDN.", {
      primaryError,
      fallbackError
    });
    throw new Error("Le service de connexion ne peut pas être chargé. Vérifie ta connexion Internet puis réessaie.");
  }
}
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "/Addiba/src/core/supabase-config.js";
export const financeSupabase = supabaseModule.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
