import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const NOT_ADMIN = "NOT_AUTHORIZED";

/**
 * Verifies the Supabase access token sent with an admin request and checks that the
 * user is listed in public.admin_users. Throws NOT_AUTHORIZED otherwise.
 */
export async function requireAdmin(request: Request | undefined) {
  const header = request?.headers.get("authorization") ?? "";
  const token = /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(header)?.[1];
  if (!token) throw new Error(NOT_ADMIN);

  // getUser asks Supabase Auth, so signed-out or deleted users are rejected too.
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new Error(NOT_ADMIN);

  const { data: row, error: rowError } = await supabaseAdmin
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (rowError) {
    console.error("[admin] lookup failed", rowError.message);
    throw new Error(NOT_ADMIN);
  }
  if (!row) throw new Error(NOT_ADMIN);
  return { id: data.user.id, email: data.user.email ?? "" };
}
