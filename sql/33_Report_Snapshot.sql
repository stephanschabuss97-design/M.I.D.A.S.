-- EEB W3. Apply once after 19, 26, 31 and 32. No changes to stored reports.
begin;
set local search_path = '';
set local lock_timeout = '5s';

do $$
begin
  if to_regclass('public.uq_events_range_report_per_user') is null
     or to_regprocedure('public.activity_consumer_snapshot(date,date)') is null
     or to_regprocedure('public.read_medical_events(uuid,date,uuid,date,date)') is null
     or not has_function_privilege('authenticated',
       'public.read_medical_events(uuid,date,uuid,date,date)', 'execute') then
    raise exception 'Report prerequisites missing';
  end if;
end $$;

-- STABLE binds all reads (including every SQL32 page) to one statement snapshot.
create function public.read_report_sources(p_from date, p_to date)
returns jsonb language plpgsql stable security invoker set search_path = ''
set timezone = 'UTC' set datestyle = 'ISO, YMD' as $$
declare
  owner_id uuid := auth.uid();
  today date := (statement_timestamp() at time zone 'Europe/Vienna')::date;
  page jsonb;
  item jsonb;
  cursor_day date;
  cursor_id uuid;
  events jsonb := '[]';
  sources jsonb;
  activity jsonb;
  basis jsonb;
begin
  if owner_id is null or auth.jwt()->>'is_anonymous' is distinct from 'false' then
    raise insufficient_privilege;
  end if;
  if p_from is null or p_to is null or p_from < date '1000-01-01'
     or p_to > today or p_to < p_from or p_to-p_from >= 400 then
    raise exception 'Invalid report period';
  end if;
  loop
    page := public.read_medical_events(null,cursor_day,cursor_id,p_from,p_to);
    if jsonb_typeof(page->'items') is distinct from 'array'
       or jsonb_typeof(page->'more') is distinct from 'boolean'
       or jsonb_array_length(page->'items') > 20
       or ((page->>'more')::boolean and jsonb_array_length(page->'items') <> 20)
       or (cursor_day is not null and jsonb_array_length(page->'items') = 0) then
      raise exception 'Invalid event page';
    end if;
    for item in select value from jsonb_array_elements(page->'items') loop
      if ((item->>'relevance')::int in (4,5) and (item->>'date_from')::date <= p_to
          and (item->>'date_from')::date <= today and item ? 'date_to'
          and (item->>'date_to' is null or (item->>'date_to')::date between
               greatest(p_from,(item->>'date_from')::date) and today)
          and item->>'id' is not null and item->>'title' is not null
          and (cursor_day is null or ((item->>'date_from')::date,(item->>'id')::uuid)
               < (cursor_day,cursor_id))) is not true then
        raise exception 'Invalid report event';
      end if;
      cursor_day := (item->>'date_from')::date;
      cursor_id := (item->>'id')::uuid;
    end loop;
    events := events || (page->'items');
    exit when not (page->>'more')::boolean;
  end loop;
  if jsonb_array_length(events) <> (select count(*) from public.medical_events
    where user_id=owner_id and relevance in (4,5) and date_from<=p_to
    and (date_to is null or date_to>=p_from)) then
    raise exception 'Incomplete report events';
  end if;
  activity := public.activity_consumer_snapshot(p_from,p_to);
  -- Numeric scale is not a measurement change. Preserve all significant digits.
  sources := jsonb_build_object(
    'period', jsonb_build_object('from',p_from,'to',p_to),
    'profile', (select jsonb_build_object('full_name',full_name,'birth_date',birth_date,
      'height_cm',height_cm,'is_smoker',is_smoker) from public.user_profile where user_id=owner_id),
    'bp', array(select jsonb_build_object('day',day,'ctx',ctx,'sys',sys,'dia',dia)
      from public.v_events_bp where user_id=owner_id and day between least(p_from,p_to-179) and p_to
      order by day,ctx,id),
    'body', array(select jsonb_build_object('day',day,'kg',trim_scale(kg),'cm',trim_scale(cm))
      from public.v_events_body where user_id=owner_id and day between p_from and p_to order by day,id),
    'labs', array(select jsonb_build_object('day',day,'egfr',trim_scale(egfr),'creatinine',trim_scale(creatinine),
      'potassium',trim_scale(potassium),'ldl',trim_scale(ldl),'hba1c',trim_scale(hba1c),'ckd_stage',ckd_stage)
      from public.v_events_lab where user_id=owner_id and day between p_from and p_to order by day,id),
    'medications', array(select jsonb_build_object('name',m.name,'strength',m.strength,
       'with_meal',m.with_meal,'slots',array(
         select jsonb_build_object('slot_type',s.slot_type,'qty',s.qty_per_slot)
         from public.health_medication_schedule_slots s
         where s.user_id=owner_id and s.med_id=m.id and s.active and s.start_date<=today
           and (s.end_date is null or s.end_date>=today) order by s.sort_order,s.id))
       from public.health_medications m where m.user_id=owner_id and m.active order by m.name,m.id),
    'trends', array(select jsonb_build_object('type',type,'severity',severity,
      'window_from',window_from,'window_to',window_to) from public.trendpilot_events_range
      where user_id=owner_id and severity in ('warning','critical')
        and window_from<=p_to and window_to>=p_from order by window_from desc,window_to desc,type,severity),
    'events', array(select jsonb_build_object('title',e->>'title','date_from',e->'date_from',
      'date_to',e->'date_to','relevance',e->'relevance') from jsonb_array_elements(events)
      with ordinality as x(e,n) order by n desc)
  );
  -- Ignore the passage of time, row versions and unreported training details.
  basis := sources || jsonb_build_object('units',array(
    select jsonb_build_array(u->'day',u->'source',u->'duration_min')
    from jsonb_array_elements(activity->'units') u order by 1));
  return sources || jsonb_build_object('activity',activity,'as_of',today,
    'digest',encode(sha256(convert_to(basis::text,'UTF8')),'hex'));
