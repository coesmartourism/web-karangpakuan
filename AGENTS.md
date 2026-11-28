# AGENTS.md

Website Desa Wisata Karangpakuan (Darmaraja, Sumedang) built with TanStack Start
(React 19, file-based routing) deployed to Cloudflare Workers, with Cloudflare D1
as the database and Tailwind CSS v4 for styling. All UI copy and content are in
Indonesian.

## Commands

- `npm install` → use npm; `package-lock.json` is the lockfile.
- `npm run dev` → Vite dev server on **port 3000**. The Cloudflare Vite plugin runs
  the SSR app inside the Workers runtime and emulates the `DB` D1 binding locally.
- `npx tsc --noEmit` → the only typecheck. There is **no lint and no test suite**, and
  `vite build` does not typecheck, so CI runs `tsc` as a separate gate.
- `npm run build` (alias `generate-routes`) → Vite build; also regenerates
  `src/routeTree.gen.ts`.
- `npm run deploy` → build + `wrangler deploy` (Worker name `karangpakuan-start`).
- `npm run cf-typegen` → regenerates `worker-configuration.d.ts`; never edit that
  generated file by hand.
- `npm run db:generate` → writes a Drizzle migration from `src/db/schema.ts` into
  `src/db/migrations`; `npm run db:migrate` → applies pending migrations to the local
  D1 database; `npm run db:seed` → fills the local D1 database with dummy data;
  `npm run db:migrate:remote` → applies them to production.

## Local database

- `src/db/schema.ts` is the Drizzle schema; `schema.sql` at the repo root is the raw
  DDL reference. Migrations live in `src/db/migrations`.
- `destinasi` has one canonical shape: the rich version (`kategori`, `badge_lokasi`,
  `jam_operasional`, `harga_tiket`, `daya_tarik_utama_json`, `aktivitas_detail_json`,
  `fasilitas_json`). `daya_tarik_utama_json` is the single source for the homepage
  tags; do not add a separate `tags` column. `kategori` remains the homepage badge.
- `destinasi_galeri` is the gallery for `/galeri` and `/destinasi`; the older `galeri`
  table is unused. `paket_wisata` backs `/paket-wisata`.
- Initialize a fresh local DB with `npm install && npm run db:migrate`, then
  `npm run db:seed`, then `npm run dev` (same as the `set up` file). For schema
  changes, run `db:generate` then `db:migrate`. The script runs
  `wrangler d1 migrations apply --local`; `wrangler.jsonc` points `migrations_dir`
  at `src/db/migrations` with the `*/migration.sql` pattern Drizzle uses.
- `drizzle-kit generate` may stop on ambiguous columns. When adding columns to
  `destinasi`, pass `--hints` with `{"type":"create","kind":"column","entity":
  ["public","destinasi","<column>"]}` for each one so Drizzle creates instead of
  guessing a rename.
- Migrations are plain `CREATE TABLE`, so applying them to a DB initialized from
  `schema.sql` fails; reset the local D1 state under `.wrangler/` first.
- Dropping `--local` targets the production database (`database_id` in
  `wrangler.jsonc`) and requires an authenticated `wrangler login`.
- `src/routes/index.tsx` and `src/routes/profil.tsx` use Drizzle. The other routes
  still use raw `prepare()` queries; they read the same tables, so keep the Drizzle
  and raw SQL shapes in sync.

## Media (R2)

- One R2 binding only: `MEDIA` → bucket `karangpakuan-media`. `getBucket()` in
  `src/lib/bindings.ts` reads that binding; do not add a second binding for the same
  bucket.
- Media is stored in R2 and referenced by absolute URL in `image_url` / `media_url` /
  `thumbnail_url`. Public read is served by an R2 custom domain (or the `r2.dev`
  development URL); the Worker does not proxy media files.
- Uploads are not exposed yet. Until an admin upload endpoint exists, put files with
  `npx wrangler r2 object put karangpakuan-media/<key> --file=<path> --remote` and
  store the resulting public URL in D1. A key convention such as `galeri/`,
  `paket/`, `profil/` keeps the bucket navigable.

