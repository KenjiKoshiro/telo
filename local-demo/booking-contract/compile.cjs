const fs=require('node:fs'),path=require('node:path'),solc=require('solc');
const input={language:'Solidity',sources:{'BookingEscrow.sol':{content:fs.readFileSync(path.join(__dirname,'BookingEscrow.sol'),'utf8')}},settings:{optimizer:{enabled:true,runs:200},evmVersion:'paris',outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object']}}}};
const out=JSON.parse(solc.compile(JSON.stringify(input)));if(out.errors){for(const e of out.errors)console.log(e.formattedMessage);if(out.errors.some(e=>e.severity==='error'))process.exit(1)}
const artifact=out.contracts['BookingEscrow.sol'].BookingEscrow;
fs.writeFileSync(path.join(__dirname,'BookingEscrow.json'),JSON.stringify({compiler:solc.version(),abi:artifact.abi,bytecode:'0x'+artifact.evm.bytecode.object,deployedBytecode:'0x'+artifact.evm.deployedBytecode.object},null,2));
console.log('Compiled BookingEscrow ('+artifact.evm.bytecode.object.length/2+' bytes)');
