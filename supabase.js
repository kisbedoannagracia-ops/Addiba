import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Client public du projet ADDIBA existant. Ne jamais exposer une clé service_role.
const SUPABASE_URL = "https://anvbmvrsvulcikkewzrz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_jMVDUGXVl_9m5F0wHTyTmw_oQxNRq9-";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
