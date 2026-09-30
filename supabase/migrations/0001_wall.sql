-- ============================================================
-- thaha — the wall (v2 schema)
-- Stores PUBLISHED CONTENT ONLY. There are no user tables, no
-- identity columns, no credentials anywhere in this schema.
--   rants      — the published scream (text, mood, counters)
--   rant_felts — "felt." dedup, keyed by the RANDOM pseudo id
--                minted at verification time. Not linkable to a
--                person; that's not stored anywhere.
-- ============================================================

create table if not exists public.rants (
  id uuid primary key default gen_random_uuid(),
  college text not null,
  body text not null check (char_length(body) between 10 and 400),
  mood text not null check (mood in ('furious', 'spent', 'done', 'numb', 'fine')),
  felt integer not null default 0,
  hot jsonb not null default '{}'::jsonb,
  flags integer not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists rants_college_created_idx on public.rants (college, created_at desc);

create table if not exists public.rant_felts (
  rant_id uuid not null references public.rants (id) on delete cascade,
  pseudo text not null,
  line integer not null default -1,
  created_at timestamptz not null default now(),
  primary key (rant_id, pseudo)
);

-- The anon key is public (it ships in the browser). Everything writable
-- goes through security-definer RPCs so validation lives server-side.

alter table public.rants enable row level security;
alter table public.rant_felts enable row level security;

create policy "rants are public to read"
  on public.rants for select
  to anon
  using (hidden = false);

create policy "anyone can publish a rant"
  on public.rants for insert
  to anon
  with check (
    char_length(body) between 10 and 400
    and mood in ('furious', 'spent', 'done', 'numb', 'fine')
    and felt = 0 and flags = 0 and hidden = false
  );

-- no update/delete policies: writes to counters happen via the RPCs below.

create function public.increment_felt(p_rant_id uuid, p_pseudo text, p_line integer default -1)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_felt integer;
begin
  insert into rant_felts (rant_id, pseudo, line)
  values (p_rant_id, left(p_pseudo, 64), greatest(-1, least(30, p_line)))
  on conflict (rant_id, pseudo) do nothing;

  if not found then
    return -1; -- this proof already felt this rant
  end if;

  update rants
  set felt = felt + 1,
      hot = case
        when p_line >= 0 then
          jsonb_set(hot, array[p_line::text],
            coalesce((hot ->> p_line::text)::int, 0) + 1)
        else hot
      end
  where id = p_rant_id and hidden = false
  returning felt into new_felt;

  if new_felt is null then
    -- rant vanished/hidden between the two statements: undo the dedup row
    delete from rant_felts where rant_id = p_rant_id and pseudo = left(p_pseudo, 64);
    return -1;
  end if;

  return new_felt;
end;
$$;

create function public.flag_rant(p_rant_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_flags integer;
begin
  update rants
  set flags = flags + 1,
      hidden = (flags + 1 >= 5)
  where id = p_rant_id
  returning flags into new_flags;

  return coalesce(new_flags, -1);
end;
$$;

grant execute on function public.increment_felt(uuid, text, integer) to anon;
grant execute on function public.flag_rant(uuid) to anon;
