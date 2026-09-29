# thaha — production architecture

This document is the single source of truth for how thaha is *structured*, not
how it looks. UI decisions live in the README; these are the data, auth,
security, and observability commitments.

Status: the product ships on an **in-memory demo seed layer** while the
PostgreSQL/Supabase schema and auth architecture are prepared. Do not read the
seed data as factual claims about real institutions.

## 1. Auth architecture (prepared, not yet wired)

Supabase Auth is the chosen provider. The identity chain is deliberately
layered so privileges can grow without a schema rewrite:

```
auth.users
    ↓  (identity only: email, hashed password — never exposed)
public.profiles            display name · primary_role · verification badge subset
    ↓
public.profile_roles       (profile_id, role)  →  expanding privileges
```

- **Roles:** `student`, `alumni`, `college_representative`, `moderator`, `admin`.
- Role data is defined by `supabase/migrations/0002_auth_rbac.sql`. A user who
  becomes a moderator later just gains a `profile_roles` row.
- **Nothing authorization-critical lives in browser-visible metadata.** The
  server resolves roles from `profiles` + `profile_roles` on every request via
  the session resolver and security-definer RLS helpers (`public.has_role`,
  `public.is_admin`, `public.is_moderator`).

### Server-side guards (`src/lib/auth/`)

All routes, server actions and future API handlers share these — there is no
“client said I’m an admin” path:

| Guard | Grants access when |
| --- | --- |
| `requireUser()` | any authenticated session |
| `requireVerifiedStudent()` | authenticated AND currently verified badge |
| `requireModerator()` | moderator (admin implied) |
| `requireAdmin()` | admin (currently: the temporary env gate) |

Deny semantics: guards return **404** (`notFound()`) instead of 403 so
unprivileged callers cannot probe which privileged routes exist.

### Admin transition path

Current (`src/lib/admin/access.ts` + `requireAdmin` in `src/lib/auth/guards.ts`):

```
request /admin → ENABLE_ADMIN? → NODE_ENV=production? → allow (dev+flag only)
                   false → 404      true → 404
```

Future (when Supabase auth + RBAC land):

```
request /admin → authenticated session? → server-side admin role lookup? → allow
                 else 404                    else 404
```

**When RBAC ships: REMOVE the unconditional “production always denied”
branch.** Do not stack real auth underneath the temporary gate — legitimate
production administrators would stay blocked. `requireAdmin()` stays the single
choke point, so the swap touches one function.

## 2. Supabase security model

Row Level Security is enabled on every table and is the last line of defense —
app-layer guards sit *on top of* RLS, never instead of it.

| Audience | Can |
| --- | --- |
| Public (anon) | read colleges, universities, programs, approved reviews, metric_scores, sources (official/public), dimensions, approved threads/replies |
| Authenticated | own review insert/edit-eligible + withdraw, own thread/reply/vote, save/follow colleges, manage own profile, view own verification status |
| Verified student/alumni | same as authenticated; their reviews are stamped `verified_current`/`verified_alumni` by a **server trigger**, never client-side |
| College representative | submit official sources (`integrity = 'official'`); **cannot delete or rewrite student reviews** (no such policy exists) |
| Moderator | read the moderation queue + unapproved reviews, hide/restore content (soft updates only), resolve flags |
| Admin | manage profiles/roles, institutions, ingest + audit log, all soft-moderations |

Service-role credentials are server-only (never `NEXT_PUBLIC_*`, enforced by the
`server-only` marker in `src/lib/env.ts`). The anon key is the only key the
browser ever sees.

## 3. Review lifecycle (target)

The pipeline the production code must implement before seed reviews are replaced.
Raw structured responses are the source of truth; the AI summary is a derived,
versioned artifact of them.

```
user submits review
   → server validation (zod, on required dimensions/program/batch)
   → authentication check          (requireUser)
   → write review (moderation = 'pending', tier stamped by trigger)
   → moderation checks             (moderation_queue entry; auto-flag rules)
   → structured answers stored      (dimension_scores jsonb + text)
   → aggregation job                (recompute metric_scores rowset)
   → college metrics recomputed     (write-only, service role)
   → AI evidence extraction         (ai_extractions, refs to reviews/sources)
   → summary regenerated when enough new signal
```

