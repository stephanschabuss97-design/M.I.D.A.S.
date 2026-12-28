-- After SQL 13 and the health_events grants of SQL 16. Fail on name collision.
begin;
create function public.correct_health_event(
  p_id uuid, p_day date, p_type text, p_ctx text, p_action text,
  p_expected text default null, p_changes jsonb default '{}'::jsonb
) returns jsonb
language plpgsql security invoker set search_path = ''
as $body$
declare
  owner_id uuid := auth.uid();
  original jsonb;
  measured timestamptz;
  version text;
  allowed text[];
  field text;
  value text;
  candidate jsonb;
  latest boolean := false;
  affected uuid;
begin
  if current_user <> 'authenticated' or owner_id is null
     or auth.jwt()->>'is_anonymous' is distinct from 'false' then
    raise insufficient_privilege;
  end if;
  allowed := case p_type
    when 'bp' then array['sys','dia','pulse','comment']
    when 'body' then array['kg','cm','fat_pct','muscle_pct']
    when 'lab_event' then array['egfr','creatinine','hba1c','ldl','potassium','ckd_stage','comment']
    when 'note' then array['text']
    when 'activity_event' then array[]::text[]
  end;
  if allowed is null or p_id is null or p_day is null or p_action is null
     or p_action not in ('read','update','delete')
     or (p_type = 'bp' and coalesce(p_ctx,'') not in ('Morgen','Abend'))
     or (p_type <> 'bp' and p_ctx is not null)
     or jsonb_typeof(p_changes) is distinct from 'object'
     or (p_action = 'update' and (p_type = 'activity_event' or p_changes = '{}'))
     or (p_action <> 'update' and p_changes <> '{}')
     or (p_action <> 'read' and p_expected is null) then
    raise invalid_parameter_value;
  end if;

  -- Both the read and CAS use the same source. The token stays in the POST
  -- body. No JS round trip of numbers, JSON nulls or sub-second timestamps.
  select e.ts, e.payload, e.xmin::text
    into measured, original, version
    from public.health_events e
   where e.id = p_id and e.user_id = owner_id and e.day = p_day
     and e.type = p_type and e.ctx is not distinct from p_ctx
     and (p_type <> 'bp' or e.payload->>'ctx' = p_ctx)
   for update;
  if not found then return jsonb_build_object('status','missing'); end if;
  version := jsonb_build_array(p_id,version,extract(epoch from measured),original)::text;
  if p_action <> 'read' and version is distinct from p_expected then
    return jsonb_build_object('status','conflict');
  end if;
  if p_action <> 'read' and p_type in ('body','lab_event') then
    latest := not exists (select from public.health_events
      where user_id = owner_id and type = p_type and ts > measured);
  end if;
  candidate := original;
  if p_action = 'delete' then
    delete from public.health_events
      where id = p_id and user_id = owner_id returning id into strict affected;
  elsif p_action = 'update' then
    for field, value in select * from jsonb_each_text(p_changes) loop
      if not (field = any(allowed)) then raise invalid_parameter_value; end if;
      if value is null then
        candidate := candidate - field;
      elsif jsonb_typeof(p_changes->field) <> 'string' then
        raise invalid_parameter_value;
      elsif field in ('text','comment','ckd_stage') then
        if value !~ '[^[:space:]]' then raise invalid_parameter_value; end if;
        candidate := jsonb_set(candidate,array[field],to_jsonb(value));
      else
        if value !~ '^[0-9]+([.][0-9]+)?$' or length(value) > 128 then
          raise invalid_parameter_value;
        end if;
        candidate := jsonb_set(candidate,array[field],to_jsonb(value::numeric));
      end if;
    end loop;
    -- SQL 13 validates allowed keys, ranges, lengths and CKD syntax.
    -- Key presence alone does not reject JSON null.
    if candidate = original
       or (p_type = 'bp' and (
         candidate->>'sys' is null or candidate->>'dia' is null
         or (candidate->>'sys')::numeric <= (candidate->>'dia')::numeric
         or (((candidate->>'sys')::numeric > 130 or (candidate->>'dia')::numeric > 90)
             and coalesce(candidate->>'comment','') !~ '[^[:space:]]')))
       or (p_type = 'body' and coalesce(candidate->>'kg',candidate->>'cm') is null)
       or (p_type = 'lab_event' and (candidate->>'egfr' is null or candidate->>'creatinine' is null))
       or (p_type = 'note' and candidate->>'text' is null) then
      raise invalid_parameter_value;
    end if;
    update public.health_events set payload = candidate
     where id = p_id and user_id = owner_id
     returning id,xmin::text,payload into strict affected,version,original;
    if original is distinct from candidate then raise data_exception; end if;
    version := jsonb_build_array(p_id,version,extract(epoch from measured),original)::text;
  end if;
  return jsonb_build_object('status',p_action,'id',p_id,'day',p_day,'type',p_type,
    'ctx',p_ctx,'ts',measured,'version',version,'latest',latest,
    'fields',(select jsonb_object_agg(k,v) from jsonb_each_text(candidate) as x(k,v)));
end;
$body$;
revoke all on function public.correct_health_event(uuid,date,text,text,text,text,jsonb)
  from public, anon, service_role, authenticated;
grant execute on function public.correct_health_event(uuid,date,text,text,text,text,jsonb)
  to authenticated;
notify pgrst, 'reload schema';
commit;
