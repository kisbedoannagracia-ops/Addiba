import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "/Addiba/src/core/supabase-config.js?v=20261221-qbb-project";

if (!SUPABASE_URL.startsWith("https://") || SUPABASE_ANON_KEY.startsWith("REMPLACER_")) {
  console.warn("ADDIBA : configurez src/lib/supabase-config.js avec la clé publique Supabase.");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
