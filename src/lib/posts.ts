import type { BlogPost, Locale } from "./database.types";
import { createPublicSupabaseClient, isSupabaseConfigured } from "./supabase";

function isLocalPreview(): boolean {
  return import.meta.env.DEV && !isSupabaseConfigured();
}

export async function getPublishedPosts(locale: Locale, limit?: number): Promise<BlogPost[]> {
  if (isLocalPreview()) return [];
  const supabase = createPublicSupabaseClient();
  let query = supabase
    .from("posts")
    .select("*")
    .eq("locale", locale)
    .eq("is_published", true)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw new Error(`Could not load published posts: ${error.message}`);
  return data;
}

export async function getPublishedPost(locale: Locale, slug: string): Promise<BlogPost | null> {
  if (isLocalPreview()) return null;
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("locale", locale)
    .eq("slug", slug)
    .eq("is_published", true)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();

  if (error) throw new Error(`Could not load the requested post: ${error.message}`);
  return data;
}

export async function getTranslatedPost(
  translationKey: string,
  locale: Locale,
): Promise<Pick<BlogPost, "slug"> | null> {
  if (isLocalPreview()) return null;
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("posts")
    .select("slug")
    .eq("translation_key", translationKey)
    .eq("locale", locale)
    .eq("is_published", true)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();

  if (error) throw new Error(`Could not load the translated post: ${error.message}`);
  return data;
}

export function postPath(post: Pick<BlogPost, "locale" | "slug">): string {
  const prefix = post.locale === "ro" ? "/ro" : "";
  return `${prefix}/guides/${encodeURIComponent(post.slug)}/`;
}
