// Client ADDIBA FINANCE : réutilise le projet Supabase ADDIBA existant.
// Aucun secret service_role n'est inclus dans le navigateur.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "/Addiba/src/core/supabase-config.js";
export const financeSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
