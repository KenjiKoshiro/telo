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

window.mountPrivyProfile=()=>{
 const root=document.getElementById('privyProfile')
 if(!root||!verified14||person14>1)return
 const i=person14,state=teloPrivy.state,active=teloPrivy.active(),expected=users[i]
 const matched=!!active&&!!expected&&lower(active.address)===lower(expected)
 const status=!teloSettings.appId?'Not configured':!state.ready?'Starting wallet…':!state.authenticated?'Not connected':!active?'Waiting for embedded wallet':matched?'Connected':'Wrong wallet for this profile'
 root.replaceChildren()
 const title=document.createElement('b');title.textContent='Privy wallet';root.append(title)
 const p=document.createElement('p');p.setAttribute('role','status');p.textContent=status;root.append(p)
 if(active){const address=document.createElement('p');address.className='address';address.textContent=active.address;root.append(address)}
 const info=document.createElement('small');info.textContent=matched?'Arbitrum Sepolia · Test USDC only':!teloSettings.appId?'Configure the public App ID in privy.local.json.':state.authenticated&&!matched?'Use the wallet assigned to this Telo demo account.':'Connect the matching testnet wallet.';root.append(info)
 if(teloSettings.appId&&state.ready){
  const b=document.createElement('button');b.className='secondary';b.textContent=state.authenticated?'Sign out of Privy':'Sign in with Privy'
  b.onclick=async()=>{if(!root.isConnected||person14!==i)return;b.disabled=true;try{if(state.authenticated)await teloPrivy.logout();else teloPrivy.login()}catch{p.textContent='Wallet connection unavailable. Please retry.'}finally{if(root.isConnected)b.disabled=false}};root.append(b)
 }
 if(matched){
  const b=document.createElement('button');b.className='secondary';b.textContent='Switch to Arbitrum Sepolia';b.onclick=async()=>{b.disabled=true;try{const q=await teloPrivy.provider(i);await q.request({method:'wallet_switchEthereumChain',params:[{chainId:chain}]});if(root.isConnected)p.textContent='Connected · Arbitrum Sepolia'}catch{if(root.isConnected)p.textContent='Could not switch network. Retry.'}finally{b.disabled=false}};root.append(b)
 }
}
window.addEventListener('telo-auth',()=>{if(document.getElementById('privyProfile'))window.mountPrivyProfile()})
window.closeTestnet=()=>dispose()
window.openTestnet=(page)=>{
 if(!verified14)return
 if(person14>1){select(page==='home'?0:page==='activity'?3:1);a.innerHTML='<h2>Wallet setup pending</h2><section><p>Testnet wallets are currently configured for the two returning demo accounts. Your new account has no connected wallet yet.</p><button class=secondary onclick="accountView()">Open Profile</button></section>';return}
 select(page==='home'?0:page==='activity'?3:1)
 if(page==='send')return Hybrid.methods()
 const rail=['prompt','viet','paynow'].indexOf(page)
 if(rail!==-1)return Hybrid.local(rail,person14)
 const session=teloPrivy.state,active=teloPrivy.active(),expected=users[person14]
 const repaint=()=>{if(onChain&&verified14)openTestnet(page)}
 window.addEventListener('telo-auth',repaint)
 dispose=()=>{window.removeEventListener('telo-auth',repaint);dispose=()=>{}}
 if(!active||!expected||lower(active.address)!==lower(expected)||!users[1-person14]||users[0]===users[1]){
  const configured=!!teloSettings.appId
  const msg=!configured?'Add the public Privy App ID in privy.local.json and restart V21. See SETUP.txt.':
    !session.ready?'Starting Privy… If this persists, check the App ID, network and allowed origin.':
    !session.authenticated?'Sign in to your embedded wallet. The Telo demo login does not authorize transactions.':
    !active?'Waiting for your Privy Ethereum wallet. Check wallet creation settings if this persists.':
    !expected?'Setup only · Verify this public address in your Privy dashboard before assigning it locally.':
    lower(active.address)!==lower(expected)?'Wrong Privy account for this Telo profile. Sign out and use the matching account.':
    'Verify and configure two distinct embedded wallet addresses before using testnet mode.'
  a.innerHTML=`<div id=net><h2>${page==='home'?'':page==='activity'?'Activity':'My wallet'}</h2><section class="hero pass"><small>Arbitrum Sepolia · Test tokens</small><h1>— USDC</h1><small>Wallet not connected</small></section>
   ${page==='home'||page==='wallet'?quick():''}
   <section><b>Wallet not connected</b><p>Manage your connection in Profile.</p><button class=secondary onclick="accountView()">Open Profile</button></section>${modeButton()}</div>`
  if(page==='external'){
   a.querySelector('h2').textContent='Send · External crypto wallet'
   a.querySelector('#net').insertAdjacentHTML('beforeend','<button class=secondary onclick="sendDemo()">Change method</button>')
  }
  if(page==='activity'||page==='home'||page==='wallet'){
   const root=document.createElement('div')
   if(page==='activity')a.querySelector('#net').prepend(root)
   else {
    a.querySelector('#net').append(root)
    root.insertAdjacentHTML('beforebegin','<h2>Recent activity</h2>')
   }

   if(page==='activity')a.querySelector('#net > h2').remove()
   Hybrid.ledger(root,person14,page!=='activity')
  }
  return
 }
 const main=page==='home'||page==='wallet',activityPage=page==='activity',send=page==='external',receive=page==='receive'
 const i=person14,me=users[i],other=users[1-i],name=travelers[1-i][0],key='telo:421614:'+me
 let mm,live=true,epoch=0,connected=false,quote,timer,working=false,waiting=false,stored
 try{stored=JSON.parse(get(key));if(!validHash(stored?.hash)||!/^\d{1,30}$/.test(stored.units))stored=null}catch{}
 let autoReceipt=null
 const destination=()=>stored?.to||other // Earlier V18 receipts always targeted the configured peer.
 const save=v=>{stored=v;try{set(key,JSON.stringify(v))}catch{}}
 const rejected=key+':rejected'
 const rejection=()=>get(rejected)==='yes'?'Rejected in Privy · No transaction submitted. ':''
 const actions=main?quick():''
 a.innerHTML=`<div id="net">
 ${main||activityPage?'':'<button class=pback onclick="home()">← Home</button>'}
 <h2>${{home:'',wallet:'My wallet',activity:'',external:'Send · External crypto wallet',receive:'Receive test USDC'}[page]}</h2>
 <section class="hero pass" ${activityPage||receive||send?'hidden':''}><svg class="art" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="metal" x2="25%" y2="100%"><stop offset="0.0" stop-color="#171910"/><stop offset="0.125" stop-color="#ffffff"/><stop offset="0.25" stop-color="#949691"/><stop offset="0.375" stop-color="#161a11"/><stop offset="0.5" stop-color="#eaffab"/><stop offset="0.625" stop-color="#ffffff"/><stop offset="0.75" stop-color="#151615"/><stop offset="0.875" stop-color="#454943"/><stop offset="1.0" stop-color="#ffffff"/></linearGradient></defs><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-62 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-48 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-34 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-20 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-6 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(8 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(22 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(36 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(50 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(64 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(78 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><path fill="white" d="M240 12Q242 34 261 36Q242 37 240 60Q238 37 219 36Q238 34 240 12M266 126Q267 140 281 141Q267 142 266 156Q265 142 251 141Q265 140 266 126"/></svg><small>Arbitrum Sepolia · Test tokens</small>
 <h1><span id=amountNet>—</span> <span class=unit>USDC</span></h1>${main?'<div class=market></div>':''}<small id=gasNet>Test ETH required for gas</small></section>
 ${actions}
 ${main?'<button id=liveRateCard type=button class="rate db-rate">Travel rates</button>':''}
 ${receive?'<section class=deposit><b>'+travelers[i][0]+' · Arbitrum Sepolia</b><p>Only send Circle test USDC on chain 421614. This QR contains the public address and network, with no amount or payment request.</p>'+window.teloQR(me)+'<p class=address>'+me+'</p><button id=copyNet>Copy address</button><small>Check the network and address before sending. Use the text address if your wallet cannot read this QR.</small></section>':''}
 <section class=netState><p id=statusNet role=status>Checking Privy…</p><div id=txNet></div>
 <button id=connectNet hidden>Retry connection</button><button id=switchNet hidden>Switch to Arbitrum Sepolia</button>
 <div hidden><button id=disconnectNet hidden>Sign out of Privy</button></div></section>
 <div id=insideNet hidden>
 <div class=hy ${send?'':'hidden'}>
 <div id=editNet>${Hybrid.source}<small id=peerNet></small>
 <section><label>Wallet address<input id=recipientNet placeholder="0x…" maxlength=42 autocomplete=off spellcheck=false></label>
 <small>Arbitrum Sepolia only · Check the full recipient address.</small>
 <label>Recipient gets (test USDC)<input id=unitsNet inputmode=decimal placeholder="1.00" maxlength=22></label></section>
 <div class=hyPreview id=previewNet>Enter a test wallet address and amount.</div>
 <button id=reviewNet>Review</button><button class=secondary onclick="sendDemo()">Change method</button></div>
 <div id=quoteNet hidden><section class="hero ticket"><div class=routeName>External wallet</div><small>You pay</small><h1 class=money id=reviewSumNet></h1></section>
 <div id=detailsNet></div><p id=estimateNet></p>
 <button id=signNet>Continue with PIN</button><button id=cancelNet class=secondary>Edit details</button></div>
 <p role=alert id=errorNet></p>${send?cancel:''}</div>
 </div><button id=refreshNet class=secondary ${send?"hidden":""}>Refresh balances & history</button>
 <div ${main||activityPage?'':'hidden'}>${main?'<div class=recent><h2>Recent activity</h2><button onclick="activity()">View all ›</button></div>':''}
 <div id=listNet></div></div>
 ${page==='wallet'?'<details><summary>Circle test USDC contract</summary><p class=address>'+usdc+'</p></details><p>Local payments are simulated. They never debit this wallet.</p>':''}
 ${main?modeButton():''}</div>`
 if(receive)document.getElementById('copyNet').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(me);b.textContent='Address copied'}catch{b.textContent='Select the address above to copy'}}
 const updateMarket=marketView.mount(a.querySelector(".market"),document.getElementById("liveRateCard"),page)
 const el=id=>document.getElementById(id+'Net'),put=(id,v)=>el(id).textContent=v
 const renderLedger=(main||activityPage)?Hybrid.ledger(el('list'),i,main):null
 const button=(id,fn)=>el(id).onclick=()=>run(fn)
 const status=s=>{put('status',s);el('status').closest('.netState').hidden=/^Connected · /.test(s);if(send&&/Pending|Confirmed|Failed|Unverified|Rejected|Awaiting your/.test(s))el('status').scrollIntoView({block:'center'})}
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
 function resetQuote(){if(send)a.querySelector('#net > h2').textContent='Send · External crypto wallet';quote=null;el('edit').hidden=false;el('quote').hidden=true;el('review').hidden=false;el('units').disabled=false;put('error','')}
 function controls(){
  for(const b of a.querySelectorAll('#net button[id$=Net]:not(#copyNet)'))b.disabled=working
  el('review').disabled=working||waiting||submitting
  el('recipient').disabled=el('units').disabled=working||!!quote||waiting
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
  put('peer','Available · '+formatted+' test USDC')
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
   if(stored&&lower(log.transactionHash)===lower(stored.hash)&&(!out||lower(to)!==lower(destination())||units!==BigInt(stored.units)))return
   const h=lower(log.transactionHash),block=Number(log.blockNumber||0)
   rows.set(h+':'+(log.logIndex||'0x0'),{block,id:h,target:party,party:who,title:(out?'To ':'From ')+who,
    type:3,out,usdc:show(units)+' USDC',time:0})
  }
  const hashes=new Set([stored?.hash,...(get(key+':recent')||'').split(',')].filter(validHash))
  await Promise.all([...hashes].slice(0,8).map(async hash=>{
   try{const r=await request(t,'eth_getTransactionReceipt',hash)
    if(r?.status==='0x1'&&lower(r.transactionHash)===lower(hash))r.logs.forEach(add)
    else if(!r)limited=true
   }catch{limited=true}
  }))
  try{
   const end=BigInt(await request(t,'eth_blockNumber'))
   const walletTopic='0x'+word(me)
   await Promise.all([[event,walletTopic],[event,null,walletTopic]].map(async topics=>{
    const logs=await request(t,'eth_getLogs',{address:usdc,fromBlock:hex(end>1999n?end-1999n:0n),toBlock:hex(end),topics})
    logs.forEach(add)
   }))
  }catch{limited=true}
  if(!renderLedger)return
  const items=[...rows.values()].sort((x,y)=>y.block-x.block).slice(0,main?3:100)
  const blocks=[...new Set(items.map(x=>x.block))]
  // Bound concurrent RPC work. Never invent a date if the block is unavailable.
  for(let j=0;j<blocks.length;j+=5){
   await Promise.all(blocks.slice(j,j+5).map(async block=>{
    const cache='telo:421614:time:'+block
    try{
     let time=Number(get(cache))
     if(!time)time=Number((await request(t,'eth_getBlockByNumber',hex(BigInt(block)),false)).timestamp)*1000
     if(time>0&&time<8.64e15){
      set(cache,String(time))
      for(const item of items)if(item.block===block)item.time=time
     }
    }catch{limited=true}
   }))
   check(t)
  }
  renderLedger(items,rejection()+(limited?'Some testnet history unavailable.':'Testnet · Last 2,000 blocks and known receipts'))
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
   if(!send||autoReceipt)el('tx').innerHTML=link(stored.hash)
   const r=await request(t,'eth_getTransactionReceipt',stored.hash)
   if(!r){waiting=true;status('Pending · Awaiting receipt');poll(t);if(renderLedger)await history(t);return}
   waiting=false;clearTimeout(timer)
   const ok=lower(r.transactionHash)===lower(stored.hash)&&lower(r.to)===lower(usdc)&&lower(r.from)===lower(me)&&r.logs.some(l=>match(l,me,destination(),BigInt(stored.units)))
   if(autoReceipt||!ok||r.status!=='0x1')status(r.status==='0x0'?'Failed · Transaction reverted':r.status==='0x1'&&ok?'Confirmed · '+show(BigInt(stored.units))+' test USDC sent to '+Hybrid.short(destination()):'Unverified receipt · Check Arbiscan before retrying')
   if(r.status==='0x1'&&ok){
    if(!send)el('tx').innerHTML=''
    if(send&&autoReceipt===stored.hash){
     autoReceipt=null
     el('units').value='';el('recipient').value='';preview()
     Hybrid.receipt({demo:false,out:true,id:stored.hash,party:'External wallet',target:destination(),
      time:stored.time,block:Number(r.blockNumber),usdc:show(BigInt(stored.units))+' USDC'})
    }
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
 async function estimate(t,units,to,checkMaximum=true){
  const {own,gas}=await balances(t)
  if(units>own)throw Error('Insufficient test USDC')
  if(!gas)throw Error('Get Arbitrum Sepolia test ETH for gas first.')
  const tx={from:me,to:usdc,data:'0xa9059cbb'+word(to)+word(hex(units)),value:'0x0',chainId:chain}
  const [used,price,block]=await Promise.all([request(t,'eth_estimateGas',tx).then(BigInt),request(t,'eth_gasPrice').then(BigInt),request(t,'eth_getBlockByNumber','latest',false)])
  const base=BigInt(block.baseFeePerGas||price),tip=price>base?price-base:price/5n,cap=2n*(price>base?price:base)+tip,limit=(used*13n+9n)/10n
  if(!used||!price)throw Error('Invalid gas estimate. Review again.')
  if(checkMaximum&&gas<cap*limit)throw Error('Insufficient test ETH for the gas limit.')
  return {to,own,units,used,price,base,gas,max:limit*cap,tx:{...tx,gas:hex(limit),maxFeePerGas:hex(cap),maxPriorityFeePerGas:hex(tip)}}
 }
 function review(q){
  a.querySelector('#net > h2').textContent='Review · Send'
  el('edit').hidden=true
  el('details').innerHTML=Hybrid.reviewRows([['Pay from','Telo. wallet'],['Recipient',q.to],['Method','USDC · Arbitrum Sepolia'],['Telo fee','0.00 USDC'],['Balance after',show(q.own-q.units)+' USDC']])
  put('reviewSum',show(q.units)+' test USDC');quote=q;el('review').hidden=true;el('quote').hidden=false
  put('estimate','Send '+show(q.units)+' test USDC to '+q.to+' on Arbitrum Sepolia. Estimated gas '+q.used+' units · ≈ '+show(q.used*q.price,18)+' test ETH. Maximum '+show(q.max,18)+' test ETH.')
 }
 function input(){
  const to=window.teloAddress?.(el('recipient').value.trim())
  if(!to||/^0x0{40}$/i.test(to)||[lower(me),lower(usdc),lower(TeloKleros.ESCROW),lower(teloSettings.booking?.address)].includes(lower(to)))throw Error('Enter a valid external Arbitrum Sepolia wallet address.')
  const raw=el('units').value
  if(!/^(0|[1-9]\d{0,14})(\.\d{1,6})?$/.test(raw))throw Error('Use up to six decimal places.')
  const [whole,f='']=raw.split('.'),units=BigInt(whole+f.padEnd(6,'0'))
  if(!units)throw Error('Enter a positive amount.')
  return {to,units}
 }
 function preview(){
  try{
   const {to,units}=input()
   put('preview','USDC · '+Hybrid.short(to)+'\nTelo fee · 0.00 USDC\nYou pay · '+show(units)+' test USDC')
  }catch(e){put('preview',e.message)}
 }
 el('units').oninput=el('recipient').oninput=preview
 button('review',async t=>{
  const {to,units}=input()
  review(await estimate(t,units,to));el('quote').scrollIntoView({block:'nearest'});status('Review · No transaction sent yet')
 })
 async function submit(t){
  if(!connected||!quote||waiting)return
  const approved=quote
  const fresh=await estimate(t,approved.units,approved.to,false)
  // A fee quote is a ceiling, not a promise that the next estimate is identical.
  // Keep the exact user-approved transaction unless it cannot cover the refreshed requirements.
  const approvedLimit=BigInt(approved.tx.gas),approvedCap=BigInt(approved.tx.maxFeePerGas),approvedTip=BigInt(approved.tx.maxPriorityFeePerGas)
  if(fresh.own!==approved.own){review(fresh);status('Balance changed. Review again.');return}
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
  try{
   const signer=await teloPrivy.provider(i,false,{to:q.to,units:q.units})
   check(t)
   hash=await signer.request({method:'eth_sendTransaction',params:[q.tx]})}
  finally{submitting=false;stage.inert=false}
  if(!validHash(hash))throw Error('Unknown response. Check Privy before retrying.')
  set(rejected,'');set(key+':recent',[...new Set([hash,...(get(key+':recent')||'').split(',')])].filter(validHash).slice(0,6).join(','))
  autoReceipt=hash;save({hash,units:String(q.units),to:q.to,time:Date.now()});waiting=true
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
