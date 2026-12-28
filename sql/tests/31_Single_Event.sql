-- psql -X -v ON_ERROR_STOP=1, isolated eeb02 PostgreSQL 17 only.
begin;
do $$
declare
  fn regprocedure := 'public.correct_health_event(uuid,date,text,text,text,text,jsonb)';
begin
  if current_database() <> 'eeb02' or session_user <> 'postgres'
     or current_setting('server_version_num')::int / 10000 <> 17 then raise exception 'Fixture only'; end if;
  if not (select relrowsecurity from pg_class where oid='public.health_events'::regclass)
     or (select prosecdef from pg_proc where oid=fn)
     or has_function_privilege('anon',fn,'execute')
     or has_function_privilege('service_role',fn,'execute')
     or not has_function_privilege('authenticated',fn,'execute')
     or has_table_privilege('anon','public.health_events','select') then
    raise exception 'Unexpected permissions';
  end if;
end $$;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000311","is_anonymous":false}';
do $$
declare
  target uuid;
  stamp timestamptz := '2026-03-28 23:30:00.123456+00';
  d date := '2026-03-29';
  snapshot jsonb;
  patch jsonb;
begin
  insert into public.health_events(ts,type,payload)
    values(stamp,'lab_event','{"egfr":60.123456789012345678,"creatinine":1.20,"ldl":null}')
    returning id into target;
  snapshot := public.correct_health_event(target,d,'lab_event',null,'read');
  foreach patch in array array['{"egfr":null}','{"ldl":"601"}','{"ctx":"Morgen"}','{"ckd_stage":"G8"}']::jsonb[] loop
    begin
      perform public.correct_health_event(target,d,'lab_event',null,'update',snapshot->>'version',patch);
      raise exception 'Invalid patch accepted';
    exception when data_exception then null;
    end;
  end loop;
  perform public.correct_health_event(target,d,'lab_event',null,'update',snapshot->>'version','{"comment":"Probe"}');
  if not exists (select from public.health_events where id=target and ts=stamp and day=d
    and (payload-'comment')::text='{"egfr":60.123456789012345678,"creatinine":1.20,"ldl":null}'::jsonb::text
    and payload->>'comment'='Probe') then raise exception 'Lossy write'; end if;
end $$;
rollback;
