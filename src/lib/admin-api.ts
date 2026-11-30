import type { APIContext } from "astro";

export function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

export type AdminAccess<T = APIContext["locals"]["supabase"]> =
  | { authorized: true; supabase: T }
  | { authorized: false; response: Response };

export function adminAccessFor<T>(
  supabase: T,
  user: { app_metadata: Record<string, unknown> } | null,
  error: unknown,
): AdminAccess<T> {
  if (error || !user) {
    return {
      authorized: false,
      response: jsonResponse({ error: "Please sign in to continue." }, 401),
    };
  }

  if (!hasAdminRole(user.app_metadata)) {
    return {
      authorized: false,
      response: jsonResponse({ error: "This account is not an administrator." }, 403),
    };
  }

  return { authorized: true, supabase };
}

export async function requireAdmin(context: APIContext) {
  const supabase = context.locals.supabase;
  if (!supabase) {
    return {
      authorized: false,
      response: jsonResponse({ error: "Configure Supabase before using the admin publishing desk." }, 503),
    } satisfies AdminAccess;
  }

  const { data, error } = await supabase.auth.getUser();
  return adminAccessFor(supabase, data.user, error);
}

export function hasAdminRole(appMetadata: Record<string, unknown> | null | undefined): boolean {
  return appMetadata?.role === "admin";
}

export function asPublishedAt(publishDate: string | null, isPublished: boolean): string | null {
  if (!isPublished) return null;
  if (!publishDate) return new Date().toISOString();
  return new Date(`${publishDate}T12:00:00.000Z`).toISOString();
}
