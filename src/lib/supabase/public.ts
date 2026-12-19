import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

/**
 * Session-free client for public data (live campaigns, brand pages).
 * It reads no cookies, so it is safe inside "use cache" functions.
 */
export function publicClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
