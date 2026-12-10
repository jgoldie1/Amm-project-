const stages=Object.freeze(['PLAN','MANUFACTURE','CHECKPOINT','VALIDATE','REPAIR_IF_NEEDED','HUMAN_REVIEW']);
const allowed=new Set(['district','interior','character','transport','business','portal','xr-preview']);
const valid=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export function compileWorldInstruction({id,targets,maxAttempts=3}={}){
 if(!valid(id)||!Array.isArray(targets)||targets.length<1||targets.length>8||!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>3)throw new Error('Invalid world instruction');
 const seen=new Set();
 const jobs=targets.map(t=>{if(!t||!valid(t.id)||!allowed.has(t.kind)||seen.has(t.id))throw new Error('Invalid target');seen.add(t.id);return {id:t.id,kind:t.kind,stages:[...stages],maxAttempts,worker:'AI_CAFE',memory:'CONSTRUCTION_CHECKPOINT',assurance:'SUPER_VQUANTUM',status:'PLANNED'};});
 return {id,jobs,paidExecutionApproved:false,executionApproved:false,publishApproved:false,runtimeVerified:false};
}
