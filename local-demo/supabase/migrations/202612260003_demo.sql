-- Isolated sandbox only. Caller identity comes from the verified session.
alter table wallets add column external_demo numeric(20,2) not null default 350 check(external_demo>=0);
alter table transactions add column demo_meta jsonb;
insert into merchants(name,qr_reference,country,currency,is_verified) values
('Mali Café','v15-0','TH','THB',true),('Hanoi Bakery','v15-1','VN','VND',true),('Bay Bistro','v15-2','SG','SGD',true);
create function public.v15(uid uuid, mail text, route text, b jsonb) returns jsonb language plpgsql set search_path=public as $$
declare
 w wallets; r wallets; p profiles; peer profiles; shop merchants;
 amt numeric:= (b->>'amount_usdc')::numeric;
 loc numeric:= (b->>'amount_thb')::numeric;
 k text:=uid::text||':'||(b->>'idempotency_key');
 kind text; label text; rate numeric; delta numeric; ext numeric:=0;
 prior transactions; tx transactions; meta jsonb; notifytype text; state text;
begin
 perform pg_advisory_xact_lock(15421);
 if mail not in ('justin@example.test','nina@example.test','narin@example.test') or mail is null then raise exception 'Unknown demo account'; end if;
 if route='/demo-account' then
  insert into profiles(id,email,full_name) values(uid,mail,case mail when 'justin@example.test' then 'Justin' when 'nina@example.test' then 'Nina' else 'Narin Dee' end) on conflict(id) do nothing;
  insert into wallets(user_id,balance,external_demo) values(uid,case when mail='nina@example.test' then 825 else 1250 end,case when mail='nina@example.test' then 175 else 350 end) on conflict(user_id) do nothing;
  insert into kyc_verifications(user_id,status) values(uid,case when mail='narin@example.test' then 'not_started' else 'verified' end) on conflict(user_id) do nothing;
  insert into notifications(user_id,type,title,body,event_key) values(uid,'account_created','Demo wallet','Account created',uid||':created') on conflict do nothing;
 elsif route='/kyc/pending' and mail='narin@example.test' then
  update kyc_verifications set status='pending',submitted_at=now() where user_id=uid;
 elsif route='/kyc/demo-verify' and mail='narin@example.test' then
  update kyc_verifications set status='verified',verified_at=now() where user_id=uid and status='pending';
  if found then insert into notifications(user_id,type,title,body,event_key) values(uid,'kyc_verified','Demo approval','Wallet ready',uid||':approved') on conflict do nothing; end if;
 end if;
 select * into strict p from profiles where id=uid;
 select * into strict w from wallets where user_id=uid for update;
 select status into strict state from kyc_verifications where user_id=uid;
 if route in ('/wallet/send','/wallet/pay','/wallet/simulate') then
  if state<>'verified' then raise exception 'Wallet locked'; end if;
  if k is null or length(k) not between 38 and 110 or amt is null or amt<=0 or amt>100000 or round(amt,2)<>amt then raise exception 'Invalid request or amount'; end if;
  select * into prior from transactions where idempotency_key=k;
  if found then
   if prior.demo_meta->'request'<>b or prior.demo_meta->>'route'<>route then raise exception 'Request conflict'; end if;
   tx:=prior;
  else
   delta:=-amt;
   if route='/wallet/send' then
    select * into peer from profiles where email=lower(b->>'recipient_email') and email in ('justin@example.test','nina@example.test') and id<>uid;
    select * into r from wallets where user_id=peer.id for update;
    if r.id is null then raise exception 'Choose another registered demo recipient'; end if;
    label:=peer.full_name; kind:='send';
   elsif route='/wallet/pay' then
    select * into shop from merchants where qr_reference=b->>'merchant_id' and is_verified;
    rate:=case shop.currency when 'THB' then 35 when 'VND' then 26000 when 'SGD' then 1.3 end;
    if rate is null or loc is null or loc<=0 or round(loc,2)<>loc or (shop.currency='VND' and trunc(loc)<>loc) or round(loc/rate,2)<>amt then raise exception 'Invalid merchant quote'; end if;
    label:=shop.name; kind:='payment';
   else
    kind:=b->>'kind'; label:=b->>'label';
    if kind in ('topup','receive') then delta:=amt;
    elsif kind='move' then
     if b->>'source'='external' then delta:=amt; end if;
     ext:=-delta; kind:='withdrawal';
    elsif kind is distinct from 'send' then raise exception 'Unsupported simulation'; end if;
   end if;
   if b->>'source'='external' and kind in ('payment','send') and r.id is null then ext:=delta;delta:=0; end if;
   if w.balance+delta<0 or w.external_demo+ext<0 then raise exception 'Insufficient balance'; end if;
   update wallets set balance=balance+delta,external_demo=external_demo+ext,updated_at=now() where id=w.id returning * into w;
   meta:=jsonb_build_object('request',b,'route',route);
   insert into transactions(wallet_id,type,amount_usdc,local_amount,local_currency,exchange_rate,recipient_name,recipient_wallet_id,merchant_id,status,idempotency_key,demo_meta)
    values(w.id,kind,amt,loc,shop.currency,rate,label,r.id,shop.id,'completed',k,meta) returning * into tx;
   notifytype:=case when kind='payment' then 'payment_completed' when kind in ('receive','topup') then 'transfer_received' else 'transfer_completed' end;
   insert into notifications(user_id,type,title,body,event_key) values(uid,notifytype,'Demo transaction',amt||' USDC · '||label,k);
   if r.id is not null then
    update wallets set balance=balance+amt,updated_at=now() where id=r.id;
    insert into transactions(wallet_id,type,amount_usdc,recipient_name,status,idempotency_key)
     values(r.id,'receive',amt,p.full_name,'completed',k||':in');
    insert into notifications(user_id,type,title,body,event_key) values(peer.id,'transfer_received','Received from '||p.full_name,amt||' demo USDC',k||':in');
   end if;
  end if;
 elsif route not in ('/demo-account','/wallet','/transactions','/kyc/pending','/kyc/demo-verify') then raise exception 'Unknown route'; end if;
 return jsonb_build_object('status',state,'wallet',w,'balance',w.balance,'transaction',tx,'transactions',
 coalesce((select jsonb_agg(t order by created_at) from transactions t where wallet_id=w.id),'[]'::jsonb),
 'alerts',(select count(*) from notifications where user_id=uid));
end $$;
revoke execute on function public.v15(uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.v15(uuid,text,text,jsonb) to service_role;
