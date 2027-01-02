create table if not exists public.notification_push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  user_id uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notification_push_subscriptions enable row level security;
revoke all on public.notification_push_subscriptions from anon, authenticated;
grant insert, update on public.notification_push_subscriptions to anon, authenticated;

drop policy if exists "Devices can register their own push subscription" on public.notification_push_subscriptions;
create policy "Devices can register their own push subscription"
on public.notification_push_subscriptions for insert to anon, authenticated
with check (user_id is null or user_id = (select auth.uid()));

drop policy if exists "Devices can refresh their own push subscription" on public.notification_push_subscriptions;
create policy "Devices can refresh their own push subscription"
on public.notification_push_subscriptions for update to anon, authenticated
using (user_id is null or user_id = (select auth.uid()))
with check (user_id is null or user_id = (select auth.uid()));

create or replace function public.get_notification_vapid_config()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, vault
as $$
declare
  private_key text;
  public_key text;
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'Not authorized';
  end if;
  select decrypted_secret into private_key from vault.decrypted_secrets where name = 'AISV_VAPID_PRIVATE_KEY' limit 1;
  select decrypted_secret into public_key from vault.decrypted_secrets where name = 'AISV_VAPID_PUBLIC_KEY' limit 1;
  if private_key is null or public_key is null then
    raise exception 'Web Push credentials are not configured';
  end if;
  return jsonb_build_object('private_key', private_key, 'public_key', public_key);
end;
$$;

revoke all on function public.get_notification_vapid_config() from public, anon, authenticated;
grant execute on function public.get_notification_vapid_config() to service_role;