## CI/CD

- `.github/workflows/ci.yml` runs `npm ci`, `tsc --noEmit`, and `npm run build` on
  pushes to `main`/`dev-backend` and on pull requests.
- `.github/workflows/deploy.yml` deploys on pushes to `main` or by manual dispatch.
  It needs the repository secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID`; the token needs Workers Scripts:Edit and D1:Edit.
- `.github/workflows/db-migrate.yml` is manual only: dispatch it, type `migrate`, and
  it runs `wrangler d1 migrations apply --remote`. Keep migrations out of the deploy
  job because they change production state.
- The production Cloudflare account is separate from the developer login used for
  local work. Do not expect `wrangler d1 list` locally to show the production
  database; rely on the GitHub secrets and `npm run db:migrate:remote`.
- First production migrate: if the D1 database was initialized from `schema.sql`, it
  has tables but no `d1_migrations` history. Baseline the initial migration (or reset
  the database if it is still empty) before dispatching the workflow; otherwise the
  initial `CREATE TABLE` statements fail. Check with
  `wrangler d1 execute db-karangpakuan --remote --command "select name from sqlite_master where type='table'"`.

## Data flow pattern

Each page is built from a route file in `src/routes/` plus a query module in
`src/queries/` with this shape:

1. `src/queries/<page>.ts` exports `createServerFn({ method: 'GET' }).handler(...)`
   that queries D1 via `getDrizzle()`, along with its row types and fallback data.
2. `createFileRoute('/path')({ loader: async () => await thatServerFn(), component })`
   in the route file imports the server function from `../queries/<page>`.
3. The component reads `Route.useLoaderData()`.

Rules that matter:

- `getDrizzle()` (`src/lib/bindings.ts`) wraps the `DB` binding from
  `cloudflare:workers`, so it only works inside server functions/loaders — never call
  it during component render. That module is the only place binding access happens;
  `getBucket()` exposes `MEDIA` and `getDrizzle().$client` gives the raw `D1Database`
  for the remaining `prepare()` queries. Schema and migrations stay in `src/db/`.
- Server functions wrap queries in `try/catch` and return hardcoded fallback content
  defined alongside the query in `src/queries`, so pages render with an empty or
  unreachable DB. When adding fields, update the fallback too or the page silently
  shows stale copy. Route files keep only presentational static content.
- The shared `whatsapp_1` lookup from `profil_desa` lives in `src/queries/shared.ts`
  (`getWhatsappNumber`, `DEFAULT_WHATSAPP`); reuse it instead of duplicating the
  fallback number.
- To add a page, create `src/routes/<name>.tsx`; never hand-edit
  `src/routeTree.gen.ts` — it is generated by dev/build (marked read-only in
  `.vscode/settings.json`).
- Import paths use the `@/` alias for anything under `src/` (`@/components/Navbar`,
  `@/db/schema`, `@/queries/shared`), resolved from the `paths` map in
  `tsconfig.json` via `resolve.tsconfigPaths` in `vite.config.ts`. `#/*` maps to the
  same place but `@/` is the convention. `src/routeTree.gen.ts` is the one exception:
  it is generated and keeps relative `./routes/*` imports, so leave it alone.

## UI conventions

- `src/routes/__root.tsx` renders the shared chrome for every page: `Navbar`,
  `RencanakanKunjunganSection`, `Footer`, and TanStack devtools. The devtools Vite
  plugin strips them during `npm run build`, so keep them mounted in source.
- Tailwind v4 is configured through the Vite plugin only (`src/styles.css` is just
  `@import "tailwindcss"`); there is no `tailwind.config.*` — add theme tokens in CSS.
- Palette is hardcoded per component: navy `#0f3456`, page background `#F8FAFC`,
  accents in amber / emerald / sky; icons come from `lucide-react`.
- Reuse `PageHero` for page headers instead of building new hero markup.
