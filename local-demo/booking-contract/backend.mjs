import {config,verify,read,booking,readBooking,client,lower,courtURL} from './live.mjs';
import {queue,enqueue} from './queue.mjs';
export async function liveBackend(users){
 const c=config();
 if(lower(c.buyer)!==lower(users[0])||lower(c.provider)!==lower(users[1]))throw Error('Configured booking parties differ from the Privy accounts.');
 await verify(c);
 const emails=['justin@example.test','nina@example.test'];
 return async(email,path,body)=>{
  const who=emails.indexOf(email);if(who<0)throw Error('Use Justin or Nina demo account.');
  await verify(c);
  const block=await client.getBlock(),serverTime=Number(block.timestamp)*1000;
  if(path==='/api/bookings-chain'){
   const n=Number(await read(c,'count')),start=Math.max(0,n-30);
   const entries=await Promise.all(Array.from({length:n-start},(_,i)=>read(c,'bookings',[BigInt(start+i)]).then(row=>booking(row,start+i))));
   const queued=queue().filter(x=>lower(x.contract)===lower(c.address))
   return {mode:'testnet',who,serverTime,courtURL,bookings:entries.reverse().map(b=>({...b,queued:b.state==='held'?queued.find(q=>q.id===b.id)?.outcome:null}))}
  }
  if(path==='/api/bookings-chain/outcome'){
   if(who!==1)throw Error('Only Nina can confirm this demo outcome.');
   const b=await readBooking(c,body?.id);
   if(b.state!=='held'||serverTime<b.bookingAt)throw Error('Booking is not eligible for an outcome.');
   if(!['checked-in','no-show'].includes(body.outcome))throw Error('Invalid booking outcome.');
   enqueue({contract:c.address,id:String(b.id),outcome:body.outcome,recordedAt:Date.now()});
   return {queued:true,message:'Provider outcome queued. The separately running keeper broadcasts it; wait for chain confirmation.'}
  }
  throw Error('Unknown live booking request.');
 }
}
