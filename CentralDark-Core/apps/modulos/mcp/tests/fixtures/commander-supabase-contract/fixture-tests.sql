-- Execute ONLY in a disposable database seeded by the local fixture.
create function pg_temp.ok(v boolean, label text) returns void language plpgsql as $$
begin if v is distinct from true then raise exception 'FAIL: %',label; end if; raise notice 'PASS: %',label; end $$;
create function pg_temp.denied(q text, code text,label text) returns void language plpgsql as $$
begin
 begin execute q; exception when others then
  if sqlstate<>code then raise exception 'FAIL: % expected %, got %: %',label,code,sqlstate,sqlerrm;end if;
  raise notice 'PASS: %',label;return;
 end;
 raise exception 'FAIL: % unexpectedly accepted',label;
end $$;
select pg_temp.ok((select count(*)=1 and bool_and(bound_session_id is null and status='offline') from public.mcp_devices),'existing device remains unbound and offline');
select pg_temp.ok((select bool_and(relrowsecurity and relforcerowsecurity) from pg_class where oid in ('public.mcp_devices'::regclass,'public.mcp_remote_calls'::regclass)),'RLS and FORCE RLS preserved');
select pg_temp.ok(not has_table_privilege('authenticated','public.mcp_devices','SELECT'),'no direct device read by authenticated');
select pg_temp.ok(not has_any_column_privilege('authenticated','public.mcp_remote_calls','UPDATE'),'no direct queue write by authenticated');
select pg_temp.ok(not has_table_privilege('anon','public.mcp_remote_calls','SELECT'),'no anonymous queue read');
select pg_temp.ok(not has_table_privilege('service_role','public.mcp_remote_calls','DELETE'),'no backend deletion grant');
select pg_temp.ok(not has_function_privilege('authenticated','public.mcp_commander_claim(uuid,uuid,uuid,uuid)','EXECUTE'),'claim not exposed to account client');
select pg_temp.ok(not has_function_privilege('anon','public.mcp_commander_sweep()','EXECUTE'),'maintenance not exposed anonymously');
set role service_role;
do $$
declare
u uuid:='00000000-0000-4000-8000-000000000001'; other_u uuid:='00000000-0000-4000-8000-000000000002';
normal_u uuid:='00000000-0000-4000-8000-000000000003'; s uuid:='00000000-0000-4000-8000-000000000011';
caller uuid:='00000000-0000-4000-8000-000000000012'; other_s uuid:='00000000-0000-4000-8000-000000000022';
normal_s uuid:='00000000-0000-4000-8000-000000000033'; expired_s uuid:='00000000-0000-4000-8000-000000000013';
d uuid:='00000000-0000-4000-8000-000000000101'; c uuid; c2 uuid; c3 uuid; v jsonb; claim uuid;
begin
 perform pg_temp.denied(format('select public.mcp_commander_heartbeat(%L,%L,%L,true,%L)',u,s,d,'{}'),'42501','unbound heartbeat denied');
 perform pg_temp.denied(format('select public.mcp_commander_bind(%L,%L,%L,%L,now()+interval ''1 hour'',array[''ping''])',normal_u,normal_s,d,'fixture'),'42501','non-admin binding denied');
 perform pg_temp.denied(format('select public.mcp_commander_bind(%L,%L,%L,%L,now()+interval ''1 hour'',array[''ping''])',u,expired_s,d,'fixture'),'42501','expired session denied');
 perform pg_temp.denied(format('select public.mcp_commander_bind(%L,%L,%L,%L,now()+interval ''1 hour'',array[''ping''])',other_u,other_s,d,'fixture'),'42501','foreign owner cannot bind');
 perform pg_temp.ok(public.mcp_commander_bind(u,s,d,'fixture-existing',now()+interval '1 hour',array['ping','list_processes'])=d,'explicit existing-device bind');
 perform pg_temp.denied(format('select public.mcp_commander_bind(%L,%L,%L,%L,now()+interval ''1 hour'',array[''ping''])',u,caller,d,'fixture'),'42501','cannot silently replace bound session');
 perform pg_temp.denied(format('select public.mcp_commander_enqueue(%L,%L,%L,%L,%L,%L,now()+interval ''5 minutes'')',u,caller,d,'ping','{}','{}'),'42501','offline device cannot enqueue');
 perform pg_temp.denied(format('select public.mcp_commander_heartbeat(%L,%L,%L,true,%L)',u,caller,d,'{}'),'42501','wrong same-account session cannot heartbeat');
 perform pg_temp.ok(public.mcp_commander_heartbeat(u,s,d,true,'{"app_version":"fixture"}'),'authorized readiness/heartbeat');
 perform pg_temp.denied(format('select public.mcp_commander_enqueue(%L,%L,%L,%L,%L,%L,now()+interval ''5 minutes'')',u,caller,d,'not_granted','{}','{}'),'42501','ungranted tool denied');
 perform pg_temp.denied(format('select public.mcp_commander_enqueue(%L,%L,%L,%L,%L,%L,now()+interval ''5 minutes'')',other_u,other_s,d,'ping','{}','{}'),'42501','foreign user cannot enqueue');
 perform pg_temp.denied(format('select public.mcp_commander_enqueue(%L,%L,%L,%L,%L,%L,now()-interval ''1 minute'')',u,caller,d,'ping','{}','{}'),'22023','expired enqueue denied');
 c:=public.mcp_commander_enqueue(u,caller,d,'list_processes','{}','{}',now()+interval '5 minutes');
 perform pg_temp.ok(c is not null,'authorized enqueue');
 perform pg_temp.ok((select count(*)=1 from public.mcp_commander_pending(u,s,d) where call_id=c),'pending recovery');
 perform pg_temp.ok((select count(*)=1 from realtime.messages where event='new_call' and (payload-'id')=jsonb_build_object('call_id',c,'device_id',d) and topic='user:'||u::text and private),'private ID-only new_call');
 perform pg_temp.denied(format('select public.mcp_commander_claim(%L,%L,%L,%L)',u,caller,d,c),'42501','wrong device session cannot claim');
 v:=public.mcp_commander_claim(u,s,d,c);claim:=(v->>'claim_id')::uuid;
 perform pg_temp.ok(claim is not null and v->>'tool_name'='list_processes','atomic claim returns receipt');
 perform pg_temp.ok(public.mcp_commander_claim(u,s,d,c) is null,'duplicate claim denied');
 perform pg_temp.ok(not public.mcp_commander_finish(u,s,d,c,gen_random_uuid(),'completed','{}',null),'wrong receipt denied');
 perform pg_temp.ok(public.mcp_commander_finish(u,s,d,c,claim,'completed','{"fixture":true}',null),'terminal completion');
 perform pg_temp.ok(not public.mcp_commander_finish(u,s,d,c,claim,'completed','{}',null),'duplicate completion denied');
 v:=public.mcp_commander_result(u,caller,c);
 perform pg_temp.ok(v->>'status'='completed' and v->'result'='{"fixture":true}'::jsonb and v->>'completed_at' is not null,'authoritative result and completion timestamp');
 perform pg_temp.ok(public.mcp_commander_result(u,s,c) is null,'different caller session cannot read result');
 perform pg_temp.ok(public.mcp_commander_result(other_u,other_s,c) is null,'foreign owner cannot read result');
 perform pg_temp.ok((select count(*)=1 from realtime.messages where event='call_result' and (payload-'id')=jsonb_build_object('call_id',c,'device_id',d,'status','completed') and private),'private result notification no body');
 perform pg_temp.denied(format('update public.mcp_remote_calls set status=''pending'' where id=%L',c),'23514','terminal cannot resurrect');
 c2:=public.mcp_commander_enqueue(u,caller,d,'ping','{}','{}',now()+interval '5 minutes');
 perform pg_temp.ok(public.mcp_commander_revoke(u,caller,d),'owner revocation');
 perform pg_temp.ok((public.mcp_commander_result(u,caller,c2)->>'status')='cancelled','revocation cancels pending call');
 perform pg_temp.denied(format('select public.mcp_commander_claim(%L,%L,%L,%L)',u,s,d,c2),'42501','revoked device cannot claim');
 perform pg_temp.denied(format('select public.mcp_commander_bind(%L,%L,%L,%L,now()+interval ''1 hour'',array[''ping''])',u,s,d,'fixture'),'42501','revocation cannot silently rebind');
 -- Deliberately prepare a separate stale row in the disposable fixture.
 d:='00000000-0000-4000-8000-000000000102';
 perform pg_temp.ok(public.mcp_commander_bind(u,s,d,'fixture-stale',now()+interval '1 hour',array['ping'])=d,'second isolated device binding');
 perform pg_temp.ok(public.mcp_commander_heartbeat(u,s,d,true,'{}'),'second device ready');
 update public.mcp_devices set last_seen=now()-interval '16 minutes' where id=d;
 v:=public.mcp_commander_sweep();
 perform pg_temp.ok((v->>'offline_devices')::int=1,'maintenance marks stale device offline');
 perform pg_temp.denied(format('select public.mcp_commander_enqueue(%L,%L,%L,%L,%L,%L,now()+interval ''5 minutes'')',u,caller,d,'ping','{}','{}'),'42501','stale device cannot dispatch');
