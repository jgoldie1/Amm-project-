// Deterministic planning only: no shell, cloud calls, agent authority or deployment.
export function planParallelWork(tasks,{maxParallel=3,budgetUnits=30}={}){
 if(!Array.isArray(tasks)||tasks.length>100||!Number.isSafeInteger(maxParallel)||maxParallel<1||maxParallel>3||!Number.isSafeInteger(budgetUnits)||budgetUnits<0)throw Error('Invalid limits');
 const pending=new Map(),done=new Set(),waves=[];
 for(const t of tasks){
  if(!t||typeof t.id!=='string'||!/^[a-z0-9-]{1,64}$/.test(t.id)||pending.has(t.id)||!Array.isArray(t.dependsOn)||!Number.isSafeInteger(t.costUnits)||t.costUnits<0||![0,1,2].includes(t.priority))throw Error('Invalid task');
  pending.set(t.id,{id:t.id,dependsOn:[...t.dependsOn],costUnits:t.costUnits,priority:t.priority});
 }
 for(const t of pending.values())if(t.dependsOn.some(d=>!pending.has(d)))throw Error('Unknown dependency');
 // Validate the complete graph independently of spending decisions.
 const visited=new Set(),active=new Set();
 function visit(id){
  if(active.has(id))throw Error('Dependency cycle');
  if(visited.has(id))return;
  active.add(id);
  for(const dep of pending.get(id).dependsOn)visit(dep);
  active.delete(id);visited.add(id);
 }
 for(const id of pending.keys())visit(id);
 let remaining=budgetUnits;
 while(pending.size){
  const ready=[...pending.values()].filter(t=>t.dependsOn.every(d=>done.has(d))).sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
  if(!ready.length)throw Error('Dependency cycle');
  const wave=[];
  for(const t of ready){if(wave.length===maxParallel)break;if(t.costUnits>remaining)continue;remaining-=t.costUnits;wave.push(t.id);}
  if(!wave.length)break;
  for(const id of wave){pending.delete(id);done.add(id);}
  waves.push(Object.freeze(wave));
 }
 return Object.freeze({waves:Object.freeze(waves),deferred:Object.freeze([...pending.keys()]),plannedCostUnits:budgetUnits-remaining,executionAuthorized:false,deploymentAuthorized:false});
}
