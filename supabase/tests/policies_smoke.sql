-- thaha — smoke checks for migrations 0004 (security hardening) and 0005
-- (community interaction). Run right after `supabase db push`, local or linked:
--
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/policies_smoke.sql
--
-- Every check RAISEs on failure; ON_ERROR_STOP turns any regression into a
-- non-zero exit. (Behavioral tests of the guards — actually attempting a
-- forbidden UPDATE as a signed-in user — need auth.users rows and belong in
-- an integration harness; this script pins the structural invariants.)
\set ON_ERROR_STOP on

-- 0004: the self-service guard triggers are installed
do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 't_guard_profile_privileges' and tgrelid = 'public.profiles'::regclass and not tgisinternal) then
    raise exception 'missing trigger t_guard_profile_privileges on profiles';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 't_guard_review_self_update' and tgrelid = 'public.reviews'::regclass and not tgisinternal) then
    raise exception 'missing trigger t_guard_review_self_update on reviews';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 't_guard_thread_self_update' and tgrelid = 'public.threads'::regclass and not tgisinternal) then
    raise exception 'missing trigger t_guard_thread_self_update on threads';
  end if;
end $$;

-- 0004: audit_mutation must be security definer — the invoker-rights version
-- aborted every authenticated review/thread write against the revoked
-- audit_log (permission denied inside the trigger).
do $$
begin
  if not exists (
    select 1 from pg_proc
    where proname = 'audit_mutation'
      and pronamespace = 'public'::regnamespace
      and prosecdef
  ) then
    raise exception 'audit_mutation is not security definer';
  end if;
end $$;

-- 0004: the review author policy only lets authors produce pending/withdrawn rows
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'reviews'
      and policyname = 'update own review'
      and coalesce(with_check, '') like '%withdrawn%'
  ) then
    raise exception '"update own review" policy lost its pending/withdrawn with-check';
  end if;
end $$;

-- 0004: client verification submissions are pinned to status = 'pending'
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'identity_verifications'
      and policyname = 'submit verification'
      and coalesce(with_check, '') like '%pending%'
  ) then
    raise exception '"submit verification" policy lost its status = pending check';
  end if;
end $$;

-- 0005: the vote-tally trigger exists and the vote policies are in place
do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 't_votes_tally' and tgrelid = 'public.votes'::regclass and not tgisinternal) then
    raise exception 'missing trigger t_votes_tally on votes';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'votes' and policyname = 'read own votes'
  ) then
    raise exception 'missing "read own votes" policy on votes';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'thread_replies' and policyname = 'own reply'
  ) then
    raise exception 'missing "own reply" select policy on thread_replies';
  end if;
end $$;

select 'policies_smoke: all checks passed' as result;
