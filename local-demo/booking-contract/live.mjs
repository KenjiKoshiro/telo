// Read-only testnet access. Imported only when booking.local.json is configured.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createPublicClient,http} from 'viem';
import {arbitrumSepolia} from 'viem/chains';

export const TOKEN='0x75faf114eafb1bdbe2f0316df893fd58ce46aa4d';
export const CORE='0x1bd44c4a4511dbfa7dc1d5bc201635596e7200f9'; // official Kleros v2 devnet, not regular testnet
export const REGISTRY='0xc852f94f90e3b06da6ecfb61d76561ecfb94613f';
export const EXTRA='0x'+'1'.padStart(64,'0')+'1'.padStart(64,'0'); // devnet court 1, one juror
export const courtURL='https://dev--kleros-v2-testnet.netlify.app/';
export const RPC=process.env.TELO_BOOKING_RPC||'https://sepolia-rollup.arbitrum.io/rpc';
export const artifact=JSON.parse(readFileSync(new URL('BookingEscrow.json',import.meta.url),'utf8'));
export const lower=x=>String(x).toLowerCase();
export const address=x=>/^0x[0-9a-f]{40}$/i.test(x)&&!/^0x0{40}$/i.test(x);
export const hashCode=code=>createHash('sha256').update(Buffer.from(code.slice(2),'hex')).digest('hex');
export function config(){
 const c=JSON.parse(readFileSync(new URL('../booking.local.json',import.meta.url),'utf8'));
 if(![c.address,c.buyer,c.provider,c.reporter].every(address)||[c.buyer,c.provider,c.reporter].map(lower).filter((x,i,a)=>a.indexOf(x)===i).length!==3||!/^[a-f0-9]{64}$/i.test(c.runtimeSHA256)||c.chainId!==421614||lower(c.arbitrator)!==CORE||lower(c.token)!==TOKEN||!/^\d+$/.test(String(c.templateId)))throw Error('Invalid booking.local.json; use the testnet deployer output.');
 return c;
}
export const client=createPublicClient({chain:arbitrumSepolia,transport:http(RPC,{timeout:12000,retryCount:1})});
export const read=(c,fn,args=[])=>client.readContract({address:c.address,abi:artifact.abi,functionName:fn,args});
export async function verify(c){
 if(await client.getChainId()!==421614)throw Error('Booking backend is not on Arbitrum Sepolia.');
 const code=await client.getBytecode({address:c.address});
 if(!code||hashCode(code)!==lower(c.runtimeSHA256))throw Error('Booking contract bytecode differs from configured deployment.');
 const actual=await Promise.all(['token','buyer','provider','reporter','arbitrator','templateId','policyUri','extraData'].map(fn=>read(c,fn)));
 if(lower(actual[0])!==TOKEN||lower(actual[1])!==lower(c.buyer)||lower(actual[2])!==lower(c.provider)||lower(actual[3])!==lower(c.reporter)||lower(actual[4])!==CORE||String(actual[5])!==String(c.templateId)||actual[6]!==c.policyUri||lower(actual[7])!==EXTRA)throw Error('Booking deployment configuration mismatch.');
 const kcode=await client.getBytecode({address:CORE});
 if(!kcode||kcode==='0x')throw Error('Kleros devnet not deployed.');
 return c;
}
export function booking(row,id){
 const [amount,bookingAt,challengeUntil,state,outcome,quick,disputeId,buyerRefund,providerPayout]=row;
 return {id:String(id),amount:Number(amount),bookingAt:Number(bookingAt)*1000,challengeUntil:Number(challengeUntil)*1000,state:['held','challenge','disputed','settled'][state],outcome:[null,'checked-in','no-show'][outcome],quick,disputeId:state===2?String(disputeId):null,buyerRefund:Number(buyerRefund),providerPayout:Number(providerPayout)};
}
export async function readBooking(c,id){
 if(!/^\d{1,4}$/.test(String(id))||BigInt(id)>=await read(c,'count'))throw Error('Booking not found.');
 return booking(await read(c,'bookings',[BigInt(id)]),id)
}
