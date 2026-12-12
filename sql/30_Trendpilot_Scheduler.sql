-- ZEIT-EX-03. Run once after preflight. The only job created is inactive.
begin;

do $$
begin
  if current_user <> 'postgres'
    or pg_catalog.current_database() <> 'postgres'
    or coalesce(pg_catalog.current_setting('cron.timezone', true), '')
      not in ('GMT', 'UTC', 'Etc/UTC') then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_TARGET_MISMATCH';
  end if;

  if not exists (
    select from pg_catalog.pg_extension e
    join pg_catalog.pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'http' and e.extversion = '1.6'
      and n.nspname = 'midas_incidents_scheduler'
  ) or not pg_catalog.has_schema_privilege('postgres', 'midas_incidents_scheduler', 'USAGE') then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_TRANSPORT_MISMATCH';
  end if;

  if exists (select from cron.job where jobname = 'midas-trendpilot-weekly')
    or pg_catalog.to_regnamespace('midas_trendpilot_scheduler') is not null
    or pg_catalog.to_regprocedure('public.midas_claim_trendpilot_tick(text)') is not null
    or pg_catalog.to_regprocedure('public.midas_finish_trendpilot_tick(text,text,integer)') is not null then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_PREIMAGE_MISMATCH';
  end if;
end;
$$;

create schema midas_trendpilot_scheduler authorization postgres;
revoke all on schema midas_trendpilot_scheduler from public, anon, authenticated, service_role;
-- Preserve the private boundary of both the existing transport and W3.
do $$
begin
  if exists (
    select from pg_catalog.pg_roles
     where rolname in ('anon', 'authenticated', 'service_role', 'authenticator')
       and (pg_catalog.has_schema_privilege(oid, 'midas_trendpilot_scheduler', 'USAGE')
         or pg_catalog.has_schema_privilege(oid, 'midas_incidents_scheduler', 'USAGE'))
  ) then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_PRIVATE_SCHEMA_REQUIRED';
  end if;
end;
$$;

create table midas_trendpilot_scheduler.tick_runs (
  tick_at timestamptz primary key,
  state text not null check (state in (
    'pending', 'claimed', 'processed_with_events', 'processed_without_events',
    'error', 'unknown', 'expired', 'blocked'
  )),
  token_hash bytea unique,
  expires_at timestamptz,
  claimed_at timestamptz,
  finished_at timestamptz,
  resolved_at timestamptz,
  http_status integer check (http_status between 100 and 599),
  wake_status integer check (wake_status between 100 and 599),
  wake_error boolean not null default false,
  check ((token_hash is not null) = (state in ('pending', 'claimed'))),
  check (resolved_at is null or state = 'unknown')
);

alter table midas_trendpilot_scheduler.tick_runs enable row level security;
revoke all on midas_trendpilot_scheduler.tick_runs from public, anon, authenticated, service_role;

create function midas_trendpilot_scheduler.is_due(p_at timestamptz)
returns boolean
language sql stable security invoker set search_path = pg_catalog
as $$
  select extract(isodow from p_at at time zone 'Europe/Vienna') = 5
    and date_trunc('minute', p_at at time zone 'Europe/Vienna')::time = time '02:00';
$$;

create function midas_trendpilot_scheduler.job_is_active()
returns boolean
language sql stable security invoker set search_path = pg_catalog
as $$
  select count(*) = 1 and bool_and(active and username = 'postgres'
    and database = 'postgres' and schedule = '0 0,1 * * 5'
    and command = 'call midas_trendpilot_scheduler.run_tick()')
    from cron.job where jobname = 'midas-trendpilot-weekly';
$$;

-- An SQL-standard body records the extension dependency. The W1 rollback's
-- DROP EXTENSION will safely fail while this consumer exists.
create function midas_trendpilot_scheduler.wake(p_token text)
returns integer
language sql volatile security invoker set search_path = pg_catalog
begin atomic
  select response.status from midas_incidents_scheduler.http((
    'POST', 'https://jlylmservssinsavlkdi.supabase.co/functions/v1/midas-trendpilot-scheduler',
    array[midas_incidents_scheduler.http_header('Authorization', 'Bearer ' || p_token)],
    'application/json', '{}'
  )::midas_incidents_scheduler.http_request) response;
end;

create function public.midas_claim_trendpilot_tick(p_token text)
returns boolean
language plpgsql security definer set search_path = pg_catalog
as $$
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  update midas_trendpilot_scheduler.tick_runs
     set state = 'claimed', claimed_at = clock_timestamp()
   where token_hash = sha256(convert_to(p_token, 'UTF8'))
     and state = 'pending'
     and expires_at > clock_timestamp()
     and midas_trendpilot_scheduler.job_is_active();
  return found;
end;
$$;

