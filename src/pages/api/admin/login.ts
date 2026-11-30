import type { APIRoute } from "astro";
import { hasAdminRole, isSameOriginRequest, jsonResponse } from "../../../lib/admin-api";

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }
  if (!locals.supabase) {
    return jsonResponse({ error: "Configure Supabase before signing in." }, 503);
  }

  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return jsonResponse({ error: "Enter a valid email address and password." }, 400);
  }

  if (
    typeof credentials !== "object" ||
    credentials === null ||
    !("email" in credentials) ||
    !("password" in credentials) ||
    typeof credentials.email !== "string" ||
    typeof credentials.password !== "string" ||
    !credentials.email.trim() ||
    !credentials.password
  ) {
    return jsonResponse({ error: "Enter a valid email address and password." }, 400);
  }

  const { data, error } = await locals.supabase.auth.signInWithPassword({
    email: credentials.email.trim(),
    password: credentials.password,
  });

  if (error || !data.user) {
    return jsonResponse({ error: "Email or password is incorrect." }, 401);
  }

  if (!hasAdminRole(data.user.app_metadata)) {
    await locals.supabase.auth.signOut();
    return jsonResponse({ error: "This account is not an administrator." }, 403);
  }

  return jsonResponse({ ok: true });
};