`ai_extractions` rows are **immutable-in-place**: new evidence writes a new row
and points `superseded_by` at the old one, preserving the audit trail.

## 4. Verification architecture

State machine:

```
unverified → pending → verified_student / verified_alumni → expired
                              ↓
                          rejected
```

Privacy split:

| Surface | Contains | Where |
| --- | --- | --- |
| Public badge | `VERIFIED STUDENT · BSc CSIT · Year 3` | `profiles.verification`, `.verification_program`, `.verification_batch` |
| Private evidence | legal name, student id, uploaded document, hashes | `identity_verifications` (evidence columns revoke-scoped to service role; object lives in a private storage bucket) |

The public side **never exposes** legal name, student ID, verification image,
private email, or uploaded evidence. `identity_verifications.evidence_*`
columns are column-revoked from `anon`/`authenticated`. Evidence has explicit
retention (`purge_at`) and an expiry job; `trust_tier` is derived via
`public.trust_tier_of(...)` — never hand-written.

## 5. Data provenance

Every production metric must trace back to its inputs, and every AI summary
claim to its source IDs (`ai_extractions.refs`). The model:

```
metric
  ├── review answer        (reviews.dimension_scores → metric_scores)
  ├── verified response    (reviewer tier verified)
  ├── public source        (sources)
  └── official source      (sources.integrity = 'official')
```

Rule: **no “summary text only”.** A claim without `refs` is treated as
unverifiable and is not displayed as evidence.

## 6. Transition away from seed data

The seed layer stays; the adapter boundary is `src/lib/data/repository.ts`:

```
UI / components
   ↓  (import read-model functions in @/lib/data — never raw DB plumbing)
data access/service layer   (db.ts aggregations/transformations)
   ↓
repository                  seedRepository (today) | supabaseRepository (future)
```

`DataRepository` is the contract. The Supabase implementation must satisfy the
same interface, so switching the datastore never rewrites a React component.
`getRepository()` is the single selection point (planned env switch, e.g.
`DATA_SOURCE=seed|supabase`). No `supabase.from(...)` call may ever appear in a
component.

## 7. Observability

No monitoring stack yet. The boundaries exist so one can attach cleanly:

- `src/lib/observability/logger.ts` — namespaced `createLogger(...)` +
  a `loggers` map (`ingest`, `moderation`, `auth`, `verification`, `aggregation`,
  `db`, `votes`, `http`) and a single `emit(...)` transport override.
- Monitoring points to cover later: server errors, failed ingestion jobs, stale
  sources (retrieved_at), AI extraction failures, moderation backlog, auth
  failures, suspicious voting (velocity against `votes`), database errors.
- **Verification material is the forbidden log category**: names, student ids,
  emails, document hashes, evidence object keys. `redact()` exists for this and
  must be applied before any log call that could touch user data.

## 8. SEO posture

- Canonical URLs: college + its three subpages, university, program,
  discussions hub, ask, explore.
- Indexing: hubs index; UGC thread detail pages `noindex,follow`
  (avoid thin/churny pages); search, compare, contribute, profile `noindex`;
  robots.txt disallows `/admin`, `/compare`, `/contribute`, `/profile`, `/search`.
- Demo content is labeled demo in the UI and meta copy does not assert real
  verified institutional data.

## 9. Hard rules checklist

- [ ] Roles read server-side only; client role checks are presentation-only.
- [ ] RLS on for every table; app guards are additive.
- [ ] Service-role credentials never cross into the browser bundle.
- [ ] Evidence/identity columns column-revoked from public roles.
- [ ] Admin route gated by `requireAdmin()` (swap env gate for RBAC, not beside it).
- [ ] No Supabase queries in components — repository is the only datastore seam.
- [ ] No “summary text only” evidence.