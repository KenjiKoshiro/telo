'use strict';
(()=>{
 const network=421614, token='0x75faf114eafb1bdbe2f0316df893fd58ce46aa4d'
 const address=x=>/^0x[0-9a-f]{40}$/i.test(x)&&!/^0x0{40}$/i.test(x)
 const lower=x=>String(x).toLowerCase()
 let state={},serial=0
 function update(next){
  const before=state
  state=next
  if(before.authenticated!==next.authenticated||before.walletReady!==next.walletReady||before.userId!==next.userId||before.ready!==next.ready||lower(before.wallet?.address)!==lower(next.wallet?.address)){
   serial++
   window.dispatchEvent(new Event('telo-auth'))
  }
 }
 function active(){
  const w=state.wallet
  return state.ready&&state.authenticated&&state.userId&&state.walletReady&&w?.walletClientType==='privy'&&w.connectorType==='embedded'&&address(w.address)?w:null
 }
 async function logout(){
  if(state.authenticated)await state.logout()
 }
 const reads=new Set(['eth_getBalance','eth_getCode','eth_call','eth_getLogs','eth_getBlockByNumber','eth_blockNumber','eth_gasPrice','eth_estimateGas','eth_getTransactionReceipt'])
 async function provider(index, escrowOnly=false, reviewed=null){
  // An external signer is scoped to one reviewed USDC destination and amount.
  const destination=reviewed?.to, units=reviewed?.units
  if(reviewed&&(escrowOnly||!address(destination)||lower(destination)===token||lower(destination)===lower(window.TeloKleros?.ESCROW)||lower(destination)===lower(teloSettings.booking?.address)||
    lower(destination)===lower(teloSettings.users[index])||typeof units!=='bigint'||units<=0n))
   throw Error('Invalid external transfer')
  const wallet=active(),stamp=serial, [me,peer]=[teloSettings.users[index],teloSettings.users[1-index]]
  function verify(){
   if(!wallet||serial!==stamp||!active()||lower(active().address)!==lower(me)||!address(me)||!address(peer)||lower(me)===lower(peer))throw Error('Verify both Privy wallets before continuing.')
  }
  verify()
  const rpc=await wallet.getEthereumProvider()
  verify()
  async function check(){
   verify()
   const chain=await rpc.request({method:'eth_chainId'})
   if(BigInt(chain)!==421614n)throw Error('Switch to Arbitrum Sepolia first.')
   const accounts=await rpc.request({method:'eth_accounts'})
   verify()
   if(lower(accounts[0])!==lower(me))throw Error('Privy wallet changed. Reconnect.')
  }
  return {
   on:(event,fn)=>rpc.on?.(event,fn),removeListener:(event,fn)=>rpc.removeListener?.(event,fn),
   async request({method,params=[]}){
    verify()
    if(method==='wallet_switchEthereumChain'){
     if(params[0]?.chainId!=='0x66eee')throw Error('Unsupported network')
     await wallet.switchChain(network);await check();return null
    }
    if(method==='eth_chainId'||method==='eth_accounts')return rpc.request({method,params})
    if(reads.has(method)){
     const value=await rpc.request({method,params})
     verify();return value
    }
    if(method!=='eth_sendTransaction'||params.length!==1)throw Error('Unsupported wallet action')
    const tx=params[0],prefix='0xa9059cbb'+lower(destination||peer).slice(2).padStart(64,'0')
    if(tx.chainId!=='0x66eee'||lower(tx.from)!==lower(me))throw Error('Invalid testnet transaction')
    await check()
    let description='Arbitrum Sepolia test USDC to '+(destination||peer)
    if(escrowOnly){
     const guardedRpc={request:async args=>{verify();const v=await rpc.request(args);verify();return v}}
     description=escrowOnly==='booking'?await TeloBooking.validate(guardedRpc,tx,index,me,peer):await TeloKleros.validate(guardedRpc,tx,me,peer)
     await guardedRpc.request({method:'eth_call',params:[{from:tx.from,to:tx.to,data:tx.data,value:tx.value},'latest']})
    }else if(tx.value!=='0x0'||lower(tx.to)!==token||!/^0x[0-9a-f]{136}$/i.test(tx.data)||!lower(tx.data).startsWith(prefix)||(reviewed&&BigInt('0x'+tx.data.slice(-64))!==units)||BigInt('0x'+tx.data.slice(-64))<=0n)throw Error('Invalid test transfer')
    await check()
    verify()
    const result=await state.sendTransaction({from:me,to:tx.to,data:tx.data,chainId:network,value:BigInt(tx.value),gasLimit:BigInt(tx.gas),maxFeePerGas:BigInt(tx.maxFeePerGas),maxPriorityFeePerGas:BigInt(tx.maxPriorityFeePerGas)},
     {address:me,sponsor:false,uiOptions:{showWalletUIs:true,description,buttonText:escrowOnly?'Confirm testnet action':'Send test USDC'}})
    return result.hash
   }
  }
 }
 window.teloPrivy={update,provider,logout,active,login(){if(state.ready&&!state.authenticated)state.login()},get state(){return state}}
})()
