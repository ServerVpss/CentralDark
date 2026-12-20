-- QUARANTINED FIXTURE ONLY: requires review and integrated concurrency tests.
-- Requires 20261213005843_centraldark_commander_server_contract.
-- Do not apply to a hosted database without the existing reviewed migration flow.
-- Serialize legacy insert/claim against bind and revoke using the existing
-- device row. No grant is created or broadened by this guard.
-- Refuse to overwrite a different implementation of the existing owner.
do $$
begin
  if to_regprocedure('public.centraldark_commander_guard_call()') is null or
     (select md5(prosrc) from pg_catalog.pg_proc
       where oid=to_regprocedure('public.centraldark_commander_guard_call()'))
       is distinct from 'a2142318d544e596c0f0998e6a9075e4' or
     (select md5(prosrc) from pg_catalog.pg_proc
       where oid=to_regprocedure('public.mcp_commander_claim(uuid,uuid,uuid,uuid)'))
       is distinct from '084e8318aa623ea892df00a1509e08e9' or
     (select count(*) from pg_catalog.pg_attribute
       where attrelid=to_regclass('public.mcp_devices') and not attisdropped
         and attname in ('id','user_id','revoked_at','bound_session_id')) <> 4 or
     (select count(*) from pg_catalog.pg_attribute
       where attrelid=to_regclass('public.mcp_remote_calls') and not attisdropped
         and attname in ('device_id','user_id','request_session_id')) <> 3 or
     not exists (select 1 from pg_catalog.pg_trigger
       where tgrelid=to_regclass('public.mcp_remote_calls') and not tgisinternal
         and tgname='centraldark_commander_guard_call'
         and tgfoid=to_regprocedure('public.centraldark_commander_guard_call()')) then
    raise exception 'Commander call guard differs from the reviewed prerequisite';
  end if;
end $$;
create or replace function public.centraldark_commander_guard_call()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if new.request_session_id is null and tg_op='INSERT' then
    perform 1 from public.mcp_devices d
      where d.id=new.device_id and d.user_id=new.user_id
        and d.revoked_at is null and d.bound_session_id is null
      for update;
    if not found then
      raise exception 'Legacy device unavailable or bound' using errcode='42501';
    end if;
  end if;
  if tg_op='UPDATE' and new.request_session_id is null and old.status='pending'
     and new.status='executing' and
     current_setting('centraldark.legacy_claim',true)
       is distinct from new.id::text||':'||new.claim_id::text then
    raise exception 'Legacy claim must use commander RPC' using errcode='42501';
  end if;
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

-- A null p_session denotes only the legacy path; the Gateway must authenticate
-- the paired bearer and supply its owner/device, never trust caller arguments.
-- Lock ordering matches revoke: device first, then queue row.
create or replace function public.mcp_commander_claim(p_user uuid,p_session uuid,p_device uuid,p_call uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare d public.mcp_devices; c public.mcp_remote_calls; claim uuid;
begin
  if p_session is null then
    select * into d from public.mcp_devices where id=p_device and user_id=p_user
      and revoked_at is null and bound_session_id is null for update;
    if not found then raise exception 'Legacy device unavailable or bound' using errcode='42501'; end if;
    select * into c from public.mcp_remote_calls where id=p_call and device_id=p_device and user_id=p_user
      and status='pending' and timeout_at>now() and request_session_id is null for update;
    if not found then return null; end if;
    claim:=gen_random_uuid();
    perform pg_catalog.set_config('centraldark.legacy_claim',c.id::text||':'||claim::text,true);
    update public.mcp_remote_calls set status='executing',claim_id=claim,claimed_at=now()
      where id=c.id and status='pending' returning * into c;
    if not found then
      perform pg_catalog.set_config('centraldark.legacy_claim','',true);
      return null;
    end if;
    perform pg_catalog.set_config('centraldark.legacy_claim','',true);
  else
    d:=centraldark_private.commander_lock_device(p_user,p_device,p_session,true);
    select * into c from public.mcp_remote_calls where id=p_call and device_id=p_device and user_id=p_user
      and status='pending' and timeout_at>now() for update;
    if not found then return null; end if;
    perform centraldark_private.commander_assert_session(p_user,c.request_session_id,true);
    if not(c.tool_name=any(d.allowed_tools)) then raise exception 'Tool grant lost' using errcode='42501'; end if;
    update public.mcp_remote_calls set status='executing',claim_id=gen_random_uuid(),claimed_at=now()
      where id=c.id and status='pending' returning * into c;
  end if;
  if not found then return null; end if;
  return jsonb_build_object('call_id',c.id,'device_id',c.device_id,'tool_name',c.tool_name,
    'tool_args',c.tool_args,'metadata',c.metadata,'timeout_at',c.timeout_at,'claim_id',c.claim_id);
end $$;
