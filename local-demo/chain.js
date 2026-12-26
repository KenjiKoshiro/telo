'use strict';
(()=>{
const chain='0x66eee', usdc='0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
 users=teloSettings.users,
 event='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
const lower=x=>String(x).toLowerCase(),word=x=>lower(x).slice(2).padStart(64,'0'),hex=x=>'0x'+x.toString(16)
const validHash=h=>/^0x[\da-f]{64}$/i.test(h)
const show=(v,d=6)=>{let s=v.toString().padStart(d+1,'0');return (s.slice(0,-d)+'.'+s.slice(-d)).replace(/0+$/,'').replace(/\.$/,'')}
const link=h=>validHash(h)?'<a target="_blank" rel="noopener noreferrer" href="https://sepolia.arbiscan.io/tx/'+h+'">'+h+'</a>':''
function match(log,from,to,units){
 return !log.removed&&lower(log.address)===lower(usdc)&&log.topics?.length===3&&
 lower(log.topics[0])===event&&lower(log.topics[1])==='0x'+word(from)&&lower(log.topics[2])==='0x'+word(to)&&
 validHash(log.data)&&BigInt(log.data)===units
}
let dispose=()=>{},submitting=false
const memory=new Map()
function get(k){try{return localStorage.getItem(k)}catch{return memory.get(k)}}
function set(k,v){memory.set(k,v);try{localStorage.setItem(k,v)}catch{}}

window.closeTestnet=()=>dispose()
window.openTestnet=(page)=>{
 if(person14>1||!verified14)return
 select(page==='home'?0:page==='activity'?3:1)
 const session=teloPrivy.state,active=teloPrivy.active(),expected=users[person14]
 const repaint=()=>{if(onChain&&verified14)openTestnet(page)}
 window.addEventListener('telo-auth',repaint)
 dispose=()=>{window.removeEventListener('telo-auth',repaint);dispose=()=>{}}
 if(!active||!expected||lower(active.address)!==lower(expected)||!users[1-person14]||users[0]===users[1]){
  const configured=!!teloSettings.appId
  const msg=!configured?'Add the public Privy App ID in privy.local.json and restart V18. See SETUP.txt.':
    !session.ready?'Starting Privy… If this persists, check the App ID, network and allowed origin.':
    !session.authenticated?'Sign in to your embedded wallet. The Telo demo login does not authorize transactions.':
    !active?'Waiting for your Privy Ethereum wallet. Check wallet creation settings if this persists.':
    !expected?'Setup only · Verify this public address in your Privy dashboard before assigning it locally.':
    lower(active.address)!==lower(expected)?'Wrong Privy account for this Telo profile. Sign out and use the matching account.':
    'Verify and configure two distinct embedded wallet addresses before using testnet mode.'
  a.innerHTML=`<div id=net><h2>${page==='home'?'':page==='activity'?'Activity':'My wallet'}</h2><section class="hero pass"><small>Arbitrum Sepolia · Test tokens</small><h1>— USDC</h1><small>Wallet not connected</small></section>
   ${page==='home'||page==='wallet'?quick():''}
   <section><b>Privy · ${travelers[person14][0]}</b><p role=status>${msg}</p>
   ${active?'<small>Signed-in public wallet</small><p class=address>'+active.address+'</p>':''}
   ${configured&&session.ready?'<button id=privyAction>'+(session.authenticated?'Sign out of Privy':'Sign in with Privy')+'</button>':''}
   </section>${modeButton()}</div>`
  const action=document.getElementById('privyAction')
  if(action)action.onclick=async()=>{try{if(session.authenticated)await teloPrivy.logout();else teloPrivy.login()}catch{a.querySelector('[role=status]').textContent='Privy unavailable. Please retry.'}}
  return
 }
 const main=page==='home'||page==='wallet',activityPage=page==='activity',send=page==='send',receive=page==='receive'
 const i=person14,me=users[i],other=users[1-i],name=travelers[1-i][0],key='telo:421614:'+me
 let mm,live=true,epoch=0,connected=false,quote,timer,working=false,waiting=false,stored
 try{stored=JSON.parse(get(key));if(!validHash(stored?.hash)||!/^\d{1,30}$/.test(stored.units))stored=null}catch{}
 const save=v=>{stored=v;try{set(key,JSON.stringify(v))}catch{}}
 const rejected=key+':rejected'
 const rejection=()=>get(rejected)==='yes'?'<p>Rejected in Privy · No transaction submitted</p>':''
 const actions=main?quick()+protectedCard():''
 a.innerHTML=`<div id="net">
 ${main||activityPage?'':'<button class=pback onclick="home()">← Home</button>'}
 <h2>${{home:'',wallet:'My wallet',activity:'Activity',send:'Send to Telo. account',receive:'Receive test USDC'}[page]}</h2>
 <section class="hero pass" ${activityPage||receive?'hidden':''}><svg class="art" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="metal" x2="25%" y2="100%"><stop offset="0.0" stop-color="#171910"/><stop offset="0.125" stop-color="#ffffff"/><stop offset="0.25" stop-color="#949691"/><stop offset="0.375" stop-color="#161a11"/><stop offset="0.5" stop-color="#eaffab"/><stop offset="0.625" stop-color="#ffffff"/><stop offset="0.75" stop-color="#151615"/><stop offset="0.875" stop-color="#454943"/><stop offset="1.0" stop-color="#ffffff"/></linearGradient></defs><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-62 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-48 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-34 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-20 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-6 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(8 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(22 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(36 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(50 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(64 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(78 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><path fill="white" d="M240 12Q242 34 261 36Q242 37 240 60Q238 37 219 36Q238 34 240 12M266 126Q267 140 281 141Q267 142 266 156Q265 142 251 141Q265 140 266 126"/></svg><small>Arbitrum Sepolia · Test tokens</small>
 <h1><span id=amountNet>—</span> <span class=unit>USDC</span></h1>${main?'<div class=market></div>':''}<small id=gasNet>Test ETH required for gas</small></section>
 ${actions}
 ${main?'<button id=liveRateCard type=button class="rate db-rate">Travel rates</button>':''}
 ${receive?'<section class=deposit><b>'+travelers[i][0]+' · Arbitrum Sepolia</b><p>Only send Circle test USDC on chain 421614. This QR contains the public address and network, with no amount or payment request.</p>'+window.teloQR(me)+'<p class=address>'+me+'</p><button id=copyNet>Copy address</button><small>Check the network and address before sending. Use the text address if your wallet cannot read this QR.</small></section>':''}
 <section class=netState><p id=statusNet role=status>Checking Privy…</p><div id=txNet></div>
 <button id=connectNet hidden>Retry connection</button><button id=switchNet hidden>Switch to Arbitrum Sepolia</button>
 <details ${page==='wallet'?'open':''}><summary>Privy · ${travelers[i][0]}</summary>
 <p class=address>${me}</p><small>Expected address · Test tokens only</small>
 <button id=disconnectNet class=secondary hidden>Sign out of Privy</button></details></section>
 <div id=insideNet hidden>
 <section ${send?'':'hidden'}><b>Send to ${name}</b><p>${travelers[1-i][1]}</p><p class=address>${other}</p><small id=peerNet></small>
 <label>Test USDC<input id=unitsNet inputmode=decimal placeholder="1.00" maxlength=22></label>
 <button id=reviewNet>Review test transfer</button><div id=quoteNet hidden><p class=routeName>To ${name} · Arbitrum Sepolia</p><h2 class=money id=reviewSumNet></h2><p id=estimateNet></p>
 <button id=signNet>Continue with PIN</button><button id=cancelNet class=secondary>Cancel</button></div>
 <p role=alert id=errorNet></p></section>
 <button id=refreshNet class=secondary>Refresh balances & history</button>
 <div ${main||activityPage?'':'hidden'}>${main?'<div class=recent><h2>Recent activity</h2><button onclick="activity()">View all ›</button></div>':''}
 <section><small>Test USDC · Last 2,000 blocks and known receipts. Up to 100 transfers.</small><div id=listNet>Checking transfers…</div></section></div>
 </div>
 ${send?protectedCard()+'<button class=secondary onclick="partnerInfo(1)">Local and external payment options</button>':''}
 ${page==='wallet'?'<details><summary>Circle test USDC contract</summary><p class=address>'+usdc+'</p></details><p>Coinbase and payment partners are simulated in database mode only.</p>':''}
 ${main?modeButton():''}</div>`
 if(receive)document.getElementById('copyNet').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(me);b.textContent='Address copied'}catch{b.textContent='Select the address above to copy'}}
 const updateMarket=marketView.mount(a.querySelector(".market"),document.getElementById("liveRateCard"),page)
 const el=id=>document.getElementById(id+'Net'),put=(id,v)=>el(id).textContent=v
 const button=(id,fn)=>el(id).onclick=()=>run(fn)
 const status=s=>{put('status',s);if(send&&/Pending|Confirmed|Failed|Unverified|Rejected|Awaiting your/.test(s))el('status').scrollIntoView({block:'center'})}
 const check=t=>{if(!live||t!==epoch)throw Error('Wallet changed')}
 const request=async(t,method,...params)=>{
  check(t)
  const promise=mm.request({method,params})
  let timeout
  try{
   const result=await (/^eth_(requestAccounts|sendTransaction)$|wallet_switchEthereumChain/.test(method)?promise:Promise.race([promise,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('RPC timed out')),15000)})]))
   check(t);return result
  }finally{clearTimeout(timeout)}
 }
 function resetQuote(){quote=null;el('quote').hidden=true;el('review').hidden=false;el('units').disabled=false;put('error','')}
 function controls(){
  for(const b of a.querySelectorAll('#net button[id$=Net]:not(#copyNet)'))b.disabled=working
  el('review').disabled=working||waiting||submitting
  el('units').disabled=working||!!quote||waiting
 }
 function invalidate(message){
  if(!live)return
  epoch++;connected=false;clearTimeout(timer);resetQuote()
  el('inside').hidden=el('switch').hidden=true;el('connect').hidden=false
  updateMarket(null);put('amount','—');put('gas','Test ETH required for gas');status(message);controls()
 }
 function changed(){if(connected)invalidate('Account or network changed. Reconnect to verify.')}
 function lost(){invalidate('Wallet disconnected. Reconnect to continue.')}
 function detach(){for(const [type,fn] of [['accountsChanged',changed],['chainChanged',changed],['disconnect',lost]])mm?.removeListener?.(type,fn)}
 dispose=()=>{window.removeEventListener('telo-auth',repaint);live=false;clearTimeout(timer);detach();dispose=()=>{}}
 async function run(fn){
  if(working||!live)return
  working=true;controls();put('error','')
  const t=epoch
  try{await fn(t)}catch(e){
   if(live&&t===epoch){
    if((e.code===4001||/reject|cancel|declin/i.test(e.message))&&quote){set(rejected,'yes');resetQuote()}
    if(!connected&&!mm)el('connect').hidden=false
    const msg=e.code===4001||/reject|cancel|declin/i.test(e.message)?'Rejected in Privy.':e.message||'RPC unavailable. Try again.'
    if(!connected)el('connect').hidden=false
    if(connected&&!waiting&&send){put('error',msg);el('error').scrollIntoView({block:'nearest'})}
    status(waiting?'Receipt unavailable · Check Arbiscan before retrying. '+msg:msg)
   }
  }finally{working=false;if(live)controls()}
 }
 async function guard(t){
  const id=await request(t,'eth_chainId')
  if(lower(id)!==chain){invalidate('Wrong chain. Only Arbitrum Sepolia is supported.');el('switch').hidden=false;throw Error('Wrong chain')}
  const accounts=await request(t,'eth_accounts')
  if(lower(accounts[0])!==lower(me)){invalidate('Wrong wallet. Select '+travelers[i][0]+' in Privy, then reconnect.');throw Error('Account mismatch')}
 }
 const call=(t,data)=>request(t,'eth_call',{to:usdc,data},'latest').then(BigInt)
 async function balances(t){
  await guard(t)
  const [own,peer,gas,d]=await Promise.all([call(t,'0x70a08231'+word(me)),call(t,'0x70a08231'+word(other)),request(t,'eth_getBalance',me,'latest').then(BigInt),call(t,'0x313ce567')])
  check(t);await guard(t);if(d!==6n)throw Error('Unexpected token precision. Transfer disabled.')
  updateMarket(own);const full=show(own).split('.')
  const formatted=BigInt(full[0]).toLocaleString('en-US')+'.'+(full[1]||'').padEnd(2,'0')
  put('amount',formatted)
  const card=el('amount').closest('.pass')
  card.classList.toggle('largeSum',formatted.length>10)
  el('amount').style.fontSize=formatted.length>10?'clamp(14px,'+(135/formatted.length)+'cqw,26px)':''
  put('peer',name+' · '+show(peer)+' test USDC')
  el('gas').title=show(gas,18)+' test ETH';put('gas',(gas>0n&&gas<1000000000000n?'<0.000001':show(gas/1000000000000n,6))+' test ETH'+(gas===0n?' · Get test ETH before sending':' available for gas'))
  return {own,gas}
 }
 async function history(t){
  const rows=new Map()
  let limited=false
  function add(log){
   if(!validHash(log.data)||!validHash(log.transactionHash)||!/^0x[0-9a-f]+$/i.test(log.logIndex||"0x0"))return
   if(!/^0x0{24}[a-f0-9]{40}$/i.test(log.topics?.[1])||!/^0x0{24}[a-f0-9]{40}$/i.test(log.topics?.[2]))return
   const from='0x'+log.topics[1].slice(-40),to='0x'+log.topics[2].slice(-40)
   const units=BigInt(log.data),out=match(log,me,to,units)
   if(!out&&!match(log,from,me,units))return
   const party=out?to:from,who=lower(party)===lower(other)?name:lower(party)===TeloKleros.ESCROW?'Kleros Protected Pay escrow':party.slice(0,6)+'…'+party.slice(-4)
   if(stored&&lower(log.transactionHash)===lower(stored.hash)&&(!out||lower(to)!==lower(other)||units!==BigInt(stored.units)))return
   const h=lower(log.transactionHash),block=Number(log.blockNumber||0)
   rows.set(h+':'+(log.logIndex||'0x0'),{block,html:'<div class=historyRow><b class="'+(out?'debit':'credit')+'">'+(out?'−':'+')+show(units)+' test USDC</b><br>'+(out?'To ':'From ')+who+' · Confirmed<small>'+(block?' · Block '+block:'')+'</small>'+link(h)+'</div>'})
  }
  const hashes=new Set([stored?.hash,...(get(key+':recent')||'').split(',')].filter(validHash))
  await Promise.all([...hashes].slice(0,8).map(async hash=>{
   try{const r=await request(t,'eth_getTransactionReceipt',hash)
    if(r?.status==='0x1'&&lower(r.transactionHash)===lower(hash))r.logs.forEach(add)
    else if(!r)limited=true
   }catch{limited=true}
  }))
  try{
   const end=BigInt(await request(t,'eth_blockNumber')),pair=users.map(u=>'0x'+word(u))
   const walletTopic='0x'+word(me)
   await Promise.all([[event,walletTopic],[event,null,walletTopic]].map(async topics=>{
    const logs=await request(t,'eth_getLogs',{address:usdc,fromBlock:hex(end>1999n?end-1999n:0n),toBlock:hex(end),topics})
    logs.forEach(add)
   }))
  }catch{limited=true}
  check(t);el('list').innerHTML=rejection()+[...rows.values()].sort((x,y)=>y.block-x.block).slice(0,main?3:100).map(r=>r.html).join('')+(limited?'<p>Some history unavailable.</p>':rows.size?'':'<p>No matching transfers found.</p>')
 }
 function poll(t){
  clearTimeout(timer)
  timer=setTimeout(()=>{if(live&&t===epoch&&waiting){if(working)poll(t);else run(refresh)}},6000)
 }
 async function refresh(t){
  resetQuote()
  if(waiting&&connected)poll(t)
  try{await balances(t)}catch(e){if(t===epoch&&live){updateMarket(null);put('amount','—');put('gas','Balance unavailable · Retry');el('connect').hidden=false;el('inside').hidden=true;connected=false;clearTimeout(timer)}throw e}
  connected=true;el('inside').hidden=false;el('connect').hidden=el('switch').hidden=true
  status('Connected · '+new Date().toLocaleTimeString()+' · Testnet')
  if(stored){
   el('tx').innerHTML=link(stored.hash)
   const r=await request(t,'eth_getTransactionReceipt',stored.hash)
   if(!r){waiting=true;status('Pending · Awaiting receipt');poll(t);await history(t);return}
   waiting=false;clearTimeout(timer)
   const ok=lower(r.transactionHash)===lower(stored.hash)&&lower(r.to)===lower(usdc)&&lower(r.from)===lower(me)&&r.logs.some(l=>match(l,me,other,BigInt(stored.units)))
   status(r.status==='0x0'?'Failed · Transaction reverted':r.status==='0x1'&&ok?'Confirmed · '+show(BigInt(stored.units))+' test USDC sent to '+name:'Unverified receipt · Check Arbiscan before retrying')
   if(r.status==='0x1'&&ok){
    if(!send)el('tx').innerHTML=''
    if(send)el('units').value=''
    await balances(t)
   }
  }
  if(main||activityPage)await history(t)
 }
 async function connect(t,automatic=false){
  detach();mm=await teloPrivy.provider(i);check(t)
  if(!mm)throw Error('Sign in to Privy to continue.')
  mm.on?.('accountsChanged',changed);mm.on?.('chainChanged',changed);mm.on?.('disconnect',lost)
  el('disconnect').hidden=false;status(automatic?'Checking existing connection…':'Check Privy for permission…')
  if(automatic){
   const accounts=await request(t,'eth_accounts')
   if(!accounts.length){invalidate('Connect to see testnet balances.');return}
  }
  await refresh(t)
 }
 button('connect',connect)
 button('switch',async t=>{await request(t,'wallet_switchEthereumChain',{chainId:chain});await refresh(t)})
 button('disconnect',async()=>{await teloPrivy.logout()})
 button('refresh',refresh)
 button('cancel',()=>{resetQuote();status('Cancelled · Nothing submitted')})
 waiting=!!stored
 async function estimate(t,units,checkMaximum=true){
  const {own,gas}=await balances(t)
  if(units>own)throw Error('Insufficient test USDC')
  if(!gas)throw Error('Get Arbitrum Sepolia test ETH for gas first.')
  const tx={from:me,to:usdc,data:'0xa9059cbb'+word(other)+word(hex(units)),value:'0x0',chainId:chain}
  const [used,price,block]=await Promise.all([request(t,'eth_estimateGas',tx).then(BigInt),request(t,'eth_gasPrice').then(BigInt),request(t,'eth_getBlockByNumber','latest',false)])
  const base=BigInt(block.baseFeePerGas||price),tip=price>base?price-base:price/5n,cap=2n*(price>base?price:base)+tip,limit=(used*13n+9n)/10n
  if(!used||!price)throw Error('Invalid gas estimate. Review again.')
  if(checkMaximum&&gas<cap*limit)throw Error('Insufficient test ETH for the gas limit.')
  return {units,used,price,base,gas,max:limit*cap,tx:{...tx,gas:hex(limit),maxFeePerGas:hex(cap),maxPriorityFeePerGas:hex(tip)}}
 }
 function review(q){
  put('reviewSum',show(q.units)+' test USDC');quote=q;el('review').hidden=true;el('quote').hidden=false
  put('estimate','Send '+show(q.units)+' test USDC to '+other+' on Arbitrum Sepolia. Estimated gas '+q.used+' units · ≈ '+show(q.used*q.price,18)+' test ETH. Maximum '+show(q.max,18)+' test ETH.')
 }
 button('review',async t=>{
  const raw=el('units').value
  if(!/^(0|[1-9]\d{0,14})(\.\d{1,6})?$/.test(raw))throw Error('Use up to six decimal places.')
  const [whole,f='']=raw.split('.'),units=BigInt(whole+f.padEnd(6,'0'))
  if(!units)throw Error('Enter a positive amount.')
  review(await estimate(t,units));el('quote').scrollIntoView({block:'nearest'});status('Review · No transaction sent yet')
 })
 async function submit(t){
  if(!connected||!quote||waiting)return
  const approved=quote
  const fresh=await estimate(t,approved.units,false)
  // A fee quote is a ceiling, not a promise that the next estimate is identical.
  // Keep the exact user-approved transaction unless it cannot cover the refreshed requirements.
  const approvedLimit=BigInt(approved.tx.gas),approvedCap=BigInt(approved.tx.maxFeePerGas),approvedTip=BigInt(approved.tx.maxPriorityFeePerGas)
  if(fresh.used>approvedLimit||fresh.base+approvedTip>approvedCap||fresh.gas<approved.max){
   if(fresh.gas<fresh.max)throw Error('Insufficient test ETH for the refreshed gas maximum.')
   review(fresh);status('Network gas needs a new maximum. Review again.');return
  }
  const q=approved
  await guard(t);check(t)
  status('Awaiting your Privy confirmation…')
  if(submitting)return
  const latest=JSON.parse(get(key)||'null')
  if(latest?.hash!==stored?.hash)throw Error('Another transaction was recorded. Reopen Wallet.')
  submitting=true
  const stage=document.querySelector('main')
  stage.inert=true
  let hash
  try{hash=await mm.request({method:'eth_sendTransaction',params:[q.tx]})}
  finally{submitting=false;stage.inert=false}
  if(!validHash(hash))throw Error('Unknown response. Check Privy before retrying.')
  set(rejected,'');set(key+':recent',[...new Set([hash,...(get(key+':recent')||'').split(',')])].filter(validHash).slice(0,6).join(','))
  save({hash,units:String(q.units)});waiting=true
  check(t);resetQuote();el('tx').innerHTML=link(hash);status('Pending · Awaiting receipt');await refresh(t)
 }
 el('sign').onclick=()=>{
  if(!quote||!connected||working||waiting||submitting)return
  const approval=quote
  askPin('pay',()=>{if(live&&connected&&quote===approval)run(t=>navigator.locks?navigator.locks.request(key,{ifAvailable:true},lock=>{if(!lock)throw Error('Another transfer is in progress');return submit(t)}):submit(t))})
 }
 run(t=>connect(t,true))
 const tick=setInterval(()=>{
  if(!live||document.hidden||working||waiting||quote||!connected||send)return
  run(refresh)
 },30000)
 const before=dispose
 dispose=()=>{clearInterval(tick);before()}
}
})()
