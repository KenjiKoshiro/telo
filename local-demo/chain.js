'use strict';
(()=>{
const chain='0x66eee', usdc='0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
 users=['0x0Ba442E21c74Ca2B6C76D77531bcB921C1dE757f','0x4c1be75A968ff3ee61ba954838d1BC03717A27bd'],
 event='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
 prior='0x1fccf3d04193734dae6c8c899fe0a416651ac83f640777776ff9576d9c3b1fcd'
const lower=x=>String(x).toLowerCase(),word=x=>lower(x).slice(2).padStart(64,'0'),hex=x=>'0x'+x.toString(16)
const validHash=h=>/^0x[\da-f]{64}$/i.test(h)
const show=(v,d=6)=>{let s=v.toString().padStart(d+1,'0');return (s.slice(0,-d)+'.'+s.slice(-d)).replace(/0+$/,'').replace(/\.$/,'')}
const link=h=>validHash(h)?'<a target="_blank" rel="noopener noreferrer" href="https://sepolia.arbiscan.io/tx/'+h+'">'+h+'</a>':''
let announced
window.addEventListener('eip6963:announceProvider',e=>{if(e.detail?.info?.rdns==='io.metamask'&&e.detail.provider?.isMetaMask)announced=e.detail.provider})
window.dispatchEvent(new Event('eip6963:requestProvider'))
function provider(){
 window.dispatchEvent(new Event('eip6963:requestProvider'))
 return announced|| (window.ethereum?.providers||[window.ethereum]).find(x=>x?.isMetaMask&&!x.isBraveWallet&&!x.isCoinbaseWallet)
}
function match(log,from,to,units){
 return !log.removed&&lower(log.address)===lower(usdc)&&log.topics?.length===3&&
 lower(log.topics[0])===event&&lower(log.topics[1])==='0x'+word(from)&&lower(log.topics[2])==='0x'+word(to)&&
 validHash(log.data)&&BigInt(log.data)===units
}
let dispose=()=>{},manualOff=false,submitting=false
const qr=["<svg version=\"1.1\" xmlns=\"http://www.w3.org/2000/svg\" width=\"164px\" height=\"164px\" viewBox=\"0 0 164 164\"  preserveAspectRatio=\"xMinYMin meet\"><rect width=\"100%\" height=\"100%\" fill=\"white\" cx=\"0\" cy=\"0\"/><path d=\"M16,16l4,0 0,4 -4,0 0,-4z M20,16l4,0 0,4 -4,0 0,-4z M24,16l4,0 0,4 -4,0 0,-4z M28,16l4,0 0,4 -4,0 0,-4z M32,16l4,0 0,4 -4,0 0,-4z M36,16l4,0 0,4 -4,0 0,-4z M40,16l4,0 0,4 -4,0 0,-4z M48,16l4,0 0,4 -4,0 0,-4z M76,16l4,0 0,4 -4,0 0,-4z M96,16l4,0 0,4 -4,0 0,-4z M108,16l4,0 0,4 -4,0 0,-4z M120,16l4,0 0,4 -4,0 0,-4z M124,16l4,0 0,4 -4,0 0,-4z M128,16l4,0 0,4 -4,0 0,-4z M132,16l4,0 0,4 -4,0 0,-4z M136,16l4,0 0,4 -4,0 0,-4z M140,16l4,0 0,4 -4,0 0,-4z M144,16l4,0 0,4 -4,0 0,-4z M16,20l4,0 0,4 -4,0 0,-4z M40,20l4,0 0,4 -4,0 0,-4z M52,20l4,0 0,4 -4,0 0,-4z M80,20l4,0 0,4 -4,0 0,-4z M92,20l4,0 0,4 -4,0 0,-4z M112,20l4,0 0,4 -4,0 0,-4z M120,20l4,0 0,4 -4,0 0,-4z M144,20l4,0 0,4 -4,0 0,-4z M16,24l4,0 0,4 -4,0 0,-4z M24,24l4,0 0,4 -4,0 0,-4z M28,24l4,0 0,4 -4,0 0,-4z M32,24l4,0 0,4 -4,0 0,-4z M40,24l4,0 0,4 -4,0 0,-4z M60,24l4,0 0,4 -4,0 0,-4z M68,24l4,0 0,4 -4,0 0,-4z M80,24l4,0 0,4 -4,0 0,-4z M84,24l4,0 0,4 -4,0 0,-4z M92,24l4,0 0,4 -4,0 0,-4z M100,24l4,0 0,4 -4,0 0,-4z M120,24l4,0 0,4 -4,0 0,-4z M128,24l4,0 0,4 -4,0 0,-4z M132,24l4,0 0,4 -4,0 0,-4z M136,24l4,0 0,4 -4,0 0,-4z M144,24l4,0 0,4 -4,0 0,-4z M16,28l4,0 0,4 -4,0 0,-4z M24,28l4,0 0,4 -4,0 0,-4z M28,28l4,0 0,4 -4,0 0,-4z M32,28l4,0 0,4 -4,0 0,-4z M40,28l4,0 0,4 -4,0 0,-4z M48,28l4,0 0,4 -4,0 0,-4z M52,28l4,0 0,4 -4,0 0,-4z M60,28l4,0 0,4 -4,0 0,-4z M72,28l4,0 0,4 -4,0 0,-4z M76,28l4,0 0,4 -4,0 0,-4z M96,28l4,0 0,4 -4,0 0,-4z M108,28l4,0 0,4 -4,0 0,-4z M112,28l4,0 0,4 -4,0 0,-4z M120,28l4,0 0,4 -4,0 0,-4z M128,28l4,0 0,4 -4,0 0,-4z M132,28l4,0 0,4 -4,0 0,-4z M136,28l4,0 0,4 -4,0 0,-4z M144,28l4,0 0,4 -4,0 0,-4z M16,32l4,0 0,4 -4,0 0,-4z M24,32l4,0 0,4 -4,0 0,-4z M28,32l4,0 0,4 -4,0 0,-4z M32,32l4,0 0,4 -4,0 0,-4z M40,32l4,0 0,4 -4,0 0,-4z M48,32l4,0 0,4 -4,0 0,-4z M52,32l4,0 0,4 -4,0 0,-4z M56,32l4,0 0,4 -4,0 0,-4z M68,32l4,0 0,4 -4,0 0,-4z M72,32l4,0 0,4 -4,0 0,-4z M96,32l4,0 0,4 -4,0 0,-4z M108,32l4,0 0,4 -4,0 0,-4z M112,32l4,0 0,4 -4,0 0,-4z M120,32l4,0 0,4 -4,0 0,-4z M128,32l4,0 0,4 -4,0 0,-4z M132,32l4,0 0,4 -4,0 0,-4z M136,32l4,0 0,4 -4,0 0,-4z M144,32l4,0 0,4 -4,0 0,-4z M16,36l4,0 0,4 -4,0 0,-4z M40,36l4,0 0,4 -4,0 0,-4z M48,36l4,0 0,4 -4,0 0,-4z M52,36l4,0 0,4 -4,0 0,-4z M80,36l4,0 0,4 -4,0 0,-4z M84,36l4,0 0,4 -4,0 0,-4z M92,36l4,0 0,4 -4,0 0,-4z M96,36l4,0 0,4 -4,0 0,-4z M120,36l4,0 0,4 -4,0 0,-4z M144,36l4,0 0,4 -4,0 0,-4z M16,40l4,0 0,4 -4,0 0,-4z M20,40l4,0 0,4 -4,0 0,-4z M24,40l4,0 0,4 -4,0 0,-4z M28,40l4,0 0,4 -4,0 0,-4z M32,40l4,0 0,4 -4,0 0,-4z M36,40l4,0 0,4 -4,0 0,-4z M40,40l4,0 0,4 -4,0 0,-4z M48,40l4,0 0,4 -4,0 0,-4z M56,40l4,0 0,4 -4,0 0,-4z M64,40l4,0 0,4 -4,0 0,-4z M72,40l4,0 0,4 -4,0 0,-4z M80,40l4,0 0,4 -4,0 0,-4z M88,40l4,0 0,4 -4,0 0,-4z M96,40l4,0 0,4 -4,0 0,-4z M104,40l4,0 0,4 -4,0 0,-4z M112,40l4,0 0,4 -4,0 0,-4z M120,40l4,0 0,4 -4,0 0,-4z M124,40l4,0 0,4 -4,0 0,-4z M128,40l4,0 0,4 -4,0 0,-4z M132,40l4,0 0,4 -4,0 0,-4z M136,40l4,0 0,4 -4,0 0,-4z M140,40l4,0 0,4 -4,0 0,-4z M144,40l4,0 0,4 -4,0 0,-4z M48,44l4,0 0,4 -4,0 0,-4z M52,44l4,0 0,4 -4,0 0,-4z M56,44l4,0 0,4 -4,0 0,-4z M64,44l4,0 0,4 -4,0 0,-4z M72,44l4,0 0,4 -4,0 0,-4z M76,44l4,0 0,4 -4,0 0,-4z M80,44l4,0 0,4 -4,0 0,-4z M84,44l4,0 0,4 -4,0 0,-4z M88,44l4,0 0,4 -4,0 0,-4z M100,44l4,0 0,4 -4,0 0,-4z M16,48l4,0 0,4 -4,0 0,-4z M32,48l4,0 0,4 -4,0 0,-4z M40,48l4,0 0,4 -4,0 0,-4z M44,48l4,0 0,4 -4,0 0,-4z M48,48l4,0 0,4 -4,0 0,-4z M56,48l4,0 0,4 -4,0 0,-4z M60,48l4,0 0,4 -4,0 0,-4z M64,48l4,0 0,4 -4,0 0,-4z M72,48l4,0 0,4 -4,0 0,-4z M84,48l4,0 0,4 -4,0 0,-4z M88,48l4,0 0,4 -4,0 0,-4z M92,48l4,0 0,4 -4,0 0,-4z M96,48l4,0 0,4 -4,0 0,-4z M100,48l4,0 0,4 -4,0 0,-4z M112,48l4,0 0,4 -4,0 0,-4z M116,48l4,0 0,4 -4,0 0,-4z M120,48l4,0 0,4 -4,0 0,-4z M124,48l4,0 0,4 -4,0 0,-4z M128,48l4,0 0,4 -4,0 0,-4z M132,48l4,0 0,4 -4,0 0,-4z M144,48l4,0 0,4 -4,0 0,-4z M24,52l4,0 0,4 -4,0 0,-4z M28,52l4,0 0,4 -4,0 0,-4z M36,52l4,0 0,4 -4,0 0,-4z M44,52l4,0 0,4 -4,0 0,-4z M52,52l4,0 0,4 -4,0 0,-4z M64,52l4,0 0,4 -4,0 0,-4z M68,52l4,0 0,4 -4,0 0,-4z M80,52l4,0 0,4 -4,0 0,-4z M104,52l4,0 0,4 -4,0 0,-4z M116,52l4,0 0,4 -4,0 0,-4z M124,52l4,0 0,4 -4,0 0,-4z M132,52l4,0 0,4 -4,0 0,-4z M136,52l4,0 0,4 -4,0 0,-4z M20,56l4,0 0,4 -4,0 0,-4z M32,56l4,0 0,4 -4,0 0,-4z M40,56l4,0 0,4 -4,0 0,-4z M52,56l4,0 0,4 -4,0 0,-4z M56,56l4,0 0,4 -4,0 0,-4z M60,56l4,0 0,4 -4,0 0,-4z M64,56l4,0 0,4 -4,0 0,-4z M76,56l4,0 0,4 -4,0 0,-4z M80,56l4,0 0,4 -4,0 0,-4z M96,56l4,0 0,4 -4,0 0,-4z M100,56l4,0 0,4 -4,0 0,-4z M108,56l4,0 0,4 -4,0 0,-4z M128,56l4,0 0,4 -4,0 0,-4z M132,56l4,0 0,4 -4,0 0,-4z M24,60l4,0 0,4 -4,0 0,-4z M28,60l4,0 0,4 -4,0 0,-4z M36,60l4,0 0,4 -4,0 0,-4z M48,60l4,0 0,4 -4,0 0,-4z M52,60l4,0 0,4 -4,0 0,-4z M64,60l4,0 0,4 -4,0 0,-4z M72,60l4,0 0,4 -4,0 0,-4z M84,60l4,0 0,4 -4,0 0,-4z M100,60l4,0 0,4 -4,0 0,-4z M104,60l4,0 0,4 -4,0 0,-4z M108,60l4,0 0,4 -4,0 0,-4z M116,60l4,0 0,4 -4,0 0,-4z M120,60l4,0 0,4 -4,0 0,-4z M128,60l4,0 0,4 -4,0 0,-4z M140,60l4,0 0,4 -4,0 0,-4z M144,60l4,0 0,4 -4,0 0,-4z M16,64l4,0 0,4 -4,0 0,-4z M20,64l4,0 0,4 -4,0 0,-4z M24,64l4,0 0,4 -4,0 0,-4z M28,64l4,0 0,4 -4,0 0,-4z M40,64l4,0 0,4 -4,0 0,-4z M44,64l4,0 0,4 -4,0 0,-4z M48,64l4,0 0,4 -4,0 0,-4z M52,64l4,0 0,4 -4,0 0,-4z M56,64l4,0 0,4 -4,0 0,-4z M64,64l4,0 0,4 -4,0 0,-4z M68,64l4,0 0,4 -4,0 0,-4z M72,64l4,0 0,4 -4,0 0,-4z M84,64l4,0 0,4 -4,0 0,-4z M88,64l4,0 0,4 -4,0 0,-4z M92,64l4,0 0,4 -4,0 0,-4z M96,64l4,0 0,4 -4,0 0,-4z M104,64l4,0 0,4 -4,0 0,-4z M112,64l4,0 0,4 -4,0 0,-4z M120,64l4,0 0,4 -4,0 0,-4z M128,64l4,0 0,4 -4,0 0,-4z M144,64l4,0 0,4 -4,0 0,-4z M32,68l4,0 0,4 -4,0 0,-4z M44,68l4,0 0,4 -4,0 0,-4z M52,68l4,0 0,4 -4,0 0,-4z M80,68l4,0 0,4 -4,0 0,-4z M92,68l4,0 0,4 -4,0 0,-4z M116,68l4,0 0,4 -4,0 0,-4z M120,68l4,0 0,4 -4,0 0,-4z M124,68l4,0 0,4 -4,0 0,-4z M132,68l4,0 0,4 -4,0 0,-4z M136,68l4,0 0,4 -4,0 0,-4z M16,72l4,0 0,4 -4,0 0,-4z M20,72l4,0 0,4 -4,0 0,-4z M24,72l4,0 0,4 -4,0 0,-4z M28,72l4,0 0,4 -4,0 0,-4z M40,72l4,0 0,4 -4,0 0,-4z M48,72l4,0 0,4 -4,0 0,-4z M52,72l4,0 0,4 -4,0 0,-4z M60,72l4,0 0,4 -4,0 0,-4z M80,72l4,0 0,4 -4,0 0,-4z M84,72l4,0 0,4 -4,0 0,-4z M88,72l4,0 0,4 -4,0 0,-4z M100,72l4,0 0,4 -4,0 0,-4z M108,72l4,0 0,4 -4,0 0,-4z M112,72l4,0 0,4 -4,0 0,-4z M116,72l4,0 0,4 -4,0 0,-4z M120,72l4,0 0,4 -4,0 0,-4z M124,72l4,0 0,4 -4,0 0,-4z M136,72l4,0 0,4 -4,0 0,-4z M140,72l4,0 0,4 -4,0 0,-4z M16,76l4,0 0,4 -4,0 0,-4z M20,76l4,0 0,4 -4,0 0,-4z M36,76l4,0 0,4 -4,0 0,-4z M52,76l4,0 0,4 -4,0 0,-4z M60,76l4,0 0,4 -4,0 0,-4z M68,76l4,0 0,4 -4,0 0,-4z M84,76l4,0 0,4 -4,0 0,-4z M92,76l4,0 0,4 -4,0 0,-4z M96,76l4,0 0,4 -4,0 0,-4z M100,76l4,0 0,4 -4,0 0,-4z M104,76l4,0 0,4 -4,0 0,-4z M108,76l4,0 0,4 -4,0 0,-4z M116,76l4,0 0,4 -4,0 0,-4z M124,76l4,0 0,4 -4,0 0,-4z M128,76l4,0 0,4 -4,0 0,-4z M132,76l4,0 0,4 -4,0 0,-4z M140,76l4,0 0,4 -4,0 0,-4z M20,80l4,0 0,4 -4,0 0,-4z M32,80l4,0 0,4 -4,0 0,-4z M40,80l4,0 0,4 -4,0 0,-4z M44,80l4,0 0,4 -4,0 0,-4z M56,80l4,0 0,4 -4,0 0,-4z M60,80l4,0 0,4 -4,0 0,-4z M64,80l4,0 0,4 -4,0 0,-4z M76,80l4,0 0,4 -4,0 0,-4z M80,80l4,0 0,4 -4,0 0,-4z M92,80l4,0 0,4 -4,0 0,-4z M100,80l4,0 0,4 -4,0 0,-4z M116,80l4,0 0,4 -4,0 0,-4z M120,80l4,0 0,4 -4,0 0,-4z M124,80l4,0 0,4 -4,0 0,-4z M128,80l4,0 0,4 -4,0 0,-4z M132,80l4,0 0,4 -4,0 0,-4z M144,80l4,0 0,4 -4,0 0,-4z M20,84l4,0 0,4 -4,0 0,-4z M24,84l4,0 0,4 -4,0 0,-4z M32,84l4,0 0,4 -4,0 0,-4z M36,84l4,0 0,4 -4,0 0,-4z M44,84l4,0 0,4 -4,0 0,-4z M48,84l4,0 0,4 -4,0 0,-4z M52,84l4,0 0,4 -4,0 0,-4z M64,84l4,0 0,4 -4,0 0,-4z M76,84l4,0 0,4 -4,0 0,-4z M88,84l4,0 0,4 -4,0 0,-4z M96,84l4,0 0,4 -4,0 0,-4z M104,84l4,0 0,4 -4,0 0,-4z M108,84l4,0 0,4 -4,0 0,-4z M112,84l4,0 0,4 -4,0 0,-4z M124,84l4,0 0,4 -4,0 0,-4z M24,88l4,0 0,4 -4,0 0,-4z M40,88l4,0 0,4 -4,0 0,-4z M44,88l4,0 0,4 -4,0 0,-4z M56,88l4,0 0,4 -4,0 0,-4z M76,88l4,0 0,4 -4,0 0,-4z M80,88l4,0 0,4 -4,0 0,-4z M84,88l4,0 0,4 -4,0 0,-4z M100,88l4,0 0,4 -4,0 0,-4z M108,88l4,0 0,4 -4,0 0,-4z M128,88l4,0 0,4 -4,0 0,-4z M132,88l4,0 0,4 -4,0 0,-4z M24,92l4,0 0,4 -4,0 0,-4z M36,92l4,0 0,4 -4,0 0,-4z M52,92l4,0 0,4 -4,0 0,-4z M56,92l4,0 0,4 -4,0 0,-4z M60,92l4,0 0,4 -4,0 0,-4z M68,92l4,0 0,4 -4,0 0,-4z M72,92l4,0 0,4 -4,0 0,-4z M80,92l4,0 0,4 -4,0 0,-4z M84,92l4,0 0,4 -4,0 0,-4z M88,92l4,0 0,4 -4,0 0,-4z M92,92l4,0 0,4 -4,0 0,-4z M100,92l4,0 0,4 -4,0 0,-4z M108,92l4,0 0,4 -4,0 0,-4z M120,92l4,0 0,4 -4,0 0,-4z M128,92l4,0 0,4 -4,0 0,-4z M20,96l4,0 0,4 -4,0 0,-4z M24,96l4,0 0,4 -4,0 0,-4z M28,96l4,0 0,4 -4,0 0,-4z M32,96l4,0 0,4 -4,0 0,-4z M36,96l4,0 0,4 -4,0 0,-4z M40,96l4,0 0,4 -4,0 0,-4z M44,96l4,0 0,4 -4,0 0,-4z M56,96l4,0 0,4 -4,0 0,-4z M60,96l4,0 0,4 -4,0 0,-4z M72,96l4,0 0,4 -4,0 0,-4z M84,96l4,0 0,4 -4,0 0,-4z M88,96l4,0 0,4 -4,0 0,-4z M92,96l4,0 0,4 -4,0 0,-4z M96,96l4,0 0,4 -4,0 0,-4z M100,96l4,0 0,4 -4,0 0,-4z M108,96l4,0 0,4 -4,0 0,-4z M116,96l4,0 0,4 -4,0 0,-4z M120,96l4,0 0,4 -4,0 0,-4z M128,96l4,0 0,4 -4,0 0,-4z M144,96l4,0 0,4 -4,0 0,-4z M16,100l4,0 0,4 -4,0 0,-4z M28,100l4,0 0,4 -4,0 0,-4z M44,100l4,0 0,4 -4,0 0,-4z M52,100l4,0 0,4 -4,0 0,-4z M56,100l4,0 0,4 -4,0 0,-4z M60,100l4,0 0,4 -4,0 0,-4z M64,100l4,0 0,4 -4,0 0,-4z M72,100l4,0 0,4 -4,0 0,-4z M104,100l4,0 0,4 -4,0 0,-4z M108,100l4,0 0,4 -4,0 0,-4z M112,100l4,0 0,4 -4,0 0,-4z M124,100l4,0 0,4 -4,0 0,-4z M132,100l4,0 0,4 -4,0 0,-4z M136,100l4,0 0,4 -4,0 0,-4z M140,100l4,0 0,4 -4,0 0,-4z M32,104l4,0 0,4 -4,0 0,-4z M36,104l4,0 0,4 -4,0 0,-4z M40,104l4,0 0,4 -4,0 0,-4z M52,104l4,0 0,4 -4,0 0,-4z M68,104l4,0 0,4 -4,0 0,-4z M76,104l4,0 0,4 -4,0 0,-4z M80,104l4,0 0,4 -4,0 0,-4z M96,104l4,0 0,4 -4,0 0,-4z M100,104l4,0 0,4 -4,0 0,-4z M108,104l4,0 0,4 -4,0 0,-4z M120,104l4,0 0,4 -4,0 0,-4z M128,104l4,0 0,4 -4,0 0,-4z M140,104l4,0 0,4 -4,0 0,-4z M24,108l4,0 0,4 -4,0 0,-4z M32,108l4,0 0,4 -4,0 0,-4z M36,108l4,0 0,4 -4,0 0,-4z M44,108l4,0 0,4 -4,0 0,-4z M48,108l4,0 0,4 -4,0 0,-4z M76,108l4,0 0,4 -4,0 0,-4z M84,108l4,0 0,4 -4,0 0,-4z M88,108l4,0 0,4 -4,0 0,-4z M92,108l4,0 0,4 -4,0 0,-4z M96,108l4,0 0,4 -4,0 0,-4z M100,108l4,0 0,4 -4,0 0,-4z M104,108l4,0 0,4 -4,0 0,-4z M120,108l4,0 0,4 -4,0 0,-4z M124,108l4,0 0,4 -4,0 0,-4z M128,108l4,0 0,4 -4,0 0,-4z M132,108l4,0 0,4 -4,0 0,-4z M144,108l4,0 0,4 -4,0 0,-4z M16,112l4,0 0,4 -4,0 0,-4z M20,112l4,0 0,4 -4,0 0,-4z M24,112l4,0 0,4 -4,0 0,-4z M32,112l4,0 0,4 -4,0 0,-4z M40,112l4,0 0,4 -4,0 0,-4z M48,112l4,0 0,4 -4,0 0,-4z M52,112l4,0 0,4 -4,0 0,-4z M64,112l4,0 0,4 -4,0 0,-4z M84,112l4,0 0,4 -4,0 0,-4z M92,112l4,0 0,4 -4,0 0,-4z M100,112l4,0 0,4 -4,0 0,-4z M112,112l4,0 0,4 -4,0 0,-4z M116,112l4,0 0,4 -4,0 0,-4z M120,112l4,0 0,4 -4,0 0,-4z M124,112l4,0 0,4 -4,0 0,-4z M128,112l4,0 0,4 -4,0 0,-4z M132,112l4,0 0,4 -4,0 0,-4z M140,112l4,0 0,4 -4,0 0,-4z M48,116l4,0 0,4 -4,0 0,-4z M56,116l4,0 0,4 -4,0 0,-4z M60,116l4,0 0,4 -4,0 0,-4z M72,116l4,0 0,4 -4,0 0,-4z M80,116l4,0 0,4 -4,0 0,-4z M88,116l4,0 0,4 -4,0 0,-4z M96,116l4,0 0,4 -4,0 0,-4z M104,116l4,0 0,4 -4,0 0,-4z M108,116l4,0 0,4 -4,0 0,-4z M112,116l4,0 0,4 -4,0 0,-4z M128,116l4,0 0,4 -4,0 0,-4z M132,116l4,0 0,4 -4,0 0,-4z M136,116l4,0 0,4 -4,0 0,-4z M140,116l4,0 0,4 -4,0 0,-4z M144,116l4,0 0,4 -4,0 0,-4z M16,120l4,0 0,4 -4,0 0,-4z M20,120l4,0 0,4 -4,0 0,-4z M24,120l4,0 0,4 -4,0 0,-4z M28,120l4,0 0,4 -4,0 0,-4z M32,120l4,0 0,4 -4,0 0,-4z M36,120l4,0 0,4 -4,0 0,-4z M40,120l4,0 0,4 -4,0 0,-4z M48,120l4,0 0,4 -4,0 0,-4z M52,120l4,0 0,4 -4,0 0,-4z M56,120l4,0 0,4 -4,0 0,-4z M64,120l4,0 0,4 -4,0 0,-4z M72,120l4,0 0,4 -4,0 0,-4z M76,120l4,0 0,4 -4,0 0,-4z M80,120l4,0 0,4 -4,0 0,-4z M88,120l4,0 0,4 -4,0 0,-4z M96,120l4,0 0,4 -4,0 0,-4z M112,120l4,0 0,4 -4,0 0,-4z M120,120l4,0 0,4 -4,0 0,-4z M128,120l4,0 0,4 -4,0 0,-4z M140,120l4,0 0,4 -4,0 0,-4z M16,124l4,0 0,4 -4,0 0,-4z M40,124l4,0 0,4 -4,0 0,-4z M52,124l4,0 0,4 -4,0 0,-4z M80,124l4,0 0,4 -4,0 0,-4z M84,124l4,0 0,4 -4,0 0,-4z M96,124l4,0 0,4 -4,0 0,-4z M100,124l4,0 0,4 -4,0 0,-4z M112,124l4,0 0,4 -4,0 0,-4z M128,124l4,0 0,4 -4,0 0,-4z M144,124l4,0 0,4 -4,0 0,-4z M16,128l4,0 0,4 -4,0 0,-4z M24,128l4,0 0,4 -4,0 0,-4z M28,128l4,0 0,4 -4,0 0,-4z M32,128l4,0 0,4 -4,0 0,-4z M40,128l4,0 0,4 -4,0 0,-4z M48,128l4,0 0,4 -4,0 0,-4z M52,128l4,0 0,4 -4,0 0,-4z M56,128l4,0 0,4 -4,0 0,-4z M80,128l4,0 0,4 -4,0 0,-4z M84,128l4,0 0,4 -4,0 0,-4z M88,128l4,0 0,4 -4,0 0,-4z M92,128l4,0 0,4 -4,0 0,-4z M100,128l4,0 0,4 -4,0 0,-4z M112,128l4,0 0,4 -4,0 0,-4z M116,128l4,0 0,4 -4,0 0,-4z M120,128l4,0 0,4 -4,0 0,-4z M124,128l4,0 0,4 -4,0 0,-4z M128,128l4,0 0,4 -4,0 0,-4z M132,128l4,0 0,4 -4,0 0,-4z M144,128l4,0 0,4 -4,0 0,-4z M16,132l4,0 0,4 -4,0 0,-4z M24,132l4,0 0,4 -4,0 0,-4z M28,132l4,0 0,4 -4,0 0,-4z M32,132l4,0 0,4 -4,0 0,-4z M40,132l4,0 0,4 -4,0 0,-4z M56,132l4,0 0,4 -4,0 0,-4z M60,132l4,0 0,4 -4,0 0,-4z M64,132l4,0 0,4 -4,0 0,-4z M72,132l4,0 0,4 -4,0 0,-4z M76,132l4,0 0,4 -4,0 0,-4z M96,132l4,0 0,4 -4,0 0,-4z M104,132l4,0 0,4 -4,0 0,-4z M112,132l4,0 0,4 -4,0 0,-4z M116,132l4,0 0,4 -4,0 0,-4z M120,132l4,0 0,4 -4,0 0,-4z M128,132l4,0 0,4 -4,0 0,-4z M136,132l4,0 0,4 -4,0 0,-4z M16,136l4,0 0,4 -4,0 0,-4z M24,136l4,0 0,4 -4,0 0,-4z M28,136l4,0 0,4 -4,0 0,-4z M32,136l4,0 0,4 -4,0 0,-4z M40,136l4,0 0,4 -4,0 0,-4z M56,136l4,0 0,4 -4,0 0,-4z M60,136l4,0 0,4 -4,0 0,-4z M64,136l4,0 0,4 -4,0 0,-4z M68,136l4,0 0,4 -4,0 0,-4z M72,136l4,0 0,4 -4,0 0,-4z M76,136l4,0 0,4 -4,0 0,-4z M84,136l4,0 0,4 -4,0 0,-4z M96,136l4,0 0,4 -4,0 0,-4z M104,136l4,0 0,4 -4,0 0,-4z M108,136l4,0 0,4 -4,0 0,-4z M116,136l4,0 0,4 -4,0 0,-4z M120,136l4,0 0,4 -4,0 0,-4z M128,136l4,0 0,4 -4,0 0,-4z M136,136l4,0 0,4 -4,0 0,-4z M16,140l4,0 0,4 -4,0 0,-4z M40,140l4,0 0,4 -4,0 0,-4z M68,140l4,0 0,4 -4,0 0,-4z M72,140l4,0 0,4 -4,0 0,-4z M76,140l4,0 0,4 -4,0 0,-4z M80,140l4,0 0,4 -4,0 0,-4z M84,140l4,0 0,4 -4,0 0,-4z M88,140l4,0 0,4 -4,0 0,-4z M96,140l4,0 0,4 -4,0 0,-4z M100,140l4,0 0,4 -4,0 0,-4z M104,140l4,0 0,4 -4,0 0,-4z M112,140l4,0 0,4 -4,0 0,-4z M120,140l4,0 0,4 -4,0 0,-4z M124,140l4,0 0,4 -4,0 0,-4z M132,140l4,0 0,4 -4,0 0,-4z M16,144l4,0 0,4 -4,0 0,-4z M20,144l4,0 0,4 -4,0 0,-4z M24,144l4,0 0,4 -4,0 0,-4z M28,144l4,0 0,4 -4,0 0,-4z M32,144l4,0 0,4 -4,0 0,-4z M36,144l4,0 0,4 -4,0 0,-4z M40,144l4,0 0,4 -4,0 0,-4z M48,144l4,0 0,4 -4,0 0,-4z M52,144l4,0 0,4 -4,0 0,-4z M56,144l4,0 0,4 -4,0 0,-4z M72,144l4,0 0,4 -4,0 0,-4z M80,144l4,0 0,4 -4,0 0,-4z M84,144l4,0 0,4 -4,0 0,-4z M88,144l4,0 0,4 -4,0 0,-4z M92,144l4,0 0,4 -4,0 0,-4z M96,144l4,0 0,4 -4,0 0,-4z M104,144l4,0 0,4 -4,0 0,-4z M112,144l4,0 0,4 -4,0 0,-4z M120,144l4,0 0,4 -4,0 0,-4z M132,144l4,0 0,4 -4,0 0,-4z M144,144l4,0 0,4 -4,0 0,-4z \" stroke=\"transparent\" fill=\"black\"/></svg>","<svg version=\"1.1\" xmlns=\"http://www.w3.org/2000/svg\" width=\"164px\" height=\"164px\" viewBox=\"0 0 164 164\"  preserveAspectRatio=\"xMinYMin meet\"><rect width=\"100%\" height=\"100%\" fill=\"white\" cx=\"0\" cy=\"0\"/><path d=\"M16,16l4,0 0,4 -4,0 0,-4z M20,16l4,0 0,4 -4,0 0,-4z M24,16l4,0 0,4 -4,0 0,-4z M28,16l4,0 0,4 -4,0 0,-4z M32,16l4,0 0,4 -4,0 0,-4z M36,16l4,0 0,4 -4,0 0,-4z M40,16l4,0 0,4 -4,0 0,-4z M52,16l4,0 0,4 -4,0 0,-4z M56,16l4,0 0,4 -4,0 0,-4z M60,16l4,0 0,4 -4,0 0,-4z M64,16l4,0 0,4 -4,0 0,-4z M68,16l4,0 0,4 -4,0 0,-4z M72,16l4,0 0,4 -4,0 0,-4z M76,16l4,0 0,4 -4,0 0,-4z M92,16l4,0 0,4 -4,0 0,-4z M96,16l4,0 0,4 -4,0 0,-4z M108,16l4,0 0,4 -4,0 0,-4z M112,16l4,0 0,4 -4,0 0,-4z M120,16l4,0 0,4 -4,0 0,-4z M124,16l4,0 0,4 -4,0 0,-4z M128,16l4,0 0,4 -4,0 0,-4z M132,16l4,0 0,4 -4,0 0,-4z M136,16l4,0 0,4 -4,0 0,-4z M140,16l4,0 0,4 -4,0 0,-4z M144,16l4,0 0,4 -4,0 0,-4z M16,20l4,0 0,4 -4,0 0,-4z M40,20l4,0 0,4 -4,0 0,-4z M56,20l4,0 0,4 -4,0 0,-4z M60,20l4,0 0,4 -4,0 0,-4z M64,20l4,0 0,4 -4,0 0,-4z M68,20l4,0 0,4 -4,0 0,-4z M72,20l4,0 0,4 -4,0 0,-4z M76,20l4,0 0,4 -4,0 0,-4z M84,20l4,0 0,4 -4,0 0,-4z M88,20l4,0 0,4 -4,0 0,-4z M100,20l4,0 0,4 -4,0 0,-4z M104,20l4,0 0,4 -4,0 0,-4z M108,20l4,0 0,4 -4,0 0,-4z M112,20l4,0 0,4 -4,0 0,-4z M120,20l4,0 0,4 -4,0 0,-4z M144,20l4,0 0,4 -4,0 0,-4z M16,24l4,0 0,4 -4,0 0,-4z M24,24l4,0 0,4 -4,0 0,-4z M28,24l4,0 0,4 -4,0 0,-4z M32,24l4,0 0,4 -4,0 0,-4z M40,24l4,0 0,4 -4,0 0,-4z M68,24l4,0 0,4 -4,0 0,-4z M80,24l4,0 0,4 -4,0 0,-4z M84,24l4,0 0,4 -4,0 0,-4z M88,24l4,0 0,4 -4,0 0,-4z M92,24l4,0 0,4 -4,0 0,-4z M96,24l4,0 0,4 -4,0 0,-4z M112,24l4,0 0,4 -4,0 0,-4z M120,24l4,0 0,4 -4,0 0,-4z M128,24l4,0 0,4 -4,0 0,-4z M132,24l4,0 0,4 -4,0 0,-4z M136,24l4,0 0,4 -4,0 0,-4z M144,24l4,0 0,4 -4,0 0,-4z M16,28l4,0 0,4 -4,0 0,-4z M24,28l4,0 0,4 -4,0 0,-4z M28,28l4,0 0,4 -4,0 0,-4z M32,28l4,0 0,4 -4,0 0,-4z M40,28l4,0 0,4 -4,0 0,-4z M56,28l4,0 0,4 -4,0 0,-4z M60,28l4,0 0,4 -4,0 0,-4z M68,28l4,0 0,4 -4,0 0,-4z M72,28l4,0 0,4 -4,0 0,-4z M76,28l4,0 0,4 -4,0 0,-4z M80,28l4,0 0,4 -4,0 0,-4z M92,28l4,0 0,4 -4,0 0,-4z M96,28l4,0 0,4 -4,0 0,-4z M108,28l4,0 0,4 -4,0 0,-4z M112,28l4,0 0,4 -4,0 0,-4z M120,28l4,0 0,4 -4,0 0,-4z M128,28l4,0 0,4 -4,0 0,-4z M132,28l4,0 0,4 -4,0 0,-4z M136,28l4,0 0,4 -4,0 0,-4z M144,28l4,0 0,4 -4,0 0,-4z M16,32l4,0 0,4 -4,0 0,-4z M24,32l4,0 0,4 -4,0 0,-4z M28,32l4,0 0,4 -4,0 0,-4z M32,32l4,0 0,4 -4,0 0,-4z M40,32l4,0 0,4 -4,0 0,-4z M52,32l4,0 0,4 -4,0 0,-4z M60,32l4,0 0,4 -4,0 0,-4z M64,32l4,0 0,4 -4,0 0,-4z M68,32l4,0 0,4 -4,0 0,-4z M72,32l4,0 0,4 -4,0 0,-4z M84,32l4,0 0,4 -4,0 0,-4z M96,32l4,0 0,4 -4,0 0,-4z M104,32l4,0 0,4 -4,0 0,-4z M108,32l4,0 0,4 -4,0 0,-4z M112,32l4,0 0,4 -4,0 0,-4z M120,32l4,0 0,4 -4,0 0,-4z M128,32l4,0 0,4 -4,0 0,-4z M132,32l4,0 0,4 -4,0 0,-4z M136,32l4,0 0,4 -4,0 0,-4z M144,32l4,0 0,4 -4,0 0,-4z M16,36l4,0 0,4 -4,0 0,-4z M40,36l4,0 0,4 -4,0 0,-4z M48,36l4,0 0,4 -4,0 0,-4z M60,36l4,0 0,4 -4,0 0,-4z M64,36l4,0 0,4 -4,0 0,-4z M72,36l4,0 0,4 -4,0 0,-4z M76,36l4,0 0,4 -4,0 0,-4z M80,36l4,0 0,4 -4,0 0,-4z M92,36l4,0 0,4 -4,0 0,-4z M96,36l4,0 0,4 -4,0 0,-4z M100,36l4,0 0,4 -4,0 0,-4z M112,36l4,0 0,4 -4,0 0,-4z M120,36l4,0 0,4 -4,0 0,-4z M144,36l4,0 0,4 -4,0 0,-4z M16,40l4,0 0,4 -4,0 0,-4z M20,40l4,0 0,4 -4,0 0,-4z M24,40l4,0 0,4 -4,0 0,-4z M28,40l4,0 0,4 -4,0 0,-4z M32,40l4,0 0,4 -4,0 0,-4z M36,40l4,0 0,4 -4,0 0,-4z M40,40l4,0 0,4 -4,0 0,-4z M48,40l4,0 0,4 -4,0 0,-4z M56,40l4,0 0,4 -4,0 0,-4z M64,40l4,0 0,4 -4,0 0,-4z M72,40l4,0 0,4 -4,0 0,-4z M80,40l4,0 0,4 -4,0 0,-4z M88,40l4,0 0,4 -4,0 0,-4z M96,40l4,0 0,4 -4,0 0,-4z M104,40l4,0 0,4 -4,0 0,-4z M112,40l4,0 0,4 -4,0 0,-4z M120,40l4,0 0,4 -4,0 0,-4z M124,40l4,0 0,4 -4,0 0,-4z M128,40l4,0 0,4 -4,0 0,-4z M132,40l4,0 0,4 -4,0 0,-4z M136,40l4,0 0,4 -4,0 0,-4z M140,40l4,0 0,4 -4,0 0,-4z M144,40l4,0 0,4 -4,0 0,-4z M76,44l4,0 0,4 -4,0 0,-4z M80,44l4,0 0,4 -4,0 0,-4z M84,44l4,0 0,4 -4,0 0,-4z M100,44l4,0 0,4 -4,0 0,-4z M112,44l4,0 0,4 -4,0 0,-4z M16,48l4,0 0,4 -4,0 0,-4z M28,48l4,0 0,4 -4,0 0,-4z M36,48l4,0 0,4 -4,0 0,-4z M40,48l4,0 0,4 -4,0 0,-4z M48,48l4,0 0,4 -4,0 0,-4z M64,48l4,0 0,4 -4,0 0,-4z M68,48l4,0 0,4 -4,0 0,-4z M72,48l4,0 0,4 -4,0 0,-4z M96,48l4,0 0,4 -4,0 0,-4z M100,48l4,0 0,4 -4,0 0,-4z M108,48l4,0 0,4 -4,0 0,-4z M112,48l4,0 0,4 -4,0 0,-4z M116,48l4,0 0,4 -4,0 0,-4z M124,48l4,0 0,4 -4,0 0,-4z M24,52l4,0 0,4 -4,0 0,-4z M32,52l4,0 0,4 -4,0 0,-4z M44,52l4,0 0,4 -4,0 0,-4z M48,52l4,0 0,4 -4,0 0,-4z M68,52l4,0 0,4 -4,0 0,-4z M84,52l4,0 0,4 -4,0 0,-4z M100,52l4,0 0,4 -4,0 0,-4z M112,52l4,0 0,4 -4,0 0,-4z M116,52l4,0 0,4 -4,0 0,-4z M120,52l4,0 0,4 -4,0 0,-4z M144,52l4,0 0,4 -4,0 0,-4z M24,56l4,0 0,4 -4,0 0,-4z M28,56l4,0 0,4 -4,0 0,-4z M32,56l4,0 0,4 -4,0 0,-4z M36,56l4,0 0,4 -4,0 0,-4z M40,56l4,0 0,4 -4,0 0,-4z M52,56l4,0 0,4 -4,0 0,-4z M56,56l4,0 0,4 -4,0 0,-4z M60,56l4,0 0,4 -4,0 0,-4z M64,56l4,0 0,4 -4,0 0,-4z M68,56l4,0 0,4 -4,0 0,-4z M72,56l4,0 0,4 -4,0 0,-4z M84,56l4,0 0,4 -4,0 0,-4z M88,56l4,0 0,4 -4,0 0,-4z M92,56l4,0 0,4 -4,0 0,-4z M100,56l4,0 0,4 -4,0 0,-4z M104,56l4,0 0,4 -4,0 0,-4z M112,56l4,0 0,4 -4,0 0,-4z M116,56l4,0 0,4 -4,0 0,-4z M120,56l4,0 0,4 -4,0 0,-4z M124,56l4,0 0,4 -4,0 0,-4z M136,56l4,0 0,4 -4,0 0,-4z M140,56l4,0 0,4 -4,0 0,-4z M144,56l4,0 0,4 -4,0 0,-4z M16,60l4,0 0,4 -4,0 0,-4z M28,60l4,0 0,4 -4,0 0,-4z M48,60l4,0 0,4 -4,0 0,-4z M64,60l4,0 0,4 -4,0 0,-4z M68,60l4,0 0,4 -4,0 0,-4z M80,60l4,0 0,4 -4,0 0,-4z M92,60l4,0 0,4 -4,0 0,-4z M96,60l4,0 0,4 -4,0 0,-4z M100,60l4,0 0,4 -4,0 0,-4z M104,60l4,0 0,4 -4,0 0,-4z M112,60l4,0 0,4 -4,0 0,-4z M120,60l4,0 0,4 -4,0 0,-4z M132,60l4,0 0,4 -4,0 0,-4z M144,60l4,0 0,4 -4,0 0,-4z M16,64l4,0 0,4 -4,0 0,-4z M20,64l4,0 0,4 -4,0 0,-4z M28,64l4,0 0,4 -4,0 0,-4z M40,64l4,0 0,4 -4,0 0,-4z M48,64l4,0 0,4 -4,0 0,-4z M56,64l4,0 0,4 -4,0 0,-4z M72,64l4,0 0,4 -4,0 0,-4z M80,64l4,0 0,4 -4,0 0,-4z M84,64l4,0 0,4 -4,0 0,-4z M88,64l4,0 0,4 -4,0 0,-4z M92,64l4,0 0,4 -4,0 0,-4z M96,64l4,0 0,4 -4,0 0,-4z M116,64l4,0 0,4 -4,0 0,-4z M120,64l4,0 0,4 -4,0 0,-4z M124,64l4,0 0,4 -4,0 0,-4z M140,64l4,0 0,4 -4,0 0,-4z M144,64l4,0 0,4 -4,0 0,-4z M20,68l4,0 0,4 -4,0 0,-4z M28,68l4,0 0,4 -4,0 0,-4z M48,68l4,0 0,4 -4,0 0,-4z M52,68l4,0 0,4 -4,0 0,-4z M56,68l4,0 0,4 -4,0 0,-4z M72,68l4,0 0,4 -4,0 0,-4z M76,68l4,0 0,4 -4,0 0,-4z M84,68l4,0 0,4 -4,0 0,-4z M88,68l4,0 0,4 -4,0 0,-4z M96,68l4,0 0,4 -4,0 0,-4z M100,68l4,0 0,4 -4,0 0,-4z M104,68l4,0 0,4 -4,0 0,-4z M124,68l4,0 0,4 -4,0 0,-4z M128,68l4,0 0,4 -4,0 0,-4z M140,68l4,0 0,4 -4,0 0,-4z M144,68l4,0 0,4 -4,0 0,-4z M16,72l4,0 0,4 -4,0 0,-4z M28,72l4,0 0,4 -4,0 0,-4z M40,72l4,0 0,4 -4,0 0,-4z M44,72l4,0 0,4 -4,0 0,-4z M52,72l4,0 0,4 -4,0 0,-4z M60,72l4,0 0,4 -4,0 0,-4z M72,72l4,0 0,4 -4,0 0,-4z M76,72l4,0 0,4 -4,0 0,-4z M80,72l4,0 0,4 -4,0 0,-4z M100,72l4,0 0,4 -4,0 0,-4z M104,72l4,0 0,4 -4,0 0,-4z M108,72l4,0 0,4 -4,0 0,-4z M116,72l4,0 0,4 -4,0 0,-4z M120,72l4,0 0,4 -4,0 0,-4z M128,72l4,0 0,4 -4,0 0,-4z M132,72l4,0 0,4 -4,0 0,-4z M136,72l4,0 0,4 -4,0 0,-4z M140,72l4,0 0,4 -4,0 0,-4z M16,76l4,0 0,4 -4,0 0,-4z M28,76l4,0 0,4 -4,0 0,-4z M36,76l4,0 0,4 -4,0 0,-4z M64,76l4,0 0,4 -4,0 0,-4z M72,76l4,0 0,4 -4,0 0,-4z M80,76l4,0 0,4 -4,0 0,-4z M84,76l4,0 0,4 -4,0 0,-4z M92,76l4,0 0,4 -4,0 0,-4z M96,76l4,0 0,4 -4,0 0,-4z M100,76l4,0 0,4 -4,0 0,-4z M132,76l4,0 0,4 -4,0 0,-4z M24,80l4,0 0,4 -4,0 0,-4z M28,80l4,0 0,4 -4,0 0,-4z M36,80l4,0 0,4 -4,0 0,-4z M40,80l4,0 0,4 -4,0 0,-4z M52,80l4,0 0,4 -4,0 0,-4z M60,80l4,0 0,4 -4,0 0,-4z M76,80l4,0 0,4 -4,0 0,-4z M80,80l4,0 0,4 -4,0 0,-4z M84,80l4,0 0,4 -4,0 0,-4z M92,80l4,0 0,4 -4,0 0,-4z M100,80l4,0 0,4 -4,0 0,-4z M104,80l4,0 0,4 -4,0 0,-4z M116,80l4,0 0,4 -4,0 0,-4z M120,80l4,0 0,4 -4,0 0,-4z M124,80l4,0 0,4 -4,0 0,-4z M128,80l4,0 0,4 -4,0 0,-4z M132,80l4,0 0,4 -4,0 0,-4z M144,80l4,0 0,4 -4,0 0,-4z M20,84l4,0 0,4 -4,0 0,-4z M32,84l4,0 0,4 -4,0 0,-4z M60,84l4,0 0,4 -4,0 0,-4z M64,84l4,0 0,4 -4,0 0,-4z M72,84l4,0 0,4 -4,0 0,-4z M96,84l4,0 0,4 -4,0 0,-4z M100,84l4,0 0,4 -4,0 0,-4z M108,84l4,0 0,4 -4,0 0,-4z M136,84l4,0 0,4 -4,0 0,-4z M16,88l4,0 0,4 -4,0 0,-4z M28,88l4,0 0,4 -4,0 0,-4z M40,88l4,0 0,4 -4,0 0,-4z M48,88l4,0 0,4 -4,0 0,-4z M64,88l4,0 0,4 -4,0 0,-4z M68,88l4,0 0,4 -4,0 0,-4z M72,88l4,0 0,4 -4,0 0,-4z M88,88l4,0 0,4 -4,0 0,-4z M104,88l4,0 0,4 -4,0 0,-4z M112,88l4,0 0,4 -4,0 0,-4z M120,88l4,0 0,4 -4,0 0,-4z M124,88l4,0 0,4 -4,0 0,-4z M128,88l4,0 0,4 -4,0 0,-4z M136,88l4,0 0,4 -4,0 0,-4z M144,88l4,0 0,4 -4,0 0,-4z M16,92l4,0 0,4 -4,0 0,-4z M20,92l4,0 0,4 -4,0 0,-4z M44,92l4,0 0,4 -4,0 0,-4z M48,92l4,0 0,4 -4,0 0,-4z M56,92l4,0 0,4 -4,0 0,-4z M60,92l4,0 0,4 -4,0 0,-4z M76,92l4,0 0,4 -4,0 0,-4z M84,92l4,0 0,4 -4,0 0,-4z M88,92l4,0 0,4 -4,0 0,-4z M100,92l4,0 0,4 -4,0 0,-4z M108,92l4,0 0,4 -4,0 0,-4z M120,92l4,0 0,4 -4,0 0,-4z M128,92l4,0 0,4 -4,0 0,-4z M140,92l4,0 0,4 -4,0 0,-4z M20,96l4,0 0,4 -4,0 0,-4z M32,96l4,0 0,4 -4,0 0,-4z M40,96l4,0 0,4 -4,0 0,-4z M52,96l4,0 0,4 -4,0 0,-4z M56,96l4,0 0,4 -4,0 0,-4z M64,96l4,0 0,4 -4,0 0,-4z M68,96l4,0 0,4 -4,0 0,-4z M80,96l4,0 0,4 -4,0 0,-4z M88,96l4,0 0,4 -4,0 0,-4z M100,96l4,0 0,4 -4,0 0,-4z M104,96l4,0 0,4 -4,0 0,-4z M116,96l4,0 0,4 -4,0 0,-4z M132,96l4,0 0,4 -4,0 0,-4z M144,96l4,0 0,4 -4,0 0,-4z M20,100l4,0 0,4 -4,0 0,-4z M24,100l4,0 0,4 -4,0 0,-4z M28,100l4,0 0,4 -4,0 0,-4z M44,100l4,0 0,4 -4,0 0,-4z M48,100l4,0 0,4 -4,0 0,-4z M60,100l4,0 0,4 -4,0 0,-4z M64,100l4,0 0,4 -4,0 0,-4z M68,100l4,0 0,4 -4,0 0,-4z M72,100l4,0 0,4 -4,0 0,-4z M76,100l4,0 0,4 -4,0 0,-4z M84,100l4,0 0,4 -4,0 0,-4z M88,100l4,0 0,4 -4,0 0,-4z M96,100l4,0 0,4 -4,0 0,-4z M100,100l4,0 0,4 -4,0 0,-4z M104,100l4,0 0,4 -4,0 0,-4z M116,100l4,0 0,4 -4,0 0,-4z M132,100l4,0 0,4 -4,0 0,-4z M136,100l4,0 0,4 -4,0 0,-4z M140,100l4,0 0,4 -4,0 0,-4z M144,100l4,0 0,4 -4,0 0,-4z M16,104l4,0 0,4 -4,0 0,-4z M20,104l4,0 0,4 -4,0 0,-4z M36,104l4,0 0,4 -4,0 0,-4z M40,104l4,0 0,4 -4,0 0,-4z M48,104l4,0 0,4 -4,0 0,-4z M60,104l4,0 0,4 -4,0 0,-4z M68,104l4,0 0,4 -4,0 0,-4z M72,104l4,0 0,4 -4,0 0,-4z M84,104l4,0 0,4 -4,0 0,-4z M92,104l4,0 0,4 -4,0 0,-4z M96,104l4,0 0,4 -4,0 0,-4z M104,104l4,0 0,4 -4,0 0,-4z M112,104l4,0 0,4 -4,0 0,-4z M116,104l4,0 0,4 -4,0 0,-4z M136,104l4,0 0,4 -4,0 0,-4z M144,104l4,0 0,4 -4,0 0,-4z M20,108l4,0 0,4 -4,0 0,-4z M24,108l4,0 0,4 -4,0 0,-4z M32,108l4,0 0,4 -4,0 0,-4z M48,108l4,0 0,4 -4,0 0,-4z M52,108l4,0 0,4 -4,0 0,-4z M64,108l4,0 0,4 -4,0 0,-4z M76,108l4,0 0,4 -4,0 0,-4z M80,108l4,0 0,4 -4,0 0,-4z M96,108l4,0 0,4 -4,0 0,-4z M100,108l4,0 0,4 -4,0 0,-4z M104,108l4,0 0,4 -4,0 0,-4z M116,108l4,0 0,4 -4,0 0,-4z M124,108l4,0 0,4 -4,0 0,-4z M128,108l4,0 0,4 -4,0 0,-4z M140,108l4,0 0,4 -4,0 0,-4z M16,112l4,0 0,4 -4,0 0,-4z M28,112l4,0 0,4 -4,0 0,-4z M32,112l4,0 0,4 -4,0 0,-4z M40,112l4,0 0,4 -4,0 0,-4z M52,112l4,0 0,4 -4,0 0,-4z M64,112l4,0 0,4 -4,0 0,-4z M72,112l4,0 0,4 -4,0 0,-4z M80,112l4,0 0,4 -4,0 0,-4z M84,112l4,0 0,4 -4,0 0,-4z M88,112l4,0 0,4 -4,0 0,-4z M96,112l4,0 0,4 -4,0 0,-4z M100,112l4,0 0,4 -4,0 0,-4z M104,112l4,0 0,4 -4,0 0,-4z M112,112l4,0 0,4 -4,0 0,-4z M116,112l4,0 0,4 -4,0 0,-4z M120,112l4,0 0,4 -4,0 0,-4z M124,112l4,0 0,4 -4,0 0,-4z M128,112l4,0 0,4 -4,0 0,-4z M132,112l4,0 0,4 -4,0 0,-4z M48,116l4,0 0,4 -4,0 0,-4z M60,116l4,0 0,4 -4,0 0,-4z M68,116l4,0 0,4 -4,0 0,-4z M72,116l4,0 0,4 -4,0 0,-4z M84,116l4,0 0,4 -4,0 0,-4z M88,116l4,0 0,4 -4,0 0,-4z M96,116l4,0 0,4 -4,0 0,-4z M100,116l4,0 0,4 -4,0 0,-4z M112,116l4,0 0,4 -4,0 0,-4z M128,116l4,0 0,4 -4,0 0,-4z M140,116l4,0 0,4 -4,0 0,-4z M144,116l4,0 0,4 -4,0 0,-4z M16,120l4,0 0,4 -4,0 0,-4z M20,120l4,0 0,4 -4,0 0,-4z M24,120l4,0 0,4 -4,0 0,-4z M28,120l4,0 0,4 -4,0 0,-4z M32,120l4,0 0,4 -4,0 0,-4z M36,120l4,0 0,4 -4,0 0,-4z M40,120l4,0 0,4 -4,0 0,-4z M56,120l4,0 0,4 -4,0 0,-4z M60,120l4,0 0,4 -4,0 0,-4z M68,120l4,0 0,4 -4,0 0,-4z M72,120l4,0 0,4 -4,0 0,-4z M96,120l4,0 0,4 -4,0 0,-4z M100,120l4,0 0,4 -4,0 0,-4z M104,120l4,0 0,4 -4,0 0,-4z M112,120l4,0 0,4 -4,0 0,-4z M120,120l4,0 0,4 -4,0 0,-4z M128,120l4,0 0,4 -4,0 0,-4z M136,120l4,0 0,4 -4,0 0,-4z M16,124l4,0 0,4 -4,0 0,-4z M40,124l4,0 0,4 -4,0 0,-4z M48,124l4,0 0,4 -4,0 0,-4z M52,124l4,0 0,4 -4,0 0,-4z M56,124l4,0 0,4 -4,0 0,-4z M64,124l4,0 0,4 -4,0 0,-4z M76,124l4,0 0,4 -4,0 0,-4z M80,124l4,0 0,4 -4,0 0,-4z M84,124l4,0 0,4 -4,0 0,-4z M92,124l4,0 0,4 -4,0 0,-4z M96,124l4,0 0,4 -4,0 0,-4z M100,124l4,0 0,4 -4,0 0,-4z M112,124l4,0 0,4 -4,0 0,-4z M128,124l4,0 0,4 -4,0 0,-4z M16,128l4,0 0,4 -4,0 0,-4z M24,128l4,0 0,4 -4,0 0,-4z M28,128l4,0 0,4 -4,0 0,-4z M32,128l4,0 0,4 -4,0 0,-4z M40,128l4,0 0,4 -4,0 0,-4z M52,128l4,0 0,4 -4,0 0,-4z M64,128l4,0 0,4 -4,0 0,-4z M80,128l4,0 0,4 -4,0 0,-4z M84,128l4,0 0,4 -4,0 0,-4z M88,128l4,0 0,4 -4,0 0,-4z M92,128l4,0 0,4 -4,0 0,-4z M96,128l4,0 0,4 -4,0 0,-4z M100,128l4,0 0,4 -4,0 0,-4z M112,128l4,0 0,4 -4,0 0,-4z M116,128l4,0 0,4 -4,0 0,-4z M120,128l4,0 0,4 -4,0 0,-4z M124,128l4,0 0,4 -4,0 0,-4z M128,128l4,0 0,4 -4,0 0,-4z M132,128l4,0 0,4 -4,0 0,-4z M140,128l4,0 0,4 -4,0 0,-4z M144,128l4,0 0,4 -4,0 0,-4z M16,132l4,0 0,4 -4,0 0,-4z M24,132l4,0 0,4 -4,0 0,-4z M28,132l4,0 0,4 -4,0 0,-4z M32,132l4,0 0,4 -4,0 0,-4z M40,132l4,0 0,4 -4,0 0,-4z M48,132l4,0 0,4 -4,0 0,-4z M52,132l4,0 0,4 -4,0 0,-4z M56,132l4,0 0,4 -4,0 0,-4z M60,132l4,0 0,4 -4,0 0,-4z M64,132l4,0 0,4 -4,0 0,-4z M68,132l4,0 0,4 -4,0 0,-4z M88,132l4,0 0,4 -4,0 0,-4z M100,132l4,0 0,4 -4,0 0,-4z M104,132l4,0 0,4 -4,0 0,-4z M116,132l4,0 0,4 -4,0 0,-4z M120,132l4,0 0,4 -4,0 0,-4z M124,132l4,0 0,4 -4,0 0,-4z M128,132l4,0 0,4 -4,0 0,-4z M16,136l4,0 0,4 -4,0 0,-4z M24,136l4,0 0,4 -4,0 0,-4z M28,136l4,0 0,4 -4,0 0,-4z M32,136l4,0 0,4 -4,0 0,-4z M40,136l4,0 0,4 -4,0 0,-4z M60,136l4,0 0,4 -4,0 0,-4z M84,136l4,0 0,4 -4,0 0,-4z M88,136l4,0 0,4 -4,0 0,-4z M100,136l4,0 0,4 -4,0 0,-4z M112,136l4,0 0,4 -4,0 0,-4z M116,136l4,0 0,4 -4,0 0,-4z M124,136l4,0 0,4 -4,0 0,-4z M128,136l4,0 0,4 -4,0 0,-4z M132,136l4,0 0,4 -4,0 0,-4z M144,136l4,0 0,4 -4,0 0,-4z M16,140l4,0 0,4 -4,0 0,-4z M40,140l4,0 0,4 -4,0 0,-4z M52,140l4,0 0,4 -4,0 0,-4z M56,140l4,0 0,4 -4,0 0,-4z M60,140l4,0 0,4 -4,0 0,-4z M68,140l4,0 0,4 -4,0 0,-4z M72,140l4,0 0,4 -4,0 0,-4z M76,140l4,0 0,4 -4,0 0,-4z M80,140l4,0 0,4 -4,0 0,-4z M84,140l4,0 0,4 -4,0 0,-4z M88,140l4,0 0,4 -4,0 0,-4z M92,140l4,0 0,4 -4,0 0,-4z M96,140l4,0 0,4 -4,0 0,-4z M100,140l4,0 0,4 -4,0 0,-4z M112,140l4,0 0,4 -4,0 0,-4z M124,140l4,0 0,4 -4,0 0,-4z M132,140l4,0 0,4 -4,0 0,-4z M16,144l4,0 0,4 -4,0 0,-4z M20,144l4,0 0,4 -4,0 0,-4z M24,144l4,0 0,4 -4,0 0,-4z M28,144l4,0 0,4 -4,0 0,-4z M32,144l4,0 0,4 -4,0 0,-4z M36,144l4,0 0,4 -4,0 0,-4z M40,144l4,0 0,4 -4,0 0,-4z M48,144l4,0 0,4 -4,0 0,-4z M56,144l4,0 0,4 -4,0 0,-4z M64,144l4,0 0,4 -4,0 0,-4z M68,144l4,0 0,4 -4,0 0,-4z M72,144l4,0 0,4 -4,0 0,-4z M80,144l4,0 0,4 -4,0 0,-4z M96,144l4,0 0,4 -4,0 0,-4z M100,144l4,0 0,4 -4,0 0,-4z M104,144l4,0 0,4 -4,0 0,-4z M108,144l4,0 0,4 -4,0 0,-4z M112,144l4,0 0,4 -4,0 0,-4z M116,144l4,0 0,4 -4,0 0,-4z M120,144l4,0 0,4 -4,0 0,-4z M128,144l4,0 0,4 -4,0 0,-4z M140,144l4,0 0,4 -4,0 0,-4z \" stroke=\"transparent\" fill=\"black\"/></svg>"]
const memory=new Map()
function get(k){try{return localStorage.getItem(k)}catch{return memory.get(k)}}
function set(k,v){memory.set(k,v);try{localStorage.setItem(k,v)}catch{}}

window.closeTestnet=()=>dispose()
window.openTestnet=(page)=>{
 if(person14>1||!verified14)return
 select(page==='home'?0:page==='activity'?3:1)
 const main=page==='home'||page==='wallet',activityPage=page==='activity',send=page==='send',receive=page==='receive'
 const i=person14,me=users[i],other=users[1-i],name=travelers[1-i][0],key='telo:421614:'+me
 let mm,live=true,epoch=0,connected=false,quote,timer,working=false,waiting=false,stored
 try{stored=JSON.parse(get(key));if(!validHash(stored?.hash)||!/^\d{1,30}$/.test(stored.units))stored=null}catch{}
 const save=v=>{stored=v;try{set(key,JSON.stringify(v))}catch{}}
 const rejected=key+':rejected'
 const rejection=()=>get(rejected)==='yes'?'<p>Rejected in MetaMask · No transaction submitted</p>':''
 const actions=main?quick():''
 a.innerHTML=`<div id="net">
 ${main||activityPage?'':'<button class=pback onclick="home()">← Home</button>'}
 <h2>${{home:'',wallet:'My wallet',activity:'Activity',send:'Send to Telo. account',receive:'Receive test USDC'}[page]}</h2>
 <section class="hero pass" ${activityPage||receive?'hidden':''}><svg class="art" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="metal" x2="25%" y2="100%"><stop offset="0.0" stop-color="#171910"/><stop offset="0.125" stop-color="#ffffff"/><stop offset="0.25" stop-color="#949691"/><stop offset="0.375" stop-color="#161a11"/><stop offset="0.5" stop-color="#eaffab"/><stop offset="0.625" stop-color="#ffffff"/><stop offset="0.75" stop-color="#151615"/><stop offset="0.875" stop-color="#454943"/><stop offset="1.0" stop-color="#ffffff"/></linearGradient></defs><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-62 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-48 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-34 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-20 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-6 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(8 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(22 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(36 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(50 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(64 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(78 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><path fill="white" d="M240 12Q242 34 261 36Q242 37 240 60Q238 37 219 36Q238 34 240 12M266 126Q267 140 281 141Q267 142 266 156Q265 142 251 141Q265 140 266 126"/></svg><small>Arbitrum Sepolia · Test tokens</small>
 <h1><span id=amountNet>—</span> <span class=unit>USDC</span></h1>${main?'<div class=market></div>':''}<small id=gasNet>Test ETH required for gas</small></section>
 ${actions}
 ${receive?'<section class=deposit><b>'+travelers[i][0]+' · Arbitrum Sepolia</b><p>Only send Circle test USDC on chain 421614. This QR contains the public address and network, with no amount or payment request.</p>'+qr[i]+'<p class=address>'+me+'</p><button id=copyNet>Copy address</button><small>Check the network and address before sending. Use the text address if your wallet cannot read this QR.</small></section>':''}
 <section class=netState><p id=statusNet role=status>Checking MetaMask…</p><div id=txNet></div>
 <button id=connectNet hidden>Connect MetaMask</button><button id=switchNet hidden>Switch to Arbitrum Sepolia</button>
 <details ${page==='wallet'?'open':''}><summary>MetaMask · ${travelers[i][0]}</summary>
 <p class=address>${me}</p><small>Expected address · Test tokens only</small>
 <button id=disconnectNet class=secondary hidden>Disconnect from Telo</button></details></section>
 <div id=insideNet hidden>
 <section ${send?'':'hidden'}><b>Send to ${name}</b><p>${travelers[1-i][1]}</p><p class=address>${other}</p><small id=peerNet></small>
 <label>Test USDC<input id=unitsNet inputmode=decimal placeholder="1.00" maxlength=22></label>
 <button id=reviewNet>Review test transfer</button><div id=quoteNet hidden><p class=routeName>To ${name} · Arbitrum Sepolia</p><h2 class=money id=reviewSumNet></h2><p id=estimateNet></p>
 <button id=signNet>Continue with PIN</button><button id=cancelNet class=secondary>Cancel</button></div>
 <p role=alert id=errorNet></p></section>
 <button id=refreshNet class=secondary>Refresh balances & history</button>
 <div ${main||activityPage?'':'hidden'}>${main?'<div class=recent><h2>Recent activity</h2><button onclick="activity()">View all ›</button></div>':''}
 <section><small>Test USDC · Last 2,000 blocks and known receipts. Up to 100 transfers.</small><div id=listNet>Checking transfers…</div></section></div>
 </div>
 ${send?'<button class=secondary onclick="partnerInfo(1)">Local and external payment options</button>':''}
 ${page==='wallet'?'<details><summary>Circle test USDC contract</summary><p class=address>'+usdc+'</p></details><p>Coinbase and payment partners are simulated in database mode only.</p>':''}
 ${main?modeButton():''}</div>`
 if(receive)document.getElementById('copyNet').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(me);b.textContent='Address copied'}catch{b.textContent='Select the address above to copy'}}
 const updateMarket=marketView.mount(a.querySelector(".market"))
 const el=id=>document.getElementById(id+'Net'),put=(id,v)=>el(id).textContent=v
 const button=(id,fn)=>el(id).onclick=()=>run(fn)
 const status=s=>{put('status',s);if(send&&/Pending|Confirmed|Failed|Unverified|Rejected|Awaiting your/.test(s))el('status').scrollIntoView({block:'center'})}
 const check=t=>{if(!live||t!==epoch)throw Error('Wallet changed')}
 const request=async(t,method,...params)=>{
  check(t)
  const promise=mm.request({method,params})
  let timeout
  try{
   const result=await (/^eth_(requestAccounts|sendTransaction)$|wallet_switchEthereumChain/.test(method)?promise:Promise.race([promise,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('RPC timed out')),15000)})]))
   check(t);return result
  }finally{clearTimeout(timeout)}
 }
 function resetQuote(){quote=null;el('quote').hidden=true;el('review').hidden=false;el('units').disabled=false;put('error','')}
 function controls(){
  for(const b of a.querySelectorAll('#net button[id$=Net]:not(#copyNet)'))b.disabled=working
  el('review').disabled=working||waiting||submitting
  el('units').disabled=working||!!quote||waiting
 }
 function invalidate(message){
  if(!live)return
  epoch++;connected=false;clearTimeout(timer);resetQuote()
  el('inside').hidden=el('switch').hidden=true;el('connect').hidden=false
  updateMarket(null);put('amount','—');put('gas','Test ETH required for gas');status(message);controls()
 }
 function changed(){if(connected)invalidate('Account or network changed. Reconnect to verify.')}
 function lost(){invalidate('Wallet disconnected. Reconnect to continue.')}
 function detach(){for(const [type,fn] of [['accountsChanged',changed],['chainChanged',changed],['disconnect',lost]])mm?.removeListener?.(type,fn)}
 dispose=()=>{live=false;clearTimeout(timer);detach();dispose=()=>{}}
 async function run(fn){
  if(working||!live)return
  working=true;controls();put('error','')
  const t=epoch
  try{await fn(t)}catch(e){
   if(live&&t===epoch){
    if(e.code===4001&&quote){set(rejected,'yes');resetQuote()}
    if(!connected&&!mm)el('connect').hidden=false
    const msg=e.code===4001?'Rejected in MetaMask.':e.message||'RPC unavailable. Try again.'
    if(!connected)el('connect').hidden=false
    if(connected&&!waiting&&send){put('error',msg);el('error').scrollIntoView({block:'nearest'})}
    status(waiting?'Receipt unavailable · Check Arbiscan before retrying. '+msg:msg)
   }
  }finally{working=false;if(live)controls()}
 }
 async function guard(t){
  const id=await request(t,'eth_chainId')
  if(lower(id)!==chain){invalidate('Wrong chain. Only Arbitrum Sepolia is supported.');el('switch').hidden=false;throw Error('Wrong chain')}
  const accounts=await request(t,'eth_accounts')
  if(lower(accounts[0])!==lower(me)){invalidate('Wrong wallet. Select '+travelers[i][0]+' in MetaMask, then reconnect.');throw Error('Account mismatch')}
 }
 const call=(t,data)=>request(t,'eth_call',{to:usdc,data},'latest').then(BigInt)
 async function balances(t){
  await guard(t)
  const [own,peer,gas,d]=await Promise.all([call(t,'0x70a08231'+word(me)),call(t,'0x70a08231'+word(other)),request(t,'eth_getBalance',me,'latest').then(BigInt),call(t,'0x313ce567')])
  check(t);await guard(t);if(d!==6n)throw Error('Unexpected token precision. Transfer disabled.')
  updateMarket(own);const full=show(own).split('.')
  const formatted=BigInt(full[0]).toLocaleString('en-US')+'.'+(full[1]||'').padEnd(2,'0')
  put('amount',formatted)
  const card=el('amount').closest('.pass')
  card.classList.toggle('largeSum',formatted.length>10)
  el('amount').style.fontSize=formatted.length>10?'clamp(14px,'+(135/formatted.length)+'cqw,26px)':''
  put('peer',name+' · '+show(peer)+' test USDC')
  el('gas').title=show(gas,18)+' test ETH';put('gas',(gas>0n&&gas<1000000000000n?'<0.000001':show(gas/1000000000000n,6))+' test ETH'+(gas===0n?' · Get test ETH before sending':' available for gas'))
  return {own,gas}
 }
 async function history(t){
  const rows=new Map()
  let limited=false
  function add(log){
   if(!validHash(log.data)||!validHash(log.transactionHash)||!/^0x[0-9a-f]+$/i.test(log.logIndex||"0x0"))return
   if(!/^0x0{24}[a-f0-9]{40}$/i.test(log.topics?.[1])||!/^0x0{24}[a-f0-9]{40}$/i.test(log.topics?.[2]))return
   const from='0x'+log.topics[1].slice(-40),to='0x'+log.topics[2].slice(-40)
   const units=BigInt(log.data),out=match(log,me,to,units)
   if(!out&&!match(log,from,me,units))return
   const party=out?to:from,who=lower(party)===lower(other)?name:party.slice(0,6)+'…'+party.slice(-4)
   if(stored&&lower(log.transactionHash)===lower(stored.hash)&&(!out||lower(to)!==lower(other)||units!==BigInt(stored.units)))return
   const h=lower(log.transactionHash),block=Number(log.blockNumber||0)
   rows.set(h+':'+(log.logIndex||'0x0'),{block,html:'<div class=historyRow><b class="'+(out?'debit':'credit')+'">'+(out?'−':'+')+show(units)+' test USDC</b><br>'+(out?'To ':'From ')+who+' · Confirmed<small>'+(block?' · Block '+block:'')+'</small>'+link(h)+'</div>'})
  }
  const hashes=new Set([prior,stored?.hash,...(get(key+':recent')||'').split(',')].filter(validHash))
  await Promise.all([...hashes].slice(0,8).map(async hash=>{
   try{const r=await request(t,'eth_getTransactionReceipt',hash)
    if(r?.status==='0x1'&&lower(r.transactionHash)===lower(hash))r.logs.forEach(add)
    else if(!r)limited=true
   }catch{limited=true}
  }))
  try{
   const end=BigInt(await request(t,'eth_blockNumber')),pair=users.map(u=>'0x'+word(u))
   const walletTopic='0x'+word(me)
   await Promise.all([[event,walletTopic],[event,null,walletTopic]].map(async topics=>{
    const logs=await request(t,'eth_getLogs',{address:usdc,fromBlock:hex(end>1999n?end-1999n:0n),toBlock:hex(end),topics})
    logs.forEach(add)
   }))
  }catch{limited=true}
  check(t);el('list').innerHTML=rejection()+[...rows.values()].sort((x,y)=>y.block-x.block).slice(0,main?3:100).map(r=>r.html).join('')+(limited?'<p>Some history unavailable.</p>':rows.size?'':'<p>No matching transfers found.</p>')
 }
 function poll(t){
  clearTimeout(timer)
  timer=setTimeout(()=>{if(live&&t===epoch&&waiting){if(working)poll(t);else run(refresh)}},6000)
 }
 async function refresh(t){
  resetQuote()
  if(waiting&&connected)poll(t)
  try{await balances(t)}catch(e){if(t===epoch&&live){updateMarket(null);put('amount','—');put('gas','Balance unavailable · Retry');el('connect').hidden=false;el('inside').hidden=true;connected=false;clearTimeout(timer)}throw e}
  connected=true;el('inside').hidden=false;el('connect').hidden=el('switch').hidden=true
  status('Connected · '+new Date().toLocaleTimeString()+' · Testnet')
  if(stored){
   el('tx').innerHTML=link(stored.hash)
   const r=await request(t,'eth_getTransactionReceipt',stored.hash)
   if(!r){waiting=true;status('Pending · Awaiting receipt');poll(t);await history(t);return}
   waiting=false;clearTimeout(timer)
   const ok=lower(r.transactionHash)===lower(stored.hash)&&lower(r.to)===lower(usdc)&&lower(r.from)===lower(me)&&r.logs.some(l=>match(l,me,other,BigInt(stored.units)))
   status(r.status==='0x0'?'Failed · Transaction reverted':r.status==='0x1'&&ok?'Confirmed · '+show(BigInt(stored.units))+' test USDC sent to '+name:'Unverified receipt · Check Arbiscan before retrying')
   if(r.status==='0x1'&&ok){
    if(!send)el('tx').innerHTML=''
    if(send)el('units').value=''
    await balances(t)
   }
  }
  if(main||activityPage)await history(t)
 }
 async function connect(t,automatic=false){
  detach();mm=provider()
  if(!mm)throw Error('MetaMask unavailable. Enable the extension in Chrome or Brave and reload.')
  mm.on?.('accountsChanged',changed);mm.on?.('chainChanged',changed);mm.on?.('disconnect',lost)
  el('disconnect').hidden=false;status(automatic?'Checking existing connection…':'Check MetaMask for permission…')
  if(automatic){
   const accounts=await request(t,'eth_accounts')
   if(!accounts.length){invalidate('Connect to see testnet balances.');return}
  }else{manualOff=false;await request(t,'eth_requestAccounts')}
  await refresh(t)
 }
 button('connect',connect)
 button('switch',async t=>{await request(t,'wallet_switchEthereumChain',{chainId:chain});await refresh(t)})
 button('disconnect',()=>{manualOff=true;detach();mm=null;invalidate('Disconnected locally. Manage site permissions in MetaMask.');el('disconnect').hidden=true})
 button('refresh',refresh)
 button('cancel',()=>{resetQuote();status('Cancelled · Nothing submitted')})
 waiting=!!stored
 async function estimate(t,units){
  const {own,gas}=await balances(t)
  if(units>own)throw Error('Insufficient test USDC')
  if(!gas)throw Error('Get Arbitrum Sepolia test ETH for gas first.')
  const tx={from:me,to:usdc,data:'0xa9059cbb'+word(other)+word(hex(units)),value:'0x0',chainId:chain}
  const [used,price,block]=await Promise.all([request(t,'eth_estimateGas',tx).then(BigInt),request(t,'eth_gasPrice').then(BigInt),request(t,'eth_getBlockByNumber','latest',false)])
  const base=BigInt(block.baseFeePerGas||price),tip=price>base?price-base:price/5n,cap=2n*(price>base?price:base)+tip,limit=(used*13n+9n)/10n
  if(!used||!price||gas<cap*limit)throw Error('Insufficient test ETH for the gas limit or invalid estimate.')
  return {units,used,price,max:limit*cap,tx:{...tx,gas:hex(limit),maxFeePerGas:hex(cap),maxPriorityFeePerGas:hex(tip)}}
 }
 function review(q){
  put('reviewSum',show(q.units)+' test USDC');quote=q;el('review').hidden=true;el('quote').hidden=false
  put('estimate','Send '+show(q.units)+' test USDC to '+other+' on Arbitrum Sepolia. Estimated gas '+q.used+' units · ≈ '+show(q.used*q.price,18)+' test ETH. Maximum '+show(q.max,18)+' test ETH.')
 }
 button('review',async t=>{
  const raw=el('units').value
  if(!/^(0|[1-9]\d{0,14})(\.\d{1,6})?$/.test(raw))throw Error('Use up to six decimal places.')
  const [whole,f='']=raw.split('.'),units=BigInt(whole+f.padEnd(6,'0'))
  if(!units)throw Error('Enter a positive amount.')
  review(await estimate(t,units));el('quote').scrollIntoView({block:'nearest'});status('Review · No transaction sent yet')
 })
 async function submit(t){
  if(!connected||!quote||waiting)return
  const q=await estimate(t,quote.units)
  if(q.max>quote.max){review(q);status('Gas maximum increased. Review again.');return}
  await guard(t);check(t)
  status('Awaiting your MetaMask confirmation…')
  if(submitting)return
  const latest=JSON.parse(get(key)||'null')
  if(latest?.hash!==stored?.hash)throw Error('Another transaction was recorded. Reopen Wallet.')
  submitting=true
  const stage=document.querySelector('main')
  stage.inert=true
  let hash
  try{hash=await mm.request({method:'eth_sendTransaction',params:[q.tx]})}
  finally{submitting=false;stage.inert=false}
  if(!validHash(hash))throw Error('Unknown response. Check MetaMask before retrying.')
  set(rejected,'');set(key+':recent',[...new Set([hash,...(get(key+':recent')||'').split(',')])].filter(validHash).slice(0,6).join(','))
  save({hash,units:String(q.units)});waiting=true
  check(t);resetQuote();el('tx').innerHTML=link(hash);status('Pending · Awaiting receipt');await refresh(t)
 }
 el('sign').onclick=()=>{
  if(!quote||!connected||working||waiting||submitting)return
  const approval=quote
  askPin('pay',()=>{if(live&&connected&&quote===approval)run(t=>navigator.locks?navigator.locks.request(key,{ifAvailable:true},lock=>{if(!lock)throw Error('Another transfer is in progress');return submit(t)}):submit(t))})
 }
 if(manualOff)invalidate('Disconnected · Connect to see balances.')
 else run(t=>connect(t,true))
 const tick=setInterval(()=>{
  if(!live||document.hidden||working||waiting||quote||!connected||send)return
  run(refresh)
 },30000)
 const before=dispose
 dispose=()=>{clearInterval(tick);before()}
}
})()
