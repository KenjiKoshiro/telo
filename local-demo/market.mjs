// One shared request for all accounts. No wallet or user information is sent.
const url='https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=thb,sgd,vnd,myr&include_last_updated_at=true'
export function market(fetchPrice=fetch,now=Date.now){
 let last,flight,next=0,failed=false
 async function refresh(){
  const key=process.env.COINGECKO_DEMO_API_KEY?.trim()
  try{
   const response=await fetchPrice(url,{headers:key?{'x-cg-demo-api-key':key}:{},signal:AbortSignal.timeout(9000),redirect:'error'})
   if(!response.ok)throw Error('Unavailable')
   const data=(await response.json())['usd-coin']
   const updated=data.last_updated_at*1000
   if(!Number.isSafeInteger(updated)||updated>now()+120000||updated<now()-3600000||updated<(last?.updated||0))throw Error('Bad timestamp')
   const rates={}
   for(const code of ['THB','MYR','SGD','VND']){
    const r=data[code.toLowerCase()]
    if(!Number.isFinite(r)||r<0.000001||r>100000000)throw Error('Invalid rate')
    rates[code]=r
   }
   last={updated,rates}
   failed=false
  }catch{failed=true}
  finally{next=now()+120000;flight=null}
 }
 return async()=>{
  if(now()>=next)await (flight??=refresh())
  if(!last||now()-last.updated>3600000)return null
  return {...last,stale:failed||now()-last.updated>600000}
 }
}
