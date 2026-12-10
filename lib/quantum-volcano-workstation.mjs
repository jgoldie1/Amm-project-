// Advisory classical compute capacity planner; not authentication, isolation or scheduling.
const fields=['memoryMiB','cpuSlots','gpuMemoryMiB'];
export function planVolcano({capacity,sessions}={}){
 if(!capacity||!Array.isArray(sessions)||sessions.length>10)throw new RangeError('Invalid workstation request');
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 if(!fields.every(k=>valid(capacity[k])))throw new RangeError('Invalid capacity');
 const ids=new Set(),used=Object.fromEntries(fields.map(k=>[k,0n]));
 for(const s of sessions){if(!s||typeof s.id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(s.id)||ids.has(s.id)||!fields.every(k=>valid(s[k]))||s.memoryMiB===0||s.cpuSlots===0)throw new RangeError('Invalid session');ids.add(s.id);for(const k of fields)used[k]+=BigInt(s[k]);}
 const shortages=fields.filter(k=>used[k]>BigInt(capacity[k]));
 return {userCount:ids.size,maxUsers:10,fits:shortages.length===0,shortages,executionApproved:false,isolationVerified:false,hardwareVerified:false};
}
