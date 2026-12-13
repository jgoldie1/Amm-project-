// Original TRYAMM bounded dependency graph. Inventory must be server-authorized.
const valid=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
export function mapApplicationDependencies({tenantId,services,dependencies,failedServices=[]}={}){
 if(!valid(tenantId)||!Array.isArray(services)||services.length>500||!Array.isArray(dependencies)||dependencies.length>5000||!Array.isArray(failedServices))throw new TypeError('Invalid dependency inventory')
 const ids=new Set()
 for(const s of services){if(!s||s.tenantId!==tenantId||!valid(s.id)||ids.has(s.id))throw new TypeError('Invalid or cross-tenant service');ids.add(s.id)}
 const reverse=new Map([...ids].map(id=>[id,new Set()]))
 const forward=new Map([...ids].map(id=>[id,new Set()]))
 for(const e of dependencies){if(!e||!ids.has(e.service)||!ids.has(e.dependsOn))throw new TypeError('Unknown dependency');reverse.get(e.dependsOn).add(e.service);forward.get(e.service).add(e.dependsOn)}
 const failures=new Set(failedServices)
 for(const id of failures)if(!ids.has(id))throw new TypeError('Unknown failed service')
 const impacted=new Set(failures),queue=[...failures]
 for(let i=0;i<queue.length;i++)for(const dependent of reverse.get(queue[i]))if(!impacted.has(dependent)){impacted.add(dependent);queue.push(dependent)}
 // Kahn traversal detects cycles without recursion.
 const indegree=new Map([...ids].map(id=>[id,forward.get(id).size]))
 const ready=[...ids].filter(id=>indegree.get(id)===0)
 for(let i=0;i<ready.length;i++)for(const dependent of reverse.get(ready[i])){indegree.set(dependent,indegree.get(dependent)-1);if(indegree.get(dependent)===0)ready.push(dependent)}
 return {tenantId,serviceCount:ids.size,dependencyCount:[...forward.values()].reduce((n,x)=>n+x.size,0),observedFailures:[...failures].sort(),potentiallyAffected:[...impacted].filter(id=>!failures.has(id)).sort(),cycleDetected:ready.length!==ids.size,rootCauseConfirmed:false,inventoryAuthenticationRequired:true,automaticRemediation:false}
}
