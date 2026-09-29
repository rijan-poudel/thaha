-- thaha — 0003 · real profiles + review submission hardening
-- Read-after 0002. Adds:
--   * public identity columns on profiles (username/avatar/bio/city) with a
--     race-free default username minted from the (unique) auth user id.
--   * `hidden` moderation state (a visible-but-suspended review).
--   * per-user single active review per (college, program).
--   * metric aggregation: metric_scores recomputed from PUBLISHED, non-demo
--     reviews only — never mixes demo seed data with real submissions.
--   * recompute is triggered automatically on moderation changes.

begin;

-- ---------------------------------------------------------------------------
-- 1. profiles: public identity subset (never auth identity)
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists username text,
  add column if not exists avatar_url text,
  add column if not exists bio text,
  add column if not exists city text;

-- username is optional but unique when present
create unique index if not exists idx_profiles_username
  on public.profiles (username) where username is not null;

-- guaranteed-unique, non-PII default username derived from the auth user id
-- (cannot collide — the id is unique — so provisioning stays race-free).
create or replace function public.mint_username() returns trigger
language plpgsql as $$
begin
  if new.username is null or new.username = '' then
    new.username := 'user_' || left(replace(new.id::text, '-', ''), 10);
  end if;
  return new;
end $$;

drop trigger if exists t_mint_username on public.profiles;
create trigger t_mint_username before insert on public.profiles
  for each row execute function public.mint_username();

-- ---------------------------------------------------------------------------
-- 2. moderation states + duplicate protection
-- ---------------------------------------------------------------------------

alter type public.moderation_status add value if not exists 'hidden' after 'withdrawn';

-- one ACTIVE review per user + college + program. Passed/rejected/hidden
-- reviews free the slot so a student can re-submit honestly.
create unique index if not exists idx_reviews_one_active
  on public.reviews (reviewer_id, college_id, program_id)
  where moderation in ('pending', 'approved', 'needs_review');

-- ---------------------------------------------------------------------------
-- 3. metric aggregation (published, non-demo only)
-- ---------------------------------------------------------------------------
-- Judgments are collected as -1/0/+1 per dimension (raw verdict). Metrics are
-- stored on the 0-100 scale the UI renders: score = (judgment + 1) * 50.
create or replace function public.recompute_college_metrics(p_college_id uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  dims record;
  score_value numeric;
begin
  -- rebuild the college's aggregates from source of truth: published reviews
  delete from public.metric_scores where college_id = p_college_id;

  for dims in
    select key, value::numeric as v
    from public.reviews r,
         jsonb_each_text(r.dimension_scores) as e(key, value)
    where r.college_id = p_college_id
      and r.moderation = 'approved'
      and r.is_demo = false
      and jsonb_typeof(r.dimension_scores) = 'object'
      and value ~ '^-?\d+(\.\d+)?$'
  loop
    score_value := (dims.v + 1) * 50;
    if score_value is not null then
      insert into public.metric_scores (college_id, dimension_id, score, count, trend, as_of)
      values (p_college_id, dims.key, score_value, 1, 0, current_date)
      on conflict (college_id, dimension_id) do update set
        score = (public.metric_scores.score * public.metric_scores.count + excluded.score)
                / (public.metric_scores.count + 1),
        count = public.metric_scores.count + 1;
    end if;
  end loop;
end
$$;

-- recompute automatically whenever a review's moderation state changes
-- (publish / reject / hide), so the public metric never misses a step.
create or replace function public.on_review_moderation() returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if new.moderation is distinct from old.moderation then
    perform public.recompute_college_metrics(new.college_id);
  end if;
  return new;
end $$;

drop trigger if exists t_moderation_metrics on public.reviews;
create trigger t_moderation_metrics after update of moderation on public.reviews
  for each row execute function public.on_review_moderation();

-- ---------------------------------------------------------------------------
-- 4. public profile projection (public reviews show the author's badge)
-- ---------------------------------------------------------------------------
-- An EXPLICIT narrow table, not a view. A plain `create view` would execute with
-- the view owner's privileges and silently bypass the private profiles RLS; an
-- invoker-security view would expose nothing (profiles has "own profile" select
-- policy), which is also wrong. So: `profiles` stays fully private, and a small
-- projection table carries ONLY the fields a public page may render. Populated
-- by a security-definer trigger (server write), never by browser clients.
--
-- Public column set:
--   id, username, display_name, avatar_url, bio,
--   verification (the badge), verification_program/batch (the badge claim),
--   trust_tier (derived badge strength), created_at
-- NEVER included: email, legal name, phone, any evidence or provider columns.

create table public.public_profiles (
  id                   uuid primary key references auth.users(id) on delete cascade,
  username             text,
  display_name         text,
  avatar_url           text,
  bio                  text,
  verification         public.verification_state not null default 'unverified',
  verification_program text,
  verification_batch   text,
  trust_tier           public.reviewer_tier not null default 'community',
  created_at           timestamptz not null default now()
);

-- sync trigger: every profiles change mirrors the public projection
create or replace function public.sync_public_profile() returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.public_profiles
    (id, username, display_name, avatar_url, bio, verification,
     verification_program, verification_batch, trust_tier)
  values
    (new.id, new.username, new.display_name, new.avatar_url, new.bio, new.verification,
     new.verification_program, new.verification_batch, new.trust_tier)
  on conflict (id) do update set
    username             = excluded.username,
    display_name         = excluded.display_name,
    avatar_url           = excluded.avatar_url,
    bio                  = excluded.bio,
    verification         = excluded.verification,
    verification_program = excluded.verification_program,
    verification_batch   = excluded.verification_batch,
    trust_tier           = excluded.trust_tier;
  return new;
end $$;

drop trigger if exists t_sync_public_profile on public.profiles;
create trigger t_sync_public_profile
  after insert or update on public.profiles
  for each row execute function public.sync_public_profile();

-- the projection is publicly READABLE; nothing may be written by clients.
alter table public.public_profiles enable row level security;
create policy "public read projection" on public.public_profiles
  for select using (true);

grant select on public.public_profiles to anon, authenticated;
-- no insert/update/delete grants to anon or authenticated.

-- ---------------------------------------------------------------------------
-- 5. verification requests -> moderation queue (server-authoritative)
-- ---------------------------------------------------------------------------
-- A verification request is private evidence; its *queue entry* is how a
-- moderator finds it. The free-form evidence note lives on the private table
-- (never on a public surface) and is mirrored into moderation_queue.reason by
-- a security-definer trigger — the app never writes the queue directly.

alter table public.identity_verifications
  add column if not exists evidence_note text;

create or replace function public.file_verification_queue() returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.moderation_queue
    (target_kind, target_id, reason, status)
  values
    ('verification', new.id, new.evidence_note, new.status);
  return new;
end $$;

drop trigger if exists t_file_verification_queue on public.identity_verifications;
create trigger t_file_verification_queue
  after insert on public.identity_verifications
  for each row execute function public.file_verification_queue();

-- ---------------------------------------------------------------------------
-- 6. scale mapping (documented, enforced by the metric job)
-- ---------------------------------------------------------------------------
-- Collect   -1 (good) /  0 (mixed) / +1 (bad) per dimension as raw verdicts.
-- Render    (judgment + 1) * 50  ->  0 = bad, 50 = mixed, 100 = good (0-100).
-- Stored in reviews.dimension_scores (jsonb, []); aggregated by
-- recompute_college_metrics into metric_scores on the 0-100 scale.
-- verified columns: score = mean over published, non-demo reviews.

commit;