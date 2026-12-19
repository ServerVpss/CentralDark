-- Run only against the synthetic PR #2236 fixture plus the candidate migration.
begin;
insert into public.mcp_devices(id,user_id,device_name) values
 ('00000000-0000-4000-8000-000000000107','00000000-0000-4000-8000-000000000001','legacy-bind-race'),
 ('00000000-0000-4000-8000-000000000108','00000000-0000-4000-8000-000000000001','legacy-revoke-race');
set local role service_role;
do $$
declare u uuid:='00000000-0000-4000-8000-000000000001';
  s uuid:='00000000-0000-4000-8000-000000000011';
  d uuid:='00000000-0000-4000-8000-000000000107';
  r uuid:='00000000-0000-4000-8000-000000000108';
  c uuid; denied boolean:=false;
begin
  insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at)
    values(u,d,'list_processes','{}','{}',now()+interval '5 minutes') returning id into c;
  perform public.mcp_commander_bind(u,s,d,'legacy-bind-race',now()+interval '1 hour',array['list_processes']);
  begin
    update public.mcp_remote_calls set status='executing',claim_id=gen_random_uuid(),claimed_at=now() where id=c;
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'legacy claim succeeded after bind'; end if;
  perform public.mcp_commander_revoke(u,s,r);
  denied:=false;
  begin
    insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at)
      values(u,r,'list_processes','{}','{}',now()+interval '5 minutes');
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'legacy enqueue succeeded after revoke'; end if;
  raise notice 'LEGACY_GRANT_RACE_GUARD_PASS';
end $$;
rollback;
