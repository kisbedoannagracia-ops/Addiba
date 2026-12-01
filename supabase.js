// Client Supabase unique partagé par ADDIBA, ZAAMARKET, ALTEVA et TURINEX.
// Toutes les pages utilisent ainsi la même session Auth et la même configuration.
// Les autorisations restent définies par les rôles, appartenances et politiques RLS existants.
export { supabase } from "./src/lib/supabase-client.js";
