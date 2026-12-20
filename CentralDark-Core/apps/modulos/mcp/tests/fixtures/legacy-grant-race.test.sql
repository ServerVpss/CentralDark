-- Run only against the synthetic PR #2236 fixture plus the candidate migration.
begin;
insert into public.mcp_devices(id,user_id,device_name) values
 ('00000000-0000-4000-8000-000000000107','00000000-0000-4000-8000-000000000001','legacy-bind-race'),
 ('00000000-0000-4000-8000-000000000108','00000000-0000-4000-8000-000000000001','legacy-revoke-race'),
 ('00000000-0000-4000-8000-000000000111','00000000-0000-4000-8000-000000000001','legacy-rpc-positive');
set local role service_role;
do $$
declare u uuid:='00000000-0000-4000-8000-000000000001';
  s uuid:='00000000-0000-4000-8000-000000000011';
  d uuid:='00000000-0000-4000-8000-000000000107';
  r uuid:='00000000-0000-4000-8000-000000000108';
  ok_device uuid:='00000000-0000-4000-8000-000000000111';
  c uuid; accepted jsonb; denied boolean:=false;
begin
  insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at)
    values(u,ok_device,'list_processes','{}','{}',now()+interval '5 minutes') returning id into c;
  begin
    update public.mcp_remote_calls set status='executing',claim_id=gen_random_uuid(),claimed_at=now() where id=c;
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'direct legacy claim bypassed RPC'; end if;
  denied:=false;
  begin
    perform public.mcp_commander_claim('00000000-0000-4000-8000-000000000002',null,ok_device,c);
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'foreign owner claimed legacy call'; end if;
  accepted:=public.mcp_commander_claim(u,null,ok_device,c);
  if accepted->>'call_id'<>c::text or accepted->>'claim_id' is null then raise exception 'valid legacy claim failed'; end if;
  if public.mcp_commander_claim(u,null,ok_device,c) is not null then raise exception 'legacy replay succeeded'; end if;
  denied:=false;
  insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at)
    values(u,d,'list_processes','{}','{}',now()+interval '5 minutes') returning id into c;
  perform public.mcp_commander_bind(u,s,d,'legacy-bind-race',now()+interval '1 hour',array['list_processes']);
  begin
    update public.mcp_remote_calls set status='executing',claim_id=gen_random_uuid(),claimed_at=now() where id=c;
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'legacy claim succeeded after bind'; end if;
  denied:=false;
  begin
    perform public.mcp_commander_claim(u,null,d,c);
  exception when insufficient_privilege then denied:=true; end;
  if not denied then raise exception 'legacy RPC claim succeeded after bind'; end if;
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
