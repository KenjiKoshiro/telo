'use strict';
window.marketView=(()=>{
 const codes=['THB','MYR','SGD','VND'],symbol={THB:'฿',MYR:'RM ',SGD:'S$',VND:'₫'}
 let key=()=> 'v16:currency:'+person14
 function currency(){
  try{const v=localStorage.getItem(key());if(codes.includes(v))return v}catch{}
  return 'THB'
 }
 function choose(code){if(codes.includes(code))try{localStorage.setItem(key(),code)}catch{}}
 function amount(units,rate,code){
  // Keep the balance in millionths of a USDC and round once in fiat minor units.
  const [whole,frac='']=String(rate).split('.')
  const digits=code==='VND'?0:2
  const denominator=10n**BigInt(6+frac.length)
  const minor=(units*BigInt(whole+frac)*10n**BigInt(digits)+denominator/2n)/denominator
  const value=digits?(minor/100n).toLocaleString('en-US')+'.'+String(minor%100n).padStart(2,'0'):minor.toLocaleString('en-US')
  return symbol[code]+value+' '+code
 }
 async function read(){
  const res=await fetch('/market',{cache:'no-store',signal:AbortSignal.timeout(11000)})
  if(!res.ok)throw Error()
  return res.json()
 }
 function time(data){
  return (data.stale?'Stale · ':'')+'CoinGecko · '+new Date(data.updated).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false})
 }
 function mount(node){
  if(!node)return ()=>{}
  let code=currency(),units=null,price=null,checked=0,loading=false
  node.innerHTML='<div class=equiv aria-live=polite></div><div class=coins role=group aria-label="Reference currency">'+codes.map(c=>'<button>'+c+'</button>').join('')+'</div><small class=asof></small>'
  const buttons=node.querySelectorAll('button'),line=node.querySelector('.equiv'),stamp=node.querySelector('.asof')
  function render(){
   for(const b of buttons)b.setAttribute('aria-pressed',b.textContent===code)
   line.textContent=units===null?'Connect for an estimate':!price?(loading?'Loading rates…':'Rate unavailable'):'≈ '+amount(units,price.rates[code],code)
   line.style.fontSize=line.textContent.length>23?'14px':'16px'
   stamp.textContent=units===null?'Market reference only':price?time(price)+' · Estimate':loading?'CoinGecko':'CoinGecko · Will retry'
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
 async function guide(){
  select(4)
  a.innerHTML='<button class=pback onclick="accountView()">← Profile</button><h2>Travel rates</h2><section id=marketGuide>Loading CoinGecko rates…</section><p>Market references for 1 USDC. Test tokens have no cash value. No conversion or executable quote is offered.</p><button class=secondary onclick="marketView.guide()">Refresh rates</button>'
  const box=document.getElementById('marketGuide')
  try{
   const data=await read()
   box.innerHTML=codes.map(c=>line(c,amount(1000000n,data.rates[c],c))).join('')+'<p>'+time(data)+'</p>'
  }catch{box.textContent='CoinGecko rates unavailable. Please try again later.'}
 }
 return {mount,guide,choose,options:()=>codes.map(c=>'<option '+(currency()===c?'selected':'')+'>'+c+'</option>').join('')}
})()
