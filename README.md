# Explore the unknown

A bilingual, nature-first travel blog in English and Romanian. Explore the unknown focuses on hikes, natural places, practical travel tips, and thoughtful recommendations; city breaks are included less often. It pairs an Astro + TypeScript website with Supabase for posts, administrator sign-in, and image storage, and is configured to run on Vercel.

The public blog is in English at `/` and Romanian at `/ro/`. Posts are written in the admin publishing desk at `/admin/`; each language version can be saved as a draft or published independently.

## Technology and project layout

- **Astro + TypeScript** render fast, search-friendly pages on the server. Shared page components keep the English and Romanian layouts consistent.
- **Supabase Postgres** stores both language versions of each story. The matching `translation_key` connects translations; each version has its own URL slug and publishing status.
- **Supabase Auth** checks your email and password. Postgres Row Level Security (RLS) also checks the administrator role before allowing edits; hiding the dashboard alone would not protect the data.
- **Supabase Storage** holds cover photos. Uploads are restricted to administrators and checked for actual JPEG, PNG, or WebP content (maximum 4 MB).
- **Vercel** runs the Astro server-rendered site. Images use a shared cover URL, and story text is Markdown rendered with HTML sanitization.
- **`.github/skills/add-bilingual-travel-post/SKILL.md`** is a project-specific Copilot skill for drafting, translating, and preparing posts and their photos.
- **`.github/skills/test-after-code-changes/SKILL.md`** requires running unit tests after code edits and retesting after fixes or refactors.
- Destinations are organized into all seven continents. Suggested story categories are **Nature & hikes**, **Natural places**, **Travel tips**, **Recommendations**, and **City breaks** (a smaller focus).

Important directories:

```text
src/components/          Reusable home, article, about, and destination pages
src/lib/                 Post data access, language strings, validation, Supabase clients
src/pages/               English routes, /ro/ routes, admin, and server APIs
src/scripts/admin.ts     Admin editor interactions
src/styles/              Public and admin styles
supabase/migrations/     Database schema, permissions, and continent regions
supabase/scripts/        Safe administrator role setup
supabase/seed.sql        Optional unpublished EN/RO example drafts
supabase/tests/          Database permission tests
```

## Start locally

Use Node.js 22.23.4 or newer.

1. Create a Supabase project. Its free plan is sufficient to start; free projects may pause after a period of inactivity and have storage, database, and traffic limits.
2. In the Supabase project, run the SQL files in `supabase/migrations/` in filename order using the SQL Editor. If the original schema is already installed, run the new continent migration. Optionally run `supabase/seed.sql` there to add unpublished example posts.
3. In **Authentication → Providers → Email**, enable email/password sign-in and disable public sign-ups.
4. In **Authentication → Users**, create your administrator account. Open [`supabase/scripts/grant-admin-role.sql`](./supabase/scripts/grant-admin-role.sql), replace `admin@example.com` with the exact email you used, and run the script in the Supabase SQL Editor. It promotes only an existing matching Auth user and raises an error if no unique match exists. Sign out and back in after changing the role. The app trusts the provider-managed `app_metadata` claim—not user-editable profile metadata. Do not expose an admin/service-role key to the website.
5. Copy `.env.example` to `.env` and set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project's API settings. These are the project URL and publishable/anon key, **not** a service-role or secret key. Keep `.env` private; it is ignored by Git. If you have not created a Supabase project yet, the public pages can still be previewed locally without posts; admin sign-in and publishing require this configuration.
6. Install dependencies and start the development server:

   ```sh
   npm install
   npm run dev
   ```

   Open the local URL printed by Astro, then visit `/admin/` and sign in with the account you created in Supabase.

To deploy, connect the repository to Vercel and add the same two `PUBLIC_` environment variables in the project's environment settings. Set the real canonical domain in `astro.config.mjs`, then redeploy. The example domain in the config, sitemap, and `public/robots.txt` must be replaced before launch.

## URLs and languages

| Page | English | Română |
| --- | --- | --- |
| Home | `/` | `/ro/` |
| Destinations | `/destinations/` | `/ro/destinations/` |
| About | `/about/` | `/ro/about/` |
| A post | `/guides/your-post-slug/` | `/ro/guides/your-post-slug/` |
| RSS | `/rss.xml` | `/ro/rss.xml` |
| Admin | `/admin/` | Admin interface is shared |
| Sitemap | `/sitemap.xml` | Includes both languages |

Use the language switcher to visit the paired translation when it exists. If it does not exist yet, the switcher points to the other language's homepage. English and Romanian copy should be written and reviewed separately; the site does not auto-translate posts. Each page supplies its document language, canonical URL, and language alternates for search engines.

