'use strict';
(()=>{
const K=TeloKleros,lower=x=>String(x).toLowerCase(),fmt=(n,d=6)=>{const s=BigInt(n).toString().padStart(d+1,'0');return s.slice(0,-d)+'.'+s.slice(-d).replace(/0+$/,'').padEnd(d===6?2:1,'0')},safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const statuses=['Funds held','Waiting for buyer’s response','Waiting for provider’s response','Waiting for buyer arbitration fee','Waiting for provider arbitration fee','Dispute in Kleros Court','Resolved']
const rpc=(p,method,...params)=>p.request({method,params})
const stepNames=['Details','Review','Approve USDC','Fund escrow','Done']
if(!document.getElementById('ppStyle')){const st=document.createElement('style');st.id='ppStyle';st.textContent=`
.ppTabs{display:flex;gap:8px;margin:14px 0}
.ppTabs button{flex:1;background:transparent;color:var(--mut);border-bottom:2px solid transparent;border-radius:0;padding:12px 4px;font-weight:600}
.ppTabs button[aria-selected="true"]{color:var(--fg);border-bottom-color:var(--lime)}
.ppStepLine{font-size:13px;color:var(--mut);margin:0 0 8px}
.ppSteps{display:flex;list-style:none;margin:0 0 16px;padding:0}
.ppSteps li{flex:1;text-align:center;font-size:11px;color:var(--mut);position:relative;padding-top:2px}
.ppSteps .ppMark{display:flex;align-items:center;justify-content:center;width:28px;height:28px;margin:0 auto 6px;border:1px solid var(--stroke);border-radius:50%;font-size:13px;color:var(--mut);background:transparent}
.ppSteps li.ppCurrent{color:var(--fg);font-weight:700}
.ppSteps li.ppCurrent .ppMark{border:2px solid var(--lime);color:var(--fg)}
.ppSteps li.ppDone{color:var(--fg)}
.ppSteps li.ppDone .ppMark{border-color:var(--lime);color:var(--lime)}
.ppApprove{border-left:3px solid var(--lime)}
.ppFundAmount{font-size:32px;font-weight:800;margin:8px 0}
.ppGas{border:1px solid var(--stroke);border-radius:12px;padding:12px;margin:12px 0}
.ppPath{line-height:1.7}
#protectedRoot [hidden]{display:none!important}

#ppActionModal{position:fixed;inset:0;margin:auto;padding:0;border:1px solid var(--stroke);border-radius:22px;background:var(--surface);color:var(--fg);width:min(calc(100% - 32px),420px);max-width:420px;max-height:90dvh;overflow:auto;overscroll-behavior:contain}
#ppActionModal::backdrop{background:rgba(5,6,4,.6)}
@supports (backdrop-filter:blur(6px)){#ppActionModal::backdrop{backdrop-filter:blur(6px)}}
#ppActionModal[open]{animation:ppModalIn 200ms cubic-bezier(.22,1,.36,1)}
#ppActionModal[open]::backdrop{animation:ppBackdropIn 160ms ease-out}
#ppActionModal.ppClosing{animation:ppModalOut 140ms ease-in forwards}
#ppActionModal.ppClosing::backdrop{animation:ppBackdropOut 140ms ease-in forwards}
@keyframes ppModalIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
@keyframes ppModalOut{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.98)}}
@keyframes ppBackdropIn{from{opacity:0}to{opacity:1}}
@keyframes ppBackdropOut{from{opacity:1}to{opacity:0}}
#ppModalBody{padding:20px;padding-bottom:calc(20px + env(safe-area-inset-bottom))}
@media(min-width:641px){#ppModalBody{padding:24px}#ppActionModal{max-height:85dvh}}
#ppActionModal h2{margin:0 0 6px;outline:none}
#ppActionModal .ppModalAmount{font-size:26px;font-weight:800;margin:14px 0 8px;overflow-wrap:anywhere}
#ppActionModal button{display:block;width:100%;min-height:48px;margin:12px 0 0;padding:14px;text-align:center;border:none;border-radius:25px;background:var(--lime);color:#101110;font-weight:700;cursor:pointer}
#ppActionModal button.secondary{background:var(--sub);color:var(--fg)}
#ppActionModal button:disabled{opacity:.58;cursor:default}
#ppActionModal input{width:100%;box-sizing:border-box;text-align:center;letter-spacing:8px;font-size:24px;padding:14px;background:var(--sub);color:var(--fg);border-radius:14px;border:1px solid var(--stroke)}
#ppActionModal input:focus{outline:2px solid var(--accent)}
#ppActionModal [role=alert]{color:var(--accent)}
@media(prefers-reduced-motion:reduce){#ppActionModal[open],#ppActionModal[open]::backdrop,#ppActionModal.ppClosing,#ppActionModal.ppClosing::backdrop{animation:none}}
`;document.head.append(st)}
window.openProtected=async()=>{
 if(!verified14||person14>1)return
 if(!onChain){onChain=true;home();return}
 select(1)
 const i=person14,me=teloSettings.users[i],peer=teloSettings.users[1-i],name=travelers[1-i][0],active=teloPrivy.active()
 a.innerHTML='<button class=pback onclick="wallet()">← Wallet</button><h2>Protected Pay</h2><section><div class=row><b>Pay with peace of mind</b><small>Kleros V2 devnet</small></div><p>USDC is held by the escrow contract rather than immediately sent to '+safe(name)+'. Release after delivery, or agree a refund. Disputes may require both parties to pay arbitration fees in test ETH.</p><small>Arbitrum Sepolia · No real funds · Court 1, not Commerce Court.</small></section>'
 if(!active||lower(active.address)!==lower(me)){a.innerHTML+='<section><p>Connect the matching Privy test wallet first.</p><button onclick="wallet()">Connect wallet</button></section>';return}
 const root=document.createElement('div');root.id='protectedRoot';a.append(root)
 root.innerHTML=
 '<div class=ppTabs role=tablist aria-label="Protected Pay views">'
 +'<button type=button role=tab id=ppTabCreate aria-selected=true aria-controls=ppPanelCreate>Create Payment</button>'
 +'<button type=button role=tab id=ppTabMine aria-selected=false aria-controls=ppPanelMine>My Payments</button></div>'
 +'<div id=ppPanelCreate role=tabpanel aria-labelledby=ppTabCreate>'
 +'<p class=ppStepLine id=ppStepLine></p><ol class=ppSteps id=ppSteps aria-label="Payment progress">'
 +stepNames.map((n,x)=>'<li data-step='+(x+1)+'><span class=ppMark>'+(x+1)+'</span>'+n+'</li>').join('')+'</ol>'
 +'<section id=escStep1><h2>New protected payment</h2><p>Enter the recipient and amount. You’ll review the payment before opening your wallet.</p>'
 +'<div class=row><span>Provider</span><b>'+safe(name)+'</b></div><p class=address>'+safe(peer)+'</p>'
 +'<label>Amount (test USDC)<input id=escAmount inputmode=decimal value="2.00" maxlength=12></label>'
 +'<label>Release deadline (hours)<select id=escHours><option value="2">2 hours</option><option value="6">6 hours</option><option value="24">24 hours</option></select></label>'
 +'<label>Agreed terms IPFS URI (optional test only)<input id=escUri placeholder="ipfs://…"></label>'
 +'<small>Agree on terms with the provider first. Without an IPFS terms file, a fixed test booking is used; it is not court-ready evidence. After the deadline, the provider can claim the funds unless settlement or arbitration was started.</small>'
 +'<p><small>Test tokens have no monetary value.</small></p>'
 +'<button id=escPrepare>Review payment</button></section>'
 +'<section id=escStep2 hidden></section>'
 +'<section id=escStep3 hidden></section>'
 +'<section id=escStep4 hidden></section>'
 +'<section id=escStep5 hidden></section>'
 +'</div>'
 +'<div id=ppPanelMine role=tabpanel aria-labelledby=ppTabMine hidden>'
 +'<section><h2>My protected payments</h2><p>Select a payment to see its status and available actions.</p>'
 +'<label>Escrow ID<input id=escId inputmode=numeric placeholder="Enter escrow ID"></label>'
 +'<button class=secondary id=escRead>View protected payment</button><div id=escRecent></div><div id=escDetails></div></section>'
 +'</div>'
 +'<p role=status id=escStatus>Checking wallet…</p><div id=escTx></div>'
 const $=id=>root.querySelector('#esc'+id),status=v=>$('Status').textContent=v,key='telo:escrow:'+lower(me),pendingKey=key+':pending'
 let p,working=false,quote=null,plan=null,shown=null,step=1
 const alive=()=>root.isConnected&&verified14&&person14===i&&onChain&&lower(teloPrivy.active()?.address)===lower(me)
 const guard=()=>{if(!alive())throw Error('Wallet or page changed. Reopen Protected Pay.')}
 const load=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
 const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
 const recent=()=>load(key,[]).filter(x=>/^\d+$/.test(x)).slice(0,30)
 function record(id){save(key,[...new Set([String(id),...recent()])].slice(0,30));renderRecent()}
 function renderRecent(){const out=$('Recent');out.replaceChildren();recent().forEach(id=>{const b=document.createElement('button');b.className='secondary';b.textContent='Protected payment #'+id;b.onclick=()=>run(async()=>{await connected();$('Id').value=id;await display(BigInt(id));status('Escrow confirmed from contract')});out.append(b)})}
 const txLink=h=>{if(!K.hash(h))return;const link=document.createElement('a');link.href='https://sepolia.arbiscan.io/tx/'+h;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View transaction on Arbiscan';$('Tx').replaceChildren(link)}
 function showTab(create){
  root.querySelector('#ppTabCreate').setAttribute('aria-selected',String(create))
  root.querySelector('#ppTabMine').setAttribute('aria-selected',String(!create))
  root.querySelector('#ppPanelCreate').hidden=!create
  root.querySelector('#ppPanelMine').hidden=create
 }
 root.querySelector('#ppTabCreate').onclick=()=>showTab(true)
 root.querySelector('#ppTabMine').onclick=()=>showTab(false)
 function showStep(n){
  step=n
  for(let x=1;x<=5;x++)$('Step'+x).hidden=x!==n
  root.querySelector('#ppStepLine').textContent='Step '+n+' of 5 · '+stepNames[n-1]
  root.querySelectorAll('#ppSteps li').forEach(li=>{
   const x=Number(li.dataset.step)
   li.className=x<n||n===5?'ppDone':x===n?'ppCurrent':''
   if(x===n&&n===5)li.className='ppDone ppCurrent'
   li.querySelector('.ppMark').textContent=x<n||n===5?'✓':String(x)
   if(x===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')
  })
 }
 function lock(v){working=v;for(const b of root.querySelectorAll('button:not(.ppTabs button):not(#ppActionModal button),input:not(#ppActionModal input),select'))b.disabled=v||b.dataset.keepDisabled==='1'}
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
  if(used<=0n||price<=0n)throw Error('Could not estimate the network fee.')
  if(balance<limit*cap+value){const e=Error('Insufficient test ETH for fee and network maximum.');e.gas={required:limit*cap+value,balance};throw e}
  return {desc,used,price,base,balance,max:cap*limit,value,tx:{...tx,gas:K.hex(limit),maxFeePerGas:K.hex(cap),maxPriorityFeePerGas:K.hex(tip)}}
 }

 // --- Confirm action modal (detail actions only) ---
 // One reusable native <dialog>; PIN is entered inside the same modal and
 // the dialog is closed before Privy signing is invoked (never stacked).
 let modalState=null,modalToken=0,scrollLock=null
 const dialogEl=()=>root.querySelector('#ppActionModal')
 function lockScroll(){
  if(scrollLock)return
  const vp=document.querySelector('.viewport')
  scrollLock={body:document.body.style.overflow,vp:vp?vp.style.overflow:'',vpEl:vp,top:vp?vp.scrollTop:0,y:scrollY}
  document.body.style.overflow='hidden';if(vp)vp.style.overflow='hidden'
 }
 function unlockScroll(){
  if(!scrollLock)return
  document.body.style.overflow=scrollLock.body
  if(scrollLock.vpEl){scrollLock.vpEl.style.overflow=scrollLock.vp;scrollLock.vpEl.scrollTop=scrollLock.top}
  scrollLock=null
 }
 function ensureDialog(){
  let d=dialogEl()
  if(d)return d
  d=document.createElement('dialog');d.id='ppActionModal'
  d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','ppModalTitle');d.setAttribute('aria-describedby','ppModalDesc')
  d.innerHTML='<div id=ppModalBody></div>'
  let downOutside=false
  d.addEventListener('pointerdown',e=>{downOutside=e.target===d})
  d.addEventListener('pointerup',e=>{if(downOutside&&e.target===d)dismissModal();downOutside=false})
  d.addEventListener('cancel',e=>{e.preventDefault();dismissModal()})
  root.append(d);return d
 }
 function openDialog(){
  const d=ensureDialog();d.classList.remove('ppClosing')
  if(!d.open){lockScroll();d.showModal()}
  return d
 }
 function closeDialogNow(){
  const d=dialogEl();if(d&&d.open)d.close();unlockScroll()
 }
 function dismissModal(){
  const st=modalState;if(!st||st.closing)return
  st.closing=true;modalToken++;modalState=null;quote=null
  const d=dialogEl(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const finish=()=>{closeDialogNow();if(st.trigger&&st.trigger.isConnected)st.trigger.focus();status('Cancelled · Nothing submitted')}
  if(d&&d.open&&!reduced){d.classList.add('ppClosing');setTimeout(finish,140)}else finish()
 }
 function modalHead(st,desc){
  return '<h2 id=ppModalTitle tabindex=-1>Confirm action</h2>'
   +'<p><b>'+safe(st.opts.label)+'</b> · Payment #'+safe(st.meta.id)+'</p>'
   +'<p id=ppModalDesc>'+safe(desc)+'</p>'
   +'<div class=ppModalAmount>'+safe(st.opts.amountText||st.detail)+'</div>'
 }
 function renderModal(html,focusSel){
  const d=openDialog();d.querySelector('#ppModalBody').innerHTML=html
  const f=d.querySelector(focusSel||'#ppModalTitle');if(f)f.focus()
  return d
 }
 function modalSummary(st,q){
  return '<div class=row><span>Other party</span><b>'+safe(name)+'</b></div>'
   +'<div class=row><span>Network</span><b>Arbitrum Sepolia</b></div>'
   +'<div class=row><span>Maximum network fee</span><b>'+fmt(q.max,18)+' test ETH</b></div>'
   +(st.value?'<div class=row><span>Arbitration fee</span><b>'+fmt(st.value,18)+' test ETH</b></div>':'')
   +'<small>Review the amount and destination again in Privy. Only you can sign.</small>'
 }
 function renderModalChecking(st){
  renderModal(modalHead(st,st.opts.consequence)
   +'<p role=status>Checking network fees…</p>'
   +'<button disabled data-keep-disabled=1>Checking fees…</button>'
   +'<button class=secondary id=ppModalCancel>Cancel</button>')
  dialogEl().querySelector('#ppModalCancel').onclick=dismissModal
 }
 function renderModalGas(st,gas){
  const d=renderModal(modalHead(st,st.opts.consequence)
   +'<div class=ppGas><b>Insufficient gas</b><p>Required: '+fmt(gas.required,18)+' test ETH<br>Available: '+fmt(gas.balance,18)+' test ETH</p><p>Add test ETH to your wallet to continue.</p></div>'
   +'<button disabled data-keep-disabled=1>Continue with PIN</button>'
   +'<button class=secondary id=ppModalRetry>Check balance again</button>'
   +'<button class=secondary id=ppModalCancel>Cancel</button>')
  d.querySelector('#ppModalRetry').onclick=()=>run(async()=>{await connected();await reviewModal(st)})
  d.querySelector('#ppModalCancel').onclick=dismissModal
  status('Insufficient gas · Nothing submitted')
 }
 function renderModalError(st,message,retryLabel){
  const d=renderModal(modalHead(st,st.opts.consequence)
   +'<p role=alert>'+safe(message)+'</p>'
   +(retryLabel?'<button id=ppModalRetry>'+safe(retryLabel)+'</button>':'<button disabled data-keep-disabled=1>Continue with PIN</button>')
   +'<button class=secondary id=ppModalCancel>Cancel</button>')
  if(retryLabel)d.querySelector('#ppModalRetry').onclick=()=>run(async()=>{await connected();await reviewModal(st)})
  d.querySelector('#ppModalCancel').onclick=dismissModal
 }
 function renderModalConfirm(st,q,error){
  const d=renderModal(modalHead(st,st.opts.consequence)+modalSummary(st,q)
   +(error?'<p role=alert>'+safe(error)+'</p>':'')
   +'<button id=ppModalSign>Continue with PIN</button>'
   +'<button class=secondary id=ppModalCancel>Cancel</button>')
  d.querySelector('#ppModalSign').onclick=()=>{
   if(st.busy||!quote||quote!==st.quote)return
   st.busy=true;renderModalPin(st)
  }
  d.querySelector('#ppModalCancel').onclick=dismissModal
  status('Review · No transaction submitted')
 }
 function renderModalPin(st,error){
  st.busy=false
  const d=renderModal('<h2 id=ppModalTitle tabindex=-1>Enter demo PIN</h2>'
   +'<p id=ppModalDesc><b>'+safe(st.opts.label)+'</b> · Payment #'+safe(st.meta.id)+'</p>'
   +'<div class=ppModalAmount>'+safe(st.opts.amountText||st.detail)+'</div>'
   +'<form autocomplete=off><input id=ppModalPin aria-label="Six test digits" inputmode=numeric type=password autocomplete=off maxlength=6>'
   +'<p role=alert>'+safe(error||'')+'</p>'
   +'<button id=ppModalVerify>Verify PIN</button>'
   +'<button type=button class=secondary id=ppModalCancel>Cancel</button></form>','#ppModalPin')
  const field=d.querySelector('#ppModalPin')
  field.oninput=()=>field.value=field.value.replace(/[^0-9]/g,'')
  d.querySelector('#ppModalCancel').onclick=dismissModal
  d.querySelector('form').onsubmit=e=>{
   e.preventDefault();if(st.busy)return
   const v=field.value;field.value=''
   if(!/^[0-9]{6}$/.test(v))return renderModalPin(st,'Enter exactly six digits.')
   let expected=null;try{expected=demoCode}catch{}
   if(!expected||v!==expected)return renderModalPin(st,'Incorrect PIN. Please try again.')
   if(!alive()||!quote||quote!==st.quote){dismissModal();return}
   st.busy=true;submitFromModal(st)
  }
 }
 async function submitFromModal(st){
  const approved=st.quote
  // Close the dialog and release the focus trap before Privy opens.
  closeDialogNow()
  await run(async()=>{
   try{
    if(navigator.locks)await navigator.locks.request(key,{ifAvailable:true},async l=>{if(!l)throw Error('Another Protected Pay action is in progress');await submit(approved)})
    else await submit(approved)
    modalState=null
   }catch(e){
    if(approved.submitted||load(pendingKey,null)){modalState=null;status(e.message||'Check the pending receipt before trying again.');return}
    if(!alive()){modalState=null;return}
    // Pre-submission failure: restore confirmation in the modal.
    st.busy=false;modalState=st
    if(e.stale){quote=null;renderModalError(st,'Network fee changed. Review the new maximum before signing.','Check again')}
    else if(e.unknown){quote=null;renderModalError(st,e.message,null)}
    else{
     const msg=/reject|denied|declin/i.test(e.message||'')?'You declined the transaction.':(e.message||'Signing failed. Try again.')
     renderModalConfirm(st,approved,msg)
    }
    status('Nothing submitted')
   }
  })
 }
 async function reviewModal(st){
  if(load(pendingKey,null))throw Error('A previously submitted action still needs a receipt. Refresh it first.')
  modalState=st;const token=++modalToken
  renderModalChecking(st)
  let q
  try{q=await estimate(st.to,st.data,st.value)}
  catch(e){
   if(token!==modalToken||modalState!==st)return
   if(e.gas){renderModalGas(st,e.gas);return}
   renderModalError(st,'Unable to estimate the network fee. '+(e.message||''),'Check again');return
  }
  if(token!==modalToken||modalState!==st)return
  guard();quote={...q,kind:st.kind,meta:st.meta,detail:st.detail};st.quote=quote
  renderModalConfirm(st,q)
 }

 // Renders one signing card into target. Approve (permission), fund (money
 // movement) and detail actions get deliberately different layouts.
 async function review(kind,to,data,value,meta,detail,target,opts={}){
  if(opts.modal)return reviewModal({kind,to,data,value,meta,detail,opts,quote:null,busy:false,closing:false})
  if(load(pendingKey,null))throw Error('A previously submitted action still needs a receipt. Refresh it first.')
  let q
  try{q=await estimate(to,data,value)}
  catch(e){
   if(e.gas){
    target.hidden=false
    target.innerHTML=opts.head+'<div class=ppGas><b>Insufficient gas</b><p>You need about '+fmt(e.gas.required,18)+' test ETH for this transaction on Arbitrum Sepolia. Available: '+fmt(e.gas.balance,18)+' test ETH. Add test ETH to your wallet, then check again.</p></div>'
     +'<button disabled data-keep-disabled=1>'+safe(opts.signLabel)+'</button>'
     +'<button class=secondary id=escGasRetry>Check gas balance</button>'+(opts.backLabel?'<button class=secondary id=escBack>'+safe(opts.backLabel)+'</button>':'')
    target.querySelector('#escGasRetry').onclick=()=>run(async()=>{await connected();await review(kind,to,data,value,meta,detail,target,opts)})
    if(opts.onBack)target.querySelector('#escBack').onclick=opts.onBack
    status('Insufficient gas · Nothing submitted')
    return
   }
   throw e
  }
  guard();quote={...q,kind,meta,detail}
  target.hidden=false
  target.innerHTML=opts.head
   +'<p>Maximum network fee: '+fmt(q.max,18)+' test ETH'+(value?' · Arbitration fee '+fmt(value,18)+' test ETH':'')+'</p>'
   +'<small>Review the amount and destination again in Privy. Only you can sign.</small>'
   +'<button id=escSign>'+safe(opts.signLabel)+'</button>'
   +(opts.backLabel?'<button class=secondary id=escBack>'+safe(opts.backLabel)+'</button>':'')
  target.querySelector('#escSign').onclick=()=>{if(working||!quote)return;const approved=quote;askPin('pay',()=>{if(alive()&&quote===approved)run(async()=>{if(navigator.locks)await navigator.locks.request(key,{ifAvailable:true},async l=>{if(!l)throw Error('Another Protected Pay action is in progress');await submit(approved)});else await submit(approved)})})}
  if(opts.onBack)target.querySelector('#escBack').onclick=opts.onBack
  target.scrollIntoView({block:'nearest'});status('Review · No transaction submitted')
 }
 async function submit(q){
  if(load(pendingKey,null))throw Error('A pending action must be checked before retrying')
  await connected();const fresh=await estimate(q.tx.to,q.tx.data,q.value)
  if(fresh.used>BigInt(q.tx.gas)||fresh.base+BigInt(q.tx.maxPriorityFeePerGas)>BigInt(q.tx.maxFeePerGas)||fresh.balance<q.max+q.value){quote=null;const e=Error('Network fee changed. Go back and review the new maximum.');e.stale=true;throw e}
  guard();status('Awaiting your Privy confirmation…')
  const h=await rpc(p,'eth_sendTransaction',q.tx)
  if(!K.hash(h)){const e=Error('Unknown submission response. Check Privy before trying again.');e.unknown=true;throw e}
  q.submitted=true
  const entry={hash:h,kind:q.kind,to:q.tx.to,meta:q.meta}
  save(pendingKey,entry);quote=null;txLink(h)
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
   save(pendingKey,null);record(id);$('Id').value=String(id);await display(id)
   plan=entry.meta
   $('Step5').innerHTML='<h2>✓ Escrow funded</h2><p>'+fmt(BigInt(plan.units))+' test USDC is now in escrow. Funding is complete. '+safe(name)+' hasn’t been paid yet.</p>'
    +'<div class=row><span>Payment ID</span><b>#'+id+'</b></div>'
    +'<div class=row><span>Recipient</span><b>'+safe(name)+'</b></div><p class=address>'+safe(peer)+'</p>'
    +'<div class=row><span>Deadline</span><b>'+safe(new Date(Number(plan.deadline)*1000).toLocaleString())+'</b></div>'
    +'<button id=escViewPayment>View payment</button><button class=secondary id=escAnother>Create another payment</button>'
   $('Step5').querySelector('#escViewPayment').onclick=()=>{showTab(false);$('Details').scrollIntoView({block:'nearest'})}
   $('Step5').querySelector('#escAnother').onclick=()=>{plan=null;quote=null;showStep(1);status('New protected payment')}
   showStep(5);status('Protected payment funded · ID #'+id+' · Share this ID with '+name)
  }else if(entry.kind==='approve'){
   save(pendingKey,null);const allowance=BigInt(await K.call(p,K.USDC,K.encode.allowance(me)))
   if(allowance<BigInt(entry.meta.units))throw Error('Approval did not grant expected allowance.')
   plan=entry.meta
   // Deliberate Continue: never auto-open the funding prompt.
   $('Step3').innerHTML='<h2>Approve USDC</h2><p><b>✓ Permission confirmed</b></p><p>The contract can spend '+fmt(BigInt(plan.units))+' test USDC. Your payment hasn’t been funded.</p>'
    +'<button id=escToFund>Continue to funding</button><button class=secondary id=escEdit3>Edit details</button>'
   $('Step3').querySelector('#escToFund').onclick=()=>run(async()=>{await connected();await fundReview(plan)})
   $('Step3').querySelector('#escEdit3').onclick=()=>showStep(1)
   showStep(3);status('USDC approved. Continue to funding when ready.')
  }else{
   save(pendingKey,null);closeDialogNow();modalState=null;await display(BigInt(entry.meta.id));status('Confirmed · Escrow state refreshed')
  }
 }
 async function fundReview(meta){
  const amount=BigInt(meta.units)
  showStep(4)
  await review('create',K.ESCROW,K.encode.create(amount,BigInt(meta.deadline),meta.uri,me,peer),0n,meta,fmt(amount)+' test USDC · Fund escrow',$('Step4'),{
   head:'<h2>Fund escrow</h2><p>This transaction moves '+fmt(amount)+' test USDC from your wallet into escrow. '+safe(name)+' won’t receive it yet.</p>'
    +'<p>✓ Permission verified</p><p>Amount going into escrow</p><div class=ppFundAmount>'+fmt(amount)+' test USDC</div>'
    +'<div class=ppPath>👛 From · Your wallet<br><span class=address>'+safe(me)+'</span><br>↓<br>🔒 To · Escrow contract<br><span class=address>'+safe(K.ESCROW)+'</span></div>'
    +'<div class=row><span>Recipient on release</span><b>'+safe(name)+'</b></div><p class=address>'+safe(peer)+'</p>'
    +'<div class=row><span>Deadline</span><b>'+safe(new Date(Number(meta.deadline)*1000).toLocaleString())+'</b></div>'
    +'<p>⚠️ Check the recipient and terms. Once funded, this payment can only be changed under the escrow rules.</p>',
   signLabel:'Fund escrow with '+fmt(amount)+' test USDC',
   backLabel:'Back to approval',
   onBack:()=>{quote=null;showStep(3)}
  })
 }
 async function prepare(){
  await connected()
  const amount=units($('Amount').value.trim()),uri=$('Uri').value.trim()||K.demoURI
  if(uri!==K.demoURI&&!K.validURI(uri))throw Error('Use a content-addressed IPFS URI, or leave blank for test-only terms.')
  const {now}=await K.timing(p),deadline=now+BigInt($('Hours').value)*3600n
  const balance=BigInt(await K.call(p,K.USDC,K.encode.balance(me)));if(balance<amount)throw Error('Insufficient test USDC.')
  plan={units:String(amount),deadline:String(deadline),uri}
  $('Step2').innerHTML='<h2>Review payment</h2><p>Check the recipient, amount and terms. Continuing won’t move any funds.</p>'
   +'<div class=row><span>Payment amount</span><b>'+fmt(amount)+' test USDC</b></div>'
   +'<div class=row><span>From</span><b>Your wallet</b></div><p class=address>'+safe(me)+'</p>'
   +'<div class=row><span>Recipient</span><b>'+safe(name)+'</b></div><p class=address>'+safe(peer)+'</p>'
   +'<div class=row><span>Network</span><b>Arbitrum Sepolia</b></div>'
   +'<div class=row><span>Deadline</span><b>'+safe(new Date(Number(deadline)*1000).toLocaleString())+'</b></div>'
   +'<p><b>3 · Approve USDC</b> — Give the escrow contract permission to spend test USDC.<br><b>4 · Fund escrow</b> — Move test USDC from your wallet into escrow.</p>'
   +'<p><small>Your wallet may charge a network fee for each transaction.</small></p>'
   +'<button id=escToApprove>Continue to approval</button><button class=secondary id=escEdit2>Edit details</button>'
  $('Step2').querySelector('#escToApprove').onclick=()=>run(toApprove)
  $('Step2').querySelector('#escEdit2').onclick=()=>showStep(1)
  showStep(2);status('Review · No transaction submitted')
 }
 async function toApprove(){
  await connected()
  const amount=BigInt(plan.units)
  showStep(3)
  const allowance=BigInt(await K.call(p,K.USDC,K.encode.allowance(me)))
  if(allowance>=amount){
   $('Step3').innerHTML='<h2>Approve USDC</h2><p><b>✓ Permission already available</b></p><p>The current allowance ('+fmt(allowance)+' test USDC) covers this payment. No new approval is needed. Your payment hasn’t been funded.</p>'
    +'<button id=escToFund>Continue to funding</button><button class=secondary id=escBack2>Back to review</button>'
   $('Step3').querySelector('#escToFund').onclick=()=>run(async()=>{await connected();await fundReview(plan)})
   $('Step3').querySelector('#escBack2').onclick=()=>showStep(2)
   status('Permission already available')
   return
  }
  await review('approve',K.USDC,K.encode.approve(amount),0n,plan,fmt(amount)+' test USDC · Approval only',$('Step3'),{
   head:'<h2>Approve USDC</h2><p>Give the escrow contract permission to spend '+fmt(amount)+' test USDC. Approval alone won’t move your test USDC.</p>'
    +'<div class="ppApprove"><p>🔐 <b>Spending permission</b> · Approval needed</p>'
    +'<div class=row><span>Spender</span><b>Kleros escrow contract</b></div><p class=address>'+safe(K.ESCROW)+'</p>'
    +'<div class=row><span>Network</span><b>Arbitrum Sepolia</b></div>'
    +'<div class=row><span>Current allowance</span><b>'+fmt(allowance)+' test USDC</b></div>'
    +'<div class=row><span>Requested allowance</span><b>'+fmt(amount)+' test USDC</b></div>'
    +'<p><small>This permission applies to the contract. It doesn’t restrict spending to this recipient.</small></p></div>',
   signLabel:'Approve exactly '+fmt(amount)+' test USDC',
   backLabel:'Back to review',
   onBack:()=>{quote=null;showStep(2)}
  })
 }
 async function display(id){
  const t=await K.read(p,id,me,peer),c=await K.timing(p),buyer=t.buyer===lower(me),st=t.status,elapsed=c.now-t.lastFeePaymentTime
  guard();record(id);shown=id
  const d=$('Details');d.innerHTML='<div class=ledger><h2>#'+id+' · '+safe(statuses[st])+'</h2><div class=row><b>Held balance</b><b>'+fmt(t.amount)+' USDC</b></div><p>You are the '+(buyer?'buyer':'provider')+' · Other party '+safe(name)+'</p><small>Deadline: '+safe(new Date(Number(t.deadline)*1000).toLocaleString())+'</small>'+(st===5?'<p>On-chain dispute ID: '+t.disputeID+'</p><a href="https://dev--kleros-v2-testnet.netlify.app/" target="_blank" rel="noopener noreferrer">Open Kleros Court</a>':'')+'</div>'
  const escrowLink=document.createElement('a');escrowLink.href='https://dev--kleros-escrow-v2.netlify.app/#/transactions/'+id;escrowLink.target='_blank';escrowLink.rel='noopener noreferrer';escrowLink.textContent='View on Kleros Escrow';d.append(escrowLink)
  const consequences={
   pay:'Release funds from escrow to the recipient. This action cannot be undone once confirmed.',
   refund:'Return funds to the buyer. This action cannot be undone once confirmed.',
   execute:'Release funds to the provider after the deadline. This action cannot be undone once confirmed.',
   propose:'Propose this settlement to the other party. Funds move only if they accept.',
   accept:'Accept the proposed settlement. Review the distribution of funds before continuing.',
   feeBuyer:'Pay the arbitration fee to proceed with the dispute. A separate network fee may apply.',
   feeSeller:'Pay the arbitration fee to proceed with the dispute. A separate network fee may apply.',
   timeoutBuyer:'Resolve the payment after the missed arbitration fee deadline. This action cannot be undone once confirmed.',
   timeoutSeller:'Resolve the payment after the missed arbitration fee deadline. This action cannot be undone once confirmed.'
  }
  function action(label,kind,n,feeAction=false,detail=label){
   const b=document.createElement('button');b.className='secondary';b.textContent=label;b.onclick=()=>run(async()=>{
    await connected();const current=await K.read(p,id,me,peer);const value=feeAction?await K.fee(p,current,me):0n
    await review(kind,K.ESCROW,K.encode.action(kind,id,n),value,{id:String(id)},detail,null,{
     modal:true,trigger:b,label,consequence:consequences[kind]||'Review this action before continuing.',
     amountText:feeAction?fmt(value,18)+' test ETH arbitration fee':detail
    })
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
 $('Prepare').onclick=()=>run(prepare)
 $('Read').onclick=()=>run(async()=>{await connected();if(!/^\d{1,30}$/.test($('Id').value))throw Error('Enter the escrow ID shared by the other account.');await display(BigInt($('Id').value));status('Escrow confirmed from contract')})
 const refresh=document.createElement('button');refresh.className='secondary';refresh.textContent='Refresh pending receipt';refresh.onclick=()=>run(async()=>{await connected();const entry=load(pendingKey,null);if(!entry){status('No pending action');return}txLink(entry.hash);await checkReceipt(entry)})
 root.querySelector('#ppPanelMine').append(refresh)
 showStep(1);renderRecent()
 await run(async()=>{await connected();const pending=load(pendingKey,null);if(pending){txLink(pending.hash);status('Pending action found. Refresh the receipt before submitting another.')}else status('Connected · Protected Pay on Arbitrum Sepolia')})
}
})()
