-- TELO atomic wallet pay/send (additive).
--
-- Replaces the Edge Function's multi-step read/check/write sequence with a
-- single PostgreSQL transaction per money movement: idempotency claim,
-- row locks, balance check, relative debit/credit, transaction record and
-- notification outbox rows all commit or roll back together.
--
-- Sender identity: p_user_id must come from the verified auth token in the
-- Edge Function, never from a client-supplied field. EXECUTE is granted to
-- service_role only, so clients cannot call these functions directly.
--
-- Rollback note: do NOT roll back by redeploying the old non-atomic Edge
-- Function (that restores the double-spend bugs). Disable pay/send and
-- roll forward instead. This migration is additive; the new table and
-- functions are harmless if unused.

create table if not exists public.wallet_idempotency (
  user_id uuid not null references public.profiles (id) on delete cascade,
  idempotency_key text not null,
  fingerprint text not null,
  transaction_id uuid references public.transactions (id),
  response jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, idempotency_key)
);

alter table public.wallet_idempotency enable row level security;
-- No policies: service_role (Edge Function) only.

-- Claim an idempotency key atomically.
-- Returns the stored response jsonb on replay, null when this call owns
-- the key and must execute. Raises idempotency_conflict when the key was
-- used with a different request fingerprint. A concurrent duplicate
-- blocks on the unique index until the first transaction commits (then
-- replays) or rolls back (then claims the key itself).
create or replace function public.wallet_claim_idempotency(
  p_user_id uuid,
  p_key text,
  p_fingerprint text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_claimed boolean;
  v_row public.wallet_idempotency%rowtype;
begin
  if p_key is null or length(p_key) < 8 or length(p_key) > 128 then
    raise exception 'idempotency_key_required' using errcode = 'P0001';
  end if;

  insert into public.wallet_idempotency (user_id, idempotency_key, fingerprint)
  values (p_user_id, p_key, p_fingerprint)
  on conflict (user_id, idempotency_key) do nothing
  returning true into v_claimed;

  if v_claimed then
    return null;
  end if;

  select * into v_row
  from public.wallet_idempotency
  where user_id = p_user_id and idempotency_key = p_key;

  if v_row.fingerprint <> p_fingerprint then
    raise exception 'idempotency_conflict' using errcode = 'P0001';
  end if;
  if v_row.response is null then
    -- Claimed by a transaction that has not stored a response. With the
    -- unique-index wait above this should not be visible; treat as a
    -- conflict rather than executing twice.
    raise exception 'idempotency_conflict' using errcode = 'P0001';
  end if;
  return v_row.response;
end;
$$;

create or replace function public.wallet_validate_amount(p_amount numeric)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_amount is null
     or p_amount in ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)
     or p_amount <= 0
     or p_amount <> round(p_amount, 2) then
    raise exception 'invalid_amount' using errcode = 'P0001';
  end if;
end;
$$;

