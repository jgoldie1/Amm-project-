import {classifyDigitalVariant} from './quantum-variant-radar.js'
import {mapApplicationDependencies} from './quantum-dependency-mapper.js'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const rev=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
// Analyze authenticated service failure observations, not biological infections.
// Temporal association and dependency reachability do not establish causation.
export function analyzeDigitalEpidemiology({tenantId,applicationId,revision,taxonomy,services,dependencies,observations,now=Date.now(),windowMs=300000}={}){
 if(!id(tenantId)||!id(applicationId)||!rev(revision)||!Number.isSafeInteger(now)||!Number.isSafeInteger(windowMs)||windowMs<1||windowMs>900000||!Array.isArray(observations)||observations.length>500)throw new TypeError('Invalid incident analysis policy')
 const inventory=mapApplicationDependencies({tenantId,services,dependencies})
 const ids=new Set(services.map(s=>s.id)),seen=new Set(),groups=new Map(),unknown=new Set(),observed=new Set()
 // Validate taxonomy even when no observations are available.
 classifyDigitalVariant({tenantId,applicationId,revision,taxonomy,now,maxAgeMs:windowMs})
 let rejectedCount=0
 for(const o of observations){
  if(!o||o.tenantId!==tenantId||o.applicationId!==applicationId||!ids.has(o.serviceId)||!id(o.observationId)||seen.has(o.observationId))throw new TypeError('Invalid, duplicate or cross-scope incident observation')
  seen.add(o.observationId)
  const classification=classifyDigitalVariant({tenantId,applicationId,revision,taxonomy,observation:o,now,maxAgeMs:windowMs})
  if(classification.state==='unknown-evidence'){rejectedCount++;continue}
  // Caller supplies independently authenticated failure observations, not arbitrary symptoms.
  if(o.status!=='fail'){rejectedCount++;continue}
  observed.add(o.serviceId)
  if(!['known-pattern','related-unverified-variant'].includes(classification.state)){unknown.add(o.serviceId);continue}
  const familyId=classification.matches[0].familyId
  if(!groups.has(familyId))groups.set(familyId,{services:new Set(),first:o.observedAt,last:o.observedAt,patterns:new Set()})
  const g=groups.get(familyId);g.services.add(o.serviceId);g.patterns.add(classification.patternId);g.first=Math.min(g.first,o.observedAt);g.last=Math.max(g.last,o.observedAt)
 }
 const clusters=[...groups].map(([familyId,g])=>({familyId,observedServices:[...g.services].sort(),distinctPatternCount:g.patterns.size,firstObservedAt:g.first,lastObservedAt:g.last,classification:g.services.size>1?'multi-service-association':'single-service-observation'})).sort((a,b)=>a.familyId.localeCompare(b.familyId))
 const impact=mapApplicationDependencies({tenantId,services,dependencies,failedServices:[...observed]})
 return {tenantId,applicationId,revision,clusters,observedFailedServices:[...observed].sort(),potentiallyAffected:impact.potentiallyAffected,unclassifiedServices:[...unknown].sort(),rejectedCount,cycleDetected:inventory.cycleDetected,causalSpreadConfirmed:false,liveHealthVerified:false,requiresAuthenticatedEvidence:true,humanReviewRequired:true,automaticQuarantine:false,automaticDeployment:false}
}
