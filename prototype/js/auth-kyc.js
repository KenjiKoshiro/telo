const stage14=document.querySelector('article'),bar14=document.querySelector('#sessionBar'),status14=document.querySelector('#status14')
const travelers=[
 ['Alex Tan','alex@example.test','12 Apr 1996','Singapore'],
 ['Maya Lin','maya@example.test','07 Sep 1994','Malaysia'],
 ['Narin Dee','narin@example.test','15 Jun 1998','Thailand']]
let pending14=false,person14=0,signed14=false,verified14=false,passport14=false,selfie14=false,reset14=false
const profile14=()=>travelers[person14]
function change14(i){person14=Number(i);passport14=selfie14=false}
function display14(html){
 document.querySelector('.viewport').scrollTop=0;stage14.innerHTML=html
 bar14.hidden=!signed14||verified14;document.querySelector("#mini").open=false
 document.querySelector('header b').textContent=verified14?'Thailand · THB':'V14'
 status14.textContent=signed14?profile14()[0]+' · '+(verified14?'Verified demo':pending14?'Review pending':'Wallet locked'):''
}
function btn14(text,action,style=''){return '<button class="'+style+'" onclick="'+action+'">'+text+'</button>'}
function banner14(title,caption){return `<section class=hero><svg aria-hidden=true viewBox="0 0 150 180" fill="none" stroke="#354508">${Array.from({length:18},(_,i)=>'<ellipse cx="76" cy="90" rx="'+(72-i*3)+'" ry="83" transform="rotate('+i*5+' 76 90)"/>').join('')}</svg><h1>${title}</h1><small>${caption}</small></section>`}
function picker14(action){return '<label for="profile14">Sample traveler</label><select id="profile14" onchange="change14(this.value);'+action+'">'+travelers.map(([name],i)=>'<option value="'+i+'" '+(i===person14?'selected':'')+'>'+name+'</option>').join('')+'</select>'}
function field14(title,value){return '<label>'+title+'</label><div class=mockfield>'+value+'</div>'}
const back14=()=>btn14('Back to log in','login14()','link')
function login14(signup=false){
 const [name,email]=profile14()
 display14(banner14(signup?'Join Telo.':'Welcome back.',signup?'Create a sample travel wallet.':'Your travel wallet, wherever you land.')+
 (reset14&&!signup?'<p class=okay>Demo password reset. Your new sample password is ready.</p>':'')+
 '<section><h2>'+(signup?'Sign up':'Log in')+'</h2><small>Offline demo · Use the sample accounts below. No personal details required.</small>'+
 picker14('login14('+signup+')')+field14('Email',email)+field14('Sample password',reset14?'••••••••••••':'••••••••')+
 (signup?'<p>Creating a demo account starts a fresh wallet. Complete identity verification to unlock it.</p>':btn14('Forgot password?','recovery14(0)','link'))+
 btn14(signup?'Create demo account':'Log in with demo account','begin14()')+
 btn14('<span class=google>G</span> Continue with Google · Demo','google14()','secondary')+'</section>'+
 (signup?back14():btn14('New to Telo? Sign up','change14(1);login14(true)','link')))
}
function recovery14(step){
 const [name,email]=profile14()
 display14(banner14(['Reset password','Check your inbox','New password'][step],'Simulated reset · No email is sent.')+'<section>'+
 (step===0?picker14('recovery14(0)')+field14('Demo email',email)+btn14('Send reset link','recovery14(1)'):
 step===1?'<p>Sample reset link for '+email+'</p>'+btn14('Open simulated reset link','recovery14(2)'):
 field14('New sample password','••••••••••••')+field14('Confirm sample password','••••••••••••')+'<p>These placeholders simulate a matching pair. No password is saved.</p>'+btn14('Reset password','reset14=true;login14()'))+'</section>'+back14())
}
function google14(){
 display14(banner14('Choose an account','Google sign-in · Simulation')+'<section><small>Sample profiles only. No Google connection.</small>'+travelers.map(([name,email],i)=>btn14(name+'<br>'+email,'change14('+i+');begin14()','secondary')).join('')+'</section>'+back14())
}
function begin14(){
 if(pending14)return pendingPage14()
 signed14=true;verified14=passport14=selfie14=reset14=false
 display14(banner14('Wallet locked','Identity verification required')+'<section><h2>Hi, '+profile14()[0]+'</h2><p>Complete four demo steps to submit your identity for review.</p>'+['Personal details','Passport','Selfie','Review'].map((t,i)=>'<div class=row><i>'+(i+1)+'</i><div>'+t+'</div></div>').join('')+'<p>No real ID, file or camera access is needed.</p></section>'+btn14('Start verification','kyc14(1)'))
}
function detail14(key,value){return '<div class=row><small>'+key+'</small><b>'+value+'</b></div>'}
function kyc14(step){
 if(pending14)return pendingPage14()
 if(!signed14||verified14||step>2&&!passport14||step>3&&!selfie14)return
 const [name,email,dob,nation]=profile14(),doc=step===2,ready=doc?passport14:selfie14
 const details=detail14('Full name',name)+detail14('Date of birth',dob)+detail14('Nationality',nation)+detail14('Email',email)
 let content=''
 if(step===1)content='<p>Check the fictional details for your selected profile.</p><section>'+details+'</section>'
 else if(step===4)content='<p>Check your sample details before submitting them for review.</p><section>'+details+detail14('Passport','DEMO-00'+(person14+1))+detail14('Selfie','Sample captured')+'</section><p>Verification is simulated locally. Nothing is submitted to an identity service.</p>'
 else content='<p>'+(doc?'Use the sample passport. No files will be opened.':'Use the sample portrait. Your camera stays off.')+'</p><div class=preview><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">'+(doc?'<rect x="18" y="6" width="65" height="88" rx="8"/><circle cx="50" cy="43" r="19"/><ellipse cx="50" cy="43" rx="9" ry="19"/><path d="M31 43H69M34 76H66"/>':'<path d="M5 26V6H26M74 6H95V26M5 74V94H26M74 94H95V74"/><circle cx="50" cy="37" r="18"/><path d="M20 84Q23 62 50 62T80 84"/>')+'</svg><b>'+name+'</b><small>'+(doc?'DEMO-00'+(person14+1):'Portrait placeholder')+'</small></div>'+(ready?'<p class=okay>✓ '+(doc?'Sample passport attached':'Sample selfie captured')+'</p>':btn14(doc?'Simulate passport upload':'Simulate selfie',doc?'passport14=true;kyc14(2)':'selfie14=true;kyc14(3)'))
 display14('<div class=eyebrow>IDENTITY CHECK · '+step+' / 4</div><div class=steps>'+[1,2,3,4].map(i=>'<span class="'+(i<=step?'filled':'')+'"></span>').join('')+'</div><h1>'+['Personal details','Passport upload','Take a selfie','Review details'][step-1]+'</h1>'+content+
 (step===4?btn14('Submit for review','submit14()'):step===1||ready?btn14('Continue','kyc14('+(step+1)+')'):'')+(step>1?btn14('Back','kyc14('+(step-1)+')','link'):''))
}
function submit14(){
 if(!signed14||verified14||pending14||!passport14||!selfie14)return
 pending14=true
 try{
  history.replaceState({telo:'locked'},'')
  history.pushState({telo:'pending'},'')
 }catch{}
 pendingPage14()
}
function pendingPage14(){
 if(!pending14)return
 display14(banner14('Verification pending','Identity check · In review')+
 '<section><div class="row"><i aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg></i><div><b>Review usually takes around 3 business days.</b></div></div><p>This is a demo estimate. Actual review times may vary.</p>'+
 detail14('Application','✓ Submitted')+detail14('Wallet','Locked until approval')+'</section>'+
 '<p>Want to try the wallet now? Simulate approval to unlock all demo features.</p>'+
 btn14('Skip waiting — demo only','unlock14()')+btn14('Back to home','lockedHome14()','secondary'))
}
function lockedHome14(){
 if(!pending14)return
 display14(banner14('Wallet locked','Verification pending')+
 '<section><h2>Hi, '+profile14()[0]+'</h2><p>Your application is already in review. Payments, transfers and top-ups will be available after approval.</p>'+detail14('Status','In review')+'</section>'+
 btn14('View verification status','pendingPage14()'))
}
window.addEventListener('popstate',event=>{
 if(pending14)(event.state?.telo==='pending'?pendingPage14:lockedHome14)()
})
let demoCode=''
function askPin(mode,done){
 if(document.querySelector('.pinpage'))return
 const main=document.querySelector('main'),y=scrollY,d=document.createElement('main')
 const amount=main.querySelector('.money')?.textContent||''
 d.className='pinpage';main.hidden=true;main.after(d);scrollTo(0,0)
 let live=true
 try{history.pushState({pin:true},'')}catch{}
 function back(){if(live)cancel()}
 function escape(e){if(e.key==='Escape')cancel()}
 addEventListener('popstate',back);addEventListener('keydown',escape)
 let first='',step=mode==='change'?'old':mode==='pay'?'pay':'new'
 function closePin(){live=false;removeEventListener('popstate',back);removeEventListener('keydown',escape);d.remove();main.hidden=false;scrollTo(0,y);first=''}
 function cancel(){closePin();if(mode==='setup')logout14()}

 function paint(error=''){
 d.innerHTML=`<header><strong>Telo<span>.</span></strong><small>Demo only</small></header><article><div class=pinmark><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg></div><h2>${({new:mode==='reset'?'Reset demo PIN':'Create a demo PIN',old:'Current demo PIN',repeat:'Confirm demo PIN',pay:'Enter demo PIN'})[step]}</h2><p>${mode==='pay'?'<b>'+amount+'</b><br>':''}Use six test digits only, e.g. 246810. Never use a real PIN. This code lasts until logout.</p><form autocomplete=off><input aria-label="Six test digits" inputmode=numeric type=password autocomplete=off maxlength=6 style="text-align:center;letter-spacing:8px;font-size:24px;width:100%;padding:14px;background:var(--sub);color:var(--fg);border-radius:14px;border:1px solid var(--stroke)"><p role=alert>${error}</p><button>${step==='pay'?'Approve demo transaction':step==='repeat'?'Save PIN':'Continue'}</button><button type=button class=secondary>${mode==='setup'?'Cancel and log out':'Cancel'}</button></form></article>`
 const field=d.querySelector('input')
 d.querySelector('[type=button]').onclick=cancel
 field.oninput=()=>field.value=field.value.replace(/[^0-9]/g,'')
 d.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 if(!live)return;const v=field.value
 if(!/^[0-9]{6}$/.test(v))return paint('Enter exactly six digits.')
 if(step==='new'){first=v;step='repeat';return paint()}
 if(step==='repeat'){
 if(first!==v){step='new';first='';return paint('Codes did not match. Start again.')}
 demoCode=v;closePin();return
 }
 if(v!==demoCode)return paint('Incorrect demo PIN. Try again.')
 if(step==='old'){step='new';return paint()}
 closePin();done();scrollTo(0,0)
 }
 field.focus()
 }
 paint()
}
function unlock14(){
 if(!pending14)return
 pending14=false
 if(!signed14||verified14||!passport14||!selfie14)return
 verified14=true;display14('');stage14.classList.remove('gate')
 document.querySelector('nav').hidden=false
 const walletScript=document.createElement('script')
 walletScript.src='js/wallet.js'
 document.body.appendChild(walletScript);askPin("setup")
}
function logout14(){demoCode=""
 pending14=signed14=verified14=passport14=selfie14=reset14=false;person14=0
 document.querySelector('nav').hidden=true
 display14('');location.reload()
}
login14()
