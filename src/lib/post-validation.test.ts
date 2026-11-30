import { describe, expect, it } from "vitest";
import { postIdSchema, postUpsertSchema } from "./post-validation";

const validTranslation = {
  locale: "en",
  slug: "weekend-in-kyoto",
  title: " A weekend in Kyoto ",
  description: " A thoughtful city guide. ",
  destination: " Kyoto ",
  region: "Asia",
  category: "City guides",
  body_markdown: "A story.",
  cover_image_url: "https://images.example.com/kyoto.jpg",
  cover_image_alt: "A Kyoto street at dusk",
  is_featured: false,
  is_published: true,
  publish_date: "2026-04-15",
};

const validPost = {
  translation_key: "f919e28b-e539-4be6-b4f6-50d5ff9fa4ef",
  translations: [validTranslation],
};

describe("postUpsertSchema", () => {
  it("accepts a valid translation and trims human-readable fields", () => {
    const result = postUpsertSchema.parse(validPost);

    expect(result.translations[0].title).toBe("A weekend in Kyoto");
    expect(result.translations[0].destination).toBe("Kyoto");
  });

  it("accepts one translation per locale and an empty optional image URL", () => {
    const result = postUpsertSchema.safeParse({
      ...validPost,
      translations: [
        { ...validTranslation, cover_image_url: "" },
        { ...validTranslation, locale: "ro", slug: "weekend-in-kyoto-ro" },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects duplicate locales and more than two translations", () => {
    const duplicateLocale = postUpsertSchema.safeParse({
      ...validPost,
      translations: [validTranslation, { ...validTranslation, slug: "another-slug" }],
    });
    const tooMany = postUpsertSchema.safeParse({
      ...validPost,
      translations: [
        validTranslation,
        { ...validTranslation, locale: "ro", slug: "romanian-slug" },
        { ...validTranslation, locale: "en", slug: "third-slug" },
      ],
    });

    expect(duplicateLocale.success).toBe(false);
    expect(tooMany.success).toBe(false);
  });

  it("rejects invalid IDs, slugs, dates, and non-HTTPS image URLs", () => {
    expect(postUpsertSchema.safeParse({ ...validPost, translation_key: "not-a-uuid" }).success).toBe(false);
    expect(postUpsertSchema.safeParse({
      ...validPost,
      translations: [{ ...validTranslation, slug: "Not a slug" }],
    }).success).toBe(false);
    expect(postUpsertSchema.safeParse({
      ...validPost,
      translations: [{ ...validTranslation, publish_date: "2026-02-29" }],
    }).success).toBe(false);
    expect(postUpsertSchema.safeParse({
      ...validPost,
      translations: [{ ...validTranslation, publish_date: "15/04/2026" }],
    }).success).toBe(false);
    expect(postUpsertSchema.safeParse({
      ...validPost,
      translations: [{ ...validTranslation, cover_image_url: "http://example.com/image.jpg" }],
    }).success).toBe(false);
  });

  it("rejects invalid regions and empty required text", () => {
    expect(postUpsertSchema.safeParse({
      ...validPost,
      translations: [{ ...validTranslation, region: "Atlantis" }],
    }).success).toBe(false);
    expect(postUpsertSchema.safeParse({
      ...validPost,
      translations: [{ ...validTranslation, title: "   " }],
    }).success).toBe(false);
  });

  it("accepts every continent and preserves the legacy Americas value", () => {
    const regions = [
      "Africa",
      "Asia",
      "Antarctica",
      "Europe",
      "North America",
      "Oceania",
      "South America",
      "The Americas",
    ];

    for (const region of regions) {
      expect(postUpsertSchema.safeParse({
        ...validPost,
        translations: [{ ...validTranslation, region }],
      }).success).toBe(true);
    }
  });
});

describe("postIdSchema", () => {
  it("accepts UUIDs and rejects other identifiers", () => {
    expect(postIdSchema.safeParse(validPost.translation_key).success).toBe(true);
    expect(postIdSchema.safeParse("post-1").success).toBe(false);
  });
});
