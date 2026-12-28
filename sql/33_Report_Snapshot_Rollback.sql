-- Stop dependent clients and generator first. No table or data changes.
begin;
set local lock_timeout='5s';
drop function public.replace_range_report(uuid,text,jsonb);
drop function public.check_range_report(uuid,text,uuid);
drop function public.read_report_sources(date,date);
commit;
