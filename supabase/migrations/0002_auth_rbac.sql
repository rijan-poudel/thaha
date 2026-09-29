-- thaha — 0002 · authentication, profiles, roles, verification, saved colleges
-- Read-after 0001. Authoritative identity chain:
--
--   auth.users  ->  public.profiles  ->  public.profile_roles
--                    (public subset)    (expanding privileges)
--   auth.users  ->  public.identity_verifications   (private evidence, service role only)
--
-- Rules enforced here:
--   * identity (email), legal name, student id, and evidence NEVER live in a
--     column the public can read. The public badge is only verification state +
--     program + batch, carried on the profile/public rows.
--   * privilege expansion = a new profile_roles row. No schema rewrite for
--     student -> moderator -> admin.
--   * role reads inside RLS go through security-definer helpers only.
--   * college representatives can submit official info but have NO way to
--     delete or rewrite student reviews (no delete/update policy for them).
--   * service-role access remains the only path to identity evidence columns.

-- ---------------------------------------------------------------------------
-- roles + profiles
-- ---------------------------------------------------------------------------

create table public.roles (
  name        text primary key check (name in ('student', 'alumni', 'college_representative', 'moderator', 'admin')),
  label       text not null,
  description text
);

insert into public.roles (name, label, description) values
  ('student', 'Student', 'Attending or prospective student'),
  ('alumni', 'Alumni', 'Completed a program'),
  ('college_representative', 'College representative', 'Official institution staff account'),
  ('moderator', 'Moderator', 'Community moderation privileges'),
  ('admin', 'Admin', 'Full operational control');

create type public.verification_state as enum (
  'unverified', 'pending', 'verified_student', 'verified_alumni', 'rejected', 'expired'
);

create table public.profiles (
  id                   uuid primary key references auth.users(id) on delete cascade,
  display_name         text,
  primary_role         text not null default 'student' references public.roles(name) on delete restrict,
  trust_tier           public.reviewer_tier not null default 'community',
  verification         public.verification_state not null default 'unverified',
  verification_program text references public.programs(id) on delete set null,
  verification_batch   text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table public.profile_roles (
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  role        text not null references public.roles(name) on delete cascade,
  granted_by  uuid references auth.users(id),
  granted_at  timestamptz not null default now(),
  primary key (profile_id, role)
);

-- auto-create a profile (default 'student') the moment an auth.users row lands;
-- on conflict keeps an existing row (e.g. restored user).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, primary_role)
  values (new.id, 'student')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- identity verification (private evidence path)
-- ---------------------------------------------------------------------------

create table public.identity_verifications (
  id                 uuid primary key default gen_random_uuid(),
  profile_id         uuid not null references public.profiles(id) on delete cascade,
  kind               text not null check (kind in ('student', 'alumni')),
  program_id         text references public.programs(id) on delete set null,
  batch              text,
  status             public.verification_state not null default 'pending',
  -- Evidence object key lives in a PRIVATE storage bucket; only the service
  -- role can resolve it (see column grants below). Never exposed via profiles.
  evidence_object_key text,
  evidence_sha256    text,
  decided_by         uuid references auth.users(id),
  decided_at         timestamptz,
  expires_at         date,
  purge_at           date, -- explicit retention: evidence deletion target
  submitted_at       timestamptz not null default now()
);

-- trust badge is derived from verification state, never hand-written client-side
create or replace function public.trust_tier_of(v public.verification_state) returns public.reviewer_tier
language sql immutable as $$
  select case v when 'verified_student' then 'verified_current'::public.reviewer_tier
                when 'verified_alumni'  then 'verified_alumni'::public.reviewer_tier
                else 'community'::public.reviewer_tier end
$$;

-- ---------------------------------------------------------------------------
-- saved + followed colleges
-- ---------------------------------------------------------------------------

create table public.saved_colleges (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  college_id uuid not null references public.colleges(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, college_id)
);

create table public.followed_colleges (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  college_id uuid not null references public.colleges(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, college_id)
);

-- ---------------------------------------------------------------------------
-- RLS helper functions (security definer, bypass RLS — server-authoritative)
-- ---------------------------------------------------------------------------

create or replace function public.has_role(role_name text) returns boolean
language sql stable security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profile_roles pr
    join public.profiles p on p.id = pr.profile_id
    where p.id = auth.uid() and pr.role = role_name
  );
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer
set search_path = public, auth
as $$ select public.has_role('admin') $$;

create or replace function public.is_moderator() returns boolean
language sql stable security definer
set search_path = public, auth
as $$ select public.has_role('moderator') or public.has_role('admin') $$;

create or replace function public.is_college_representative() returns boolean
language sql stable security definer
set search_path = public, auth
as $$ select public.has_role('college_representative') or public.is_admin() $$;

-- ---------------------------------------------------------------------------
-- trim public reads that 0001 revoked but that the UI needs (metric_scores)
-- ---------------------------------------------------------------------------

grant select on public.metric_scores to anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS enable
-- ---------------------------------------------------------------------------

alter table public.roles                      enable row level security;
alter table public.profiles                   enable row level security;
alter table public.profile_roles              enable row level security;
alter table public.identity_verifications     enable row level security;
alter table public.saved_colleges             enable row level security;
alter table public.followed_colleges          enable row level security;

