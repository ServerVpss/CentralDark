-- #OBSERVACOES#
-- @owner CentralDark-Core/supabase/migrations
-- @doc_ref CentralDark-Core/apps/modulos/mcp/docs/DESKTOP-PAIRING-PREVIEW.md
-- @last_updated 2026-12-13T00:58:43Z
-- @estado Candidate for isolated DEV validation; production application is human-only.
-- Existing tables, Auth and private new_call Broadcast remain the canonical owners.
-- Server-side adapter only: never expose service_role to desktop/browser.
-- A successful bind requires the existing API's verified, explicit device consent.
-- Pairing-only tokens must never be accepted by that API for these operations.

alter table public.mcp_devices
  add column bound_session_id uuid,
  add column grant_expires_at timestamptz,
  add column allowed_tools text[] not null default '{}'::text[],
  add constraint mcp_devices_grant_shape check (
    (bound_session_id is null and grant_expires_at is null and cardinality(allowed_tools)=0)
    or (bound_session_id is not null and grant_expires_at is not null));
alter table public.mcp_remote_calls
  add column request_session_id uuid,
  add column claim_id uuid,
  add column claimed_at timestamptz,
  add constraint mcp_remote_calls_claim_shape check (
    (claim_id is null and claimed_at is null)
    or (claim_id is not null and claimed_at is not null));
-- No existing device is bound or promoted by this migration.
-- Backend operations only; table RLS/FORCE RLS and denial for client roles remain.
grant select on public.mcp_devices, public.mcp_remote_calls to service_role;
grant insert (id,user_id,device_name,capabilities,bound_session_id,grant_expires_at,allowed_tools)
  on public.mcp_devices to service_role;
grant update (device_name,capabilities,status,last_seen,revoked_at,bound_session_id,grant_expires_at,allowed_tools)
  on public.mcp_devices to service_role;
grant insert (user_id,device_id,tool_name,tool_args,metadata,timeout_at,request_session_id)
  on public.mcp_remote_calls to service_role;
grant update (status,claim_id,claimed_at,result,error_message)
  on public.mcp_remote_calls to service_role;

-- Presence is advisory only, never an execution grant. Reuse exact existing topic.
create policy centraldark_commander_receive_presence on realtime.messages
for select to authenticated using (
  extension='presence' and topic='user:'||(select auth.uid())::text
  and (select realtime.topic())=topic);
create policy centraldark_commander_track_presence on realtime.messages
for insert to authenticated with check (
  extension='presence' and topic='user:'||(select auth.uid())::text
  and (select realtime.topic())=topic);

create function centraldark_private.commander_assert_session(p_user uuid,p_session uuid,p_admin boolean)
returns void language plpgsql security invoker set search_path='' as $$
declare v jsonb;
begin
  v:=public.mcp_validate_session_binding(p_user,p_session);
  if not coalesce((v->>'valid')::boolean,false)
    or (p_admin and v->>'role' is distinct from 'admin') then
    raise exception 'Commander session not authorized' using errcode='42501';
  end if;
