// Optional local, public identifiers only. Nothing under the project folder is auto-served.
let local={}
try{local=JSON.parse(read('privy.local.json','utf8'))}catch(e){if(e.code!=='ENOENT')throw Error('Check privy.local.json syntax')}
const publicId=v=>/^[a-zA-Z0-9_-]{10,64}$/.test(v||'')?v:''
const walletAddress=x=>/^0x[a-f0-9]{40}$/i.test(x)&&!/^0x0{40}$/i.test(x)?x.toLowerCase():''
const settings={appId:publicId(process.env.PRIVY_APP_ID||local.appId),clientId:publicId(process.env.PRIVY_CLIENT_ID||local.clientId),
 users:[walletAddress(process.env.TELO_JUSTIN_WALLET||local.justin),walletAddress(process.env.TELO_NINA_WALLET||local.nina)]}
import {market} from './market.mjs'
let liveBookings=null;
try{
 if(process.env.TELO_PUBLIC_ORIGIN)throw Object.assign(Error('Live bookings disabled in public mode'),{code:'ENOENT'})
 const c=JSON.parse(read('booking.local.json','utf8'));
 const {liveBackend}=await import('./booking-contract/backend.mjs');
 liveBookings=await liveBackend(settings.users)
 settings.booking={address:c.address,chainId:c.chainId,runtimeSHA256:c.runtimeSHA256,arbitrator:c.arbitrator,buyer:c.buyer,provider:c.provider,reporter:c.reporter,policyUri:c.policyUri,templateId:c.templateId}
}catch(e){if(e.code!=='ENOENT'){settings.bookingError='Live booking unavailable; check verified deployment configuration and RPC.';console.error(settings.bookingError,e.shortMessage||e.message)}}

