import {mapApplicationDependencies} from './quantum-dependency-mapper.js'
// Advisory correlation of authenticated, revision-bound service observations.
// Graph relationships support hypotheses, not proof of causation.
export function correlateRootCauses({tenantId,services,dependencies,observations,expectedRevision,now=Date.now(),maxAgeMs=300000}={}){
 const inventory=mapApplicationDependencies({tenantId,services,dependencies})
 if(typeof expectedRevision!=='string'||! /^[a-f0-9]{40}$/.test(expectedRevision)||!Number.isSafeInteger(now)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<1||maxAgeMs>900000||!Array.isArray(observations)||observations.length>500)throw new TypeError('Invalid evidence policy')
 const ids=new Set(services.map(s=>s.id)),seen=new Set(),valid=new Map()
 for(const o of observations){
  if(!o||o.tenantId!==tenantId||!ids.has(o.serviceId)||seen.has(o.serviceId))throw new TypeError('Invalid, duplicate or cross-tenant observation')
  seen.add(o.serviceId)
  if(o.revision===expectedRevision&&Number.isSafeInteger(o.observedAt)&&o.observedAt<=now&&now-o.observedAt<=maxAgeMs&&['pass','fail','unknown'].includes(o.status))valid.set(o.serviceId,o.status)
 }
 const failed=[...ids].filter(id=>valid.get(id)==='fail').sort()
 const unknown=[...ids].filter(id=>!valid.has(id)||valid.get(id)==='unknown').sort()
 const hypotheses=failed.map(serviceId=>{
  const scope=mapApplicationDependencies({tenantId,services,dependencies,failedServices:[serviceId]})
  const related=scope.potentiallyAffected.filter(id=>valid.get(id)==='fail')
  const healthy=scope.potentiallyAffected.filter(id=>valid.get(id)==='pass')
  return {serviceId,relatedFailures:related,healthyDependents:healthy,potentiallyAffected:scope.potentiallyAffected,
   correlatedFailureCount:related.length+1,classification:related.length?'shared-dependency-hypothesis':'isolated-failure-hypothesis',rootCauseConfirmed:false}
 }).sort((a,b)=>b.correlatedFailureCount-a.correlatedFailureCount||a.serviceId.localeCompare(b.serviceId))
 return {tenantId,revision:expectedRevision,failed,unknown,hypotheses,cycleDetected:inventory.cycleDetected,
  state:inventory.cycleDetected?'ambiguous-cycle':failed.length?'investigation-required':unknown.length?'insufficient-evidence':'no-observed-failure',
  rootCauseConfirmed:false,evidenceAuthenticationRequired:true,humanReviewRequired:true,automaticRemediation:false}
}
