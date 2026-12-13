import {createHash} from 'node:crypto'
import {mapApplicationDependencies} from './quantum-dependency-mapper.js'

// Deterministic, isolated topology simulation. No network or production mutations.
// A server-authorized inventory is required; a snapshot is not live health evidence.
export function createDigitalTwin({tenantId,revision,services,dependencies}={}){
 if(typeof revision!=='string'||! /^[a-f0-9]{40}$/.test(revision))throw new TypeError('Invalid revision')
 const summary=mapApplicationDependencies({tenantId,services,dependencies})
 const nodes=services.map(s=>({id:s.id,tenantId})).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
 const edges=[...new Map(dependencies.map(e=>[JSON.stringify([e.service,e.dependsOn]),{service:e.service,dependsOn:e.dependsOn}])).values()]
  .sort((a,b)=>{const x=JSON.stringify([a.service,a.dependsOn]),y=JSON.stringify([b.service,b.dependsOn]);return x<y?-1:x>y?1:0})
 const fingerprint=createHash('sha256').update(JSON.stringify(['tryamm-twin-v1',tenantId,revision,nodes,edges])).digest('hex')
 return {tenantId,revision,services:nodes,dependencies:edges,fingerprint,cycleDetected:summary.cycleDetected,simulationOnly:true,inventoryAuthenticationRequired:true}
}
export function simulateDigitalTwinFailure(twin,{failedServices=[],hypotheticallyRestored=[]}={}){
 const snapshot=createDigitalTwin(twin)
 if(twin.fingerprint!==snapshot.fingerprint)throw new TypeError('Snapshot integrity mismatch')
 if(!Array.isArray(failedServices)||failedServices.length>500||!Array.isArray(hypotheticallyRestored)||hypotheticallyRestored.length>500)throw new TypeError('Invalid scenario')
 const failed=new Set(failedServices)
 for(const id of hypotheticallyRestored)if(!failed.has(id))throw new TypeError('Restore target must be a simulated failure')
 const before=mapApplicationDependencies({...snapshot,failedServices:[...failed]})
 const remaining=[...failed].filter(id=>!hypotheticallyRestored.includes(id))
 const after=mapApplicationDependencies({...snapshot,failedServices:remaining})
 const beforeImpact=new Set([...before.observedFailures,...before.potentiallyAffected])
 const afterImpact=new Set([...after.observedFailures,...after.potentiallyAffected])
 return {snapshotFingerprint:snapshot.fingerprint,tenantId:snapshot.tenantId,revision:snapshot.revision,
  simulatedFailures:before.observedFailures,potentiallyAffected:before.potentiallyAffected,
  remainingSimulatedFailures:after.observedFailures,remainingPotentialImpact:after.potentiallyAffected,
  potentiallyRecovered:[...beforeImpact].filter(id=>!afterImpact.has(id)).sort(),
  cycleDetected:snapshot.cycleDetected,simulationOnly:true,liveHealthVerified:false,
  humanReviewRequired:true,automaticRemediation:false,productionMutations:0}
}