end $$;
revoke all on function centraldark_private.commander_assert_session(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function centraldark_private.commander_assert_session(uuid,uuid,boolean) to service_role;

-- Lock the existing device row before queue operations; serialize revocation with claim.
create function centraldark_private.commander_lock_device(p_user uuid,p_device uuid,p_session uuid,p_ready boolean)
returns public.mcp_devices language plpgsql security invoker set search_path='' as $$
declare d public.mcp_devices;
begin
  perform centraldark_private.commander_assert_session(p_user,p_session,true);
  select * into d from public.mcp_devices
    where id=p_device and user_id=p_user and bound_session_id=p_session
      and revoked_at is null and grant_expires_at>now()
    for update;
  if not found or (p_ready and (d.status<>'online' or d.last_seen is null
       or d.last_seen<=now()-interval '15 minutes')) then
    raise exception 'Commander device not authorized or ready' using errcode='42501';
  end if;
  return d;
end $$;
revoke all on function centraldark_private.commander_lock_device(uuid,uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function centraldark_private.commander_lock_device(uuid,uuid,uuid,boolean) to service_role;

create function public.mcp_commander_bind(p_user uuid,p_session uuid,p_device uuid,p_name text,p_expires timestamptz,p_tools text[])
returns uuid language plpgsql security invoker set search_path='' as $$
declare v uuid;
begin
  perform centraldark_private.commander_assert_session(p_user,p_session,true);
  if p_device is null or p_expires is null or p_expires<=now()
    or p_tools is null or cardinality(p_tools)=0 or exists (
      select 1 from unnest(p_tools) t(name) where name is null or char_length(name) not between 1 and 255 or name !~ '^[a-zA-Z0-9_.-]+$')
    then raise exception 'Invalid explicit device grant' using errcode='22023'; end if;
  insert into public.mcp_devices(id,user_id,device_name,bound_session_id,grant_expires_at,allowed_tools)
    values(p_device,p_user,p_name,p_session,p_expires,p_tools)
    on conflict(id) do update set bound_session_id=excluded.bound_session_id,
       grant_expires_at=excluded.grant_expires_at,allowed_tools=excluded.allowed_tools,
       device_name=excluded.device_name,status='offline',last_seen=null
    where mcp_devices.user_id=p_user and mcp_devices.revoked_at is null
      and mcp_devices.bound_session_id is null
    returning id into v;
  if v is null then raise exception 'Device already bound, revoked or foreign' using errcode='42501'; end if;
  return v;
end $$;

create function public.mcp_commander_heartbeat(p_user uuid,p_session uuid,p_device uuid,p_ready boolean,p_capabilities jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  perform centraldark_private.commander_lock_device(p_user,p_device,p_session,false);
  if p_ready is null or p_capabilities is null or jsonb_typeof(p_capabilities)<>'object' then
    raise exception 'Invalid readiness receipt' using errcode='22023'; end if;
  -- API must verify the local motor and channel readiness before asserting true.
  update public.mcp_devices set status=case when p_ready then 'online' else 'offline' end,
    last_seen=now(),capabilities=p_capabilities where id=p_device and user_id=p_user;
  return found;
end $$;

create function public.mcp_commander_enqueue(p_user uuid,p_session uuid,p_device uuid,p_tool text,p_args jsonb,p_metadata jsonb,p_timeout timestamptz)
returns uuid language plpgsql security invoker set search_path='' as $$
declare d public.mcp_devices; v uuid;
begin
  perform centraldark_private.commander_assert_session(p_user,p_session,true);
  select * into d from public.mcp_devices where id=p_device and user_id=p_user for update;
  if not found then raise exception 'Device not authorized' using errcode='42501'; end if;
  perform centraldark_private.commander_lock_device(p_user,p_device,d.bound_session_id,true);
  if p_tool is null or not(p_tool=any(d.allowed_tools)) then raise exception 'Tool not granted' using errcode='42501'; end if;
  if p_args is null or jsonb_typeof(p_args)<>'object' or p_metadata is null
     or jsonb_typeof(p_metadata)<>'object' or p_timeout is null or p_timeout<=now()
     or p_timeout>d.grant_expires_at then raise exception 'Invalid call envelope' using errcode='22023'; end if;
  insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at,request_session_id)
    values(p_user,p_device,p_tool,p_args,p_metadata,p_timeout,p_session) returning id into v;
  return v;
end $$;

create function public.mcp_commander_pending(p_user uuid,p_session uuid,p_device uuid)
returns table(call_id uuid,device_id uuid) language plpgsql security invoker set search_path='' as $$
begin
  perform centraldark_private.commander_lock_device(p_user,p_device,p_session,true);
  return query select c.id,c.device_id from public.mcp_remote_calls c
    where c.user_id=p_user and c.device_id=p_device and c.status='pending' and c.timeout_at>now()
    order by c.created_at limit 100;
end $$;

create function public.mcp_commander_claim(p_user uuid,p_session uuid,p_device uuid,p_call uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare d public.mcp_devices; c public.mcp_remote_calls;
begin
  d:=centraldark_private.commander_lock_device(p_user,p_device,p_session,true);
  select * into c from public.mcp_remote_calls where id=p_call and device_id=p_device and user_id=p_user
    and status='pending' and timeout_at>now() for update;
  if not found then return null; end if;
  perform centraldark_private.commander_assert_session(p_user,c.request_session_id,true);
  if not(c.tool_name=any(d.allowed_tools)) then raise exception 'Tool grant lost' using errcode='42501'; end if;
  update public.mcp_remote_calls set status='executing',claim_id=gen_random_uuid(),claimed_at=now()
    where id=c.id and status='pending' returning * into c;
  if not found then return null; end if;
  return jsonb_build_object('call_id',c.id,'device_id',c.device_id,'tool_name',c.tool_name,
    'tool_args',c.tool_args,'metadata',c.metadata,'timeout_at',c.timeout_at,'claim_id',c.claim_id);
end $$;

create function public.mcp_commander_finish(p_user uuid,p_session uuid,p_device uuid,p_call uuid,p_claim uuid,p_status text,p_result jsonb,p_error text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  perform centraldark_private.commander_lock_device(p_user,p_device,p_session,false);
  if p_status is null or p_status not in ('completed','failed') or p_claim is null
    or (p_status='completed' and p_result is null) or (p_status='failed' and coalesce(p_error,'')='')
    then raise exception 'Invalid terminal receipt' using errcode='22023'; end if;
  update public.mcp_remote_calls set status=p_status,result=case when p_status='completed' then p_result else null end,
    error_message=case when p_status='failed' then p_error else null end
    where id=p_call and user_id=p_user and device_id=p_device and claim_id=p_claim
      and status='executing' and timeout_at>now();
  return found;
end $$;

create function public.mcp_commander_result(p_user uuid,p_session uuid,p_call uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare c public.mcp_remote_calls;
begin
  perform centraldark_private.commander_assert_session(p_user,p_session,true);
  select * into c from public.mcp_remote_calls where id=p_call and user_id=p_user and request_session_id=p_session;
  if not found then return null; end if;
  return jsonb_build_object('call_id',c.id,'status',c.status,'result',c.result,'error_message',c.error_message,
    'completed_at',c.completed_at,'timeout_at',c.timeout_at);
end $$;

create function public.mcp_commander_revoke(p_user uuid,p_session uuid,p_device uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  perform centraldark_private.commander_assert_session(p_user,p_session,false);
  update public.mcp_devices set revoked_at=now(),status='offline' where id=p_device and user_id=p_user and revoked_at is null;
  if not found then return false; end if;
  update public.mcp_remote_calls set status='cancelled' where device_id=p_device and user_id=p_user and status in ('pending','executing');
  return true;
end $$;

-- Maintenance can be called by the existing backend scheduler, not a new daemon.
create function public.mcp_commander_sweep()
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a integer; b integer;
begin
  if current_setting('role',true) is distinct from 'service_role' or auth.uid() is not null then
    raise exception 'Commander maintenance requires service role' using errcode='42501'; end if;
  update public.mcp_devices set status='offline' where status='online' and
    (revoked_at is not null or grant_expires_at is null or grant_expires_at<=now()
      or last_seen is null or last_seen<=now()-interval '15 minutes');
  get diagnostics a=row_count;
  update public.mcp_remote_calls set status='timed_out' where status in ('pending','executing') and timeout_at<=now();
  get diagnostics b=row_count;
  return jsonb_build_object('offline_devices',a,'expired_calls',b);
end $$;

-- Authoritative timestamps and no terminal resurrection.
create function public.centraldark_commander_guard_call()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if tg_op='INSERT' then
    if new.status<>'pending' or new.claim_id is not null or new.claimed_at is not null
      or new.completed_at is not null or new.result is not null or new.error_message is not null
      then raise exception 'Call must start pending' using errcode='23514'; end if;
    return new;
  end if;
  if old.status in ('completed','failed','cancelled','timed_out')
    or not ((old.status='pending' and new.status in ('executing','cancelled','timed_out'))
      or (old.status='executing' and new.status in ('completed','failed','cancelled','timed_out'))) then
    raise exception 'Invalid Commander call transition' using errcode='23514'; end if;
  if new.status='executing' and (new.claim_id is null or new.claimed_at is null or old.claim_id is not null) then
    raise exception 'Claim receipt required' using errcode='23514'; end if;
  if old.status='executing' and (new.claim_id is distinct from old.claim_id or new.claimed_at is distinct from old.claimed_at) then
    raise exception 'Claim receipt immutable' using errcode='23514'; end if;
  if new.status in ('completed','failed','cancelled','timed_out') then new.completed_at:=now(); end if;
  return new;
end $$;
create trigger centraldark_commander_guard_call before insert or update on public.mcp_remote_calls
for each row execute function public.centraldark_commander_guard_call();

-- CentralDark result signal (proposed backend consumer contract); no arguments or result body.
-- The authoritative result stays in mcp_remote_calls. API may also read/poll it.
create function public.centraldark_commander_notify_result()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  perform realtime.send(jsonb_build_object('call_id',new.id,'device_id',new.device_id,'status',new.status),
    'call_result','user:'||new.user_id::text,true);
  return new;
end $$;
create trigger centraldark_commander_result_broadcast after update of status on public.mcp_remote_calls
for each row when (old.status is distinct from new.status and new.status in ('completed','failed','cancelled','timed_out'))
execute function public.centraldark_commander_notify_result();

revoke all on function public.centraldark_commander_guard_call(),public.centraldark_commander_notify_result() from public,anon,authenticated;
revoke all on function public.mcp_commander_bind(uuid,uuid,uuid,text,timestamptz,text[]),
 public.mcp_commander_heartbeat(uuid,uuid,uuid,boolean,jsonb),
 public.mcp_commander_enqueue(uuid,uuid,uuid,text,jsonb,jsonb,timestamptz),
 public.mcp_commander_pending(uuid,uuid,uuid),
 public.mcp_commander_claim(uuid,uuid,uuid,uuid),
 public.mcp_commander_finish(uuid,uuid,uuid,uuid,uuid,text,jsonb,text),
 public.mcp_commander_result(uuid,uuid,uuid),
 public.mcp_commander_revoke(uuid,uuid,uuid),public.mcp_commander_sweep()
from public,anon,authenticated,service_role;
grant execute on function public.mcp_commander_bind(uuid,uuid,uuid,text,timestamptz,text[]),
 public.mcp_commander_heartbeat(uuid,uuid,uuid,boolean,jsonb),
 public.mcp_commander_enqueue(uuid,uuid,uuid,text,jsonb,jsonb,timestamptz),
 public.mcp_commander_pending(uuid,uuid,uuid),
 public.mcp_commander_claim(uuid,uuid,uuid,uuid),
 public.mcp_commander_finish(uuid,uuid,uuid,uuid,uuid,text,jsonb,text),
 public.mcp_commander_result(uuid,uuid,uuid),
 public.mcp_commander_revoke(uuid,uuid,uuid),public.mcp_commander_sweep()
to service_role;
comment on table public.mcp_devices is 'Existing Commander device registry; explicit server-verified device grant, fail closed by default.';
comment on table public.mcp_remote_calls is 'Existing durable queue; server-only operations, atomic claim and terminal result.';
