'use strict';
// Adapted from the team escrow devnet module; checked against the Kleros EscrowUniversal ABI.
(()=>{
const ESCROW='0xec3984f38c3535ab272c94eecf76ca67820a55a7',USDC='0x75faf114eafb1bdbe2f0316df893fd58ce46aa4d',CHAIN='0x66eee',MAX=100000000n
const SEL={create:'0x688d8069',pay:'0xef48eee6',refund:'0xfe43a992',execute:'0xee22610b',propose:'0xb2b96792',accept:'0x93ee2678',feeBuyer:'0x2be6d005',feeSeller:'0x3bf54724',timeoutBuyer:'0xe77d0bd3',timeoutSeller:'0x1bd1823a',transactions:'0x9ace38c2',approve:'0x095ea7b3',allowance:'0xdd62ed3e',balance:'0x70a08231',arbitrator:'0x6cc6cde1',extra:'0x0c7ac7b6',cost:'0xf7434ea9',settlementTimeout:'0x441080fe',feeTimeout:'0xb329036b',cap:'0xf05a59f9'}
const createdTopic='0xb96ca2c0c34e2ad6384277748b8101f4bddc3cbeaad7086e59cd315bd19aa8c5'
const lower=x=>String(x).toLowerCase(),addr=x=>/^0x[0-9a-f]{40}$/i.test(x),hash=x=>/^0x[0-9a-f]{64}$/i.test(x),hex=n=>'0x'+BigInt(n).toString(16)
function word(n){const s=BigInt(n).toString(16);if(s.startsWith('-')||s.length>64)throw Error('Invalid uint256');return s.padStart(64,'0')}
function aw(a){if(!addr(a))throw Error('Invalid address');return lower(a).slice(2).padStart(64,'0')}
function tail(s){const b=new TextEncoder().encode(s);if(b.length>1024)throw Error('Terms URI too long');const h=Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');return word(b.length)+h.padEnd(Math.ceil(h.length/64)*64,'0')}
const encode={
 approve:n=>SEL.approve+aw(ESCROW)+word(n),
 create:(units,deadline,uri,buyer,seller)=>SEL.create+word(units)+aw(USDC)+word(deadline)+word(192)+aw(buyer)+aw(seller)+tail(uri),
 action:(kind,id,n)=>SEL[kind]+word(id)+(n===undefined?'':word(n)),
 read:id=>SEL.transactions+word(id),
 allowance:a=>SEL.allowance+aw(a)+aw(ESCROW),
 balance:a=>SEL.balance+aw(a)
}
function words(data){if(!/^0x(?:[0-9a-f]{64})+$/i.test(data))throw Error('Invalid contract response');return data.slice(2).match(/.{64}/g)}
function decode(data){const w=words(data);if(w.length!==12)throw Error('Invalid escrow state');const num=i=>BigInt('0x'+w[i]),ad=i=>'0x'+w[i].slice(-40).toLowerCase();return {buyer:ad(0),seller:ad(1),amount:num(2),settlementBuyer:num(3),settlementSeller:num(4),deadline:num(5),disputeID:num(6),buyerFee:num(7),sellerFee:num(8),lastFeePaymentTime:num(9),status:Number(num(10)),token:ad(11)}}
const rpc=(p,method,...params)=>p.request({method,params})
const call=(p,to,data)=>rpc(p,'eth_call',{to,data},'latest')
async function read(p,id,me,peer){const t=decode(await call(p,ESCROW,encode.read(id)));if(t.token!==USDC||!((t.buyer===lower(me)&&t.seller===lower(peer))||(t.seller===lower(me)&&t.buyer===lower(peer)))||t.status>6)throw Error('This escrow is not between your two configured test wallets.');return t}
async function fee(p,t,me){const ar=words(await call(p,ESCROW,SEL.arbitrator));if(ar.length!==1)throw Error('Invalid arbitrator');const arbitrator='0x'+ar[0].slice(-40);const extra=words(await call(p,ESCROW,SEL.extra));if(extra[0]!==word(32)||extra.length<2)throw Error('Invalid arbitration parameters');const len=Number(BigInt('0x'+extra[1]));if(len>512||len<32||extra.length!==2+Math.ceil(len/32))throw Error('Invalid arbitration parameters');const cost=BigInt(await call(p,arbitrator,SEL.cost+extra.join('')));const paid=t.buyer===lower(me)?t.buyerFee:t.sellerFee;return cost>paid?cost-paid:0n}
async function timing(p){const [block,settlement,timeout]=await Promise.all([rpc(p,'eth_getBlockByNumber','latest',false),call(p,ESCROW,SEL.settlementTimeout),call(p,ESCROW,SEL.feeTimeout)]);return {now:BigInt(block.timestamp),settlement:BigInt(settlement),timeout:BigInt(timeout)}}
async function verifyDeployment(p){
 const code=await rpc(p,'eth_getCode',ESCROW,'latest')
 if(!/^0x[0-9a-f]{19032}$/i.test(code))throw Error('Unexpected Kleros devnet bytecode. Protected Pay disabled.')
 const bytes=Uint8Array.from(code.slice(2).match(/../g),x=>parseInt(x,16))
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!=='7d2e9025901b56df702998223bd595517e58c71c30554b71b7293e455ac44cc5')throw Error('Kleros devnet deployment differs from the pinned official ABI. Protected Pay disabled.')
}
const validURI=s=>/^ipfs:\/\/(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{40,100})$/.test(s)||/^\/ipfs\/(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{40,100})$/.test(s)
const demoURI='data:application/json,%7B%22title%22%3A%22Telo%20test%20booking%22%2C%22description%22%3A%22Test%20tokens%20only%3B%20refund%20if%20service%20cancelled.%20No%20real%20goods%20or%20services.%22%7D'
async function validate(p,tx,me,peer){
 await verifyDeployment(p)
 const to=lower(tx.to),data=lower(tx.data),value=BigInt(tx.value),s=data.slice(0,10),w=words('0x'+data.slice(10)),n=i=>BigInt('0x'+w[i]),ad=i=>'0x'+w[i].slice(-40)
 if(to===USDC&&s===SEL.approve&&w.length===2&&ad(0)===ESCROW&&n(1)>0n&&n(1)<=MAX&&value===0n)return 'Approve exactly the test USDC amount for Kleros escrow'
 if(to!==ESCROW)throw Error('Only the known Kleros devnet contract is supported.')
 const clock=await timing(p)
 if(s===SEL.create){
  if(w.length<7||n(0)<=0n||n(0)>MAX||ad(1)!==USDC||n(2)<clock.now+60n||n(2)>clock.now+86400n||n(3)!==192n||ad(4)!==lower(me)||ad(5)!==lower(peer)||value!==0n)throw Error('Invalid Protected Pay request')
  const len=n(6);if(len>1024n||w.length!==7+Math.ceil(Number(len)/32))throw Error('Invalid terms URI')
  const uri=new TextDecoder().decode(Uint8Array.from(w.slice(7).join('').slice(0,Number(len)*2).match(/../g)||[],x=>parseInt(x,16)))
  if(!validURI(uri)&&uri!==demoURI)throw Error('Invalid terms URI')
  const allow=BigInt(await call(p,USDC,encode.allowance(me)));if(allow<n(0))throw Error('Approve test USDC first')
  return 'Lock test USDC in Protected Pay until service delivery or settlement'
 }
 const kind=Object.keys(SEL).find(k=>SEL[k]===s),id=n(0),t=await read(p,id,me,peer),buyer=t.buyer===lower(me),st=t.status,elapsed=clock.now-t.lastFeePaymentTime
 if(st===6||st===5||!t.amount)throw Error('No actionable escrow balance.')
 if(['pay','refund','propose'].includes(kind)){if(w.length!==2||n(1)>t.amount||value!==0n)throw Error('Invalid escrow amount')}
 else if(w.length!==1)throw Error('Invalid escrow action')
 if(kind==='pay'&&buyer&&st===0&&n(1)===t.amount)return 'Release all remaining test USDC to provider'
 if(kind==='refund'&&!buyer&&st===0&&n(1)===t.amount)return 'Refund all remaining test USDC to buyer'
 if(kind==='execute'&&st===0&&clock.now>=t.deadline&&value===0n)return 'Release expired escrow to provider'
 if(kind==='propose'&&((st===0&&clock.now<t.deadline)||(buyer&&st===1)||(!buyer&&st===2)))return 'Propose settlement (amount allocated to provider)'
 if(kind==='accept'&&((buyer&&st===1)||(!buyer&&st===2))&&value===0n)return 'Accept the other party’s settlement'
 if(((kind==='feeBuyer'&&buyer&&[1,2,3].includes(st)&&!(st===2&&elapsed<clock.settlement))||(kind==='feeSeller'&&!buyer&&[1,2,4].includes(st)&&!(st===1&&elapsed<clock.settlement)))&&value===await fee(p,t,me))return 'Pay current Kleros arbitration fee with test ETH'
 if(value===0n&&elapsed>=clock.timeout&&((kind==='timeoutBuyer'&&buyer&&st===4)||(kind==='timeoutSeller'&&!buyer&&st===3)))return 'Resolve escrow after other party misses arbitration fee deadline'
 throw Error('Action is not permitted in the current escrow state.')
}
function receiptId(r,me,peer,units,deadline){
 if(r?.status!=='0x1'||lower(r.to)!==ESCROW||lower(r.from)!==lower(me))throw Error('Escrow creation not confirmed')
 const matches=r.logs.filter(l=>lower(l.address)===ESCROW&&lower(l.topics?.[0])===createdTopic&&l.topics?.length===4&&lower(l.topics[2])==='0x'+aw(me)&&lower(l.topics[3])==='0x'+aw(peer))
 if(matches.length!==1||!hash(matches[0].topics[1]))throw Error('Escrow ID could not be verified from receipt')
 const w=words(matches[0].data);if(w.length<5||'0x'+w[1].slice(-40)!==USDC||BigInt('0x'+w[2])!==units||BigInt('0x'+w[3])!==deadline)throw Error('Escrow receipt does not match reviewed amount and deadline')
 return BigInt(matches[0].topics[1])
}
window.TeloKleros=Object.freeze({ESCROW,USDC,CHAIN,MAX,SEL,word,aw,hex,encode,decode,read,call,fee,timing,validate,receiptId,validURI,demoURI,createdTopic,hash,verifyDeployment})
})()
