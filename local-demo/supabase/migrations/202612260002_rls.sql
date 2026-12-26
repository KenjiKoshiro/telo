-- Row Level Security: users read only their own rows.
-- All writes go through Edge Functions (service role), never directly
-- from the client, so balances cannot be edited from the app.

alter table public.profiles enable row level security;
alter table public.kyc_verifications enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.device_tokens enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.merchants enable row level security;

create policy "own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "own kyc" on public.kyc_verifications
  for select using (auth.uid() = user_id);

create policy "own wallet" on public.wallets
  for select using (auth.uid() = user_id);

create policy "own transactions" on public.transactions
  for select using (
    wallet_id in (select id from public.wallets where user_id = auth.uid())
  );

create policy "own device tokens" on public.device_tokens
  for select using (auth.uid() = user_id);

create policy "own notifications" on public.notifications
  for select using (auth.uid() = user_id);

create policy "merchants are public" on public.merchants
  for select using (true);
