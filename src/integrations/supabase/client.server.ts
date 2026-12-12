// Server-only Supabase client using the secret (service role) key. It bypasses RLS,
// so import it only from *.server.ts modules or inside server function handlers.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { createSupabaseFetch } from "./fetch";

let admin: SupabaseClient<Database> | undefined;

function createSupabaseAdminClient(): SupabaseClient<Database> {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const key = process.env["SUPABASE_SECRET_KEY"] ?? process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) {
    const missing = [!url && "SUPABASE_URL", !key && "SUPABASE_SECRET_KEY"]
      .filter(Boolean)
      .join(", ");
    console.error(`[Supabase] Missing server environment variable(s): ${missing}`);
    throw new Error("Server is not configured");
  }
  return createClient<Database>(url, key, {
    global: { fetch: createSupabaseFetch(key) },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export const supabaseAdmin = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop, receiver) {
    admin ??= createSupabaseAdminClient();
    return Reflect.get(admin, prop, receiver);
  },
});
