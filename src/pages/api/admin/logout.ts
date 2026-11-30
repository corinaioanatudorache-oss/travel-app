import type { APIRoute } from "astro";
import { isSameOriginRequest, jsonResponse } from "../../../lib/admin-api";

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }
  if (!locals.supabase) {
    return jsonResponse({ error: "Configure Supabase before using the admin publishing desk." }, 503);
  }

  const { error } = await locals.supabase.auth.signOut();
  if (error) {
    return jsonResponse({ error: "Could not end the session. Please try again." }, 500);
  }

  return jsonResponse({ ok: true });
};
