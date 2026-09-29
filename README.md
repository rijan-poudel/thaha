# thaha

*thaha* (नपाली: "to know") is an evidence-first college discovery and community
platform for Nepal. It helps students know what a college is actually like
before they join — real student reviews, program-level data, pulse metrics,
evidence-backed AI summaries, and student discussion rooms. No universal score,
no anonymous ranking: every claim carries its evidence, every metric shows its
sample size, and every review carries its integrity tier
(`OFFICIAL FACT · VERIFIED STUDENT · UNVERIFIED OPINION · AI SUMMARY · PUBLIC
SOURCE · OFFICIAL RESPONSE`).

> **Demo data warning.** The current dataset — all reviews, student experiences,
> discussion content, metrics, claims and summaries — is **fictional demo/seed
> data** used to design the product. Do not interpret any of it as a factual
> claim about a real institution. The production build replaces this layer with
> PostgreSQL-backed, verified, first-party content.

## Stack

- **Next.js 16.3.5** (App Router, Turbopack) — React 19
- **TypeScript** 5
- **Tailwind CSS v4** (CSS-first config in `src/app/globals.css`)
- **Motion** (`motion/react`) — micro-motion, transitions, sticky tab underline
- **Supabase/PostgreSQL** — the planned production datastore (schema + RLS +
  auth prepared in `supabase/migrations/`; the running app still uses in-memory
  seed data)
- **Zod** — environment/config and (future) input validation
- **clsx + tailwind-merge** (`cn`) — class composition

## Requirements

- Node.js **20.9+** (LTS 22.x recommended) and npm 10+.

## Environment setup

```bash
cp .env.example .env.local
```

All variables are optional for the demo build. The interesting ones:

| Variable | Meaning |
| --- | --- |
| `ENABLE_ADMIN` | `true` exposes the admin panel **in development only** (see Admin below) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable Supabase project values (future) |
| `SUPABASE_*` / `SUPABASE_SERVICE_ROLE_KEY` | server-only values — never `NEXT_PUBLIC_*`, never shipped to the browser |

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Next.js 16 has breaking API changes from earlier versions — most importantly
`params` and `searchParams` are **asynchronous** (Promises) and must be awaited,
and typed route props come from the generated `PageProps<'/path'>` globals.

After adding or changing typed routes, regenerate the route types:

```bash
npx next typegen
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Turbopack dev server (default port 3000) |
| `npm run build` | Production build (type-checks as part of the build) |
| `npm run start` | Serve the production build (port 3000) |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Standalone typecheck |
| `npx next typegen` | Regenerate `PageProps`/route globals |

## Project structure

```
src/app/                    # routes (App Router)
  page.tsx                  # homepage
  college/[slug]/…          # profile · reviews · discussions · timeline
  search/                   # global search  ?q= ?city= ?need= ?type=
  explore/                  # directory grouped by city / program / university
  compare/                  # side-by-side  ?colleges=id-or-slug,id-or-slug
  discussions/              # hub + /discussions/[id]
  program/[slug]/           # one degree across colleges + fees
  university/[slug]/        # university facts + its colleges on file
  ask/ · contribute/ · profile/ · admin/
src/components/             # UI only — never talks to the datastore directly
  design/ · ui/ · home/ · college/ · discussions/ · search/ · compare/
src/lib/data/               # the demo seed layer + read-model (data access)
  db.ts                     # aggregators: pulse, evidence, search, quotes
  repository.ts             # the repository boundary (seed → Supabase swap point)
src/lib/auth/               # server-side guards (requireUser/requireAdmin/…)
src/lib/admin/              # temporary pre-RBAC admin gate
src/lib/observability/      # namespaced logger seam (no sensitivity in logs)
src/lib/env.ts              # zod-validated, server-only environment access
supabase/migrations/        # production SQL (schema, RLS, auth, audit, triggers)
docs/architecture.md        # the full data/auth/security design
```

Four layers you should keep distinct:

1. **UI** — `src/app` + `src/components`. Renders data; imports the read-model
   functions in `src/lib/data`; never makes database calls.
2. **Seed/demo data** — the `src/lib/data/*` modules (colleges, reviews, …).
   Fictional, for design and smoke tests.
3. **Data-access/aggregation layer** — `db.ts`: getters, pulse computation,
   evidence summaries, search scoring, all organized behind `DataRepository`.
4. **Future Supabase persistence** — the planned PostgreSQL datastore. The
   repository boundary in `repository.ts` is where the seed implementation is
   swapped for a Supabase one; **no component rewrites** for that migration.

## Admin

Temporarily gated (pre‑RBAC):

```text
development + ENABLE_ADMIN=true  → /admin served (local ops panel)
development + ENABLE_ADMIN=false → 404
production (regardless of flag)  → 404
```

That last rule is **intentional TEMPORARY PRE-RBAC BEHAVIOR**: before real
Supabase authentication exists, a production build never exposes `/admin`. Every
admin route, server action, and future API already shares one centralized server
guard — `requireAdmin()` in `src/lib/auth/guards.ts`. When Supabase Auth + RBAC
connect, that guard flips to a real authenticated+role check, and the temporary
"production always denied" branch is **removed** (see `docs/architecture.md`).

## Supabase

`supabase/migrations/` holds the planned production schema:

- `0001_init.sql` — core tables (universities, colleges, programs,
  college_programs, dimensions, reviews, metric_scores, sources,
  ai_extractions, threads, thread_replies, votes, moderation_queue,
  audit_log) with RLS, audit triggers, and indexes.
- `0002_auth_rbac.sql` — auth architecture: roles, profiles, profile_roles
  (expanding privileges), private identity_verifications (evidence
  column-revoked), saved/followed colleges, role-based RLS policies, and the
  review-tier stamping trigger.

The frontend still reads the **in-memory seed layer** — these migrations are the
prepared datastore, not (yet) the active runtime. The repository boundary is
where the switch happens.

## Verification

The reproduction sequence every change must pass:

```bash
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```

Dev smoke tests should run on a free port (3000 may be taken by unrelated work):

```bash
npm run dev -- -p 3200
```

## Design language

Editorial and honest: paper `#f1ede3` / ink `#1a1510` / signal `#e8421a`, dark
"night" `#100d09` / cream `#ece5d8`, Archivo + Instrument Serif + JetBrains Mono,
grain texture, microlabels, `✳` asterisks, and a footer demo disclaimer. The
visual system is established — infrastructure work must preserve it, not
flatten it into generic SaaS.

## Roadmap (next milestone)

Real Supabase-backed authentication + user profiles + persistent first-party
verified reviews. Explicitly out of scope for now: scraping (Reddit/Instagram/
Facebook), arbitrary AI agents, recommendation ranking, fake live data,
payments, a mobile app, and heavyweight analytics stacks.