# Irorun

Nigerian legal research platform. Next.js 14 (App Router) + Supabase (Postgres) + Meilisearch + Claude API.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
   In Supabase, Authentication > URL Configuration: set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs. For quick local testing you can turn off "Confirm email" under Providers > Email.
4. Run Meilisearch: `docker run -p 7700:7700 -e MEILI_MASTER_KEY=devkey getmeili/meilisearch:latest`
5. `npm run index` to push judgments into the search index (scripts read `.env`, so also copy your values to `.env`).
6. `npm run dev`, then open http://localhost:3000

## Layout
- `src/app/` pages: dashboard, `/search`, `/judgments/[id]`
- `src/app/api/` `search`, `citations` (format + existence check), `assistant` (RAG over your judgments)
- `src/lib/` Supabase, Meilisearch and citation helpers
- `scripts/index-judgments.ts` syncs Postgres to Meilisearch

## Library
Bookmarks and research folders live in `/library` and `/folders/[id]`. They use server actions (`src/app/library/actions.ts`) and RLS, so each user only sees their own. If you ran `schema.sql` before folders existed, run `supabase/002_folders.sql` alone.

## AI token metering
Every assistant call records the input and output tokens Anthropic reports into `ai_usage` (written only by the server). `/api/assistant` refuses with 429 once a user passes `AI_MONTHLY_TOKEN_LIMIT` for the month. Run `supabase/003_ai_usage.sql` once.

## Auth
Email and password via Supabase Auth. `middleware.ts` refreshes the session and sends signed-out visitors to `/login` (API routes get 401). Pages read through `lib/supabase/server.ts`, which acts as the signed-in user so RLS applies. `lib/supabase-admin.ts` bypasses RLS and is not used by any page.

## Next
Password reset, legislation pages, PDF export, Paystack subscriptions, and a lawful judgment data source.
The service-role key and Anthropic key are server-only: never import `lib/supabase.ts` in a client component.

## Public pages
`/` (home) and `/about` are public. `/login` and `/signup` sit under the same header. Signed-in users go to `/dashboard`. The palette and fonts live in `tailwind.config.ts` and `src/app/layout.tsx`.

## Assistant and memos
`/assistant` answers from the whole library; the panel on each judgment answers from that judgment. On a folder page, **Generate memo** drafts a memo from up to 6 judgments in the folder. Both routes check the monthly token limit, log usage, strip references to sources that were not supplied, and warn about any citation that is not in the supplied judgments. Set `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` in `.env.local`.

## Importing judgments in bulk
1. Run `supabase/004_sources.sql` once, then `npm install`.
2. Put the files (PDF or TXT) you are allowed to use in a folder. Optionally add a `manifest.csv` (see `scripts/manifest.example.csv`) with title, citation, court, year, judge, subject.
3. `npm run import -- ./folder --source "Source name" --licence "Licence text"`. A new source is created **unapproved**; approve it in the SQL Editor once you have confirmed the licence, then run the import again.
4. Files missing court or year are skipped and listed in `import-report.csv`. Scanned PDFs are stored but flagged `needs_review` until OCR is added. Imported records are indexed for search automatically.


## Settings, test mode and test ingestion (admins)
1. Run `supabase/006_settings_ingest.sql` once.
2. Set `ADMIN_USER_IDS` (your ID is under Authentication > Users in Supabase) and `CREDENTIALS_ENCRYPTION_KEY` (see `.env.example`), then restart.
3. Open `/settings`. Keys are AES-256-GCM encrypted before they are stored and are never sent back to the browser. Without the encryption key nothing can be saved.
4. **AI provider:** switch between Anthropic and GitHub Models (free, rate limited, test only). Use "Test connection" after saving a token.
5. **Test ingestion:** runs fetch, clean, de-duplicate, store and index on free test APIs. Records are flagged `is_test`, use court code `TEST`, and "Delete all test data" removes them. CLI: `npm run ingest -- dummyjson --limit 10`.

## Look and feel
Glassmorphism design system: `.glass`, `.glass-dark`, `.btn-primary` in `src/app/globals.css`; colours, radii and animations in `tailwind.config.ts`. Public pages use artwork in `public/images`; see its README to add photography. The sliding cards are `src/components/FeatureCarousel.tsx` (native scroll-snap, swipe, arrows, dots, autoplay that stops on touch/hover/reduced motion).
