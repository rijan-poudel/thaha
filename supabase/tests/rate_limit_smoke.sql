-- thaha — smoke checks for migration 0006 (shared rate limiting). Run right
-- after `supabase db push`, local or linked:
--
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rate_limit_smoke.sql
--
-- Every check RAISEs on failure; ON_ERROR_STOP turns any regression into a
-- non-zero exit. The expiry checks intentionally run as separate top-level
-- statements: the RPC uses now() (transaction time), so a window can only be
-- observed to expire across transaction boundaries — which is exactly how the
-- app calls it (one PostgREST request = one transaction).

\set ON_ERROR_STOP on

-- 0. clear state from any previous smoke run (bucket keys are stored verbatim;
--    the sha256 hashing that hides emails/IPs from this table happens app-side)
delete from public.rate_limit_buckets where bucket_key like 'smoke:%';

-- 1. the RPC exists with the expected signature
do $$
begin
  if not exists (
    select 1
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname = 'rate_limit_consume'
       and pg_get_function_identity_arguments(p.oid)
             = 'p_bucket_key text, p_limit integer, p_window_seconds integer, p_consume boolean'
  ) then
    raise exception 'missing public.rate_limit_consume(p_bucket_key text, p_limit int, p_window_seconds int, p_consume bool)';
  end if;
end $$;

-- 2. consume honors the limit; the blocked call reports a live retry hint
do $$
declare
  v_allowed boolean;
  v_remaining int;
  v_retry int;
begin
  select allowed, remaining, retry_after_seconds
    into v_allowed, v_remaining, v_retry
    from public.rate_limit_consume('smoke:rl', 2, 60);
  if v_allowed is not true or v_remaining <> 1 or v_retry <> 0 then
    raise exception 'consume #1 unexpected: allowed=% remaining=% retry=%', v_allowed, v_remaining, v_retry;
  end if;

  select allowed, remaining, retry_after_seconds
    into v_allowed, v_remaining, v_retry
    from public.rate_limit_consume('smoke:rl', 2, 60);
  if v_allowed is not true or v_remaining <> 0 or v_retry <> 0 then
    raise exception 'consume #2 unexpected: allowed=% remaining=% retry=%', v_allowed, v_remaining, v_retry;
  end if;

  select allowed, remaining, retry_after_seconds
    into v_allowed, v_remaining, v_retry
    from public.rate_limit_consume('smoke:rl', 2, 60);
  if v_allowed is not false or v_remaining <> 0 or v_retry < 1 or v_retry > 60 then
    raise exception 'consume #3 should block with a retry hint in (0,60]: allowed=% remaining=% retry=%', v_allowed, v_remaining, v_retry;
  end if;
end $$;

-- 3. peek reports without consuming and cannot open a window
do $$
declare
  v_allowed boolean;
  v_remaining int;
  v_retry int;
begin
  select allowed, remaining, retry_after_seconds
    into v_allowed, v_remaining, v_retry
    from public.rate_limit_consume('smoke:peek', 3, 60, p_consume => false);
  if v_allowed is not true or v_remaining <> 3 then
    raise exception 'peek on fresh bucket should report full quota: allowed=% remaining=%', v_allowed, v_remaining;
  end if;

  perform public.rate_limit_consume('smoke:peek', 3, 60);

  select allowed, remaining, retry_after_seconds
    into v_allowed, v_remaining, v_retry
    from public.rate_limit_consume('smoke:peek', 3, 60, p_consume => false);
  if v_allowed is not true or v_remaining <> 2 then
    raise exception 'peek must not consume (expected remaining 2, got %)', v_remaining;
  end if;

  -- a peek on an untouched bucket must not have started a window
  select allowed into v_allowed from public.rate_limit_consume('smoke:peekonly', 1, 60, p_consume => false);
  if v_allowed is not true then
    raise exception 'peek on untouched bucket should pass';
  end if;
  select allowed into v_allowed from public.rate_limit_consume('smoke:peekonly', 1, 60);
  if v_allowed is not true then
    raise exception 'peek must not start a window (first real consume should pass)';
  end if;
end $$;

-- 4. expiry — separate transactions (see header note)
select public.rate_limit_consume('smoke:expiry', 1, 1);
select pg_sleep(0.3);
do $$
declare
  v_allowed boolean;
begin
  select allowed into v_allowed from public.rate_limit_consume('smoke:expiry', 1, 1);
  if v_allowed is not false then
    raise exception 'second consume inside a live 1s window should block';
  end if;
end $$;
select pg_sleep(1.0);
do $$
declare
  v_allowed boolean;
begin
  select allowed into v_allowed from public.rate_limit_consume('smoke:expiry', 1, 1);
  if v_allowed is not true then
    raise exception 'window did not reset after expiry';
  end if;
end $$;

-- 5. invalid arguments are rejected with the namespaced error
do $$
begin
  perform public.rate_limit_consume('smoke:bad', 0, 60);
  raise exception 'rate_limit_consume accepted limit < 1';
exception
  when others then
    if sqlerrm not like 'rate_limit_consume:%' then
      raise exception 'unexpected error for limit < 1: %', sqlerrm;
    end if;
end $$;

-- 6. grants: clients get nothing, the service role can execute the RPC.
--    (The function is security definer, so service_role needs no table grants
--    of its own — EXECUTE is the whole surface.)
do $$
begin
  if has_function_privilege('anon', 'public.rate_limit_consume(text,integer,integer,boolean)', 'EXECUTE') then
    raise exception 'anon must not execute rate_limit_consume';
  end if;
  if has_function_privilege('authenticated', 'public.rate_limit_consume(text,integer,integer,boolean)', 'EXECUTE') then
    raise exception 'authenticated must not execute rate_limit_consume';
  end if;
  if not has_function_privilege('service_role', 'public.rate_limit_consume(text,integer,integer,boolean)', 'EXECUTE') then
    raise exception 'service_role must be able to execute rate_limit_consume';
  end if;
  if has_table_privilege('anon', 'public.rate_limit_buckets', 'SELECT')
     or has_table_privilege('authenticated', 'public.rate_limit_buckets', 'SELECT') then
    raise exception 'client roles must not read rate_limit_buckets';
  end if;
end $$;