create function public.midas_finish_trendpilot_tick(
  p_token text, p_state text, p_http_status integer
)
returns boolean
language plpgsql security definer set search_path = pg_catalog
as $$
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' or p_state is null
    or p_state not in ('processed_with_events', 'processed_without_events', 'error', 'unknown')
    or p_http_status not between 100 and 599
    or (p_state in ('processed_with_events', 'processed_without_events') and p_http_status is distinct from 200)
    or (p_state = 'error'
      and (p_http_status is null or p_http_status not in (400, 401, 500, 502))) then
    return false;
  end if;

  update midas_trendpilot_scheduler.tick_runs
     set state = p_state, http_status = p_http_status,
         token_hash = null, finished_at = clock_timestamp()
   where token_hash = sha256(convert_to(p_token, 'UTF8')) and state = 'claimed';
  return found;
end;
$$;

create procedure midas_trendpilot_scheduler.run_tick()
language plpgsql security invoker
as $$
declare
  tick timestamptz := pg_catalog.date_trunc('minute', pg_catalog.statement_timestamp(), 'UTC');
  token text;
  status integer;
  wake_failed boolean := false;
begin
  if current_user <> 'postgres' then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_FORBIDDEN' using errcode = '42501';
  end if;
  if not midas_trendpilot_scheduler.is_due(tick)
    or pg_catalog.clock_timestamp() >= tick + interval '1 minute'
    or not midas_trendpilot_scheduler.job_is_active() then
    return;
  end if;
  if not pg_catalog.pg_try_advisory_xact_lock(1835622515, 30) then
    return;
  end if;

  update midas_trendpilot_scheduler.tick_runs
     set state = 'expired', token_hash = null, finished_at = pg_catalog.clock_timestamp()
   where state = 'pending' and expires_at <= pg_catalog.clock_timestamp();

  delete from midas_trendpilot_scheduler.tick_runs
   where tick_at < tick - interval '60 days'
     and (state not in ('pending', 'claimed', 'unknown') or resolved_at is not null);

  if exists (
    select from midas_trendpilot_scheduler.tick_runs
     where state in ('pending', 'claimed') or (state = 'unknown' and resolved_at is null)
  ) then
    insert into midas_trendpilot_scheduler.tick_runs (tick_at, state, finished_at)
    values (tick, 'blocked', pg_catalog.clock_timestamp()) on conflict do nothing;
    return;
  end if;

  token := pg_catalog.replace(
    pg_catalog.gen_random_uuid()::text || pg_catalog.gen_random_uuid()::text, '-', ''
  );
  insert into midas_trendpilot_scheduler.tick_runs (tick_at, state, token_hash, expires_at)
  values (tick, 'pending', pg_catalog.sha256(pg_catalog.convert_to(token, 'UTF8')),
    tick + interval '90 seconds') on conflict do nothing;
  if not found then return; end if;

  -- The relay must be able to claim the row before the wake request returns.
  commit;

  begin
    perform midas_incidents_scheduler.http_set_curlopt('CURLOPT_TIMEOUT_MS', '35000');
    perform midas_incidents_scheduler.http_set_curlopt('CURLOPT_CONNECTTIMEOUT', '3');
    perform midas_incidents_scheduler.http_set_curlopt('CURLOPT_SSL_VERIFYHOST', '2');
    perform midas_incidents_scheduler.http_set_curlopt('CURLOPT_SSL_VERIFYPEER', '1');

    -- libcurl may follow redirects. The only credential here is a scoped
    -- bearer, which libcurl omits on a cross-origin redirect. It is never
    -- a Supabase API key. Ignore all HTTP headers and bodies from this hop.
    status := midas_trendpilot_scheduler.wake(token);
  exception when query_canceled or others then
    wake_failed := true;
  end;

  update midas_trendpilot_scheduler.tick_runs
     set wake_status = status, wake_error = wake_failed
   where tick_at = tick;
end;
$$;

revoke execute on function midas_trendpilot_scheduler.is_due(timestamptz),
  midas_trendpilot_scheduler.job_is_active(), midas_trendpilot_scheduler.wake(text)
  from public, anon, authenticated, service_role;
revoke execute on procedure midas_trendpilot_scheduler.run_tick()
  from public, anon, authenticated, service_role;
revoke execute on function public.midas_claim_trendpilot_tick(text),
  public.midas_finish_trendpilot_tick(text, text, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.midas_claim_trendpilot_tick(text),
  public.midas_finish_trendpilot_tick(text, text, integer) to service_role;

do $$
declare
  job_id bigint;
begin
  job_id := cron.schedule('midas-trendpilot-weekly',
    '0 0,1 * * 5',
    'call midas_trendpilot_scheduler.run_tick()');
  perform cron.alter_job(job_id, active := false);
  if not exists (select from cron.job where jobid = job_id and not active
    and username = 'postgres' and database = 'postgres'
    and jobname = 'midas-trendpilot-weekly' and schedule = '0 0,1 * * 5'
    and command = 'call midas_trendpilot_scheduler.run_tick()') then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_POSTIMAGE_MISMATCH';
  end if;
end;
$$;

commit;
