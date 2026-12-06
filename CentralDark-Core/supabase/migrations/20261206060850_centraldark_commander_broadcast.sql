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