## Add a post and its photos

1. Sign in at `/admin/`.
2. Choose **New story**. Write at least one language version; fill the other version too when its translation is ready. Both versions use one shared translation key.
3. Add a short URL slug (`trail-through-the-dolomites`), title, summary, destination, continent, category, image description (alt text), and story. The slug is suggested from the title and can be edited. Suggested categories are Nature & hikes, Natural places, Travel tips, Recommendations, and City breaks. Use Markdown headings, lists, links, and emphasis in the story field.
4. Upload a JPEG, PNG, or WebP cover photo up to 4 MB, or provide an HTTPS image URL. The same cover is used by both translations; alt text is language-specific. Use images you own or have permission to publish, and write useful alt text.
5. Save as a draft, preview the public page, and mark the version(s) **Publish** when ready. Each language version publishes independently. A future publication date schedules a post.

The example seed stories are drafts, not first-hand travel reports. Replace their text and photos before publishing. Travel details change, so verify opening times, prices, rules, trail access, and safety information with current official sources.

For AI-assisted writing, follow the [add bilingual travel post skill](./.github/skills/add-bilingual-travel-post/SKILL.md).

## Admin security

- Passwords are checked and managed by Supabase Auth; this app does not store them.
- Public user registration is disabled in Supabase setup. Create the administrator account yourself in the Supabase dashboard.
- The server uses secure, HTTP-only, same-site session cookies. State-changing admin endpoints check the request origin.
- Admin API handlers verify the user with Supabase and require the provider-managed admin role. Database RLS policies independently restrict drafts and writes. The image bucket permits public reading of published image URLs but restricts uploads and deletes to admins.
- The site uses only the Supabase publishable key. Never add a Supabase service-role/secret key, password, or private token to `PUBLIC_` variables, client code, or Git.

No application can promise absolute safety. Keep Astro and dependencies updated, use a unique strong password, enable available MFA for the administrator account, protect your Supabase/Vercel accounts with MFA, and back up your posts and images.

## Free plans and monetization

The starter uses free plans and open-source packages; no paid plugin or ad service is included. Free-plan limits and terms can change:

- [Supabase Free](https://supabase.com/pricing) currently has database, storage, and traffic quotas and can pause inactive projects. Check the current pricing page before relying on it for a live site.
- [Vercel Hobby](https://vercel.com/docs/plans/hobby) is free, but Vercel's [terms](https://vercel.com/legal/terms#hobby-plan) restrict Hobby use to personal or non-commercial projects. Do not assume it permits an ad-supported or otherwise monetized blog. Before adding ads or affiliate revenue, check current terms and move to an eligible host/plan if needed. Vercel Pro is paid; a free commercially permitted host may be another option, but migrating requires checking its Astro server-runtime and Supabase support.
- Ads are not installed. When you are ready, choose a provider, review its policies and audience/jurisdiction requirements, add the necessary privacy/cookie disclosures and consent controls, and keep ads clearly distinct from editorial content.

## Checks and database tests

```sh
npm run check
npm run build
npm run test
npm run test:coverage
npm run preview
```

The Vitest unit tests cover post validation, language/path helpers, admin authorization, image signature checks, and safe Markdown rendering. Coverage thresholds are enforced for those logic modules. To run the separate RLS tests in `supabase/tests/`, install the [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker, then run `supabase start` and `supabase test db`. The local database reset uses the checked-in migration and optional seed data. No hosted credentials are needed for unit tests, TypeScript checks, or the production build.

## How this differs from WordPress

WordPress is a full content-management system with a built-in editor, users, database, themes, and a large plugin ecosystem. It is often easier to start editing without a custom admin interface, but the site's operation and security depend on the WordPress core, theme, plugins, hosting, and update process.

This project uses Astro for the site and a small purpose-built editor backed by Supabase. It has fewer general-purpose plugins and no WordPress/PHP runtime, and its database permissions are explicit. In exchange, setup is more technical: you configure Supabase and Vercel, keep dependencies current, and maintain the custom editor. Astro is **not automatically safer than WordPress**; a weak password, incorrect RLS policy, leaked key, unpatched dependency, or poor hosting configuration can still create risk. WordPress can also be run securely when maintained and configured well.

## Further reading

- [Astro documentation](https://docs.astro.build/)
- [Supabase Auth SSR guide](https://supabase.com/docs/guides/auth/server-side)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Vercel Astro adapter](https://docs.astro.build/en/guides/integrations-guide/vercel/)
