-- thaha — 0006 · shared rate limiting: one bucket store across app instances.
--
-- Read-after 0005. The app's write paths were rate limited by a per-process,
-- in-memory fixed window (src/lib/rate-limit.ts). That protects a single
-- instance only: the moment thaha runs as two replicas, every replica keeps its
-- own count and the effective limit multiplies by the replica count. This
-- migration gives the limiter its documented upgrade path — a Postgres store —
-- while the in-memory window stays as the fallback (seed mode, DB outage).
--
-- Design:
--   * One table, `rate_limit_buckets`, keyed by an opaque bucket id. The app
--     hashes bucket keys (sha256) before they reach this table, so emails and
--     IPs used to compose keys are never stored.
--   * One RPC, `rate_limit_consume`, doing an ATOMIC fixed-window consume in a
--     single statement (no read-then-write race): insert the bucket or reset
--     it if its window has passed, else increment. Peek mode (`p_consume =>
--     false`) reads without mutating — used by the sign-in failure counter,
--     which must not count successful attempts.
--   * RLS is enabled with NO policies: anon/authenticated are denied outright.
--     The app calls the RPC with the service-role client (server-only), which
--     bypasses RLS; EXECUTE on the function is revoked from everyone else.
--     A missing 0006 therefore fails CLOSED on the DB path — and the app
--     falls back to its in-memory window rather than erroring the request.
--   * Expired buckets are worthless; ~1% of consumes run a small sweep so the
--     table cannot grow without bound.

create table if not exists public.rate_limit_buckets (
  bucket_key   text primary key,
  window_start timestamptz not null default now(),
  hit_count    int not null default 0,
  updated_at   timestamptz not null default now()
);

alter table public.rate_limit_buckets enable row level security;

-- No policies on purpose (see header). Explicitly strip the table from every
-- client-facing role; only the service role (which bypasses RLS) reaches it.
revoke all on public.rate_limit_buckets from anon, authenticated;

create or replace function public.rate_limit_consume(
  p_bucket_key     text,
  p_limit          int,
  p_window_seconds int,
  p_consume        boolean default true
)
returns table (allowed boolean, remaining int, retry_after_seconds int)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now          timestamptz := now();
  v_window_start timestamptz;
  v_count        int;
  v_expired      boolean;
begin
  if p_bucket_key is null or length(p_bucket_key) = 0 or length(p_bucket_key) > 128
     or p_limit < 1 or p_window_seconds < 1 then
    raise exception 'rate_limit_consume: invalid arguments';
  end if;

  if not p_consume then
    -- Peek: report the bucket without starting or resetting a window.
    select b.window_start, b.hit_count
      into v_window_start, v_count
      from public.rate_limit_buckets b
     where b.bucket_key = p_bucket_key;
    if not found or v_window_start <= v_now - make_interval(secs => p_window_seconds) then
      return query select true, p_limit, 0;
      return;
    end if;
    return query select
      v_count < p_limit,
      greatest(0, p_limit - v_count),
      case when v_count >= p_limit
           then greatest(1, ceil(extract(epoch from
                  v_window_start + make_interval(secs => p_window_seconds) - v_now))::int)
           else 0 end;
    return;
  end if;

  -- Consume: atomic fixed window. A bucket whose window has passed resets to
  -- a count of 1 dated now; a live bucket increments. One statement, so two
  -- concurrent callers can never both read "count = limit - 1" and both pass.
  insert into public.rate_limit_buckets as b (bucket_key, window_start, hit_count, updated_at)
  values (p_bucket_key, v_now, 1, v_now)
  on conflict (bucket_key) do update
    set window_start = case when b.window_start <= v_now - make_interval(secs => p_window_seconds)
                            then excluded.window_start
                            else b.window_start end,
        hit_count    = case when b.window_start <= v_now - make_interval(secs => p_window_seconds)
                            then 1
                            else b.hit_count + 1 end,
        updated_at   = v_now
  returning window_start, hit_count into v_window_start, v_count;

  if random() < 0.01 then
    delete from public.rate_limit_buckets
     where updated_at < v_now - interval '24 hours';
  end if;

  return query select
    v_count <= p_limit,
    greatest(0, p_limit - v_count),
    case when v_count > p_limit
         then greatest(1, ceil(extract(epoch from
                v_window_start + make_interval(secs => p_window_seconds) - v_now))::int)
         else 0 end;
end;
$$;

-- The RPC is an operational, server-only seam (same posture as audit_mutation
-- after 0004): no client role may execute it, even though the table's RLS
-- already denies them the underlying rows.
revoke all on function public.rate_limit_consume(text, int, int, boolean)
  from public, anon, authenticated;
grant execute on function public.rate_limit_consume(text, int, int, boolean)
  to service_role;
