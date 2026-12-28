-- Apply once on a clean target. After the access rollback, reapply to the
-- unchanged, marked table only. Never replace or truncate existing rows.
begin;
do $$
begin
  if to_regclass('public.medical_events') is not null and
     obj_description(to_regclass('public.medical_events'), 'pg_class') is distinct from
       'MIDAS SQL32 access suspended' then
    raise exception 'Unexpected or active medical_events';
  end if;
end $$;

create table if not exists public.medical_events (
  user_id uuid not null,
  id uuid not null,
  title text not null check (
    char_length(title) between 1 and 120 and
    title = btrim(title, U&' \00a0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200a\202f\205f\3000\feff') and
    title !~ U&'[\0001-\001f\007f-\009f\2028\2029]'
  ),
  date_from date not null check (date_from >= date '0001-01-01' and isfinite(date_from)),
  date_to date check (date_to >= date_from and isfinite(date_to)),
  relevance smallint not null check (relevance between 1 and 5),
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  version uuid not null default gen_random_uuid(),
  primary key (user_id, id)
);
comment on table public.medical_events is 'MIDAS SQL32';
create index if not exists medical_events_history on public.medical_events (user_id, date_from desc, id desc);

alter table public.medical_events enable row level security;
drop policy if exists medical_events_owner on public.medical_events;
create policy medical_events_owner on public.medical_events for all to authenticated
  using (user_id = (select auth.uid()) and (select auth.jwt()->>'is_anonymous') = 'false')
  with check (user_id = (select auth.uid()) and (select auth.jwt()->>'is_anonymous') = 'false');
revoke all on public.medical_events from public, anon, authenticated, service_role;
grant select on public.medical_events to authenticated;

-- One JSON result prevents a REST row cap from masquerading as end of history.
-- With a complete period, return only the owner's overlapping report candidates.
create function public.read_medical_events(
  p_id uuid default null, p_before date default null, p_cursor uuid default null,
  p_from date default null, p_to date default null
) returns jsonb language plpgsql stable security invoker set search_path = ''
as $$
declare
  items jsonb;
begin
  if auth.uid() is null or auth.jwt()->>'is_anonymous' is distinct from 'false' then
    raise insufficient_privilege;
  end if;
  if (p_before is null) <> (p_cursor is null) or (p_from is null) <> (p_to is null)
     or p_from > p_to or (p_id is not null and (p_before is not null or p_from is not null)) then
    raise invalid_parameter_value;
  end if;
  select coalesce(jsonb_agg(q order by q.date_from desc, q.id desc), '[]'::jsonb) into items
  from (
    select id, title, date_from, date_to, relevance, version, created_at, updated_at
    from public.medical_events
    where user_id = auth.uid() and (p_id is null or id = p_id)
      and (p_before is null or (date_from, id) < (p_before, p_cursor))
      and (p_from is null or (relevance in (4,5) and date_from <= p_to
           and (date_to is null or date_to >= p_from)))
    order by date_from desc, id desc limit 21
  ) q;
  return jsonb_build_object('items', items - 20, 'more', jsonb_array_length(items) > 20);
end $$;

-- Direct DML would bypass the compare-and-swap. This sole writer derives
-- the owner internally even when its function owner bypasses RLS.
create function public.write_medical_event(
  p_action text, p_id uuid, p_version uuid, p_title text default null,
  p_date_from date default null, p_date_to date default null, p_relevance numeric default null
) returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  today date := (statement_timestamp() at time zone 'Europe/Vienna')::date;
  result uuid;
begin
  if owner_id is null or auth.jwt()->>'is_anonymous' is distinct from 'false' then
    raise insufficient_privilege;
  end if;
  if p_id is null or p_action is null or p_action not in ('create','update','delete')
     or (p_action = 'create') <> (p_version is null) then
    raise invalid_parameter_value;
  end if;
  if p_action = 'delete' then
    delete from public.medical_events
      where user_id = owner_id and id = p_id and version = p_version returning version into result;
  else
    if p_date_from is null or p_date_from > today or p_date_to > today
       or p_relevance is null or p_relevance not in (1,2,3,4,5) then
      raise invalid_parameter_value;
    end if;
    if p_action = 'create' then
      insert into public.medical_events(user_id,id,title,date_from,date_to,relevance)
        values(owner_id,p_id,p_title,p_date_from,p_date_to,p_relevance)
        on conflict (user_id,id) do nothing returning version into result;
    else
      update public.medical_events set title = p_title, date_from = p_date_from,
        date_to = p_date_to, relevance = p_relevance, version = gen_random_uuid(),
        updated_at = statement_timestamp()
        where user_id = owner_id and id = p_id and version = p_version returning version into result;
    end if;
  end if;
  if result is null then raise exception 'medical_event_conflict' using errcode = 'PT409'; end if;
  return result;
exception when check_violation or not_null_violation then
  -- Never send a failing row back in an error detail.
  raise invalid_parameter_value;
end $$;

revoke all on function public.read_medical_events(uuid,date,uuid,date,date),
  public.write_medical_event(text,uuid,uuid,text,date,date,numeric) from public, anon, authenticated, service_role;
grant execute on function public.read_medical_events(uuid,date,uuid,date,date),
  public.write_medical_event(text,uuid,uuid,text,date,date,numeric) to authenticated;
notify pgrst, 'reload schema';
commit;
