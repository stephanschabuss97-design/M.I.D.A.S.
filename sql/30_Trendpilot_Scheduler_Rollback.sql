-- ZEIT-EX-03. Only after a separately authorised pause, drain and export
-- of the reduced run record. Do not remove shared or drifted objects.
begin;

do $$
declare
  job_id bigint;
begin
  if current_user <> 'postgres' or pg_catalog.current_database() <> 'postgres' then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_TARGET_MISMATCH';
  end if;

  select jobid into strict job_id from cron.job
   where jobname = 'midas-trendpilot-weekly' and not active
     and username = 'postgres' and database = 'postgres'
     and schedule = '0 0,1 * * 5'
     and command = 'call midas_trendpilot_scheduler.run_tick()';

  if not pg_catalog.pg_try_advisory_xact_lock(1835622515, 30) then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_RUNNING';
  end if;
  lock table midas_trendpilot_scheduler.tick_runs in access exclusive mode nowait;
  if exists (select from cron.job_run_details
    where jobid = job_id and (end_time is null or status in ('starting', 'running')))
    or exists (select from midas_trendpilot_scheduler.tick_runs
      where state = 'claimed' or (state = 'unknown' and resolved_at is null)
        or (state = 'pending' and expires_at > pg_catalog.clock_timestamp())) then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_NOT_DRAINED';
  end if;

  if not cron.unschedule(job_id) then
    raise exception 'MIDAS_TRENDPILOT_SCHEDULER_UNSCHEDULE_FAILED';
  end if;
end;
$$;

drop function public.midas_finish_trendpilot_tick(text, text, integer);
drop function public.midas_claim_trendpilot_tick(text);
drop procedure midas_trendpilot_scheduler.run_tick();
drop function midas_trendpilot_scheduler.wake(text);
drop function midas_trendpilot_scheduler.job_is_active();
drop function midas_trendpilot_scheduler.is_due(timestamptz);
drop table midas_trendpilot_scheduler.tick_runs;
drop schema midas_trendpilot_scheduler;

commit;
