-- Disposable W1 + W2 + W3 database only. Do not run against production.
begin;

do $$
declare
  job_id bigint;
  token text := repeat('a', 64);
  token_digest bytea := sha256(convert_to(token, 'UTF8'));
begin
  select jobid into strict job_id from cron.job
   where jobname = 'midas-trendpilot-weekly' and not active
     and username = 'postgres' and database = 'postgres'
     and schedule = '0 0,1 * * 5'
     and command = 'call midas_trendpilot_scheduler.run_tick()';
  if (select count(*) from cron.job where jobname = 'midas-trendpilot-weekly') <> 1
    or (select count(*) from midas_trendpilot_scheduler.tick_runs) <> 0 then
    raise exception 'expected one inactive W3 job and an empty register';
  end if;
  if not (select relrowsecurity from pg_class
    where oid = 'midas_trendpilot_scheduler.tick_runs'::regclass) then
    raise exception 'W3 register RLS is disabled';
  end if;

  if exists (
    select from pg_roles
    where rolname in ('anon', 'authenticated', 'service_role', 'authenticator')
      and has_schema_privilege(oid, 'midas_trendpilot_scheduler', 'USAGE')
  ) or exists (
    select from pg_roles
    where rolname in ('anon', 'authenticated')
      and (has_function_privilege(oid, 'public.midas_claim_trendpilot_tick(text)', 'EXECUTE')
        or has_function_privilege(oid, 'public.midas_finish_trendpilot_tick(text,text,integer)', 'EXECUTE'))
  ) or not has_function_privilege('service_role', 'public.midas_claim_trendpilot_tick(text)', 'EXECUTE')
    or not has_function_privilege('service_role', 'public.midas_finish_trendpilot_tick(text,text,integer)', 'EXECUTE') then
    raise exception 'unexpected W3 ACL';
  end if;

  if exists (
    select from (values
      ('2026-03-27 00:00+00'::timestamptz, false),
      ('2026-03-27 01:00+00'::timestamptz, true),
      ('2026-04-03 00:00+00'::timestamptz, true),
      ('2026-04-03 01:00+00'::timestamptz, false),
      ('2026-10-23 00:00+00'::timestamptz, true),
      ('2026-10-30 01:00+00'::timestamptz, true),
      ('2026-10-27 01:00+00'::timestamptz, false),
      ('2026-10-31 01:00+00'::timestamptz, false),
      ('2026-10-30 01:01+00'::timestamptz, false)
    ) cases(at, due)
    where midas_trendpilot_scheduler.is_due(cases.at) is distinct from cases.due
  ) then
    raise exception 'W3 Vienna time or DST mismatch';
  end if;

  -- DROP RESTRICT must preserve shared HTTP while the HTTP dependency exists.
  begin
    drop extension http;
    raise exception 'shared HTTP dependency was not enforced';
  exception when dependent_objects_still_exist then
    null;
  end;

  insert into midas_trendpilot_scheduler.tick_runs (tick_at, state, token_hash, expires_at)
  values ('2026-10-30 01:00+00', 'pending', token_digest,
    clock_timestamp() + interval '90 seconds');
  if public.midas_claim_trendpilot_tick(token) then
    raise exception 'inactive job accepted a claim';
  end if;

  perform cron.alter_job(job_id, schedule := '0 1 * * 5', active := true);
  if public.midas_claim_trendpilot_tick(token) then
    raise exception 'drifted job accepted a claim';
  end if;
  perform cron.alter_job(job_id, schedule := '0 0,1 * * 5');
  if not public.midas_claim_trendpilot_tick(token) then
    raise exception 'active job rejected its pending token';
  end if;
  if public.midas_claim_trendpilot_tick(token)
    or public.midas_finish_trendpilot_tick(token, 'processed_with_events', 500) then
    raise exception 'replay or contradictory result accepted';
  end if;

  perform cron.alter_job(job_id, active := false);
  if not public.midas_finish_trendpilot_tick(token, 'processed_without_events', 200)
    or public.midas_finish_trendpilot_tick(token, 'processed_with_events', 200) then
    raise exception 'draining claim could not finish exactly once';
  end if;
  if not exists (
    select from midas_trendpilot_scheduler.tick_runs where state = 'processed_without_events'
      and http_status = 200 and token_hash is null and finished_at is not null
  ) then
    raise exception 'unexpected reduced result';
  end if;
end;
$$;

rollback;
