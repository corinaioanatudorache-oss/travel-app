import type { APIContext } from "astro";
import { describe, expect, it, vi } from "vitest";
import {
  adminAccessFor,
  asPublishedAt,
  hasAdminRole,
  isSameOriginRequest,
  jsonResponse,
  requireAdmin,
} from "./admin-api";

describe("jsonResponse", () => {
  it("sets JSON, no-store caching, and the requested status", async () => {
    const response = jsonResponse({ ok: true }, 201);

    expect(response.status).toBe(201);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ ok: true });
  });

  it("defaults to a successful status", () => {
    expect(jsonResponse({ ok: true }).status).toBe(200);
  });
});

describe("isSameOriginRequest", () => {
  it("accepts a matching Origin and rejects absent or mismatched origins", () => {
    expect(isSameOriginRequest(new Request("https://blog.example/admin", {
      headers: { origin: "https://blog.example" },
    }))).toBe(true);
    expect(isSameOriginRequest(new Request("https://blog.example/admin"))).toBe(false);
    expect(isSameOriginRequest(new Request("https://blog.example/admin", {
      headers: { origin: "https://attacker.example" },
    }))).toBe(false);
  });
});

describe("admin access", () => {
  it("returns 401 for missing users and auth errors", () => {
    const missing = adminAccessFor({}, null, null);
    const errored = adminAccessFor({}, { app_metadata: { role: "admin" } }, new Error("Auth failed"));

    expect(missing.authorized).toBe(false);
    expect(errored.authorized).toBe(false);
    if (!missing.authorized && !errored.authorized) {
      expect(missing.response.status).toBe(401);
      expect(errored.response.status).toBe(401);
    }
  });

  it("returns 403 for a signed-in non-admin and permits the provider admin role", () => {
    const regularUser = adminAccessFor({}, { app_metadata: { role: "writer" } }, null);
    const administrator = adminAccessFor("client", { app_metadata: { role: "admin" } }, null);

    expect(regularUser.authorized).toBe(false);
    if (!regularUser.authorized) expect(regularUser.response.status).toBe(403);
    expect(administrator).toEqual({ authorized: true, supabase: "client" });
  });

  it("requires the role in app metadata, not user-editable metadata", () => {
    expect(hasAdminRole({ role: "admin" })).toBe(true);
    expect(hasAdminRole({})).toBe(false);
    expect(hasAdminRole({ role: "writer" })).toBe(false);
    expect(hasAdminRole({ user_metadata: { role: "admin" } })).toBe(false);
    expect(hasAdminRole(null)).toBe(false);
    expect(hasAdminRole(undefined)).toBe(false);
  });

  it("gets the current user before granting access", async () => {
    const supabase = {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { app_metadata: { role: "admin" } } },
          error: null,
        }),
      },
    };
    const context = { locals: { supabase } } as unknown as APIContext;

    const access = await requireAdmin(context);

    expect(supabase.auth.getUser).toHaveBeenCalledOnce();
    expect(access.authorized).toBe(true);
  });

  it("returns a clear service-unavailable response when Supabase is not configured", async () => {
    const context = { locals: {} } as APIContext;

    const access = await requireAdmin(context);

    expect(access.authorized).toBe(false);
    if (!access.authorized) expect(access.response.status).toBe(503);
  });
});

describe("asPublishedAt", () => {
  it("clears the publication timestamp for drafts", () => {
    expect(asPublishedAt("2026-04-15", false)).toBeNull();
  });

  it("uses the supplied date or the current time when publishing", () => {
    expect(asPublishedAt("2026-04-15", true)).toBe("2026-04-15T12:00:00.000Z");
    expect(asPublishedAt(null, true)).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  });
});
