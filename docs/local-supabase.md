# Local Supabase stack — troubleshooting notes

Status: `supabase start` currently does **not** work on this machine. Migrations are
valid; this is a CLI/Docker environment defect. See "What is NOT the problem".

## Symptom

```text
supabase start
Starting database...
Initialising schema...
LegacyDbSetupError: error running container: exit 255
```

With `--debug`, the offending line appears between "Initialising schema..." and
"Stopping containers...":

```text
exec /usr/bin/tini: exec format error
```

## Root cause

During its `LegacyDbSetup` step the CLI runs schema migrations in a **separate
one-off container** (named `migdb` in this project) launched from the same
Postgres image the rest of the stack uses. That one-off container fails to start:

```text
Initialising schema...
exec /usr/bin/tini: exec format error   ← migration container cannot exec its entrypoint
LegacyDbSetupError: error running container: exit 255
```

`exec format error` on `/usr/bin/tini` is an architecture/executable-format
failure. Observed on:

- Apple Silicon (arm64) Mac
- Docker Desktop
- image `public.ecr.aws/supabase/postgres:17.6.1.167`
- CLI v2.117.0 (the stack itself pins `17.6.1.167`)

## What is NOT the problem

The migration files are **valid**. Verified against a fresh, standalone
`supabase/postgres:17.6.1.167` container on this same machine:

```text
0001_init.sql            → clean
0002_auth_rbac.sql       → clean   (revoke column list is BEFORE the table name,
                                    which is the correct PostgreSQL form)
0003_review_pipeline.sql → clean
```

All three apply with migrations ordered lexically and `ON_ERROR_STOP=1`.

Concretely, the CLI boots `supabase_db_New_project` from the same image and it
reaches `health_status: healthy`: the DB itself is fine. Only the CLI's own
`migdb` schema-init container cannot start (`tini: exec format error`).

## Recommended next steps (CLI team ordering)

1. Re-run migrations after a clean stop and full volume prune:
   `supabase stop --no-backup` then re-`supabase start`, or
   `supabase db reset --local` (keeps containers, re-applies migrations).
2. Delete the cached db image so Docker re-pulls fresh for the host platform:
   `docker image rm public.ecr.aws/supabase/postgres:17.6.1.167` (re-pulled on
   next start).
3. Upgrade the CLI:
   `brew upgrade supabase/tap/supabase` (or `npm i -g supabase`).
4. If it must work today on Apple Silicon, prefer a **hosted** Supabase project
   for development and apply migrations via `supabase db push`.

## Equivalent worked locally (manual container)

Useful for validating migrations without the CLI stack:

```bash
docker run --rm -d --name migdb \
  -e POSTGRES_PASSWORD=postgres \
  -v "$PWD/supabase/migrations:/mig" \
  -p 54322:5432 public.ecr.aws/supabase/postgres:17.6.1.167
# then apply each file in order with ON_ERROR_STOP=1 via psql
```

Follow https://github.com/supabase/cli/issues and the Apple-Silicon / `tini:
exec format error` threads for the upstream fix.
