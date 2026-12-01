# CLAUDE.md

Website for **BG Porchfest**, a free, one-day live music festival held on neighborhood porches around Eberly Ave in Bowling Green, Ohio. The site is maintained about once or twice a year. Festival content (date, lineup, porches, sponsors, links) is managed by non-technical organizers in the `/admin` panel. The audience is festival-goers, many of them on phones the day of the event.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9 (`strict`, but `noImplicitAny: false`), Node >= 20.9 for the app; the migration script needs Node >= 22 locally (built-in WebSocket)
- Tailwind CSS 4, configured in CSS (`@theme` in `src/app/globals.css`; there is no `tailwind.config`). Custom colors: `dark-blue`, `base-blue`, `light-blue`, `base-orange`
- Neon Postgres via `@neondatabase/serverless` (`sql` tagged template in `src/lib/db.ts`, which returns a rows array), plus Vercel Analytics, hosted on Vercel
- Fonts from `next/font/google`: Bebas Neue (public site body default), Lilita One, Montserrat. The admin uses the system font stack (`font-sans`).

## Commands

```bash
npm run dev          # local dev server (needs .env.local with DATABASE_URL, plus ADMIN_PASSWORD for /admin)
npm run build        # production build (queries the database to pre-render pages)
npm run typecheck    # tsc --noEmit
npm run lint         # eslint flat config (eslint.config.mjs)
npm run format:fix   # prettier (single quotes, JSX single quotes, tailwind class sorting)
npm run db:migrate   # list pending migrations (read-only)
npm run db:migrate -- --apply --host=<endpoint-id>   # apply them (see Database below)
```

There are no tests. To verify a change, run typecheck, lint and build, then `npm start` and load the pages (a headless Chrome driven over the DevTools protocol works well for admin flows).

Dependencies are updated manually, typically once a year. There is no Dependabot; the user decided against it for now.

## Database and environments

- **`.env.local` points `DATABASE_URL` at the Neon `dev` branch** (endpoint `ep-flat-sea-a4gif91z`), a copy of production. Admin forms can be tested freely there. Production (`ep-weathered-bar-a4vhhm1w`) is the commented-out `# PROD DATABASE_URL` line. The `POSTGRES_*` vars still point at production but the app reads `DATABASE_URL` first. Always check which endpoint you're on before writing data.
- **Vercel previews** use `PREVIEW_DATABASE_URL` (set in Vercel for Preview deployments of the `admin-rebuild` branch, pointing at the dev branch) when `VERCEL_ENV === 'preview'`; see `src/lib/db.ts`. Production ignores it. `DATABASE_URL` itself is managed by the Neon integration and can't be changed per environment.
- **Migrations** are plain SQL files in `db/migrations/`, applied in name order by `scripts/migrate.mjs`, each in one transaction, recorded in `schema_migrations`. `--host` must match the target endpoint, so a migration can't hit the wrong database by accident. Write migrations to be additive where possible, so the previous deployment keeps working until the new code is live; remove old tables and columns in a later migration.
- **Deploy order for schema changes:** apply the migration to production first, then deploy. The build pre-renders pages from the database, so new code fails to build against an old schema (Vercel then keeps serving the previous deployment).
- The old `schedule` table and `bands.bio2` are still present but unused since migration 001; a future cleanup migration should drop them.

## Data model (Postgres)

- `settings` (one row, `id = 1`): `festival_date` (date), `contact_name`, `contact_email`, `facebook_url`, `band_application_url`, `poster_year`, `map_year`. The year shown everywhere is derived from `festival_date`. `poster_year`/`map_year` record which festival year the poster/map files in `/public` are for; the public site shows them only when that matches the festival year (`isCurrentYear` in `format.ts`) and shows "Coming soon" otherwise.
- `bands`: `id` (identity PK), `name`, `pagelink` (unique URL slug, generated from the name on create and kept on rename), `imglink` (path under `/public`), `bio1`, `website_url`. A reusable library across years.
- `porches`: `id`, `address`, `note` (e.g. "back patio"); unique on (address, note).
- `performances`: `id`, `band_id` → bands, `porch_id` → porches (both `ON DELETE CASCADE`), `start_time`/`end_time` (`time`; the date comes from settings; `end > start` enforced).
- `sponsors`: `id`, `name`, `tier` (diamond/platinum/gold/silver), `logo_url` (blank = shown as text), `website_url` (may be an internal `/home/...` path), `logo_on_white`, `active`.
- Dates and times are always selected as text (`::text`) and formatted with `src/lib/format.ts`, so nothing shifts with server timezones.

## Layout

