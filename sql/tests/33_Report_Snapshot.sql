-- Local disposable database only. Two synthetic owners, no retained rows.
begin;
set local search_path = '';
do $$
declare f regprocedure;
begin
  if current_database() <> 'eeb04' or exists (select from public.medical_events)
     or exists (select from public.health_events) then raise exception 'Fixture requires empty eeb04'; end if;
  foreach f in array array['public.read_report_sources(date,date)'::regprocedure,
     'public.check_range_report(uuid,text,uuid)'::regprocedure,
     'public.replace_range_report(uuid,text,jsonb)'::regprocedure] loop
    if not has_function_privilege('authenticated',f,'execute') or
       has_function_privilege('anon',f,'execute') or has_function_privilege('service_role',f,'execute')
       or not exists(select from pg_proc where oid=f and not prosecdef and 'search_path=""'=any(proconfig))
       then raise exception 'Unexpected report ACL'; end if;
  end loop;
end $$;
insert into public.medical_events(user_id,id,title,date_from,date_to,relevance)
select '00000000-0000-4000-8000-000000000001',gen_random_uuid(),'Test '||n,
 date '2025-12-30',date '2026-01-01',case when n<=3 then n else 4+n%2 end
 from generate_series(1,48)n;
insert into public.medical_events(user_id,id,title,date_from,date_to,relevance) values
 ('00000000-0000-4000-8000-000000000001',gen_random_uuid(),'Ende','2026-01-31',null,5),
 ('00000000-0000-4000-8000-000000000001',gen_random_uuid(),'Danach','2026-02-01',null,5),
 ('00000000-0000-4000-8000-000000000002',gen_random_uuid(),'Fremd','2026-01-01',null,5);
insert into public.health_events(user_id,ts,type,payload) values
 ('00000000-0000-4000-8000-000000000001','2026-01-02T12:00Z','lab_event','{"egfr":48,"creatinine":1.20}');
set local role authenticated;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000001","is_anonymous":false}';
do $$
declare s jsonb;
begin
  s:=public.read_report_sources('2026-01-01','2026-01-31');
  update public.health_events set payload='{"egfr":48.00,"creatinine":1.2}' where type='lab_event';
  if not found or public.read_report_sources('2026-01-01','2026-01-31')->>'digest'
      is distinct from s->>'digest' then raise exception 'Scale changed digest'; end if;
  update public.health_events set payload='{"egfr":48.01,"creatinine":1.2}' where type='lab_event';
  if public.read_report_sources('2026-01-01','2026-01-31')->>'digest'
      is not distinct from s->>'digest' then raise exception 'Measurement ignored'; end if;
  if jsonb_array_length(s->'events')<>46 or s#>>'{events,45,title}'<>'Ende'
    or s::text like '%Fremd%' or s::text like '%Danach%'
    or exists(select from jsonb_array_elements(s->'events') e where (e->>'relevance')::int<4)
    then raise exception 'Selected event drift'; end if;
  if jsonb_array_length(public.read_report_sources('2026-01-01','2026-01-01')->'events')<>45
    then raise exception 'First boundary'; end if;
end $$;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000002","is_anonymous":false}';
do $$ begin
  if jsonb_array_length(public.read_report_sources('2026-01-01','2026-01-31')->'events')<>1
    then raise exception 'Owner drift'; end if;
end $$;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000002","is_anonymous":true}';
do $$ begin
  perform public.read_report_sources('2026-01-01','2026-01-31');
  raise exception 'Anonymous read';
exception when insufficient_privilege then null;
end $$;
rollback;
