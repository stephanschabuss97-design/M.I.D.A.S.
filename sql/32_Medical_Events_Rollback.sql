-- Restore the previous web package first. Suspend access, preserve all rows.
begin;
revoke all on public.medical_events from public, anon, authenticated, service_role;
drop function public.read_medical_events(uuid,date,uuid,date,date);
drop function public.write_medical_event(text,uuid,uuid,text,date,date,numeric);
alter table public.medical_events enable row level security;
drop policy medical_events_owner on public.medical_events;
comment on table public.medical_events is 'MIDAS SQL32 access suspended';
notify pgrst, 'reload schema';
commit;