- `/` permanently redirects to `/home` (`next.config.mjs`).
- `src/app/home/*` is the public site: `page.tsx` (landing), `schedule/`, `map/`, `about/` (band list), `about/[band]/` (band detail by `pagelink`), `info/`. `home/layout.tsx` has the NavBar, `SponsorTiles` and footer, and reads settings.
- `src/app/admin/`:
  - `layout.tsx`: `force-dynamic`, responsive viewport (overrides the public 780px viewport), `.admin-root` wrapper.
  - `login/`: login page and login/logout actions.
  - `(panel)/`: route group with the header and nav. Pages: dashboard (checklist), `festival` (settings + "Start a new year"), `schedule`, `bands`, `porches`, `sponsors`, each with `new/` and `[id]/` pages and a shared `*Form.tsx`.
  - `actions.ts`: all admin server actions. They validate input, call `lib/data.ts`, then `redirect('/admin/...?saved=<message>')` or return `FormState` errors.
  - `_components/`: `ui.tsx` (layout pieces), `form.tsx` (`AdminForm`, fields that keep submitted values on error, `ConfirmDelete`), `chrome.tsx` (nav, "Saved" banner), `params.ts` (`idParam` → 404 on bad ids).
- `src/lib/`: `db.ts` (client), `data.ts` (all reads and writes), `definitions.ts` (row types), `format.ts` (date/time/slug helpers), `schedule.ts` (overlap warnings), `auth.ts` + `session.ts` (admin auth).
- `public/` holds static images: `bands/`, `Sponsors/`, `grid/` (home photo strip), plus the poster and map. **Photo and logo uploads aren't built yet**, so new images are added to the repo and their path is entered in the admin.

## Rules for `lib/data.ts`

- **Admin auth** (shared password, the user's choice for now): `ADMIN_PASSWORD` env var (Vercel + `.env.local`). `/admin/login` sets a 30-day httpOnly cookie signed with HMAC keyed by the password (`session.ts`); changing the password logs everyone out. Two layers, and both are required:
  1. `src/proxy.ts` (Next 16's renamed middleware) redirects `/admin/*` (except `/admin/login`) without a valid session.
  2. **Every exported write in `data.ts` starts with `await requireAdmin()`.** Server actions are public endpoints callable from any URL.
     If `ADMIN_PASSWORD` is unset, nobody can log in (fails closed). `session.ts` must not import `server-only` because the proxy uses it.
- **Every write ends with `refreshPublicPages()`** (`revalidatePath('/home', 'layout')`). Public pages are statically cached (`revalidate = 60` in `home/layout.tsx` and the DB pages), band pages are pre-built via `generateStaticParams`, and admin edits must show up immediately.
- Throw `UserFacingError` for problems the admin should see (e.g. duplicate porch); `actions.ts` shows its message on the form.

## Public site notes

- Loading UX: DB-backed routes have `loading.tsx` skeletons (`src/app/ui/LoadingSkeletons.tsx`), and NavBar labels pulse while navigation is pending (`useLinkStatus`). Use `<Link>`, not `<a>`, for internal links so prefetching works.
- Schedule and band list show a "will be announced soon" message when the schedule is empty (after "Start a new year").
- The info page hides the Band Application section when `band_application_url` is blank.

## Yearly rollover

Done by the organizers in `/admin`: Festival → **Start a new year** (sets the date, clears the schedule, keeps bands, porches and sponsors), then rebuild the schedule and update sponsors. Starting a new year automatically hides last year's poster and map ("Coming soon"). What still needs a developer, until uploads exist: replace the poster (`public/2026_Poster.png` and `2026_Poster_Preview.png`, imported in `Banner.tsx`) and the map (`public/PorchfestMap.png`, `PorchfestMap_Small.png`), deploy, then tick "The {year} poster/map has been added" on the admin Festival page. New band photos and sponsor logos are also added to the repo and their paths entered in the admin.

## Known issues / gotchas

- The public viewport is forced to `width: 780, initialScale: 0.5` in `src/app/layout.tsx`, and `body` has `min-width: 780px`, instead of being truly responsive (mobile redesign planned). The admin overrides both.
- Band photos in `public/bands` are multi-MB PNGs (`public/` is about 105MB). `next/image` optimizes what gets served, but prefer compressed JPG/WebP for new images.
- Tailwind v4 compatibility rules (border color, button cursor, white form fields) live in `globals.css` `@layer base`.
- Fonts are re-instantiated in many files rather than shared.

## Conventions

- Keep it simple. This is a small community site maintained by one developer, so avoid adding heavy infrastructure without a clear payoff, and propose new dependencies or services before adding them.
- Admin copy is written for non-technical users: plain words, no jargon, explain consequences before destructive actions.
- Match existing Prettier style (single quotes, 2 spaces, trailing commas es5). Run `npm run format:fix` after edits.
- Never commit `.env.local` or anything containing the Postgres credentials.
