// Only the local HTTP server writes this journal; the keeper reads it.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
const file=new URL('../booking-outcomes.local.json',import.meta.url);
export function queue(){
 try{const d=JSON.parse(readFileSync(file,'utf8'));if(!Array.isArray(d))throw Error('Malformed booking outcome journal');return d}
 catch(e){if(e.code==='ENOENT')return [];throw e}
}
export function enqueue(record){
 const all=queue();
 if(all.some(x=>x.contract.toLowerCase()===record.contract.toLowerCase()&&x.id===record.id))throw Error('Outcome already queued. Wait for the keeper to confirm it.');
 if(all.length>=1000)throw Error('Booking queue full.');
 all.push(record);const tmp=new URL('../booking-outcomes.local.tmp',import.meta.url);
 writeFileSync(tmp,JSON.stringify(all,null,2),{mode:0o600});renameSync(tmp,file)
}
