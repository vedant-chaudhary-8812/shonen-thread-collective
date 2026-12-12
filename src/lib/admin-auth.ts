import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { getBrowserSupabase } from "@/integrations/supabase/client";

/**
 * Server-function middleware for admin-only endpoints.
 * Client side: attaches the signed-in admin's Supabase access token.
 * Server side: verifies the token and admin membership before the handler runs.
 */
export const adminAuth = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const { data } = await getBrowserSupabase().auth.getSession();
    const token = data.session?.access_token;
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(async ({ next }) => {
    const { requireAdmin } = await import("./admin-auth.server");
    const admin = await requireAdmin(getRequest());
    return next({ context: { admin } });
  });
