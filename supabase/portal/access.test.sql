-- Local/test DB only. tools/db-portal-check.mjs wraps this in ROLLBACK.
insert into auth.users(id) values
 ('91000000-0000-4000-8000-000000000001'),('91000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','91000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"is_anonymous":true,"app_metadata":{"provider":"anonymous"}}',true);
do $$ begin
 assert public.has_google_session(),'Portal anonymous session rejected';
 assert (select revision from public.save_garden_progress(auth.uid(),'{"version":1,"saveSchemaVersion":1,"fruit":7}',0,'91000000-0000-4000-8000-000000000011'))=1;
 assert (select revision from public.save_garden_progress(auth.uid(),'{"version":1,"saveSchemaVersion":1,"fruit":99}',0,'91000000-0000-4000-8000-000000000011'))=1;
 assert (select state->>'fruit' from public.garden_saves)='7','Duplicate changed state';
 assert not exists(select 1 from public.save_garden_progress(auth.uid(),'{"version":1,"saveSchemaVersion":1}',9,'91000000-0000-4000-8000-000000000012')),'Stale revision accepted';
 begin
   perform public.save_garden_progress('91000000-0000-4000-8000-000000000002','{"version":1}',0,'91000000-0000-4000-8000-000000000013');
   raise exception 'Other user write accepted';
 exception when insufficient_privilege then null; end;
 begin
   update public.garden_saves set state='{"version":1}';
   raise exception 'Direct write accepted';
 exception when insufficient_privilege then null; end;
end $$;
select public.cafe_step('91000000-0000-4000-8000-000000000021',1024,1300,null,true);
select public.cafe_leave('91000000-0000-4000-8000-000000000021');
select public.record_app_event('app_opened','{}','portal-test-open','direct','','');
select set_config('request.jwt.claim.sub','91000000-0000-4000-8000-000000000002',true);
do $$ begin
 assert not exists(select 1 from public.garden_saves),'Other user data exposed';
 begin
   perform public.team_analytics(7);
   raise exception 'Non-team analytics exposed';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims','{}',true);
do $$ begin assert not public.has_google_session(),'Missing claims accepted'; end $$;
reset role;
set local role anon;
do $$ begin
 begin
   perform public.has_google_session();
   raise exception 'Unauthenticated API key accepted';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
