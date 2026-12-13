-- Local-only minimal fixtures for PostgreSQL 17.11, NOT a hosted Supabase runtime.
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create schema realtime;
create table auth.users(id uuid primary key,deleted_at timestamptz,is_anonymous boolean,banned_until timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),not_after timestamptz);
create type public.app_role as enum('admin','moderator','user');
create table public.user_roles(user_id uuid references auth.users(id),role public.app_role);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
create table realtime.messages(id uuid,payload jsonb,event text,topic text,private boolean,extension text default 'broadcast');
alter table realtime.messages enable row level security;
grant usage on schema auth,realtime to anon,authenticated,service_role;
grant select,insert,update on realtime.messages to anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean DEFAULT true)
 RETURNS void
 LANGUAGE plpgsql
AS $function$
DECLARE
  generated_id uuid;
  final_payload jsonb;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    -- Add the generated UUID as 'id' to object payloads that don't have one
    IF jsonb_typeof(payload) <> 'object' OR payload ? 'id' THEN
      final_payload := payload;
    ELSE
      final_payload := jsonb_set(payload, '{id}', to_jsonb(generated_id));
    END IF;

    -- Set the topic configuration
    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, payload, event, topic, private, extension)
    VALUES (generated_id, final_payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$function$
;

insert into auth.users(id) values('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002'),('00000000-0000-4000-8000-000000000003');
insert into public.user_roles values('00000000-0000-4000-8000-000000000001','admin'),('00000000-0000-4000-8000-000000000002','admin'),('00000000-0000-4000-8000-000000000003','user');
insert into auth.sessions values
('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001',now()+interval '2 hours'),
('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000001',now()+interval '2 hours'),
('00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000002',now()+interval '2 hours'),
('00000000-0000-4000-8000-000000000033','00000000-0000-4000-8000-000000000003',now()+interval '2 hours'),
('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000001',now()-interval '1 hour');

-- CentralDark Remote: additive, deny-by-default foundation.
-- No existing tables, users, roles or policies are changed.
create table public.mcp_devices (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    device_name text not null check (char_length(device_name) between 1 and 255),
    capabilities jsonb not null default '{}'::jsonb,
    status text not null default 'offline' check (status in ('offline','online')),
    created_at timestamptz not null default now(),
    last_seen timestamptz,
    revoked_at timestamptz,
    unique (id, user_id)
);
create index mcp_devices_user_id_idx on public.mcp_devices(user_id);
create table public.mcp_remote_calls (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    device_id uuid not null,
    tool_name text not null check (char_length(tool_name) between 1 and 255),
    tool_args jsonb not null default '{}'::jsonb,
    metadata jsonb not null default '{}'::jsonb,
    status text not null default 'pending' check (status in ('pending','executing','completed','failed','cancelled','timed_out')),
    result jsonb,
    error_message text,
    created_at timestamptz not null default now(),
    timeout_at timestamptz not null default (now() + interval '5 minutes'),
    completed_at timestamptz,
    foreign key (device_id, user_id) references public.mcp_devices(id, user_id) on delete cascade,
    check (timeout_at > created_at),
    check (completed_at is null or completed_at >= created_at)
);
create index mcp_remote_calls_device_user_idx on public.mcp_remote_calls(device_id,user_id);
create index mcp_remote_calls_pending_idx on public.mcp_remote_calls(device_id,created_at) where status='pending';
create index mcp_remote_calls_user_id_idx on public.mcp_remote_calls(user_id);

alter table public.mcp_devices enable row level security;
alter table public.mcp_devices force row level security;
alter table public.mcp_remote_calls enable row level security;
alter table public.mcp_remote_calls force row level security;

-- No browser, normal user, or device session is authorized yet.
-- The backend's device-session contract must be reviewed before any grants or policies are opened.
revoke all privileges on table public.mcp_devices, public.mcp_remote_calls from public, anon, authenticated, service_role;

comment on table public.mcp_devices is 'CentralDark remote devices: sealed foundation; device-session authorization pending.';
comment on table public.mcp_remote_calls is 'CentralDark remote call queue: sealed foundation; dispatch, transitions, retention and authorization pending.';

-- MCP session binding: server-only verifier, never returns credentials.
-- Reuse the canonical private schema name and the existing Auth/user_roles data.
create schema if not exists centraldark_private;
revoke all on schema centraldark_private from public, anon, authenticated;
grant usage on schema centraldark_private to service_role;

create or replace function centraldark_private.mcp_validate_session_binding(p_user_id uuid, p_session_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_role text;
  v_not_after timestamptz;
begin
  -- Only the already-authenticated backend service role may invoke this.
  -- A user JWT (auth.uid() is not null) is never a service assertion.
  if current_setting('role', true) is distinct from 'service_role' or auth.uid() is not null then
    raise exception 'MCP session validation requires the service role' using errcode = '42501';
  end if;
  select ur.role::text, s.not_after into v_role, v_not_after
    from auth.sessions s
    join auth.users u on u.id = s.user_id
    join public.user_roles ur on ur.user_id = u.id
    where s.id = p_session_id and s.user_id = p_user_id
      and u.deleted_at is null
      and not coalesce(u.is_anonymous, false)
      and (u.banned_until is null or u.banned_until <= now())
      and (s.not_after is null or s.not_after > now())
      and ur.role::text in ('admin','moderator','user')
    order by case ur.role::text when 'admin' then 1 when 'moderator' then 2 else 3 end
    limit 1;
  if v_role is null then return jsonb_build_object('valid',false); end if;
  return jsonb_build_object('valid',true,'user_id',p_user_id,'session_id',p_session_id,
    'role',v_role,'not_after',v_not_after);
end;
$function$;
revoke all on function centraldark_private.mcp_validate_session_binding(uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function centraldark_private.mcp_validate_session_binding(uuid,uuid) to service_role;

-- PostgREST only exposes the invoker wrapper; the definer remains private.
create or replace function public.mcp_validate_session_binding(p_user_id uuid, p_session_id uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $function$
  select centraldark_private.mcp_validate_session_binding(p_user_id,p_session_id);
$function$;
revoke all on function public.mcp_validate_session_binding(uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function public.mcp_validate_session_binding(uuid,uuid) to service_role;
comment on function public.mcp_validate_session_binding(uuid,uuid) is 'Internal MCP session/role check; service_role only. No tokens or user profile data returned.';

-- Reuse the fork's private user:<owner> channel and new_call doorbell.
-- Broadcast is a wake-up signal; mcp_remote_calls remains authoritative.
create policy centraldark_commander_receive_broadcast
on realtime.messages
for select to authenticated
using (
  extension = 'broadcast'
  and (select auth.uid()) is not null
  and topic = 'user:' || (select auth.uid())::text
  and (select realtime.topic()) = topic
);

create function public.centraldark_commander_notify_new_call()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.timeout_at > now() and exists (
    select 1 from public.mcp_devices d
    where d.id = new.device_id and d.user_id = new.user_id
      and d.revoked_at is null and d.status = 'online'
  ) then
    perform realtime.send(
      jsonb_build_object('call_id', new.id, 'device_id', new.device_id),
      'new_call',
      'user:' || new.user_id::text,
      true
    );
  end if;
  return new;
end;
$$;

revoke execute on function public.centraldark_commander_notify_new_call() from public, anon, authenticated;

create trigger centraldark_commander_new_call_broadcast
after insert on public.mcp_remote_calls
for each row when (new.status = 'pending')
execute function public.centraldark_commander_notify_new_call();

insert into public.mcp_devices(id,user_id,device_name) values('00000000-0000-4000-8000-000000000101','00000000-0000-4000-8000-000000000001','fixture-existing');
