-- QUARANTINED FIXTURE ONLY: deadlock can abort revocation; do not promote.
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
  if new.request_session_id is null and
    (tg_op='INSERT' or (tg_op='UPDATE' and old.status='pending' and new.status='executing')) then
    perform 1 from public.mcp_devices d
      where d.id=new.device_id and d.user_id=new.user_id
        and d.revoked_at is null and d.bound_session_id is null
      for update;
    if not found then
      raise exception 'Legacy device unavailable or bound' using errcode='42501';
    end if;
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
