import type { APIRoute } from "astro";
import { getPublishedPosts, postPath } from "../lib/posts";

export const GET: APIRoute = async ({ site }) => {
  if (!site) {
    throw new Error("Set the public site URL in astro.config.mjs to generate a sitemap.");
  }

  const [englishPosts, romanianPosts] = await Promise.all([
    getPublishedPosts("en"),
    getPublishedPosts("ro"),
  ]);
  const staticPaths = ["/", "/about/", "/destinations/", "/ro/", "/ro/about/", "/ro/destinations/"];
  const postPaths = [...englishPosts, ...romanianPosts].map(postPath);
  const locations = [...staticPaths, ...postPaths]
    .map((path) => new URL(path, site).href)
    .map((url) => `<url><loc>${escapeXml(url)}</loc></url>`)
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" } },
  );
};

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (character) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;",
    };
    return entities[character] ?? character;
  });
}