end $$;
reset role;
-- Seed an expired pending call as fixture owner; test maintenance, not real execution.
insert into public.mcp_remote_calls(user_id,device_id,tool_name,created_at,timeout_at,request_session_id)
values('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000102','ping',now()-interval '10 minutes',now()-interval '5 minutes','00000000-0000-4000-8000-000000000012');
set role service_role;
select pg_temp.ok((public.mcp_commander_sweep()->>'expired_calls')::int=1,'maintenance times out expired call');
select pg_temp.ok((select count(*)=1 from public.mcp_remote_calls where status='timed_out' and completed_at is not null),'expired call has terminal timestamp');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
select set_config('realtime.topic','user:00000000-0000-4000-8000-000000000001',false);
select pg_temp.ok((select count(*)>0 from realtime.messages where extension='broadcast'),'owner can read private notifications');
select pg_temp.denied('select * from public.mcp_remote_calls','42501','account JWT cannot read raw queue');
insert into realtime.messages(payload,event,topic,private,extension) values('{}','presence','user:00000000-0000-4000-8000-000000000001',true,'presence');
select pg_temp.ok((select count(*)=1 from realtime.messages where extension='presence'),'own presence allowed');
select pg_temp.denied($q$insert into realtime.messages(payload,event,topic,private,extension) values('{}','new_call','user:00000000-0000-4000-8000-000000000001',true,'broadcast')$q$,'42501','client cannot fabricate new_call');
select set_config('realtime.topic','user:00000000-0000-4000-8000-000000000002',false);
select pg_temp.ok((select count(*)=0 from realtime.messages),'foreign topic isolation');
select pg_temp.denied($q$insert into realtime.messages(payload,event,topic,private,extension) values('{}','presence','user:00000000-0000-4000-8000-000000000002',true,'presence')$q$,'42501','foreign presence denied');
reset role;

-- Simulate Realtime delivery failure without changing the durable queue.
-- The actual Supabase realtime.send body catches its insert failure.
-- This is a new server assertion, not a user-JWT assertion.
select set_config('request.jwt.claim.sub','',false);
set role service_role;
select public.mcp_commander_bind('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000103','fixture-race',now()+interval '1 hour',array['ping']);
select public.mcp_commander_heartbeat('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000103',true,'{}');
reset role;
revoke insert on realtime.messages from service_role;
set role service_role;
select pg_temp.ok(public.mcp_commander_enqueue('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000103','ping','{}','{}',now()+interval '5 minutes') is not null,'failed broadcast preserves durable call');
select pg_temp.ok((select count(*)=1 from public.mcp_commander_pending('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000103')),'missed doorbell recoverable from queue');
reset role;
grant insert on realtime.messages to service_role;
select 'ALL_FIXTURE_TESTS_COMPLETED' as result;
