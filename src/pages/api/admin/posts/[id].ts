import type { APIRoute } from "astro";
import { isSameOriginRequest, jsonResponse, requireAdmin } from "../../../../lib/admin-api";
import { postIdSchema } from "../../../../lib/post-validation";

export const prerender = false;

export const DELETE: APIRoute = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  const access = await requireAdmin(context);
  if (!access.authorized) return access.response;

  const { id } = context.params;
  if (!id || !postIdSchema.safeParse(id).success) {
    return jsonResponse({ error: "Post not found." }, 404);
  }

  const { error, count } = await access.supabase
    .from("posts")
    .delete({ count: "exact" })
    .eq("id", id);

  if (error) {
    return jsonResponse({ error: "Could not delete the post. Please try again." }, 500);
  }
  if (count === 0) return jsonResponse({ error: "Post not found." }, 404);

  return jsonResponse({ ok: true });
};
