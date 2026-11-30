import { z } from "astro/zod";

const translationSchema = z.object({
  locale: z.enum(["en", "ro"]),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase, hyphen-separated URL slug."),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(320),
  destination: z.string().trim().min(1).max(100),
  region: z.enum([
    "Africa",
    "Asia",
    "Antarctica",
    "Europe",
    "North America",
    "Oceania",
    "South America",
    "The Americas",
  ]),
  category: z.string().trim().min(1).max(80),
  body_markdown: z.string().max(100_000),
  cover_image_url: z.string().trim().refine(
    (value) => value === "" || /^https:\/\//i.test(value),
    "Cover images must use an HTTPS URL.",
  ),
  cover_image_alt: z.string().trim().max(300),
  is_featured: z.boolean(),
  is_published: z.boolean(),
  publish_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const timestamp = Date.parse(`${value}T00:00:00.000Z`);
      return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
    })
    .nullable(),
});

export const postUpsertSchema = z.object({
  translation_key: z.uuid(),
  translations: z.array(translationSchema).min(1).max(2),
}).superRefine(({ translations }, context) => {
  if (new Set(translations.map(({ locale }) => locale)).size !== translations.length) {
    context.addIssue({
      code: "custom",
      message: "Only one version per language can be saved at a time.",
      path: ["translations"],
    });
  }
});

export const postIdSchema = z.uuid();
