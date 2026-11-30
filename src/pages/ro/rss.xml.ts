import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedPosts } from "../../lib/posts";

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error("Set the public site URL in astro.config.mjs to generate the Romanian RSS feed.");
  }

  const posts = await getPublishedPosts("ro");
  return rss({
    title: "Explore the unknown",
    description: "Inspirație pentru călătorii în natură, drumeții, locuri sălbatice și sfaturi practice.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: post.published_at ? new Date(post.published_at) : undefined,
      link: `/ro/guides/${post.slug}/`,
    })),
  });
}
