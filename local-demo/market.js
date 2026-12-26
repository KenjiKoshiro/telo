'use strict';
window.marketView=(()=>{
 const codes=['THB','SGD','VND'],symbol={THB:'฿',SGD:'S$',VND:'₫'},names={THB:'🇹🇭 Thai baht',SGD:'🇸🇬 Singapore dollar',VND:'🇻🇳 Vietnamese dong'}
 const key=()=> 'v16:currency:'+person14
 function currency(){try{const v=localStorage.getItem(key());if(codes.includes(v))return v}catch{}return 'THB'}
 function choose(code){if(codes.includes(code))try{localStorage.setItem(key(),code)}catch{}}
 function amount(units,rate,code,withCode=true){
  const [whole,frac='']=String(rate).split('.')
  const digits=code==='VND'?0:2, denominator=10n**BigInt(6+frac.length)
  const minor=(units*BigInt(whole+frac)*10n**BigInt(digits)+denominator/2n)/denominator
  const value=digits?(minor/100n).toLocaleString('en-US')+'.'+String(minor%100n).padStart(2,'0'):minor.toLocaleString('en-US')
  return symbol[code]+value+(withCode?' '+code:'')
 }
 async function read(){
  const res=await fetch('/market',{cache:'no-store',signal:AbortSignal.timeout(11000)})
  if(!res.ok)throw Error('Rates unavailable')
  const data=await res.json()
  if(!codes.every(c=>Number.isFinite(data.rates?.[c])&&data.rates[c]>0))throw Error('Missing rate')
  return data
 }
 function time(data){return (data.stale?'Stale · ':'')+'CoinGecko · '+new Date(data.updated).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false})}
 function mount(node,card,origin='home'){
  if(!node)return ()=>{}
  let code=currency(),units=null,price=null,checked=0,loading=false
  node.innerHTML='<div class="equiv db-equivalent" aria-live="polite"></div><div class="coins db-coins" role="group" aria-label="Reference currency">'+codes.map(c=>'<button type="button">'+c+'</button>').join('')+'</div><small class=asof></small>'
  const buttons=node.querySelectorAll('button'),line=node.querySelector('.equiv'),stamp=node.querySelector('.asof')
  if(card){card.className='rate db-rate';card.type='button';card.onclick=()=>guide(origin)}
  function render(){
   for(const b of buttons)b.setAttribute('aria-pressed',b.textContent===code)
   line.textContent=units===null?'Connect for an estimate':!price?(loading?'Loading rates…':'Rate unavailable'):'≈ '+amount(units,price.rates[code],code)
   stamp.textContent=units===null?'Market reference only':price?time(price)+' · Estimate':loading?'CoinGecko':'CoinGecko · Will retry'
   if(card)card.innerHTML='<span class=db-rate-title><b>'+names[code]+'</b><small>Travel rates · '+(price?(price.stale?'Stale reference':'CoinGecko'):'Market reference')+'</small></span><span class=db-rate-value>'+(price?'1 USDC = '+amount(1000000n,price.rates[code],code,false):loading?'Loading…':'View rates')+' <span aria-hidden=true>›</span></span>'
  }
  buttons.forEach(b=>b.onclick=()=>{code=b.textContent;choose(code);render()})
  render()
  return async balance=>{
   units=balance
   if(units===null||loading||Date.now()-checked<120000)return render()
   loading=true;render()
   try{price=await read()}catch{price=null}
   checked=Date.now();loading=false;render()
  }
 }
 async function guide(origin='accountView'){
  if(!['home','wallet','accountView'].includes(origin))origin='accountView'
  select(origin==='home'?0:origin==='wallet'?1:4)
  const label=origin==='home'?'Home':origin==='wallet'?'Wallet':'Profile'
  a.innerHTML='<button class=pback>← '+label+'</button><h2>Travel rates</h2><div class="tabs db-rate-tabs" role=group aria-label="Travel currency">'+codes.map(c=>'<button type=button>'+c+'</button>').join('')+'</div><div id=marketGuide><section>Loading CoinGecko rates…</section></div><p>Market references only · Test tokens have no cash value. No conversion or executable quote is offered.</p><button class=secondary id=reloadRates>Refresh rates</button>'
  a.querySelector('.pback').onclick=()=>({home,wallet,accountView}[origin]())
  const box=document.getElementById('marketGuide'),buttons=[...a.querySelectorAll('.db-rate-tabs button')]
  let data=null,code=currency(),error=false
  function paint(){
   buttons.forEach(b=>b.setAttribute('aria-pressed',b.textContent===code))
   if(!data){box.innerHTML='<section>'+(error?'CoinGecko rates unavailable. Please try again later.':'Loading CoinGecko rates…')+'</section>';return}
   box.innerHTML='<section class="hero db-travel"><small>'+names[code]+'</small><h1>'+amount(1000000n,data.rates[code],code,false)+'</h1><b>1 USDC</b><small>'+time(data)+' · Reference</small></section><h2>Currency guide · '+code+'</h2><section>'+[5,10,20,50,100].map(v=>line(v+' USDC',amount(BigInt(v)*1000000n,data.rates[code],code,false))).join('')+'</section>'
  }
  buttons.forEach(b=>b.onclick=()=>{code=b.textContent;choose(code);paint()})
  document.getElementById('reloadRates').onclick=()=>guide(origin)
  paint();try{data=await read()}catch{error=true}if(box.isConnected)paint()
 }
 return {mount,guide,choose,options:()=>codes.map(c=>'<option '+(currency()===c?'selected':'')+'>'+c+'</option>').join('')}
})()