end $$;

create function public.check_range_report(p_id uuid,p_generated text,p_request uuid)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  saved jsonb;
  current_digest text;
begin
  if auth.uid() is null or auth.jwt()->>'is_anonymous' is distinct from 'false' then
    raise insufficient_privilege;
  end if;
  select payload into saved from public.health_events where user_id=auth.uid() and id=p_id
    and type='system_comment' and payload->>'subtype'='range_report'
    and payload->>'generated_at'=p_generated and payload#>>'{meta,document,request}'=p_request::text;
  if not found then return jsonb_build_object('state','replaced'); end if;
  if saved#>>'{meta,document,version}' is distinct from '1'
     or coalesce(saved#>>'{meta,document,digest}','') !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('state','unknown');
  end if;
  current_digest := public.read_report_sources((saved#>>'{period,from}')::date,
                                               (saved#>>'{period,to}')::date)->>'digest';
  return jsonb_build_object('state',case when current_digest=saved#>>'{meta,document,digest}'
    then 'same' else 'changed' end,'checked_at',statement_timestamp());
end $$;

-- One attempt, including the zero-state. Do not retry an insert race as an update.
create function public.replace_range_report(p_previous uuid,p_generation text,p_payload jsonb)
returns jsonb language plpgsql volatile security invoker set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  saved public.health_events%rowtype;
  first_day date := (p_payload#>>'{period,from}')::date;
  last_day date := (p_payload#>>'{period,to}')::date;
  anchor timestamptz := (last_day + time '12:00') at time zone 'UTC';
  current_sources jsonb;
begin
  if owner_id is null or auth.jwt()->>'is_anonymous' is distinct from 'false' then
    raise insufficient_privilege;
  end if;
  if p_payload->>'subtype' is distinct from 'range_report'
     or p_payload->>'report_type' is distinct from 'range_report'
     or p_payload#>>'{meta,document,version}' is distinct from '1'
     or nullif(btrim(p_payload->>'text'),'') is null
     or (p_payload#>>'{meta,document,request}')::uuid is null
     or (p_payload->>'generated_at')::timestamptz is null then
    raise exception 'Invalid report';
  end if;
  if not pg_try_advisory_xact_lock(hashtextextended('midas-report:'||owner_id::text,0)) then
    raise sqlstate 'PT409' using message='Report busy';
  end if;
  select * into saved from public.health_events where user_id=owner_id
    and type='system_comment' and payload->>'subtype'='range_report' for update;
  if saved.id is distinct from p_previous or saved.payload->>'generated_at' is distinct from p_generation
     or saved.payload#>>'{meta,document,request}' = p_payload#>>'{meta,document,request}'
     or saved.payload->>'generated_at'=p_payload->>'generated_at'
     or (saved.payload->>'created_at' <> '' and
         saved.payload->>'created_at' is distinct from p_payload->>'created_at') then
    raise sqlstate 'PT409' using message='Report changed';
  end if;
  current_sources := public.read_report_sources(first_day,last_day);
  if current_sources->>'digest' is distinct from p_payload#>>'{meta,document,digest}'
     or current_sources->>'as_of' is distinct from p_payload#>>'{meta,document,as_of}'
     or (current_sources->>'as_of')::date is distinct from
       ((p_payload->>'generated_at')::timestamptz at time zone 'Europe/Vienna')::date then
    raise sqlstate 'PT409' using message='Report inputs changed';
  end if;
  if p_previous is null then
    insert into public.health_events(user_id,type,ts,payload)
      values(owner_id,'system_comment',anchor,p_payload) returning * into strict saved;
  else
    update public.health_events set ts=anchor,payload=p_payload
      where id=p_previous and user_id=owner_id returning * into strict saved;
  end if;
  if saved.day is distinct from last_day or saved.payload is distinct from p_payload then
    raise exception 'Invalid report postimage';
  end if;
  return jsonb_build_object('id',saved.id,'day',saved.day,'ts',saved.ts);
exception when unique_violation then
  raise sqlstate 'PT409' using message='Report changed';
end $$;

revoke all on function public.read_report_sources(date,date),
  public.check_range_report(uuid,text,uuid),public.replace_range_report(uuid,text,jsonb)
  from public,anon,authenticated,service_role;
grant execute on function public.read_report_sources(date,date),
  public.check_range_report(uuid,text,uuid),public.replace_range_report(uuid,text,jsonb)
  to authenticated;
commit;
