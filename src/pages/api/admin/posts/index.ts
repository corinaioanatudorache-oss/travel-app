import type { APIRoute } from "astro";
import { asPublishedAt, isSameOriginRequest, jsonResponse, requireAdmin } from "../../../../lib/admin-api";
import { postUpsertSchema } from "../../../../lib/post-validation";

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const access = await requireAdmin(context);
  if (!access.authorized) return access.response;

  const { data, error } = await access.supabase
    .from("posts")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(500);

  if (error) {
    return jsonResponse({ error: "Could not load posts. Please try again." }, 500);
  }

  return jsonResponse({ posts: data });
};

export const POST: APIRoute = async (context) => {
  const { request } = context;
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  const access = await requireAdmin(context);
  if (!access.authorized) return access.response;

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return jsonResponse({ error: "The post data is not valid JSON." }, 400);
  }

  const parsed = postUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return jsonResponse({ error: parsed.error.issues[0]?.message ?? "Check the post fields and try again." }, 400);
  }

  const { translation_key, translations } = parsed.data;
  const rows = translations.map(({ publish_date, ...translation }) => ({
    ...translation,
    translation_key,
    published_at: asPublishedAt(publish_date, translation.is_published),
  }));
  const { data, error } = await access.supabase
    .from("posts")
    .upsert(rows, { onConflict: "translation_key,locale" })
    .select("*");

  if (error) {
    return jsonResponse({ error: "Could not save this post. Check that the URL slug is unique in its language." }, 400);
  }

  return jsonResponse({ posts: data });
};
