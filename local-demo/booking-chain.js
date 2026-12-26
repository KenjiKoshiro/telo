'use strict';
(()=>{
const K=TeloKleros,CORE='0x1bd44c4a4511dbfa7dc1d5bc201635596e7200f9',TOKEN=K.USDC,S={create:'0x13e1ce4e',challenge:'0xab82d9a0',read:'0x1dab301e',fee:'0x3ae9a260',buyer:'0x7150d8ae',provider:'0x085d4883',reporter:'0x010ec441',token:'0xfc0c546a',arb:'0x6cc6cde1'}
const topic='0xb999eb631aea34530146b2cdae01bb12665e511fc082210334c774a641393680';
const lower=x=>String(x).toLowerCase(),address=x=>/^0x[0-9a-f]{40}$/i.test(x),rpc=(p,method,...params)=>p.request({method,params})
const chunks=x=>{if(!/^0x(?:[0-9a-f]{64})+$/i.test(x))throw Error('Invalid booking contract response');return x.slice(2).match(/.{64}/g)}
const fmt=(n,d=6)=>{const s=BigInt(n).toString().padStart(d+1,'0');return s.slice(0,-d)+'.'+s.slice(-d).replace(/0+$/,'').padEnd(d===6?2:1,'0')}
const e=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const call=(p,to,data)=>rpc(p,'eth_call',{to,data},'latest')
const current=async p=>BigInt((await rpc(p,'eth_getBlockByNumber','latest',false)).timestamp)
function configured(){const c=teloSettings.booking;if(!c||c.chainId!==421614||!address(c.address)||!address(c.reporter)||lower(c.arbitrator)!==CORE||!/^[0-9a-f]{64}$/i.test(c.runtimeSHA256)||lower(c.buyer)!==lower(teloSettings.users[0])||lower(c.provider)!==lower(teloSettings.users[1]))throw Error('No verified live booking deployment.');return c}
async function verify(p){
 const c=configured()
 if(BigInt(await rpc(p,'eth_chainId'))!==421614n)throw Error('Wrong chain')
 const code=await rpc(p,'eth_getCode',c.address,'latest')
 if(!/^0x(?:[a-f0-9]{2})+$/i.test(code)||code.length>1000000)throw Error('No valid booking contract code')
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',Uint8Array.from(code.slice(2).match(/../g),x=>parseInt(x,16)))),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!==lower(c.runtimeSHA256))throw Error('Booking deployment hash differs. Stop.')
 const result=await Promise.all([S.token,S.buyer,S.provider,S.reporter,S.arb].map(sel=>call(p,c.address,sel)))
 if(result.some((v,i)=>lower(v)!=='0x'+K.aw([TOKEN,c.buyer,c.provider,c.reporter,CORE][i])))throw Error('Unexpected booking contract configuration')
 return c
}
const allowance=(p,c,me)=>call(p,TOKEN,'0xdd62ed3e'+K.aw(me)+K.aw(c.address)).then(BigInt)
const fee=(p,c)=>call(p,c.address,S.fee).then(BigInt)
async function read(p,c,id){
 const w=chunks(await call(p,c.address,S.read+K.word(id)));if(w.length!==9)throw Error('Booking not found.')
 const n=i=>BigInt('0x'+w[i]);return {amount:n(0),date:n(1),until:n(2),state:n(3),outcome:n(4),quick:n(5)===1n,disputeId:n(6)}
}
async function validate(p,tx,index,me,peer){
 const c=await verify(p),d=lower(tx.data),w=chunks('0x'+d.slice(10)),n=i=>BigInt('0x'+w[i]),sel=d.slice(0,10),value=BigInt(tx.value),now=await current(p)
 if(lower(tx.from)!==lower(me)||lower(tx.chainId)!==K.CHAIN||lower(me)!==lower(index===0?c.buyer:c.provider)||lower(peer)!==lower(index===0?c.provider:c.buyer))throw Error('Wrong booking wallet.')
 if(lower(tx.to)===TOKEN&&sel==='0x095ea7b3'&&w.length===2&&w[0]===K.aw(c.address)&&index===0&&n(1)>0n&&n(1)<=K.MAX&&value===0n)return 'Approve exact USDC for booking contract'
 if(lower(tx.to)!==lower(c.address))throw Error('Unsupported booking destination.')
 if(sel===S.create&&index===0&&w.length===3&&n(0)>0n&&n(0)<=K.MAX&&n(1)>=now+10n&&n(1)<=now+31536000n&&n(2)<=1n&&(!n(2)||n(1)<=now+300n)&&value===0n){
  if(await allowance(p,c,me)<n(0))throw Error('Approve exact booking USDC first.')
  return 'Lock booking USDC until attested outcome and challenge window'
 }
 if(sel===S.challenge&&w.length===1){
  const b=await read(p,c,n(0))
  if(!(b.state===1n&&now<b.until)&&!(b.state===0n&&now>=b.date+(b.quick?60n:86400n)))throw Error('Challenge window is not open.')
  if(value!==await fee(p,c))throw Error('Arbitration fee changed. Re-review.')
  return 'Challenge booking and pay exact Kleros devnet arbitration fee'
 }
 throw Error('Unsupported live booking action.')
}
window.TeloBooking=Object.freeze({validate,verify})
window.openBookingChain=()=>{
 if(!verified14||person14>1)return
 select(1);const i=person14,me=teloSettings.users[i],peer=teloSettings.users[1-i]
 let c;try{c=configured()}catch(err){a.innerHTML='<h2>Live booking disabled</h2><p>'+e(err.message)+'</p><button onclick="wallet()">Return to wallet</button>';return}
 if(!teloPrivy.active()||lower(teloPrivy.active().address)!==lower(me)){a.innerHTML='<h2>Live bookings</h2><p>Connect the matching Privy testnet wallet before using live bookings.</p><button onclick="wallet()">Return to wallet</button>';return}
 const root=document.createElement('div');root.id='bookingChainRoot'
 a.innerHTML='<button class=pback onclick="wallet()">← Wallet</button><h2>Protected bookings</h2>';a.append(root)
 root.innerHTML='<section><b>Arbitrum Sepolia · LIVE TESTNET BOOKING</b><p>Test tokens have no monetary value. Verified contract: <span class=address>'+e(c.address)+'</span></p><p>Nina reports the outcome. The separate keeper confirms it on-chain and settles automatically after the challenge window. No-show: 50/50. Disputed: Kleros verdict required.</p></section>'+
 (i===0?'<section><h2>Book with Nina</h2><label>Test USDC<input id=bcAmount type=text inputmode=decimal value="2.00" maxlength=12></label><label>Booking date & time (local)<input id=bcDate type=datetime-local></label><small>Scheduled bookings have a 24-hour challenge period.</small><button id=bcCreate>Review funding</button></section>':'<section><h2>Nina · Provider</h2><small>Local simulated provider confirmation is queued for the keeper. It is not proof of real attendance.</small></section>')+
 '<section hidden id=bcReview></section><p role=status id=bcStatus>Connecting…</p><div id=bcTx></div><button class=secondary id=bcReceipt>Check pending receipt</button><h2>Live bookings</h2><div id=bcList></div><button class=secondary id=bcRefresh>Refresh live status</button>'
 const $=n=>root.querySelector('#bc'+n),alive=()=>root.isConnected&&verified14&&person14===i&&lower(teloPrivy.active()?.address)===lower(me),status=s=>{if(alive())$('Status').textContent=s}
 let p,working=false,refreshing=false,quote=null,key='telo:booking:'+lower(c.address)+':'+lower(me)
 const load=()=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
 const save=v=>localStorage.setItem(key,JSON.stringify(v))
 const connect=async()=>{if(!alive())throw Error('Wallet changed');p=await teloPrivy.provider(i,'booking');await verify(p)}
 const txLink=h=>{if(!K.hash(h)||!alive())return;$('Tx').innerHTML='<a target="_blank" rel="noopener noreferrer" href="https://sepolia.arbiscan.io/tx/'+h+'">View transaction on Arbiscan</a>'}
 async function run(fn){if(working||!alive())return;working=true;for(const x of root.querySelectorAll('button,input'))x.disabled=true;try{await fn()}catch(err){status(err.message||'Booking action failed')}finally{working=false;if(alive())for(const x of root.querySelectorAll('button,input'))x.disabled=false}}
 async function refresh(){
  if(!alive()||refreshing)return;refreshing=true
  try{
   const list=await api('/api/bookings-chain');if(!alive())return
   const n=list.serverTime
   $('List').innerHTML=list.bookings.map(b=>{
    const statusLabel={held:'Held',challenge:'Challenge window',disputed:'Kleros dispute · payout frozen',settled:'Settled'}[b.state];
    let html='<div class=row><b>Booking #'+e(b.id)+'</b><span class=tag>'+statusLabel+'</span></div><p>'+fmt(b.amount)+' test USDC · Justin → Nina</p><small>Booking: '+e(new Date(b.bookingAt).toLocaleString())+'</small>'
    if(b.state==='held')html+='<p>'+(b.queued?'Reporter queued '+e(b.queued)+' · waiting for keeper receipt':n<b.bookingAt?'Waiting for booking date':'Waiting for Nina’s outcome')+'</p>'
    if(b.state==='held'&&n>=b.bookingAt&&i===1&&!b.queued)html+='<button data-act=checked-in data-id="'+e(b.id)+'">Confirm check-in</button><button class=secondary data-act=no-show data-id="'+e(b.id)+'">Confirm no-show</button>'
    if(b.state==='challenge')html+='<p>Confirmed '+e(b.outcome)+' · settlement after '+Math.max(0,Math.ceil((b.challengeUntil-n)/1000))+'s</p>'
    if(b.state==='challenge'&&n<b.challengeUntil||b.state==='held'&&n>=b.bookingAt+(b.quick?60000:86400000))html+='<button class=secondary data-act=challenge data-id="'+e(b.id)+'">Raise Kleros dispute (fee)</button>'
    if(b.state==='disputed')html+='<p>Kleros dispute #'+e(b.disputeId)+'</p><a href="https://dev--kleros-v2-testnet.netlify.app/" target="_blank" rel="noopener noreferrer">Open devnet Court</a><p>Provide evidence through the Court case; never upload sensitive customer information.</p>'
    if(b.state==='settled')html+='<p>Justin refund '+fmt(b.buyerRefund)+' · Nina paid '+fmt(b.providerPayout)+' USDC</p>'
    return '<section>'+html+'</section>'
   }).join('')||'<section><p>No live bookings yet.</p></section>'
  }catch(err){status(err.message||'Cannot read live bookings.')}finally{refreshing=false}
 }
 async function estimate(to,data,value){
  const tx={from:me,to,data,value:K.hex(value),chainId:K.CHAIN}
  const desc=await validate(p,tx,i,me,peer)
  await rpc(p,'eth_call',{from:me,to,data,value:tx.value},'latest')
  const [used,price,block,balance]=await Promise.all([rpc(p,'eth_estimateGas',tx).then(BigInt),rpc(p,'eth_gasPrice').then(BigInt),rpc(p,'eth_getBlockByNumber','latest',false),rpc(p,'eth_getBalance',me,'latest').then(BigInt)])
  const base=BigInt(block.baseFeePerGas||price),tip=price>base?price-base:price/5n,gas=(used*13n+9n)/10n,cap=2n*(price>base?price:base)+tip
  if(used<=0n||price<=0n||balance<gas*cap+value)throw Error('Insufficient test ETH for network fee and arbitration.')
  return {desc,used,base,balance,max:gas*cap,value,tx:{...tx,gas:K.hex(gas),maxFeePerGas:K.hex(cap),maxPriorityFeePerGas:K.hex(tip)}}
 }
 async function review(kind,to,data,value,meta,detail){
  if(load())throw Error('Check pending receipt before sending another booking action.')
  const result=await estimate(to,data,value);if(!alive())return
  quote={...result,kind,meta,detail};$('Review').hidden=false;$('Review').innerHTML='<b>'+e(result.desc)+'</b><h2>'+e(detail)+'</h2><p>Maximum network fee '+fmt(result.max,18)+' test ETH'+(value?' · arbitration '+fmt(value,18)+' test ETH':'')+'</p><p>Confirm in Privy; no money is moved until you sign.</p><button id=bcSign>Continue with PIN</button><button class=secondary id=bcCancel>Cancel</button>'
  $('Sign').onclick=()=>{const q=quote;if(working||!q)return;askPin('pay',()=>{if(alive()&&q===quote)run(async()=>{if(navigator.locks)await navigator.locks.request(key,{ifAvailable:true},async l=>{if(!l)throw Error('Another booking action pending');await submit(q)});else await submit(q)})})}
  $('Cancel').onclick=()=>{quote=null;$('Review').hidden=true;status('Cancelled; nothing submitted.')}
  $('Review').scrollIntoView({block:'nearest'});status('Review pending')
 }
 async function fundReview(meta){
  const amount=BigInt(meta.units),date=meta.quick?await current(p)+120n:BigInt(meta.date)
  const detail=fmt(amount)+' test USDC · Nina · '+new Date(Number(date)*1000).toLocaleString()
  await review('create',c.address,S.create+K.word(amount)+K.word(date)+K.word(meta.quick?1:0),0n,{...meta,date:String(date)},detail)
 }
 async function submit(q){
  if(load())throw Error('Previous transaction unresolved.');await connect()
  const fresh=await estimate(q.tx.to,q.tx.data,q.value)
  if(fresh.used>BigInt(q.tx.gas)||fresh.base+BigInt(q.tx.maxPriorityFeePerGas)>BigInt(q.tx.maxFeePerGas)||fresh.balance<q.max+q.value){
   await review(q.kind,q.tx.to,q.tx.data,q.value,q.meta,q.detail);status('Network fee needs a new review.');return
  }
  const h=await rpc(p,'eth_sendTransaction',q.tx);if(!K.hash(h))throw Error('Unknown submission response; check wallet activity.')
  const entry={hash:h,kind:q.kind,to:q.tx.to,meta:q.meta};save(entry);quote=null;if(alive())$('Review').hidden=true;txLink(h);await receipt(entry)
 }
 async function receipt(entry){
  status('Pending · checking receipt');txLink(entry.hash);let r
  for(let k=0;k<20&&alive();k++){r=await rpc(p,'eth_getTransactionReceipt',entry.hash);if(r)break;await new Promise(ok=>setTimeout(ok,1500))}
  if(!alive())return;if(!r){status('Still pending. Check receipt again; do not resend.');return}
  if(lower(r.from)!==lower(me)||lower(r.to)!==lower(entry.to)||lower(r.transactionHash)!==lower(entry.hash))throw Error('Receipt did not match reviewed action.')
  if(r.status==='0x0'){save(null);throw Error('Transaction reverted. Nothing confirmed.')}
  if(r.status!=='0x1')throw Error('Unverified receipt.')
  if(entry.kind==='approve'){
   if(await allowance(p,c,me)<BigInt(entry.meta.units))throw Error('USDC approval not verified.')
   save(null);await fundReview(entry.meta);status('Approval confirmed. Review and fund booking as next step.')
  }else if(entry.kind==='create'){
   const logs=r.logs.filter(l=>lower(l.address)===lower(c.address)&&lower(l.topics?.[0])===topic&&lower(l.topics?.[2])==='0x'+K.aw(me)&&lower(l.topics?.[3])==='0x'+K.aw(peer))
   if(logs.length!==1)throw Error('Booking event not confirmed; check Arbiscan.')
   const id=BigInt(logs[0].topics[1]),w=chunks(logs[0].data)
   if(w.length!==3||BigInt('0x'+w[0])!==BigInt(entry.meta.units)||BigInt('0x'+w[1])!==BigInt(entry.meta.date)||BigInt('0x'+w[2])!==(entry.meta.quick?1n:0n))throw Error('Booking receipt does not match payment.')
   const b=await read(p,c,id);if(b.amount!==BigInt(entry.meta.units)||b.date!==BigInt(entry.meta.date))throw Error('Booking state not confirmed.')
   save(null);status('Confirmed live booking #'+id)
  }else{const b=await read(p,c,entry.meta.id);if(b.state!==2n&&b.state!==3n)throw Error('Dispute outcome not confirmed from contract.');save(null);status('Kleros challenge confirmed. Review the booking dispute ID.')}
  await refresh()
 }
 if(i===0){
  $('Date').value=new Date(Date.now()+3600000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)
  $('Create').onclick=()=>run(async()=>{
   await connect();const raw=$('Amount').value.trim();if(!/^(?:0|[1-9]\d{0,2})(?:\.\d{1,6})?$/.test(raw))throw Error('Enter up to 100 USDC.')
   const [whole,frac='']=raw.split('.'),amount=BigInt(whole)*1000000n+BigInt(frac.padEnd(6,'0')||0);if(amount<1n||amount>K.MAX)throw Error('Enter up to 100 USDC.')
   const quick=false,date=Math.floor(new Date($('Date').value).getTime()/1000);if(!quick&&!Number.isSafeInteger(date))throw Error('Enter a valid booking date.')
   const meta={units:String(amount),quick,date:quick?'0':String(date)}
   if(!quick&&(BigInt(meta.date)<await current(p)+10n||BigInt(meta.date)>await current(p)+31536000n))throw Error('Choose a future date within one year.')
   if(await allowance(p,c,me)<amount)await review('approve',TOKEN,'0x095ea7b3'+K.aw(c.address)+K.word(amount),0n,meta,fmt(amount)+' USDC approval only')
   else await fundReview(meta)
  })
 }
 $('List').onclick=event=>{const b=event.target.closest('button[data-act]');if(!b)return;run(async()=>{
  const {act,id}=b.dataset;await connect()
  if(act==='challenge'){
   const value=await fee(p,c);await review('challenge',c.address,S.challenge+K.word(id),value,{id},'Booking #'+id+' · Dispute fee')
  }else{await api('/api/bookings-chain/outcome',{id,outcome:act});status('Outcome queued, waiting for keeper broadcast.');await refresh()}
 })}
 $('Receipt').onclick=()=>run(async()=>{await connect();const item=load();if(item)await receipt(item);else status('No pending booking action.')})
 $('Refresh').onclick=()=>refresh()
 run(async()=>{await connect();await refresh();status('Verified deployed contract · testnet only')})
 const timer=setInterval(()=>{if(!alive())clearInterval(timer);else if(!working)refresh()},5000)
}
})()