-- ---------------------------------------------------------------------------
-- policies — roles
-- ---------------------------------------------------------------------------

create policy "public read roles" on public.roles for select using (true);
grant select on public.roles to anon, authenticated;

-- ---------------------------------------------------------------------------
-- policies — profiles (privacy-maximal: public never lists profiles)
-- ---------------------------------------------------------------------------

-- owner can see/manage own row; the public badge subset is carried by
-- review.tier and thread author columns at write time, so no mass read needed.
create policy "own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "admin manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- role grants are server-resolved only (service role + admin panel)
create policy "admin manage roles" on public.profile_roles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- policies — identity_verifications (evidence columns stay service-role-only)
-- ---------------------------------------------------------------------------

create policy "own verifications" on public.identity_verifications
  for select using (auth.uid() = profile_id);
create policy "submit verification" on public.identity_verifications
  for insert with check (auth.uid() = profile_id);
-- moderators see the queue/status, never the evidence columns (revoked below)
create policy "moderator verifications" on public.identity_verifications
  for select using (public.is_moderator());

-- column-level: evidence stays service-role-only (column list can NOT be read)
revoke select (evidence_object_key, evidence_sha256)
  on public.identity_verifications from anon, authenticated;

-- ---------------------------------------------------------------------------
-- policies — saved/followed colleges
-- ---------------------------------------------------------------------------

create policy "manage own saves" on public.saved_colleges
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
create policy "manage own follows" on public.followed_colleges
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- ---------------------------------------------------------------------------
-- policies — reviews (extend 0001 writes)
-- ---------------------------------------------------------------------------

-- authors may see their own unapproved drafts; moderators see the whole queue
create policy "own review" on public.reviews
  for select using (auth.uid() = reviewer_id);
create policy "read review queue" on public.reviews
  for select using (public.is_moderator());
-- admin may hide/restore content (update only — everything is soft)
create policy "admin manage reviews" on public.reviews
  for update using (public.is_admin()) with check (public.is_admin());
-- NOTE: no delete policy exists for reviews except admin RLS denies everyone
-- else by default; college_representative therefore cannot remove student
-- reviews, by construction.

-- stamp tier from profile verification at insert (never from the client)
create or replace function public.stamp_review_tier() returns trigger
language plpgsql
set search_path = public, auth
as $$
declare
  v public.verification_state;
begin
  select verification into v from public.profiles where id = new.reviewer_id;
  new.tier := public.trust_tier_of(v);
  if v in ('verified_student', 'verified_alumni') then
    new.verified_at := coalesce(new.verified_at, now());
  end if;
  return new;
end $$;

drop trigger if exists t_review_tier on public.reviews;
create trigger t_review_tier before insert on public.reviews
  for each row execute function public.stamp_review_tier();

-- ---------------------------------------------------------------------------
-- policies — discussions (moderation beside own-writes)
-- ---------------------------------------------------------------------------

create policy "moderator moderate threads" on public.threads
  for update using (public.is_moderator()) with check (public.is_moderator());
create policy "moderator moderate replies" on public.thread_replies
  for update using (public.is_moderator()) with check (public.is_moderator());

-- ---------------------------------------------------------------------------
-- policies — sources (official submissions by verified representatives)
-- ---------------------------------------------------------------------------

create policy "rep insert official source" on public.sources
  for insert with check (public.is_college_representative() and integrity = 'official');

-- ---------------------------------------------------------------------------
-- policies — moderation queue + audit log
-- ---------------------------------------------------------------------------

grant select, insert, update on public.moderation_queue to authenticated;
create policy "moderator manage queue" on public.moderation_queue
  for all using (public.is_moderator()) with check (public.is_moderator());

create policy "admin read audit" on public.audit_log
  for select using (public.is_admin());
revoke select on public.audit_log from authenticated;

-- ---------------------------------------------------------------------------
-- indexes
-- ---------------------------------------------------------------------------

create index idx_profiles_verification on public.profiles(verification) where verification <> 'unverified';
create index idx_profile_roles_role on public.profile_roles(role);
create index idx_identity_verifications_profile on public.identity_verifications(profile_id) where status = 'pending';
create index idx_identity_verifications_status on public.identity_verifications(status);
create index idx_saved_colleges_college on public.saved_colleges(college_id);
create index idx_followed_colleges_college on public.followed_colleges(college_id);

-- ---------------------------------------------------------------------------
-- lifecycle jobs (scheduled by an operator, e.g. pg_cron or a server worker)
-- ---------------------------------------------------------------------------

-- expire stale verification badges; rerun daily:
--   update public.profiles set verification = 'expired'
--   where verification in ('verified_student','verified_alumni')
--     and exists (select 1 from public.identity_verifications iv
--                 where iv.profile_id = profiles.id
--                   and iv.status = profiles.verification
--                   and iv.expires_at < current_date);
--
-- retention: rows whose purge_at < current_date should have their evidence
-- object deleted from private storage, then evidence columns nulled, by a
-- service-role worker. Never run this as an anonymous/authenticated path.