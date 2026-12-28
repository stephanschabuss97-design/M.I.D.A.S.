-- Disposable SQL32 database only. Synthetic claims, no existing rows.
begin;
do $$
declare
  f regprocedure;
  r text;
begin
  if exists (select from public.medical_events) then raise exception 'expected empty fixture'; end if;
  assert (select relrowsecurity from pg_class where oid = 'public.medical_events'::regclass);
  foreach r in array array['authenticated','anon','service_role'] loop
    assert has_table_privilege(r, 'public.medical_events','SELECT') = (r = 'authenticated');
    assert not has_table_privilege(r, 'public.medical_events','INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER');
    foreach f in array array['public.read_medical_events(uuid,date,uuid,date,date)'::regprocedure,
                              'public.write_medical_event(text,uuid,uuid,text,date,date,numeric)'::regprocedure] loop
      assert has_function_privilege(r,f,'EXECUTE') = (r = 'authenticated');
      assert (select prosecdef = (proname = 'write_medical_event') and proconfig @> array['search_path=""']
              from pg_proc where oid = f);
    end loop;
  end loop;
end $$;

set local role authenticated;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  k uuid := gen_random_uuid();
  v uuid;
  next_v uuid;
  d date := (statement_timestamp() at time zone 'Europe/Vienna')::date;
  sample record;
begin
  perform set_config('request.jwt.claims', jsonb_build_object('sub',a,'is_anonymous',false)::text,true);
  v := public.write_medical_event('create', k, null, repeat('Ä',120), d-4, null, 5);
  perform public.write_medical_event('create',gen_random_uuid(),null,'Test',d-4,d-4,1);
  assert (select count(*)=2 from public.medical_events);
  assert jsonb_array_length(public.read_medical_events(null,null,null,d,d)->'items') = 1;
  for sample in select * from (values
    ('',d,d,1),(' ',d,d,1),(E'a\nb',d,d,2),(repeat('a',121),d,d,3),
    ('Test',d,d-1,4),('Test',d,d+1,1),('Test',d+1,null,2),('Test',null,d,3),
    ('Test',d,null,0),('Test',d,null,6),('Test',d,null,1.1)
  ) t(title,x,y,n) loop
    begin
      perform public.write_medical_event('create',gen_random_uuid(),null,sample.title,sample.x,sample.y,sample.n);
      raise exception 'invalid input accepted';
    exception when invalid_parameter_value then null;
    end;
  end loop;
  perform set_config('request.jwt.claims', jsonb_build_object('sub',b,'is_anonymous',false)::text,true);
  assert not exists(select from public.medical_events);
  perform public.write_medical_event('create',gen_random_uuid(),null,'Test',d,null,3);
  assert (select count(*)=1 from public.medical_events);
  begin
    perform public.write_medical_event('update',k,v,'Test',d,null,3);
    raise exception 'foreign update';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    perform public.write_medical_event('delete',k,v);
    raise exception 'foreign delete';
  exception when sqlstate 'PT409' then null;
  end;
  perform set_config('request.jwt.claims', jsonb_build_object('sub',a,'is_anonymous',true)::text,true);
  assert not exists(select from public.medical_events);
  begin
    perform public.write_medical_event('delete',k,v);
    raise exception 'anonymous deletion';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims', jsonb_build_object('sub',a,'is_anonymous',false)::text,true);
  next_v := public.write_medical_event('update',k,v,'Test',d-6,d-2,4);
  assert v <> next_v;
  assert jsonb_array_length(public.read_medical_events(null,null,null,d-2,d)->'items') = 1;
  assert jsonb_array_length(public.read_medical_events(null,null,null,d-1,d)->'items') = 0;
  begin
    perform public.write_medical_event('delete',k,v);
    raise exception 'stale version';
  exception when sqlstate 'PT409' then null;
  end;
  assert public.write_medical_event('delete',k,next_v) = next_v;
  assert (select count(*)=1 from public.medical_events);
end $$;
rollback;
