-- thaha — initial schema
-- Design notes:
--   * every user-writable row carries integrity + audit fields
--   * nothing is ever hard-deleted from the front door: states move through
--     moderation_status and soft-delete flags; the queue and the audit trail
--     are the source of truth for "who edited truth".
--   * demo seed data lives in the app seed layer (src/lib/data), not here;
--     this file is the production shape only.

create extension if not exists pg_trgm;

create type public.integrity as enum (
  'official',        -- from an official notice / circular / university record
  'verified',        -- identity confirmed against a student document
  'community',       -- unverified opinion
  'ai_summary',      -- machine-generated, every claim cites refs
  'public_source',   -- aggregated public source without official status
  'college_response' -- verbatim statement from the college, students cannot edit
);

create type public.reviewer_tier as enum ('community', 'verified_current', 'verified_alumni');

create type public.sentiment as enum ('good', 'mixed', 'bad');

create type public.claim_source as enum ('reviews', 'discussions', 'official', 'sources');

create type public.moderation_status as enum ('pending', 'approved', 'rejected', 'needs_review', 'withdrawn');

create type public.trend_direction as enum ('up', 'down', 'flat');

-- ---------------------------------------------------------------------------
-- core reference tables
-- ---------------------------------------------------------------------------

create table public.universities (
  id           text primary key,             -- stable slug id: 'tu', 'pu', ...
  slug         text unique not null,
  name         text not null,
  short_name   text not null,
  type         text not null,                -- 'public' | 'deemed'
  established  integer,
  city         text,
  website      text,
  description  text,
  created_at   timestamptz not null default now()
);

