// Offline capacity planner. All sizes are measured or supplied, in bytes.
// Native model lookup tables are not application/user memory.
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>integer(x)&&x>0;
export function planSelfHostedMemory(input){
 const {model,hardware,placement}=input||{};
 const reject=reason=>({eligible:false,reason,productionCertified:false});
 if(!model||typeof model.id!=='string'||!model.id.trim()||!positive(model.checkpointBytes)||!positive(model.lookupBytes)||model.lookupBytes>=model.checkpointBytes)return reject('Model inventory incomplete');
 if(!hardware||!positive(hardware.freeDiskBytes)||!positive(hardware.freeRamBytes)||!integer(hardware.freeVramBytes)||!['unified','discrete'].includes(hardware.memoryType))return reject('Hardware inventory incomplete');
 if(!placement||!['ssd','ram'].includes(placement.lookupTier)||!integer(placement.modelRamBytes)||!integer(placement.modelVramBytes)||!positive(placement.runtimeRamBytes)||!integer(placement.runtimeVramBytes)||!positive(placement.diskReserveBytes)||!positive(placement.ramReserveBytes)||!integer(placement.vramReserveBytes))return reject('Measured placement budget required');
 if(hardware.memoryType==='unified'&&(hardware.freeVramBytes!==0||placement.modelVramBytes!==0||placement.runtimeVramBytes!==0||placement.vramReserveBytes!==0))return reject('Unified memory must not be counted twice');
 if(placement.lookupTier==='ssd'&&(model.ssdLookupSupported!==true||hardware.localSsd!==true||!positive(placement.lookupWorkingSetBytes)))return reject('Native SSD lookup compatibility and working-set measurement required');
 const lookupRam=placement.lookupTier==='ram'?model.lookupBytes:placement.lookupWorkingSetBytes;
 const disk=model.checkpointBytes+placement.diskReserveBytes;
 const ram=placement.modelRamBytes+placement.runtimeRamBytes+placement.ramReserveBytes+lookupRam;
 const vram=placement.modelVramBytes+placement.runtimeVramBytes+placement.vramReserveBytes;
 if(![disk,ram,vram].every(integer))return reject('Invalid summed capacity');
 // Require accounted non-lookup weights; conservative mode does not assume streaming expert offload.
 if(placement.modelRamBytes+placement.modelVramBytes<model.checkpointBytes-model.lookupBytes)return reject('Non-lookup weights not accounted for');
 const deficits={disk:Math.max(0,disk-hardware.freeDiskBytes),ram:Math.max(0,ram-hardware.freeRamBytes),vram:Math.max(0,vram-hardware.freeVramBytes)};
 const eligible=Object.values(deficits).every(n=>n===0);
 return {eligible,reason:eligible?'Fits supplied conservative budget; benchmark required':'Insufficient supplied capacity',required:{disk,ram,vram},deficits,lookupTier:placement.lookupTier,productionCertified:false};
}
export function summarizeMemoryTrial(rows){
 if(!Array.isArray(rows)||rows.length<20||!rows.every(r=>r&&['cold','warm'].includes(r.cache)&&typeof r.ok==='boolean'&&positive(r.totalMs)&&positive(r.peakRamBytes)&&integer(r.peakVramBytes)&&integer(r.ssdReadBytes)&&integer(r.outputTokens)))return null;
 const groups={};
 for(const cache of ['cold','warm']){
  const samples=rows.filter(r=>r.cache===cache);
  if(samples.length<10)return null;
  const times=samples.map(r=>r.totalMs).sort((a,b)=>a-b);
  groups[cache]={samples:samples.length,successRate:samples.filter(r=>r.ok).length/samples.length,p95Ms:times[Math.ceil(times.length*.95)-1],peakRamBytes:Math.max(...samples.map(r=>r.peakRamBytes)),peakVramBytes:Math.max(...samples.map(r=>r.peakVramBytes)),ssdReadBytes:samples.reduce((a,r)=>a+r.ssdReadBytes,0)};
 }
 return {groups,productionCertified:false};
}
