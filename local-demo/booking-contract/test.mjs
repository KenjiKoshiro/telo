// LOCAL Ganache only. Uses generated disposable addresses and mocked Kleros; never touches public RPC.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
const solc=req('solc'),ganache=req('ganache'),{createPublicClient,createWalletClient,custom}=await import('viem');
const {privateKeyToAccount}=await import('viem/accounts');
const mock=`// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;
contract Token { mapping(address=>uint256) public balanceOf; mapping(address=>mapping(address=>uint256)) public allowance;
function mint(address a,uint256 n) external{balanceOf[a]+=n;} function approve(address a,uint256 n) external returns(bool){allowance[msg.sender][a]=n;return true;}
function transfer(address to,uint256 n) external returns(bool){require(balanceOf[msg.sender]>=n);balanceOf[msg.sender]-=n;balanceOf[to]+=n;return true;}
function transferFrom(address from,address to,uint256 n) external returns(bool){require(balanceOf[from]>=n&&allowance[from][msg.sender]>=n);allowance[from][msg.sender]-=n;balanceOf[from]-=n;balanceOf[to]+=n;return true;}}
interface R {function rule(uint256,uint256) external;}
contract Court {uint256 public next; mapping(uint256=>address) public cases; function arbitrationCost(bytes calldata) external pure returns(uint256){return 1000;}
function createDispute(uint256 n,bytes calldata) external payable returns(uint256){require(n==2&&msg.value==1000);cases[next]=msg.sender;return next++;}
function resolve(uint256 id,uint256 ruling) external{R(cases[id]).rule(id,ruling);}}
`;
const output=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{'Mock.sol':{content:mock}},settings:{evmVersion:'paris',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}})));
if(output.errors?.some(e=>e.severity==='error'))throw Error(JSON.stringify(output.errors));
const art=JSON.parse(readFileSync(new URL('BookingEscrow.json',import.meta.url),'utf8'));
const chain={id:1337,name:'Ganache local',nativeCurrency:{name:'Test ETH',symbol:'ETH',decimals:18},rpcUrls:{default:{http:['http://localhost']}}};
const provider=ganache.provider({logging:{quiet:true},chain:{chainId:1337},wallet:{totalAccounts:5}});
const client=createPublicClient({chain,transport:custom(provider)}),accounts=Object.values(provider.getInitialAccounts()).map(v=>privateKeyToAccount(v.secretKey)),wallets=accounts.map(account=>createWalletClient({account,chain,transport:custom(provider)}));
const [buyer,seller,keeper,attacker]=accounts.map(a=>a.address)
async function deploy(abi,bytecode,args=[]){const h=await wallets[2].deployContract({abi,bytecode,args});const r=await client.waitForTransactionReceipt({hash:h});assert.equal(r.status,'success');return r.contractAddress}
async function send(w,address,abi,fn,args=[],value=0n){const {request}=await client.simulateContract({account:accounts[w],address,abi,functionName:fn,args,value});const h=await wallets[w].writeContract(request);const r=await client.waitForTransactionReceipt({hash:h});assert.equal(r.status,'success');return r}
const tokenArt=output.contracts['Mock.sol'].Token,courtArt=output.contracts['Mock.sol'].Court;
const token=await deploy(tokenArt.abi,'0x'+tokenArt.evm.bytecode.object),court=await deploy(courtArt.abi,'0x'+courtArt.evm.bytecode.object);
const escrow=await deploy(art.abi,art.bytecode,[token,buyer,seller,keeper,court,'0x',1n,'/ipfs/LOCAL-TEST-ONLY']);
const tx=(w,fn,args,value)=>send(w,escrow,art.abi,fn,args,value),read=(fn,args=[])=>client.readContract({address:escrow,abi:art.abi,functionName:fn,args});
const balance=who=>client.readContract({address:token,abi:tokenArt.abi,functionName:'balanceOf',args:[who]});
const jump=async s=>{await provider.request({method:'evm_increaseTime',params:[s]});await provider.request({method:'evm_mine',params:[]})}
await send(0,token,tokenArt.abi,'mint',[buyer,100000000n]);
await send(0,token,tokenArt.abi,'approve',[escrow,100000000n]);
const book=async(amount=2000000n)=>{const id=await read('count');const date=(await client.getBlock()).timestamp+120n;await tx(0,'createBooking',[amount,date,true]);return id}
try{
 let id=await book();
 assert.equal(await balance(buyer),98000000n);assert.equal(await balance(seller),0n);
 await assert.rejects(tx(2,'reportOutcome',[id,1]));await assert.rejects(tx(2,'settle',[id]));
 await jump(121);await assert.rejects(tx(3,'reportOutcome',[id,1]));await tx(2,'reportOutcome',[id,1]);await assert.rejects(tx(2,'settle',[id]));
 await jump(31);await tx(2,'settle',[id]);assert.equal(await balance(seller),2000000n);await assert.rejects(tx(2,'settle',[id]));
 id=await book(3000000n);await jump(121);await tx(2,'reportOutcome',[id,2]);await jump(31);await tx(3,'settle',[id]);assert.equal(await balance(buyer),96500000n);assert.equal(await balance(seller),3500000n);
 id=await book();await jump(121);await tx(2,'reportOutcome',[id,2]);await assert.rejects(tx(3,'challenge',[id],1000n));await assert.rejects(tx(0,'challenge',[id],999n));await tx(0,'challenge',[id],1000n);
 let r=await read('bookings',[id]);assert.equal(r[3],2);const disputeId=r[6];
 await jump(60);await assert.rejects(tx(2,'settle',[id]));await assert.rejects(tx(3,'rule',[disputeId,1n]));await send(2,court,courtArt.abi,'resolve',[disputeId,1n]);assert.equal(await balance(seller),5500000n);await assert.rejects(tx(2,'settle',[id]));
 id=await book();await jump(181);await tx(1,'challenge',[id],1000n);r=await read('bookings',[id]);assert.equal(r[3],2);await send(2,court,courtArt.abi,'resolve',[r[6],0n]);assert.equal(await balance(seller),6500000n);assert.equal(await balance(escrow),0n);
 console.log('PASS: actual Solidity lifecycle on local EVM: funding, date & role guards, 100% check-in, 50/50 no-show, duplicate payout rejection, dispute freeze, arbitrator-only callback, missing report challenge and ruling-0 fallback.')
}finally{await provider.disconnect()}
