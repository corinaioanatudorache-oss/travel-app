import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedPosts } from "../lib/posts";

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error("Set the public site URL in astro.config.mjs to generate the English RSS feed.");
  }

  const posts = await getPublishedPosts("en");
  return rss({
    title: "Explore the unknown",
    description: "Nature-first travel inspiration, hiking guides, wild places, and practical tips.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: post.published_at ? new Date(post.published_at) : undefined,
      link: `/guides/${post.slug}/`,
    })),
  });
}