const rates=market()
import {PGlite} from '@electric-sql/pglite'
import {readFileSync as read,readdirSync} from 'node:fs'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
const remote=process.env.TELO_SANDBOX_URL, key=process.env.TELO_PUBLIC_KEY
if(remote&&(!key||remote.includes('xqyiwixwcntajijuuelq')||!/^https:\/\/[a-z0-9]+\.supabase\.co$|^http:\/\/127\.0\.0\.1:54321$/.test(remote)))throw Error('Use a separate sandbox with a public key')
const sessions=new Map(),SESSION_TTL=2*60*60*1000,MAX_SESSIONS=500,pruneSessions=()=>{const now=Date.now();for(const[k,v]of sessions)if(v.expires<=now)sessions.delete(k)};setInterval(pruneSessions,60000).unref()
const loginAttempts=[];let pendingSessions=0,accountChain=Promise.resolve()
const names=['justin','nina','narin'].map(x=>x+'@example.test'),ids=names.map(()=>randomUUID())
let db
if(!remote){
 db=new PGlite(process.env.TELO_MEMORY?undefined:(process.env.TELO_DATA_DIR||'./demo-data'))
 if(!(await db.query("select to_regclass('public.wallets') as t")).rows[0].t){
 const dir='supabase/migrations/'
 await db.exec("begin;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as 'select null::uuid';create role anon;create role authenticated;create role service_role;"+readdirSync(dir).sort().map(f=>read(dir+f,'utf8').replace('create extension if not exists pgcrypto;','')).join('\n')+'commit;')
 }
 for(let i=0;i<2;i++){
 const row=(await db.query('select id from profiles where email=$1',[names[i]])).rows[0]
 if(row)ids[i]=row.id
 else {await db.query('insert into auth.users values($1)',[ids[i]]);await call({id:ids[i],email:names[i]},'/demo-account',{})}
 }
}
async function upstream(path,token,body){
 const res=await fetch(remote+path,{method:body?'POST':'GET',headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),'content-type':'application/json'},body:JSON.stringify(body)})
 if(path.endsWith('logout')&&res.ok)return {}
 const value=await res.json()
 if(!res.ok)throw Error(value.error_description||value.error||'Sandbox request failed')
 return value
}
async function call(s,path,data){
 if(remote)return upstream('/functions/v1/api'+path,s.token,data)
 return (await db.query('select v15($1,$2,$3,$4) as result',[s.id,s.email,path,JSON.stringify(data||{})])).rows[0].result
}
const HOST=process.env.HOST||'127.0.0.1',PORT=Number(process.env.PORT||4176)
if(!Number.isInteger(PORT)||PORT<1||PORT>65535)throw Error('Invalid PORT configuration')
const host=HOST+':'+PORT
let publicOrigin=null
if(process.env.TELO_PUBLIC_ORIGIN!==undefined){try{publicOrigin=new URL(process.env.TELO_PUBLIC_ORIGIN)}catch{throw Error('Invalid TELO_PUBLIC_ORIGIN')}
if(publicOrigin.protocol!=='https:'||publicOrigin.username||publicOrigin.password||publicOrigin.pathname!=='/'||publicOrigin.search||publicOrigin.hash||publicOrigin.hostname.includes('*'))throw Error('Invalid TELO_PUBLIC_ORIGIN')}
const allowedHost=publicOrigin?publicOrigin.host:host,allowedOrigin=publicOrigin?publicOrigin.origin:'http://'+host
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const reply=(x,status=200,headers={})=>{res.writeHead(status,{'Content-Type':'application/json',...headers});res.end(JSON.stringify(x))}
 try{
 if(req.url==='/health'){if(req.method!=='GET')return reply({},405);return reply({status:'ok'})}
 if(req.headers.host!==allowedHost||'origin'in req.headers&&req.headers.origin!==allowedOrigin)return reply({},403)
 if(['/','/market.js','/settings.js','/wallet-api.js','/embedded.js','/receipt.html','/hybrid.js','/receipt.js','/chain.js','/kleros.js','/protected.js','/booking.js','/booking-chain.js','/favicon.ico'].includes(req.url)&&req.method!=='GET')return reply({},405)
 if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(read('index.html'))}
 if(req.url==='/market'&&req.method==='GET'){const price=await rates();return price?reply(price):reply({error:'Market rates unavailable'},503)}
 if(req.url==='/market.js'){res.setHeader('Content-Type','text/javascript');return res.end(read('market.js'))}
 if(req.url==='/settings.js'){res.setHeader('Content-Type','text/javascript');return res.end('window.teloSettings=Object.freeze('+JSON.stringify(settings)+');Object.freeze(teloSettings.users)')}
 if(req.url==='/wallet-api.js'||req.url==='/embedded.js'){res.setHeader('Content-Type','text/javascript');return res.end(read(req.url.slice(1)))}
 if(req.url==='/receipt.html'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(read('receipt.html'))}
 if(['/hybrid.js','/receipt.js','/chain.js','/kleros.js','/protected.js','/booking.js','/booking-chain.js'].includes(req.url)){res.setHeader('Content-Type','text/javascript');return res.end(read(req.url.slice(1)))}
 if(req.url==='/favicon.ico')return res.end()
 if(req.headers['content-type']!=='application/json')return reply({},415)
 let raw='',size=0;for await(const chunk of req){size+=chunk.length;if(size>8192)throw Error('Too large');raw+=chunk}
 const body=raw?JSON.parse(raw):undefined
 if(req.url==='/login'){if(req.method!=='POST')return reply({},405)
 const now=Date.now();while(loginAttempts.length&&loginAttempts[0]<=now-60000)loginAttempts.shift()
 if(loginAttempts.length>=100)return reply({error:'Too many login attempts; try again shortly'},429,{'Retry-After':String(Math.max(1,Math.ceil((loginAttempts[0]+60000-now)/1000)))})
 loginAttempts.push(now)
 const i=names.indexOf(body.email)
 if(i<0||body.password!=='test1234')return reply({error:'Invalid demo credentials'},401)
 if(body.email===names[2]&&remote&&process.env.TELO_TRIAL!=='1')throw Error('Enable sandbox trial user first');const fresh=!remote&&(i===2||!!publicOrigin),s={id:(i===2||fresh)?randomUUID():ids[i],email:names[i]}
 pruneSessions();if(sessions.size+pendingSessions>=MAX_SESSIONS)return reply({error:'Demo is busy; try again later'},503)
 pendingSessions++;try{
 let info
 if(fresh){const run=async()=>{if(publicOrigin&&(await db.query('select count(*)::int c from profiles')).rows[0].c>=5000)throw Object.assign(Error('Demo capacity reached'),{status:503});await db.query('insert into auth.users values($1)',[s.id]);try{return await call(s,'/demo-account',{})}catch(e){await db.query('delete from auth.users where id=$1',[s.id]);throw e}};info=await(accountChain=accountChain.then(run,run))}
 else{if(remote)s.token=(await upstream('/auth/v1/token?grant_type=password',null,body)).access_token;info=await call(s,'/demo-account',{})}
 s.expires=Date.now()+SESSION_TTL;const session=randomUUID();sessions.set(session,s)
 return reply({...info,session})
 }finally{pendingSessions--}
 }
 const id=req.headers.authorization?.slice(7);let s=sessions.get(id)
 if(s&&s.expires<=Date.now()){sessions.delete(id);s=undefined}
 if(!s)return reply({error:'Log in again'},401)
 if(req.url==='/api/bookings-chain'||req.url==='/api/bookings-chain/outcome'){if(req.url==='/api/bookings-chain'&&req.method!=='GET'||req.url!=='/api/bookings-chain'&&req.method!=='POST')return reply({},405);if(!liveBookings)return reply({error:'Live booking deployment is not configured'},503);return reply(await liveBookings(s.email,req.url,body))}
 if(req.url==='/logout'){if(req.method!=='POST')return reply({},405);sessions.delete(id);if(remote)await upstream('/auth/v1/logout',s.token,{});return reply({})}
 if(!/^\/api\/(wallet(\/(send|pay|simulate))?|transactions|kyc\/(pending|demo-verify))$/.test(req.url))return reply({},404)
 if(req.method!=='POST')return reply({},405)
 if(publicOrigin&&req.url==='/api/wallet/send')return reply({error:'Simulated transfers between demo accounts are unavailable in public mode.'},403)
 return reply(await call(s,req.url.slice(4),body))
 }catch(e){const safe=['Too large','Wallet locked','Invalid request or amount','Request conflict','Choose another registered demo recipient','Invalid merchant quote','Unsupported simulation','Insufficient balance','Unknown demo account','Unknown route','Demo capacity reached'];reply({error:safe.includes(e.message)?e.message:'Request failed'},e.status||400)}
}).listen(PORT,HOST,async()=>{
 console.log('Telo http://'+host,remote?'Sandbox':'Local PostgreSQL')
 if(process.platform==='win32' && process.env.TELO_OPEN==='1'){
   const {spawn}=await import('node:child_process')
   spawn('explorer.exe',['http://'+host])
 }
})

let shuttingDown=false
async function shutdown(signal){if(shuttingDown)return;shuttingDown=true;console.log('Received '+signal+'; shutting down');const timeout=setTimeout(()=>{console.error('Graceful shutdown timed out');process.exit(1)},8000);try{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));await db?.close();clearTimeout(timeout);console.log('Shutdown complete');process.exit(0)}catch(e){clearTimeout(timeout);console.error('Shutdown failed',e.message);process.exit(1)}}
process.on('SIGINT',()=>shutdown('SIGINT'))
process.on('SIGTERM',()=>shutdown('SIGTERM'))
