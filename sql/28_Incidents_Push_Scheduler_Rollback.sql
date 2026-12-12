-- ZEIT-EX-01. Only after a separately authorised pause, drain and export
-- of the reduced run record. Do not remove shared or drifted objects.
begin;

do $$
declare
  job_id bigint;
begin
  if current_user <> 'postgres' or pg_catalog.current_database() <> 'postgres' then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_TARGET_MISMATCH';
  end if;

  select jobid into strict job_id from cron.job
   where jobname = 'midas-incidents-push' and not active
     and username = 'postgres' and database = 'postgres'
     and schedule = '0,10,30,40 8,9,10,11,12,13,14,15,18,19,20,21,22 * * *'
     and command = 'call midas_incidents_scheduler.run_tick()';

  if not exists (select from pg_catalog.pg_extension e
    join pg_catalog.pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'http' and e.extversion = '1.6'
      and n.nspname = 'midas_incidents_scheduler') then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_EXTENSION_MISMATCH';
  end if;

  if not pg_catalog.pg_try_advisory_xact_lock(1835622515, 28) then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_RUNNING';
  end if;
  lock table midas_incidents_scheduler.tick_runs in access exclusive mode nowait;
  if exists (select from cron.job_run_details
    where jobid = job_id and (end_time is null or status in ('starting', 'running')))
    or exists (select from midas_incidents_scheduler.tick_runs
      where state = 'claimed' or (state = 'unknown' and resolved_at is null)
        or (state = 'pending' and expires_at > pg_catalog.clock_timestamp())) then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_NOT_DRAINED';
  end if;

  if not cron.unschedule(job_id) then
    raise exception 'MIDAS_INCIDENTS_SCHEDULER_UNSCHEDULE_FAILED';
  end if;
end;
$$;

drop function public.midas_finish_incidents_tick(text, text, integer);
drop function public.midas_claim_incidents_tick(text);
drop procedure midas_incidents_scheduler.run_tick();
drop function midas_incidents_scheduler.is_due(timestamptz);
drop table midas_incidents_scheduler.tick_runs;
drop extension http;
drop schema midas_incidents_scheduler;

commit;
