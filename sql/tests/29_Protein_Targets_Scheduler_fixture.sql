-- Disposable W1 + W2 database only. Do not run against production.
begin;

do $$
declare
  job_id bigint;
  token text := repeat('a', 64);
  token_digest bytea := sha256(convert_to(token, 'UTF8'));
begin
  select jobid into strict job_id from cron.job
   where jobname = 'midas-protein-targets-weekly' and not active
     and username = 'postgres' and database = 'postgres'
     and schedule = '0 0,1 * * 5'
     and command = 'call midas_protein_scheduler.run_tick()';
  if (select count(*) from cron.job where jobname = 'midas-protein-targets-weekly') <> 1
    or (select count(*) from midas_protein_scheduler.tick_runs) <> 0 then
    raise exception 'expected one inactive W2 job and an empty register';
  end if;

  if exists (
    select from pg_roles
    where rolname in ('anon', 'authenticated', 'service_role', 'authenticator')
      and has_schema_privilege(oid, 'midas_protein_scheduler', 'USAGE')
  ) or exists (
    select from pg_roles
    where rolname in ('anon', 'authenticated')
      and (has_function_privilege(oid, 'public.midas_claim_protein_tick(text)', 'EXECUTE')
        or has_function_privilege(oid, 'public.midas_finish_protein_tick(text,text,integer)', 'EXECUTE'))
  ) or not has_function_privilege('service_role', 'public.midas_claim_protein_tick(text)', 'EXECUTE')
    or not has_function_privilege('service_role', 'public.midas_finish_protein_tick(text,text,integer)', 'EXECUTE') then
    raise exception 'unexpected W2 ACL';
  end if;

  if exists (
    select from (values
      ('2026-03-27 00:00+00'::timestamptz, false),
      ('2026-03-27 01:00+00'::timestamptz, true),
      ('2026-04-03 00:00+00'::timestamptz, true),
      ('2026-04-03 01:00+00'::timestamptz, false),
      ('2026-10-23 00:00+00'::timestamptz, true),
      ('2026-10-30 01:00+00'::timestamptz, true),
      ('2026-10-31 01:00+00'::timestamptz, false),
      ('2026-10-30 01:01+00'::timestamptz, false)
    ) cases(at, due)
    where midas_protein_scheduler.is_due(cases.at) is distinct from cases.due
  ) then
    raise exception 'W2 Vienna time or DST mismatch';
  end if;

  -- DROP RESTRICT must preserve W1 and W2 while the HTTP dependency exists.
  begin
    drop extension http;
    raise exception 'shared HTTP dependency was not enforced';
  exception when dependent_objects_still_exist then
    null;
  end;

  insert into midas_protein_scheduler.tick_runs (tick_at, state, token_hash, expires_at)
  values ('2026-10-30 01:00+00', 'pending', token_digest,
    clock_timestamp() + interval '90 seconds');
  if public.midas_claim_protein_tick(token) then
    raise exception 'inactive job accepted a claim';
  end if;

  perform cron.alter_job(job_id, schedule := '0 1 * * 5', active := true);
  if public.midas_claim_protein_tick(token) then
    raise exception 'drifted job accepted a claim';
  end if;
  perform cron.alter_job(job_id, schedule := '0 0,1 * * 5');
  if not public.midas_claim_protein_tick(token) then
    raise exception 'active job rejected its pending token';
  end if;
  if public.midas_claim_protein_tick(token)
    or public.midas_finish_protein_tick(token, 'updated', 500) then
    raise exception 'replay or contradictory result accepted';
  end if;

  perform cron.alter_job(job_id, active := false);
  if not public.midas_finish_protein_tick(token, 'inputs_unavailable', 500)
    or public.midas_finish_protein_tick(token, 'updated', 200) then
    raise exception 'draining claim could not finish exactly once';
  end if;
  if not exists (
    select from midas_protein_scheduler.tick_runs where state = 'inputs_unavailable'
      and http_status = 500 and token_hash is null and finished_at is not null
  ) then
    raise exception 'unexpected reduced result';
  end if;
end;
$$;

rollback;