-- Pay a merchant in THB, debit demo USDC at the demo rate (35 THB/USDC,
-- simulated, not live FX). Returns {ok, transaction, balance, replayed}.
create or replace function public.wallet_pay(
  p_user_id uuid,
  p_merchant_id uuid,
  p_amount_thb numeric,
  p_idempotency_key text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_replay jsonb;
  v_merchant public.merchants%rowtype;
  v_wallet public.wallets%rowtype;
  v_amount_usdc numeric(20, 6);
  v_tx public.transactions%rowtype;
  v_response jsonb;
begin
  perform public.wallet_validate_amount(p_amount_thb);

  v_replay := public.wallet_claim_idempotency(
    p_user_id, p_idempotency_key,
    'pay|' || p_merchant_id::text || '|' || p_amount_thb::text);
  if v_replay is not null then
    return v_replay || '{"replayed": true}'::jsonb;
  end if;

  select * into v_merchant from public.merchants where id = p_merchant_id;
  if not found then
    raise exception 'merchant_not_found' using errcode = 'P0001';
  end if;

  select * into v_wallet
  from public.wallets
  where user_id = p_user_id
  for update;
  if not found then
    raise exception 'wallet_not_found' using errcode = 'P0001';
  end if;

  v_amount_usdc := round(p_amount_thb / 35, 6);
  if v_wallet.balance < v_amount_usdc then
    raise exception 'insufficient_balance' using errcode = 'P0001';
  end if;

  update public.wallets
  set balance = balance - v_amount_usdc, updated_at = now()
  where id = v_wallet.id
  returning * into v_wallet;

  insert into public.transactions (
    wallet_id, type, amount_usdc, local_amount, local_currency,
    exchange_rate, recipient_name, merchant_id, status,
    idempotency_key, is_demo)
  values (
    v_wallet.id, 'payment', v_amount_usdc, p_amount_thb, 'THB',
    35, v_merchant.name, p_merchant_id, 'completed',
    p_user_id::text || ':' || p_idempotency_key, true)
  returning * into v_tx;

  insert into public.notifications (
    user_id, type, title, body, event_key, data, status)
  values (
    p_user_id, 'payment_completed', 'Payment successful',
    'You paid ฿' || to_char(p_amount_thb, 'FM999999990.00') || ' at '
      || v_merchant.name || ' using '
      || to_char(v_amount_usdc, 'FM999999990.00') || ' USDC.',
    'payment_completed:' || v_tx.id::text,
    jsonb_build_object('route', 'activity', 'transaction_id', v_tx.id::text),
    'pending')
  on conflict (event_key) do nothing;

  v_response := jsonb_build_object(
    'ok', true,
    'transaction', to_jsonb(v_tx),
    'balance', v_wallet.balance,
    'replayed', false);

  update public.wallet_idempotency
  set transaction_id = v_tx.id, response = v_response
  where user_id = p_user_id and idempotency_key = p_idempotency_key;

  return v_response;
end;
$$;

-- Send demo USDC to another TELO user by email.
-- Returns {ok, transaction, balance, replayed}.
create or replace function public.wallet_send(
  p_user_id uuid,
  p_recipient_email text,
  p_amount_usdc numeric,
  p_idempotency_key text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_replay jsonb;
  v_recipient public.profiles%rowtype;
  v_sender public.wallets%rowtype;
  v_recipient_wallet public.wallets%rowtype;
  v_wallet public.wallets%rowtype;
  v_tx public.transactions%rowtype;
  v_response jsonb;
begin
  perform public.wallet_validate_amount(p_amount_usdc);
  if p_recipient_email is null or length(trim(p_recipient_email)) = 0 then
    raise exception 'recipient_not_found' using errcode = 'P0001';
  end if;

  v_replay := public.wallet_claim_idempotency(
    p_user_id, p_idempotency_key,
    'send|' || lower(trim(p_recipient_email)) || '|' || p_amount_usdc::text);
  if v_replay is not null then
    return v_replay || '{"replayed": true}'::jsonb;
  end if;

  select * into v_recipient
  from public.profiles
  where lower(email) = lower(trim(p_recipient_email));
  if not found then
    raise exception 'recipient_not_found' using errcode = 'P0001';
  end if;
  if v_recipient.id = p_user_id then
    raise exception 'self_send' using errcode = 'P0001';
  end if;

  -- Lock both wallets in id order so A->B and B->A cannot deadlock.
  for v_wallet in
    select * from public.wallets
    where user_id in (p_user_id, v_recipient.id)
    order by id
    for update
  loop
    if v_wallet.user_id = p_user_id then
      v_sender := v_wallet;
    else
      v_recipient_wallet := v_wallet;
    end if;
  end loop;
  if v_sender.id is null then
    raise exception 'wallet_not_found' using errcode = 'P0001';
  end if;
  if v_recipient_wallet.id is null then
    raise exception 'recipient_not_found' using errcode = 'P0001';
  end if;
  if v_sender.balance < p_amount_usdc then
    raise exception 'insufficient_balance' using errcode = 'P0001';
  end if;

  update public.wallets
  set balance = balance - p_amount_usdc, updated_at = now()
  where id = v_sender.id
  returning * into v_sender;

  update public.wallets
  set balance = balance + p_amount_usdc, updated_at = now()
  where id = v_recipient_wallet.id;

  insert into public.transactions (
    wallet_id, type, amount_usdc, recipient_name, recipient_wallet_id,
    status, idempotency_key, is_demo)
  values (
    v_sender.id, 'send', p_amount_usdc, v_recipient.full_name,
    v_recipient_wallet.id, 'completed',
    p_user_id::text || ':' || p_idempotency_key, true)
  returning * into v_tx;

  insert into public.notifications (
    user_id, type, title, body, event_key, data, status)
  values
    (p_user_id, 'transfer_completed', 'Money sent successfully',
     'You sent ' || to_char(p_amount_usdc, 'FM999999990.00')
       || ' USDC to ' || v_recipient.full_name || '.',
     'transfer_completed:' || v_tx.id::text,
     jsonb_build_object('route', 'activity', 'transaction_id', v_tx.id::text),
     'pending'),
    (v_recipient.id, 'transfer_received', 'Money received',
     'You received ' || to_char(p_amount_usdc, 'FM999999990.00') || ' USDC.',
     'transfer_received:' || v_tx.id::text,
     jsonb_build_object('route', 'wallet', 'transaction_id', v_tx.id::text),
     'pending')
  on conflict (event_key) do nothing;

  v_response := jsonb_build_object(
    'ok', true,
    'transaction', to_jsonb(v_tx),
    'balance', v_sender.balance,
    'replayed', false);

  update public.wallet_idempotency
  set transaction_id = v_tx.id, response = v_response
  where user_id = p_user_id and idempotency_key = p_idempotency_key;

  return v_response;
end;
$$;

-- Lock down EXECUTE: service_role (Edge Function) only. Guarded so the
-- migration also applies on plain PostgreSQL (local tests) where the
-- Supabase roles may not exist.
do $$
declare
  v_fn text;
  v_role text;
begin
  foreach v_fn in array array[
    'public.wallet_claim_idempotency(uuid, text, text)',
    'public.wallet_validate_amount(numeric)',
    'public.wallet_pay(uuid, uuid, numeric, text)',
    'public.wallet_send(uuid, text, numeric, text)']
  loop
    execute 'revoke all on function ' || v_fn || ' from public';
    foreach v_role in array array['anon', 'authenticated']
    loop
      if exists (select 1 from pg_catalog.pg_roles where rolname = v_role) then
        execute 'revoke all on function ' || v_fn || ' from ' || v_role;
      end if;
    end loop;
    if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
      execute 'grant execute on function ' || v_fn || ' to service_role';
    end if;
  end loop;
end;
$$;
