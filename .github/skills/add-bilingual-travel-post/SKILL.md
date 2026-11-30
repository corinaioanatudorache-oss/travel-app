---
name: add-bilingual-travel-post
description: Draft, translate, edit, or prepare an Explore the unknown travel post and its cover image for the authenticated Supabase-backed admin editor.
---

# Add a bilingual travel post

Use this skill when the user asks to create, translate, update, or prepare an English or Romanian Explore the unknown story, itinerary, destination guide, or its photos.

## Workflow

1. Clarify only details needed to write accurately: destination, trip dates or season, trip style, intended reader, and which details come from the user's own experience. Never present invented visits, costs, opening hours, safety advice, or recommendations as verified first-hand facts.
2. Research current, changeable logistics from official local sources when available. Clearly identify anything that still needs checking. Ask the user for missing personal observations rather than fabricating them.
3. Prepare the English and Romanian versions as separate, natural editorial pieces. Preserve facts and meaning, not English word order. If only one language is ready, leave the other version blank and do not imply a translation exists.
4. Create a concise, readable title, search-friendly description, unique lowercase hyphen-separated slug for each language, destination, continent, and category. Choose among all seven continents. Prioritize nature and hiking, natural places, travel tips, and honest recommendations; use city-break coverage less often. Keep both language versions under the same translation key in the admin editor.
5. Structure the story for skimming: a brief introduction; useful H2 sections; itinerary or practical advice where relevant; and a short closing. Use Markdown headings, lists, emphasis, and links. Keep the writer's voice personal, specific, useful, and honest rather than imitating another publication.
6. Check that the copy is clear, internally consistent, and not keyword-stuffed. Add dates and first-person claims only when the user supplies or verifies them. Separate sponsored, gifted, affiliate, or otherwise compensated recommendations from ordinary editorial claims.
7. Prepare a cover photo only if the user supplies or authorizes one. Confirm permission to publish it. Prefer a clear landscape image, crop thoughtfully, compress it to 4 MB or less, and export as JPEG, PNG, or WebP (not SVG). Upload it in `/admin/`; do not commit private photos or credentials.
8. Write descriptive, concise alt text in each language that describes the meaningful image content. Do not use alt text for keyword stuffing. A decorative image should have empty alt text if the editor and display context support it.
9. Provide a final checklist with both slugs, the destination/category, photo rights and alt text, remaining fact checks, and whether each language is still draft or ready to publish. Never publish without the user's approval.

## Publishing constraints

- Use the `/admin/` editor for post data and image uploads. Do not add a story by hard-coding it into a page or SQL seed.
- Upload only JPEG, PNG, and WebP files up to 4 MB. The server verifies file signatures; do not bypass that validation.
- The shared `translation_key` links translated versions, while each locale has its own slug and publication status.
- Posts are Markdown stored in Supabase. Do not insert raw HTML or scripts into post content.
- Never ask the user to paste a password, service-role key, or other secret into chat or a post. Do not place secrets in `PUBLIC_` environment variables or tracked files.
- The example seed posts are drafts and are not evidence of actual travel. Replace them with verified user-owned content before publishing.
