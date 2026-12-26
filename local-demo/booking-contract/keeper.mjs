// Opt-in testnet keeper. User owns the separately funded reporter key.
// No key is persisted or served. This script never accesses a Privy user key.
import {privateKeyToAccount} from 'viem/accounts';
import {createWalletClient,http} from 'viem';
import {arbitrumSepolia} from 'viem/chains';
import {config,verify,read,readBooking,client,artifact,lower,RPC} from './live.mjs';
import {queue} from './queue.mjs';
const live=process.argv.includes('--run');
const c=await verify(config());
let account,wallet;
if(live){
 if(process.env.TELO_BOOKING_TESTNET_ACK!=='ARBITRUM_SEPOLIA_ONLY')throw Error('Set explicit testnet acknowledgment first.');
 if(!/^0x[0-9a-f]{64}$/i.test(process.env.TELO_BOOKING_REPORTER_KEY||''))throw Error('Provide a separate reporter test-wallet key as an environment variable; never paste a real wallet key.');
 account=privateKeyToAccount(process.env.TELO_BOOKING_REPORTER_KEY);
 if(lower(account.address)!==lower(c.reporter))throw Error('Wrong reporter signer.');
 wallet=createWalletClient({account,chain:arbitrumSepolia,transport:http(RPC)});
}
const once=async()=>{
 const block=await client.getBlock(),timestamp=Number(block.timestamp)*1000;
 async function submit(fn,args){
  // Hard allowlist: reporter may only attest outcomes and request eligible automatic settlement.
  if(!['reportOutcome','settle'].includes(fn))throw Error('Unsupported keeper action.');
  if(!live){console.log('DRY RUN:',fn,args.map(String));return}
  await verify(c);
  const gas=await client.estimateContractGas({account,address:c.address,abi:artifact.abi,functionName:fn,args});
  const gasPrice=await client.getGasPrice(),cap=gas*15n/10n*gasPrice*3n;
  const limit=BigInt(process.env.TELO_BOOKING_GAS_BUDGET_WEI||'1000000000000000');
  if(cap>limit)throw Error('Keeper gas cost exceeds user-configured test ETH budget.');
  const {request}=await client.simulateContract({account,address:c.address,abi:artifact.abi,functionName:fn,args,gas:gas*15n/10n,maxFeePerGas:gasPrice*3n,maxPriorityFeePerGas:gasPrice/5n});
  const tx=await wallet.writeContract(request);
  const receipt=await client.waitForTransactionReceipt({hash:tx,timeout:90000});
  if(receipt.status!=='success')throw Error('Keeper tx reverted: '+tx);
  console.log('Confirmed',fn,tx)
 }
 for(const q of queue().filter(q=>lower(q.contract)===lower(c.address))){
  const b=await readBooking(c,q.id)
  if(b.state==='held'&&timestamp>=b.bookingAt&&['checked-in','no-show'].includes(q.outcome))await submit('reportOutcome',[BigInt(q.id),q.outcome==='checked-in'?1:2])
 }
 const count=Number(await read(c,'count'));
 for(let i=0;i<count;i++){
  const b=await readBooking(c,i)
  if(b.state==='challenge'&&timestamp>=b.challengeUntil)await submit('settle',[BigInt(i)])
 }
}
if(live){console.log('Only Arbitrum Sepolia; restricted keeper is running. Press Ctrl+C to stop.');while(true){try{await once()}catch(e){console.error('Keeper loop paused this iteration:',e.shortMessage||e.message)}await new Promise(resolve=>setTimeout(resolve,5000))}}
else {await once();console.log('Dry run completed. No transactions sent.')}