create table public.colleges (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  name            text not null,
  short_name      text not null,
  university_id   text not null references public.universities(id) on delete restrict,
  city            text not null,
  area            text,
  established     integer,
  type            text not null,             -- 'affiliated' | 'constituent'
  kind            text[] not null default '{}', -- 'computing','management',...
  ownership       text not null,             -- 'private' | 'public'
  aliases         text[] not null default '{}',
  blurb           text,
  contact_json    jsonb not null default '{}', -- address/phone/website
  info_verified_at date,
  source_note     text,
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.programs (
  id        text primary key,                -- 'bsc-csit', 'bba', ...
  slug      text unique not null,
  name      text not null,
  long_name text,
  description text,
  is_demo   boolean not null default false
);

create table public.college_programs (
  id             uuid primary key default gen_random_uuid(),
  college_id     uuid not null references public.colleges(id) on delete cascade,
  program_id     text not null references public.programs(id) on delete cascade,
  seats          integer,
  intakes        text[] not null default '{}',
  semester_system boolean not null default true,
  internship_note text,
  schedule_note  text,
  notes          text,
  -- fee ledger: current + history array of {year, value, change, source}
  fee_json       jsonb not null default '{}',
  unique (college_id, program_id)
);

create table public.dimensions (
  id            text primary key,            -- 'labs','teacherClarity',...
  label         text not null,
  group_id      text not null,               -- 'teaching','labs','admin',...
  description   text
);

-- ---------------------------------------------------------------------------
-- reviews + metric scores
-- ---------------------------------------------------------------------------

create table public.reviews (
  id              uuid primary key default gen_random_uuid(),
  college_id      uuid not null references public.colleges(id) on delete cascade,
  program_id      text references public.programs(id) on delete set null,
  reviewer_id     uuid not null references auth.users(id) on delete restrict,
  batch           text,                      -- '2079'
  paid_fees       text,
  text            text not null,
  wish_iknew      text,
  overall_value   integer check (overall_value between 0 and 100),
  -- dimension_id -> 0..100 scores, only dimensions the reviewer actually faced
  dimension_scores jsonb not null default '{}',
  tier            public.reviewer_tier not null default 'community',
  verified_at     timestamptz,
  moderation      public.moderation_status not null default 'pending',
  helpful_count   integer not null default 0,
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- the aggregate everyone reads; written by a scheduled job, never ad hoc.
create table public.metric_scores (
  college_id   uuid not null references public.colleges(id) on delete cascade,
  dimension_id text not null references public.dimensions(id) on delete restrict,
  score        numeric(5,2) not null,
  count        integer not null default 0,
  trend        numeric(5,2) not null default 0, -- 28-day delta
  as_of        date not null default current_date,
  primary key (college_id, dimension_id)
);

-- ---------------------------------------------------------------------------
-- sources + ai extractions (evidence chain)
-- ---------------------------------------------------------------------------

create table public.sources (
  id            uuid primary key default gen_random_uuid(),
  college_id    uuid not null references public.colleges(id) on delete cascade,
  url           text,
  title         text,
  document_type text,                        -- 'notice','prospectus','circular',...
  retrieved_at  date not null default current_date,
  integrity     public.integrity not null default 'public_source',
  sha256        text,
  is_demo       boolean not null default false,
  unique (url, sha256)
);

create table public.ai_extractions (
  id            uuid primary key default gen_random_uuid(),
  college_id    uuid not null references public.colleges(id) on delete cascade,
  claim         text not null,
  source        public.claim_source not null,
  category      text not null,               -- 'Fees','Infrastructure','Teaching',...
  tags          text[] not null default '{}',
  confidence    numeric(5,2) not null default 0 check (confidence >= 0 and confidence <= 1),
  sample        integer,
  integrity     public.integrity not null default 'ai_summary',
  refs          uuid[] not null default '{}', -- evidence refs (sources or reviews)
  extracted_at  timestamptz not null default now(),
  superseded_by uuid references public.ai_extractions(id)
);

-- ---------------------------------------------------------------------------
-- discussions
-- ---------------------------------------------------------------------------

create table public.threads (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  college_id  uuid references public.colleges(id) on delete cascade, -- null = global room
  title       text not null,
  body        text not null,
  author_id   uuid not null references auth.users(id) on delete restrict,
  tag         text,
  votes       integer not null default 0,
  moderation  public.moderation_status not null default 'approved',
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now()
);

create table public.thread_replies (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null references public.threads(id) on delete cascade,
  author_id  uuid not null references auth.users(id) on delete restrict,
  body       text not null,
  votes      integer not null default 0,
  moderation public.moderation_status not null default 'pending'
);

create table public.votes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  target_kind text not null check (target_kind in ('thread','reply','review')),
  target_id  uuid not null,
  weight     smallint not null default 1 check (weight in (-1, 1)),
  created_at timestamptz not null default now(),
  unique (user_id, target_kind, target_id)
);

-- ---------------------------------------------------------------------------
-- moderation + audit
-- ---------------------------------------------------------------------------

create table public.moderation_queue (
  id            uuid primary key default gen_random_uuid(),
  target_kind   text not null,               -- 'review','thread','reply','college','extraction'
  target_id     uuid not null,
  reason        text,
  status        public.moderation_status not null default 'pending',
  reviewer_id   uuid references auth.users(id),
  decided_at    timestamptz
);

create table public.audit_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  action     text not null,                  -- 'insert','update','verify','moderate'
  target_kind text,
  target_id  uuid,
  before_json jsonb,
  after_json  jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- indexes
-- ---------------------------------------------------------------------------

create index idx_colleges_university on public.colleges(university_id);
create index idx_colleges_city on public.colleges(city);
create index idx_college_programs_program on public.college_programs(program_id);
create index idx_reviews_college on public.reviews(college_id) where moderation = 'approved';
create index idx_reviews_college_program on public.reviews(college_id, program_id) where moderation = 'approved';
create index idx_metric_scores_college on public.metric_scores(college_id);
create index idx_threads_college on public.threads(college_id);
create index idx_threads_slug on public.threads(slug);
create index idx_replies_thread on public.thread_replies(thread_id);
create index idx_extractions_college on public.ai_extractions(college_id) where superseded_by is null;
create index idx_sources_college on public.sources(college_id);

create index idx_colleges_name_trgm on public.colleges using gin (name gin_trgm_ops);
create index idx_colleges_alias_trgm on public.colleges using gin (aliases);
create index idx_threads_title_trgm on public.threads using gin (title gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Read is public. Write requires auth. Ownership + moderation guards apply.
-- ---------------------------------------------------------------------------

alter table public.colleges            enable row level security;
alter table public.reviews             enable row level security;
alter table public.threads             enable row level security;
alter table public.thread_replies      enable row level security;
alter table public.votes               enable row level security;
alter table public.ai_extractions      enable row level security;
alter table public.metric_scores       enable row level security;
alter table public.sources             enable row level security;
alter table public.universities        enable row level security;
alter table public.programs            enable row level security;
alter table public.college_programs    enable row level security;
alter table public.dimensions          enable row level security;
alter table public.moderation_queue    enable row level security;
alter table public.audit_log           enable row level security;

-- anyone can read approved/finished data
create policy "public read" on public.colleges          for select using (true);
create policy "public read" on public.reviews           for select using (moderation = 'approved');
create policy "public read" on public.threads           for select using (moderation = 'approved');
create policy "public read" on public.thread_replies    for select using (moderation = 'approved');
create policy "public read" on public.metric_scores     for select using (true);
create policy "public read" on public.sources           for select using (is_demo or integrity in ('official','public_source'));
create policy "public read" on public.ai_extractions    for select using (superseded_by is null);
create policy "public read" on public.universities      for select using (true);
create policy "public read" on public.programs          for select using (true);
create policy "public read" on public.college_programs  for select using (true);
create policy "public read" on public.dimensions        for select using (true);

-- volunteers: own inserts, own withdrawals
create policy "insert own review"   on public.reviews          for insert with check (auth.uid() = reviewer_id);
create policy "update own review"   on public.reviews          for update using (auth.uid() = reviewer_id) with check (auth.uid() = reviewer_id);
create policy "insert own thread"   on public.threads          for insert with check (auth.uid() = author_id);
create policy "update own thread"   on public.threads          for update using (auth.uid() = author_id);
create policy "insert own reply"    on public.thread_replies   for insert with check (auth.uid() = author_id);
create policy "insert own vote"     on public.votes            for insert with check (auth.uid() = user_id);
create policy "delete own vote"     on public.votes            for delete using (auth.uid() = user_id);

-- service role owns writes to aggregates, audit, moderation
revoke all on table public.metric_scores, public.audit_log, public.moderation_queue from anon, authenticated;
grant select on public.audit_log to authenticated;

-- trigger to stamp updated_at
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists t_stamp_colleges on public.colleges;
create trigger t_stamp_colleges before update on public.colleges
  for each row execute function public.touch_updated_at();
drop trigger if exists t_stamp_reviews on public.reviews;
create trigger t_stamp_reviews before update on public.reviews
  for each row execute function public.touch_updated_at();

-- trigger: every mutation lands in the audit trail
create or replace function public.audit_mutation() returns trigger
language plpgsql as $$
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

create trigger t_audit_reviews before insert or update on public.reviews
  for each row execute function public.audit_mutation();
create trigger t_audit_threads before insert or update on public.threads
  for each row execute function public.audit_mutation();
create trigger t_audit_extractions before insert or update on public.ai_extractions
  for each row execute function public.audit_mutation();
create trigger t_audit_colleges before insert or update on public.colleges
  for each row execute function public.audit_mutation();