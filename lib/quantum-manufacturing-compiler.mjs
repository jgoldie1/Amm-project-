const engines=Object.freeze('holo human city building vehicle terrain game film animation sound business reality physics render asset-recycler compute ledger license export assurance'.split(' '));
export function compileManufacturing({projectId,jobs}={}){
 const valid=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
 if(!valid(projectId)||!Array.isArray(jobs)||jobs.length<1||jobs.length>32)throw new Error('Invalid manufacturing request');
 const map=new Map();
 for(const j of jobs){if(!j||!valid(j.id)||map.has(j.id)||!engines.includes(j.engine)||!Array.isArray(j.dependsOn)||j.dependsOn.length>32||new Set(j.dependsOn).size!==j.dependsOn.length||!j.dependsOn.every(valid))throw new Error('Invalid manufacturing job');map.set(j.id,{id:j.id,engine:j.engine,dependsOn:[...j.dependsOn]});}
 const ordered=[],active=new Set(),done=new Set();
 function visit(id){if(done.has(id))return;if(active.has(id)||!map.has(id))throw new Error('Invalid dependency graph');active.add(id);const j=map.get(id);j.dependsOn.forEach(visit);active.delete(id);done.add(id);ordered.push({...j,status:'PLANNED',maxAttempts:3,assurance:'SUPER_VQUANTUM'});}
 map.forEach(j=>visit(j.id));
 return {projectId,jobs:ordered,identityVerified:false,executionApproved:false,paidExecutionApproved:false,publishApproved:false,runtimeVerified:false};
}
export function manufacturingEngines(){return [...engines];}
