-- TELO backend schema (Supabase / PostgreSQL)
-- Demo money, real records: balances and transactions are real DB rows,
-- but funds, KYC approval and settlement are simulated for the hackathon.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  nationality text,
  preferred_currency text not null default 'THB',
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.kyc_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  status text not null default 'not_started'
    check (status in ('not_started', 'pending', 'verified', 'rejected')),
  verification_mode text not null default 'demo',
  submitted_at timestamptz,
  verified_at timestamptz
);

create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  currency text not null default 'USDC',
  balance numeric(20, 6) not null default 1250.00 check (balance >= 0),
  is_demo boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  country text not null default 'TH',
  currency text not null default 'THB',
  qr_reference text unique,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  type text not null
    check (type in ('payment', 'send', 'receive', 'topup', 'withdrawal', 'refund')),
  amount_usdc numeric(20, 6) not null check (amount_usdc > 0),
  local_amount numeric(20, 2),
  local_currency text,
  exchange_rate numeric(20, 6),
  recipient_name text,
  recipient_wallet_id uuid references public.wallets (id),
  merchant_id uuid references public.merchants (id),
  status text not null default 'pending'
    check (status in ('pending', 'completed', 'failed', 'cancelled')),
  idempotency_key text unique,
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  fcm_token text not null unique,
  platform text not null default 'android',
  is_active boolean not null default true,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Notification outbox: one row per event, unique event_key prevents
-- duplicates (e.g. welcome:USER_ID, payment_completed:TRANSACTION_ID).
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null
    check (type in ('account_created', 'kyc_verified', 'payment_completed',
                    'transfer_completed', 'transfer_received')),
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  event_key text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'sent', 'failed', 'waiting_for_device')),
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create table public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.notifications (id) on delete cascade,
  device_token_id uuid references public.device_tokens (id),
  status text not null default 'pending',
  fcm_message_id text,
  error_message text,
  attempts int not null default 0,
  updated_at timestamptz not null default now()
);

-- Sample Thai merchants for Scan & Pay demo
insert into public.merchants (name, category, qr_reference, is_verified) values
  ('Sukhumvit Café', 'cafe', 'demo-qr-sukhumvit-cafe', true),
  ('Chatuchak Market Stall', 'market', 'demo-qr-chatuchak', true),
  ('Bangkok Ride', 'transport', 'demo-qr-bangkok-ride', true);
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
