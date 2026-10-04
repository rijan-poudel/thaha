-- thaha — 0004 · RLS hardening: self-service write paths cannot grant
-- privileges, flip moderation state, or break the audit trail.
--
-- Read-after 0003. Four fixes, each closing a hole the app's own threat model
-- (0001 header: "every user-writable row carries integrity + audit fields")
-- already promised but the policies did not yet enforce:
--
--   1. profiles: "update own profile" had no column restriction, so any signed-in
--      user could PATCH their own row to primary_role='admin' / verification=
--      'verified_student' and inherit the badge + role everywhere the app reads
--      profiles. A BEFORE UPDATE trigger now freezes the privileged columns for
--      non-admin callers (service role is untouched — auth.uid() is null there).
--   2. reviews: "update own review" allowed the author to rewrite every column,
--      including moderation (rejected → approved) and helpful_count. Authors may
--      now only move a PENDING review to 'withdrawn'; verdict, tier, badge stamp
--      and helpful count are frozen. Same guard for threads (moderation/votes).
--   3. audit_mutation ran with the caller's privileges while 0001 revoked ALL on
--      audit_log from authenticated — so every authenticated review/thread insert
--      died inside its own audit trigger. The trigger is now security definer:
--      the write succeeds and still stamps the real auth.uid() as actor.
--   4. identity_verifications: "submit verification" accepted any status value;
--      a user could file rows already marked verified (poisoning the moderator
--      queue). Only 'pending' submissions are accepted from clients now.

-- ---------------------------------------------------------------------------
-- 1. profiles: privileged columns are admin-managed
-- ---------------------------------------------------------------------------

create or replace function public.guard_profile_privileges() returns trigger
language plpgsql
set search_path = public, auth
as $$
begin
  -- Service role (auth.uid() null) and admins may change every column — role
  -- grants and badge decisions are theirs. Everyone else owns only the public
  -- identity subset (display_name, username, avatar_url, bio, city).
  if auth.uid() is not null and not public.is_admin() then
    if new.primary_role         is distinct from old.primary_role
       or new.trust_tier        is distinct from old.trust_tier
       or new.verification      is distinct from old.verification
       or new.verification_program is distinct from old.verification_program
       or new.verification_batch   is distinct from old.verification_batch then
      raise exception using message =
        'role, trust tier and verification state are admin-managed columns';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists t_guard_profile_privileges on public.profiles;
create trigger t_guard_profile_privileges before update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- ---------------------------------------------------------------------------
-- 2a. reviews: authors may only withdraw a pending review
-- ---------------------------------------------------------------------------

create or replace function public.guard_review_self_update() returns trigger
language plpgsql
set search_path = public, auth
as $$
begin
  if auth.uid() = old.reviewer_id and not public.is_admin() then
    -- the one author-managed transition: pending -> withdrawn, which frees the
    -- single-active-review slot so the student can re-submit honestly.
    if new.moderation is distinct from old.moderation
       and not (old.moderation = 'pending' and new.moderation = 'withdrawn') then
      raise exception using message = 'a review author can only withdraw a pending review';
    end if;
    -- server-derived columns the author has no business writing
    if new.helpful_count is distinct from old.helpful_count then
      raise exception using message = 'helpful_count is not author-writable';
    end if;
    if new.tier is distinct from old.tier then
      raise exception using message = 'tier is derived from verification, not author-writable';
    end if;
    if new.verified_at is distinct from old.verified_at then
      raise exception using message = 'verified_at is server-stamped, not author-writable';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists t_guard_review_self_update on public.reviews;
create trigger t_guard_review_self_update before update on public.reviews
  for each row execute function public.guard_review_self_update();

-- policy-level mirror of the trigger: the author's own update path only ever
-- produces a pending or withdrawn row (an approved review is frozen for them).
drop policy "update own review" on public.reviews;
create policy "update own review" on public.reviews
  for update using (auth.uid() = reviewer_id)
  with check (auth.uid() = reviewer_id and moderation in ('pending', 'withdrawn'));

-- ---------------------------------------------------------------------------
-- 2b. threads: authors cannot flip moderation or inflate votes
-- ---------------------------------------------------------------------------

create or replace function public.guard_thread_self_update() returns trigger
language plpgsql
set search_path = public, auth
as $$
begin
  if auth.uid() = old.author_id and not public.is_moderator() then
    if new.moderation is distinct from old.moderation then
      raise exception using message = 'thread moderation state is moderator-managed';
    end if;
    if new.votes is distinct from old.votes then
      raise exception using message = 'votes are tallied from the votes table, not author-writable';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists t_guard_thread_self_update on public.threads;
create trigger t_guard_thread_self_update before update on public.threads
  for each row execute function public.guard_thread_self_update();

-- ---------------------------------------------------------------------------
-- 3. audit trail: the trigger must survive its own permission model
-- ---------------------------------------------------------------------------

-- Same body as 0001, but SECURITY DEFINER: 0001 revoked ALL on audit_log from
-- authenticated, so the invoker-rights trigger aborted every authenticated
-- review/thread write with "permission denied for audit_log". The definer
-- write always succeeds and auth.uid() still resolves from the request JWT,
-- so the recorded actor stays the real caller (null for service-role writes).
create or replace function public.audit_mutation() returns trigger
language plpgsql security definer
set search_path = public, auth
as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.audit_log (actor_id, action, target_kind, target_id, after_json)
    values (auth.uid(), 'insert'::text, TG_TABLE_NAME::text, new.id, to_jsonb(new));
  elsif TG_OP = 'UPDATE' then
    insert into public.audit_log (actor_id, action, target_kind, target_id, before_json, after_json)
    values (auth.uid(), 'update'::text, TG_TABLE_NAME::text, new.id, to_jsonb(old), to_jsonb(new));
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- 4. verification requests: clients file pending rows, nothing else
-- ---------------------------------------------------------------------------

drop policy "submit verification" on public.identity_verifications;
create policy "submit verification" on public.identity_verifications
  for insert with check (auth.uid() = profile_id and status = 'pending');
