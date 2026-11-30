import type { APIRoute } from "astro";
import { hasAdminRole, jsonResponse } from "../../../lib/admin-api";

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  if (!locals.supabase) {
    return jsonResponse({ error: "Configure Supabase before using the admin publishing desk." }, 503);
  }

  const { data, error } = await locals.supabase.auth.getUser();

  if (error || !data.user) {
    return jsonResponse({ authenticated: false });
  }

  return jsonResponse({
    authenticated: true,
    isAdmin: hasAdminRole(data.user.app_metadata),
    email: data.user.email ?? "",
  });
};
