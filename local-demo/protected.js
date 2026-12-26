'use strict';
(()=>{
const K=TeloKleros,lower=x=>String(x).toLowerCase(),fmt=(n,d=6)=>{const s=BigInt(n).toString().padStart(d+1,'0');return s.slice(0,-d)+'.'+s.slice(-d).replace(/0+$/,'').padEnd(d===6?2:1,'0')},safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const statuses=['Funds held','Waiting for buyer’s response','Waiting for provider’s response','Waiting for buyer arbitration fee','Waiting for provider arbitration fee','Dispute in Kleros Court','Resolved']
const rpc=(p,method,...params)=>p.request({method,params})
window.protectedCard=()=>'<section class="protected-card"><div class=row><b>Protected Pay</b><span class="tag">Kleros · Testnet</span></div><p>Keep payment protected until the service is delivered. Optional for bookings and deposits.</p><button class=secondary onclick="openProtected()">Protected payments ›</button></section>'
window.openProtected=async()=>{
 if(!verified14||person14>1)return
 if(!onChain){onChain=true;home();return}
 select(1)
 const i=person14,me=teloSettings.users[i],peer=teloSettings.users[1-i],name=travelers[1-i][0],active=teloPrivy.active()
 a.innerHTML='<button class=pback onclick="wallet()">← Wallet</button><h2>Protected Pay</h2><section><div class=row><b>Pay with peace of mind</b><small>Kleros V2 devnet</small></div><p>USDC is held by the escrow contract rather than immediately sent to '+safe(name)+'. Release after delivery, or agree a refund. Disputes may require both parties to pay arbitration fees in test ETH.</p><small>Arbitrum Sepolia · No real funds · Court 1, not Commerce Court.</small></section>'
 if(!active||lower(active.address)!==lower(me)){a.innerHTML+='<section><p>Connect the matching Privy test wallet first.</p><button onclick="wallet()">Connect wallet</button></section>';return}
 const root=document.createElement('div');root.id='protectedRoot';a.append(root)
 root.innerHTML='<section><h2>New protected payment</h2><div class=row><span>Provider</span><b>'+safe(name)+'</b></div><p class=address>'+safe(peer)+'</p><label>Amount (test USDC)<input id=escAmount inputmode=decimal value="2.00" maxlength=12></label><label>Release deadline (hours)<select id=escHours><option value="2">2 hours</option><option value="6">6 hours</option><option value="24">24 hours</option></select></label><label>Agreed terms IPFS URI (optional test only)<input id=escUri placeholder="ipfs://…"></label><small>Agree on terms with the provider first. Without an IPFS terms file, a fixed test booking is used; it is not court-ready evidence. After the deadline, the provider can claim the funds unless settlement or arbitration was started.</small><button id=escPrepare>Review protection</button></section><section><h2>Existing protected payments</h2><label>Escrow ID<input id=escId inputmode=numeric placeholder="Enter escrow ID"></label><button class=secondary id=escRead>View protected payment</button><div id=escRecent></div><div id=escDetails></div></section><section id=escReview hidden></section><p role=status id=escStatus>Checking wallet…</p><div id=escTx></div>'
 const $=id=>root.querySelector('#esc'+id),status=v=>$('Status').textContent=v,key='telo:escrow:'+lower(me),pendingKey=key+':pending'
 let p,working=false,quote=null,plan=null,shown=null
 const alive=()=>root.isConnected&&verified14&&person14===i&&onChain&&lower(teloPrivy.active()?.address)===lower(me)
 const guard=()=>{if(!alive())throw Error('Wallet or page changed. Reopen Protected Pay.')}
 const load=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
 const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
 const recent=()=>load(key,[]).filter(x=>/^\d+$/.test(x)).slice(0,30)
 function record(id){save(key,[...new Set([String(id),...recent()])].slice(0,30));renderRecent()}
 function renderRecent(){const out=$('Recent');out.replaceChildren();recent().forEach(id=>{const b=document.createElement('button');b.className='secondary';b.textContent='Protected payment #'+id;b.onclick=()=>run(async()=>{$('Id').value=id;await display(BigInt(id))});out.append(b)})}
 const txLink=h=>{if(!K.hash(h))return;const link=document.createElement('a');link.href='https://sepolia.arbiscan.io/tx/'+h;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View transaction on Arbiscan';$('Tx').replaceChildren(link)}
 function lock(v){working=v;for(const b of root.querySelectorAll('button,input,select'))b.disabled=v}
 async function run(fn){if(working||!alive())return;lock(true);try{await fn()}catch(e){if(alive())status(e.message||'Action unavailable. Try again.')}finally{if(alive())lock(false)}}
 async function connected(){guard();p=await teloPrivy.provider(i,true);if(await rpc(p,'eth_chainId')!==K.CHAIN)throw Error('Switch to Arbitrum Sepolia in Wallet first');if(lower((await rpc(p,'eth_accounts'))[0])!==lower(me))throw Error('Wrong wallet');await K.verifyDeployment(p);guard()}
 function units(raw){if(!/^(0|[1-9]\d{0,2})(\.\d{1,6})?$/.test(raw))throw Error('Enter a positive test USDC amount, up to six decimals.');const [w,f='']=raw.split('.');const n=BigInt(w+f.padEnd(6,'0'));if(n<=0n||n>K.MAX)throw Error('Use 0–100 test USDC for this demo.');return n}
 async function estimate(to,data,value){
  const tx={from:me,to,data,value:K.hex(value),chainId:K.CHAIN}
  // Simulate every independent call before it can be reviewed.
  const desc=await K.validate(p,tx,me,peer)
  await rpc(p,'eth_call',{from:me,to,data,value:tx.value},'latest')
  const [used,price,block,balance]=await Promise.all([rpc(p,'eth_estimateGas',tx).then(BigInt),rpc(p,'eth_gasPrice').then(BigInt),rpc(p,'eth_getBlockByNumber','latest',false),rpc(p,'eth_getBalance',me,'latest').then(BigInt)])
  const base=BigInt(block.baseFeePerGas||price),tip=price>base?price-base:price/5n,limit=(used*13n+9n)/10n,cap=2n*(price>base?price:base)+tip
  if(used<=0n||price<=0n||balance<limit*cap+value)throw Error('Insufficient test ETH for fee and network maximum.')
  return {desc,used,price,base,balance,max:cap*limit,value,tx:{...tx,gas:K.hex(limit),maxFeePerGas:K.hex(cap),maxPriorityFeePerGas:K.hex(tip)}}
 }
 async function review(kind,to,data,value,meta={},detail=''){
  if(load(pendingKey,null))throw Error('A previously submitted action still needs a receipt. Refresh it first.')
  const q=await estimate(to,data,value);guard();quote={...q,kind,meta,detail}
  $('Review').hidden=false;$('Review').innerHTML='<b class=routeName>'+safe(q.desc)+'</b><h2 class=money>'+safe(detail)+'</h2><p>Maximum network fee: '+fmt(q.max,18)+' test ETH'+(value?' · Arbitration fee '+fmt(value,18)+' test ETH':'')+'</p><small>Review the amount and destination again in Privy. Only you can sign.</small><button id=escSign>Continue with PIN</button><button class=secondary id=escCancel>Cancel</button>'
  $('Sign').onclick=()=>{if(working||!quote)return;const approved=quote;askPin('pay',()=>{if(alive()&&quote===approved)run(async()=>{if(navigator.locks)await navigator.locks.request(key,{ifAvailable:true},async l=>{if(!l)throw Error('Another Protected Pay action is in progress');await submit(approved)});else await submit(approved)})})}
  $('Cancel').onclick=()=>{quote=null;$('Review').hidden=true;status('Cancelled · Nothing submitted')}
  $('Review').scrollIntoView({block:'nearest'});status('Review · No transaction submitted')
 }
 async function submit(q){
  if(load(pendingKey,null))throw Error('A pending action must be checked before retrying')
  await connected();const fresh=await estimate(q.tx.to,q.tx.data,q.value)
  if(fresh.used>BigInt(q.tx.gas)||fresh.base+BigInt(q.tx.maxPriorityFeePerGas)>BigInt(q.tx.maxFeePerGas)||fresh.balance<q.max+q.value){await review(q.kind,q.tx.to,q.tx.data,q.value,q.meta,q.detail);status('Network fee changed. Review the new maximum.');return}
  guard();status('Awaiting your Privy confirmation…')
  const h=await rpc(p,'eth_sendTransaction',q.tx)
  if(!K.hash(h))throw Error('Unknown submission response. Check Privy before trying again.')
  const entry={hash:h,kind:q.kind,to:q.tx.to,meta:q.meta}
  save(pendingKey,entry);quote=null;$('Review').hidden=true;txLink(h)
  await checkReceipt(entry)
 }
 async function checkReceipt(entry){
  status('Pending · Checking confirmed receipt')
  let r;for(let n=0;n<20&&alive();n++){r=await rpc(p,'eth_getTransactionReceipt',entry.hash);if(r)break;await new Promise(ok=>setTimeout(ok,1500))}
  guard()
  if(!r){status('Still pending. Do not resubmit; refresh receipt.');return}
  if(lower(r.transactionHash)!==lower(entry.hash)||lower(r.from)!==lower(me)||lower(r.to)!==lower(entry.to))throw Error('Receipt does not match this action. Check Arbiscan.')
  if(r.status==='0x0'){save(pendingKey,null);throw Error('Transaction reverted. No confirmed escrow action.')}
  if(r.status!=='0x1')throw Error('Unknown receipt status. Check Arbiscan.')
  if(entry.kind==='create'){
   const id=K.receiptId(r,me,peer,BigInt(entry.meta.units),BigInt(entry.meta.deadline));const t=await K.read(p,id,me,peer);if(t.deadline!==BigInt(entry.meta.deadline))throw Error('Escrow state does not match receipt')
   save(pendingKey,null);record(id);$('Id').value=String(id);await display(id);status('Protected payment funded · ID #'+id+' · Share this ID with '+name)
  }else if(entry.kind==='approve'){
   save(pendingKey,null);const allowance=BigInt(await K.call(p,K.USDC,K.encode.allowance(me)))
   if(allowance<BigInt(entry.meta.units))throw Error('Approval did not grant expected allowance.')
   status('USDC approved. Review and fund the escrow as the second step.');plan=entry.meta
   await fundReview(plan)
  }else{
   save(pendingKey,null);await display(BigInt(entry.meta.id));status('Confirmed · Escrow state refreshed')
  }
 }
 async function fundReview(meta){const amount=BigInt(meta.units),deadline=BigInt(meta.deadline);await review('create',K.ESCROW,K.encode.create(amount,deadline,meta.uri,me,peer),0n,meta,fmt(amount)+' test USDC · Fund escrow')}
 async function create(){
  await connected()
  const amount=units($('Amount').value.trim()),uri=$('Uri').value.trim()||K.demoURI
  if(uri!==K.demoURI&&!K.validURI(uri))throw Error('Use a content-addressed IPFS URI, or leave blank for test-only terms.')
  const {now}=await K.timing(p),deadline=now+BigInt($('Hours').value)*3600n
  const balance=BigInt(await K.call(p,K.USDC,K.encode.balance(me)));if(balance<amount)throw Error('Insufficient test USDC.')
  plan={units:String(amount),deadline:String(deadline),uri}
  const allowance=BigInt(await K.call(p,K.USDC,K.encode.allowance(me)))
  if(allowance<amount){await review('approve',K.USDC,K.encode.approve(amount),0n,plan,fmt(amount)+' test USDC · Approval only')}
  else await fundReview(plan)
 }
 async function display(id){
  const t=await K.read(p,id,me,peer),c=await K.timing(p),buyer=t.buyer===lower(me),st=t.status,elapsed=c.now-t.lastFeePaymentTime
  guard();record(id);shown=id
  const d=$('Details');d.innerHTML='<div class=ledger><h2>#'+id+' · '+safe(statuses[st])+'</h2><div class=row><b>Held balance</b><b>'+fmt(t.amount)+' USDC</b></div><p>You are the '+(buyer?'buyer':'provider')+' · Other party '+safe(name)+'</p><small>Deadline: '+safe(new Date(Number(t.deadline)*1000).toLocaleString())+'</small>'+(st===5?'<p>On-chain dispute ID: '+t.disputeID+'</p><a href="https://v2-testnet.kleros.builders/" target="_blank" rel="noopener noreferrer">Open Kleros Court</a>':'')+'</div>'
  function action(label,kind,n,feeAction=false,detail=label){
   const b=document.createElement('button');b.className='secondary';b.textContent=label;b.onclick=()=>run(async()=>{
    await connected();const current=await K.read(p,id,me,peer);const value=feeAction?await K.fee(p,current,me):0n
    await review(kind,K.ESCROW,K.encode.action(kind,id,n),value,{id:String(id)},detail+(feeAction?' · '+fmt(value,18)+' test ETH':''))
   });d.append(b)
  }
  if(st===0&&t.amount){
   if(buyer)action('Confirm delivery & release','pay',t.amount,false,fmt(t.amount)+' test USDC to '+name)
   else action('Refund buyer','refund',t.amount,false,fmt(t.amount)+' test USDC back to '+name)
   if(c.now>=t.deadline)action('Release after deadline','execute',undefined,false,fmt(t.amount)+' test USDC to provider')
  }
  if((st===0&&c.now<t.deadline)||(buyer&&st===1)||(!buyer&&st===2)){
   action(buyer?'Request full refund':'Propose full payment','propose',buyer?0n:t.amount,false,buyer?'Propose 100% refund to buyer':'Propose 100% payment to provider')
  }
  if((buyer&&st===1)||(!buyer&&st===2)){
   const sellerAmount=buyer?t.settlementSeller:t.settlementBuyer
   action('Accept proposed settlement','accept',undefined,false,fmt(t.amount-sellerAmount)+' USDC to buyer · '+fmt(sellerAmount)+' USDC to provider')
  }
  if((buyer&&[1,2,3].includes(st)&&!(st===2&&elapsed<c.settlement))||(!buyer&&[1,2,4].includes(st)&&!(st===1&&elapsed<c.settlement)))action('Review arbitration fee',buyer?'feeBuyer':'feeSeller',undefined,true)
  if((buyer&&st===2||!buyer&&st===1)&&elapsed<c.settlement){const small=document.createElement('p');small.textContent='Other party has '+(c.settlement-elapsed)+' seconds to respond before you can escalate. Refresh later.';d.append(small)}
  if(elapsed>=c.timeout&&((buyer&&st===4)||(!buyer&&st===3)))action('Resolve missed fee deadline',buyer?'timeoutBuyer':'timeoutSeller')
  if(st===6)d.insertAdjacentHTML('beforeend','<p>Resolved on-chain. Check wallet activity for the actual release or refund transfer.</p>')
 }
 $('Prepare').onclick=()=>run(create)
 $('Read').onclick=()=>run(async()=>{await connected();if(!/^\d{1,30}$/.test($('Id').value))throw Error('Enter the escrow ID shared by the other account.');await display(BigInt($('Id').value));status('Escrow confirmed from contract')})
 const refresh=document.createElement('button');refresh.className='secondary';refresh.textContent='Refresh pending receipt';refresh.onclick=()=>run(async()=>{await connected();const entry=load(pendingKey,null);if(!entry){status('No pending action');return}txLink(entry.hash);await checkReceipt(entry)});root.append(refresh)
 renderRecent()
 await run(async()=>{await connected();const pending=load(pendingKey,null);if(pending){txLink(pending.hash);status('Pending action found. Refresh the receipt before submitting another.')}else status('Connected · Protected Pay on Arbitrum Sepolia')})
}
})()
