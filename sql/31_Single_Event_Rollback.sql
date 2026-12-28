-- Withdraw the matching web client first. Does not undo user changes.
begin;
drop function public.correct_health_event(uuid,date,text,text,text,text,jsonb) restrict;
notify pgrst, 'reload schema';
commit;
