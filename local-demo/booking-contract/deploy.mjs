// User-operated explicit testnet deployment only. By default prints plan, submits nothing.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createWalletClient,http,parseAbi,decodeEventLog,getAddress} from 'viem';
import {privateKeyToAccount} from 'viem/accounts';
import {arbitrumSepolia} from 'viem/chains';
import {createInterface} from 'node:readline/promises';
import {artifact,client,verify,hashCode,TOKEN,CORE,REGISTRY,EXTRA,RPC,address,lower} from './live.mjs';
const privy=JSON.parse(readFileSync(new URL('../privy.local.json',import.meta.url),'utf8'));
const buyer=process.env.TELO_JUSTIN_WALLET||privy.justin,provider=process.env.TELO_NINA_WALLET||privy.nina;
const reporter=process.env.TELO_BOOKING_REPORTER_ADDRESS;
const policyUri=process.env.TELO_BOOKING_POLICY_URI;
if(![buyer,provider,reporter].every(address)||new Set([buyer,provider,reporter].map(lower)).size!==3)throw Error('Configure distinct buyer, provider and separate reporter addresses.');
if(!/^\/ipfs\/(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{40,100})$/.test(policyUri||''))throw Error('Set TELO_BOOKING_POLICY_URI to the real /ipfs/CID of POLICY.txt. See README.');
if(await client.getChainId()!==421614)throw Error('Arbitrum Sepolia only.');
for(const addr of [TOKEN,CORE,REGISTRY])if(!(await client.getBytecode({address:addr})))throw Error('Missing expected devnet contract.');
const costAbi=parseAbi(['function arbitrationCost(bytes) view returns(uint256)']);
const fee=await client.readContract({address:CORE,abi:costAbi,functionName:'arbitrationCost',args:[EXTRA]});
const canon='https://cdn.kleros.link'+policyUri;
const policyResponse=await fetch(canon,{signal:AbortSignal.timeout(12000)});
if(!policyResponse.ok)throw Error('Policy URI did not resolve through Kleros CDN.');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const expectedPolicy=readFileSync(new URL('POLICY.txt',import.meta.url));
if(digest(Buffer.from(await policyResponse.arrayBuffer()))!==digest(expectedPolicy))throw Error('IPFS content differs from the reviewed POLICY.txt. Do not deploy.');
const template={title:'Telo V19 booking attendance dispute',description:'Test-only Protected Booking. The parties dispute the attendance outcome. The principal is locked pending the ruling.',question:'Did Justin check in or attend the booking as agreed?',answers:[{id:'0x01',title:'Confirmed check-in',description:'The attendance criteria in the policy are supported by credible evidence; Nina receives the full held principal.'},{id:'0x02',title:'Confirmed no-show',description:'The evidence establishes no-show under the policy; the held amount is shared equally subject to indivisible base-unit rounding.'}],policyURI:policyUri,category:'Other',lang:'en_US',version:'1.0',arbitratorAddress:getAddress(CORE),arbitratorChainID:'421614'};
console.log(JSON.stringify({network:'Arbitrum Sepolia 421614',buyer,provider,reporter,usdc:TOKEN,kleros:CORE,registry:REGISTRY,currentArbitrationFeeWei:String(fee),template},null,2));
if(!process.argv.includes('--deploy')){console.log('Plan only. No transactions sent.');process.exit(0)}
if(existsSync(new URL('../booking.local.json',import.meta.url)))throw Error('booking.local.json already exists. Preserve existing bookings; do not replace it accidentally.');
if(process.env.TELO_BOOKING_TESTNET_ACK!=='ARBITRUM_SEPOLIA_ONLY')throw Error('Set explicit testnet acknowledgment.');
if(!/^0x[0-9a-f]{64}$/i.test(process.env.TELO_BOOKING_REPORTER_KEY||''))throw Error('A separate user-managed test-wallet reporter key is required.');
const account=privateKeyToAccount(process.env.TELO_BOOKING_REPORTER_KEY);
if(lower(account.address)!==lower(reporter))throw Error('Reporter key/address mismatch.');
const wallet=createWalletClient({account,chain:arbitrumSepolia,transport:http(RPC)});
const rl=createInterface({input:process.stdin,output:process.stdout});
try{
 const registryAbi=parseAbi(['function setDisputeTemplate(string,string,string) returns(uint256)','event DisputeTemplate(uint256 indexed _templateId,string indexed _templateTag,string _templateData,string _templateDataMappings)']);
 const {request}=await client.simulateContract({account,address:REGISTRY,abi:registryAbi,functionName:'setDisputeTemplate',args:['',JSON.stringify(template),'']});
 const gas=await client.estimateContractGas(request),price=await client.getGasPrice();
 console.log('Registry estimated gas:',String(gas),'estimated test ETH fee wei:',String(gas*price));
 if(await rl.question('Type REGISTER TEST TEMPLATE to submit the reviewed template: ')!=='REGISTER TEST TEMPLATE')throw Error('Cancelled');
 const registryHash=await wallet.writeContract(request),registryReceipt=await client.waitForTransactionReceipt({hash:registryHash});
 if(registryReceipt.status!=='success')throw Error('Template registration failed');
 let templateId=null;
 for(const log of registryReceipt.logs){if(lower(log.address)!==REGISTRY)continue;try{const parsed=decodeEventLog({abi:registryAbi,data:log.data,topics:log.topics});if(parsed.eventName==='DisputeTemplate'&&parsed.args._templateData===JSON.stringify(template))templateId=parsed.args._templateId}catch{}}
 if(templateId===null)throw Error('Template ID not verified from receipt.');
 console.log('Registered template',String(templateId),'tx',registryHash);
 const args=[TOKEN,buyer,provider,reporter,CORE,EXTRA,templateId,policyUri];
 const estimated=await client.estimateGas({account,data:(await import('viem')).encodeDeployData({abi:artifact.abi,bytecode:artifact.bytecode,args})});
 console.log('Contract deployment estimated gas:',String(estimated),'estimated test ETH fee wei:',String(estimated*(await client.getGasPrice())));
 if(await rl.question('Type DEPLOY TEST BOOKING CONTRACT to deploy: ')!=='DEPLOY TEST BOOKING CONTRACT')throw Error('Cancelled after template registration. Keep the registry transaction hash.');
 const tx=await wallet.deployContract({abi:artifact.abi,bytecode:artifact.bytecode,args});
 const receipt=await client.waitForTransactionReceipt({hash:tx});if(receipt.status!=='success'||!receipt.contractAddress)throw Error('Deployment not confirmed.');
 const code=await client.getBytecode({address:receipt.contractAddress});
 if(!code)throw Error('No bytecode at receipt contract address.');
 const c={chainId:421614,address:receipt.contractAddress,runtimeSHA256:hashCode(code),buyer,provider,reporter,arbitrator:CORE,token:TOKEN,templateId:String(templateId),policyUri,deploymentHash:tx,templateHash:registryHash};
 await verify(c);writeFileSync(new URL('../booking.local.json',import.meta.url),JSON.stringify(c,null,2),{flag:'wx',mode:0o600});
 console.log('Verified deployment; booking.local.json saved:',tx,receipt.contractAddress)
}finally{rl.close()}
