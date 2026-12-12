-- ZEIT-EX-01. Run once after preflight. The only job created is inactive.
begin;

do $$
begin
  if current_user <> 'postgres'
    or pg_catalog.current_database() <> 'postgres'
    or coalesce(pg_catalog.current_setting('cron.timezone', true), '')
      not in ('GMT', 'UTC', 'Etc/UTC') then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_TARGET_MISMATCH';
  end if;

  if exists (select from cron.job where jobname = 'midas-incidents-push')
    or exists (select from pg_catalog.pg_extension where extname = 'http')
    or pg_catalog.to_regnamespace('midas_incidents_scheduler') is not null
    or pg_catalog.to_regprocedure('public.midas_claim_incidents_tick(text)') is not null
    or pg_catalog.to_regprocedure('public.midas_finish_incidents_tick(text,text,integer)') is not null then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_PREIMAGE_MISMATCH';
  end if;
end;
$$;

create schema midas_incidents_scheduler authorization postgres;
revoke all on schema midas_incidents_scheduler from public, anon, authenticated, service_role;
create extension http with schema midas_incidents_scheduler version '1.6';

-- Managed extension functions can be owned by supabase_admin. Keep every
-- entry point behind the private schema, regardless of its default ACL.
do $$
begin
  if exists (
    select from pg_catalog.pg_roles
     where rolname in ('anon', 'authenticated', 'service_role', 'authenticator')
       and pg_catalog.has_schema_privilege(oid, 'midas_incidents_scheduler', 'USAGE')
  ) then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_PRIVATE_SCHEMA_REQUIRED';
  end if;
end;
$$;

create table midas_incidents_scheduler.tick_runs (
  tick_at timestamptz primary key,
  state text not null check (state in (
    'pending', 'claimed', 'idle', 'no_subscriptions', 'accepted', 'partial',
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

alter table midas_incidents_scheduler.tick_runs enable row level security;
revoke all on midas_incidents_scheduler.tick_runs from public, anon, authenticated, service_role;

create function midas_incidents_scheduler.is_due(p_at timestamptz)
returns boolean
language sql stable security invoker set search_path = pg_catalog
as $$
  select date_trunc('minute', p_at at time zone 'Europe/Vienna')::time in (
    '10:00', '10:10', '12:00', '12:10', '14:00', '14:10', '16:00', '16:10',
    '20:00', '20:10', '22:00', '22:10', '22:30', '22:40', '23:30', '23:40'
  );
$$;

create function public.midas_claim_incidents_tick(p_token text)
returns boolean
language plpgsql security definer set search_path = pg_catalog
as $$
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  update midas_incidents_scheduler.tick_runs
     set state = 'claimed', claimed_at = clock_timestamp()
   where token_hash = sha256(convert_to(p_token, 'UTF8'))
     and state = 'pending'
     and expires_at > clock_timestamp()
     and exists (select from cron.job where jobname = 'midas-incidents-push'
       and username = 'postgres' and database = 'postgres' and active
       and command = 'call midas_incidents_scheduler.run_tick()');
  return found;
end;
$$;

create function public.midas_finish_incidents_tick(
  p_token text, p_state text, p_http_status integer
)
returns boolean
language plpgsql security definer set search_path = pg_catalog
as $$
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' or p_state is null
    or p_state not in ('idle', 'no_subscriptions', 'accepted', 'partial', 'error', 'unknown')
    or p_http_status not between 100 and 599
    or (p_state in ('idle', 'no_subscriptions', 'accepted', 'partial')
      and p_http_status is distinct from 200)
    or (p_state = 'error' and (p_http_status is null or p_http_status not in (200, 401))) then
    return false;
  end if;

  update midas_incidents_scheduler.tick_runs
     set state = p_state, http_status = p_http_status,
         token_hash = null, finished_at = clock_timestamp()
   where token_hash = sha256(convert_to(p_token, 'UTF8')) and state = 'claimed';
  return found;
end;
$$;

create procedure midas_incidents_scheduler.run_tick()
language plpgsql security invoker
as $$
declare
  tick timestamptz := pg_catalog.date_trunc('minute', pg_catalog.statement_timestamp(), 'UTC');
  token text;
  status integer;
  wake_failed boolean := false;
begin
  if current_user <> 'postgres' then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_FORBIDDEN' using errcode = '42501';
  end if;
  if not midas_incidents_scheduler.is_due(tick)
    or pg_catalog.clock_timestamp() >= tick + interval '1 minute'
    or not exists (select from cron.job where jobname = 'midas-incidents-push'
      and username = 'postgres' and database = 'postgres' and active
      and command = 'call midas_incidents_scheduler.run_tick()') then
    return;
  end if;
  if not pg_catalog.pg_try_advisory_xact_lock(1835622515, 28) then
    return;
  end if;

  update midas_incidents_scheduler.tick_runs
     set state = 'expired', token_hash = null, finished_at = pg_catalog.clock_timestamp()
   where state = 'pending' and expires_at <= pg_catalog.clock_timestamp();

  delete from midas_incidents_scheduler.tick_runs
   where tick_at < tick - interval '30 days'
     and (state not in ('pending', 'claimed', 'unknown') or resolved_at is not null);

  if exists (
    select from midas_incidents_scheduler.tick_runs
     where state in ('pending', 'claimed') or (state = 'unknown' and resolved_at is null)
  ) then
    insert into midas_incidents_scheduler.tick_runs (tick_at, state, finished_at)
    values (tick, 'blocked', pg_catalog.clock_timestamp()) on conflict do nothing;
    return;
  end if;

  token := pg_catalog.replace(
    pg_catalog.gen_random_uuid()::text || pg_catalog.gen_random_uuid()::text, '-', ''
  );
  insert into midas_incidents_scheduler.tick_runs (tick_at, state, token_hash, expires_at)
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
    select response.status into status
      from midas_incidents_scheduler.http((
        'POST', 'https://jlylmservssinsavlkdi.supabase.co/functions/v1/midas-incidents-scheduler',
        array[midas_incidents_scheduler.http_header('Authorization', 'Bearer ' || token)],
        'application/json', '{}'
      )::midas_incidents_scheduler.http_request) response;
  exception when query_canceled or others then
    wake_failed := true;
  end;

  update midas_incidents_scheduler.tick_runs
     set wake_status = status, wake_error = wake_failed
   where tick_at = tick;
end;
$$;

revoke execute on function midas_incidents_scheduler.is_due(timestamptz)
  from public, anon, authenticated, service_role;
revoke execute on procedure midas_incidents_scheduler.run_tick()
  from public, anon, authenticated, service_role;
revoke execute on function public.midas_claim_incidents_tick(text),
  public.midas_finish_incidents_tick(text, text, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.midas_claim_incidents_tick(text),
  public.midas_finish_incidents_tick(text, text, integer) to service_role;

do $$
declare
  job_id bigint;
begin
  job_id := cron.schedule('midas-incidents-push',
    '0,10,30,40 8,9,10,11,12,13,14,15,18,19,20,21,22 * * *',
    'call midas_incidents_scheduler.run_tick()');
  perform cron.alter_job(job_id, active := false);
  if not exists (select from cron.job where jobid = job_id and not active
    and username = 'postgres' and database = 'postgres') then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_POSTIMAGE_MISMATCH';
  end if;
end;
$$;

commit;
