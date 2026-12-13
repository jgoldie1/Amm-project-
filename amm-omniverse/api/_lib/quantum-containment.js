import {createHash} from 'node:crypto'
import {analyzeDigitalEpidemiology} from './quantum-digital-epidemiology.js'
import {createDigitalTwin,simulateDigitalTwinFailure} from './quantum-digital-twin.js'
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
// Advisory containment only. Authorized server inventory and observations required.
// Never changes routing, financial state, access permissions or production services.
export function planDigitalContainment({analysisInput,policy,serviceId,rollbackDigest,durationMs=300000}={}){
 const analysis=analyzeDigitalEpidemiology(analysisInput)
 const {tenantId,applicationId,revision,services,dependencies}=analysisInput
 const now=analysisInput.now??Date.now()
 const ids=new Set(services.map(s=>s.id))
 if(!policy||policy.tenantId!==tenantId||policy.applicationId!==applicationId||policy.revision!==revision||!hash(policy.policyDigest)||!Array.isArray(policy.services)||policy.services.length!==ids.size||!id(serviceId)||!ids.has(serviceId)||!hash(rollbackDigest)||!Number.isSafeInteger(durationMs)||durationMs<60000||durationMs>900000)throw new TypeError('Invalid containment policy')
 const classifications=new Map()
 for(const s of policy.services){
  if(!s||!ids.has(s.id)||classifications.has(s.id)||typeof s.essential!=='boolean'||typeof s.isolationPermitted!=='boolean')throw new TypeError('Incomplete or invalid service policy')
  classifications.set(s.id,s)
 }
 const twin=createDigitalTwin({tenantId,revision,services,dependencies})
 const simulation=simulateDigitalTwinFailure(twin,{failedServices:[serviceId]})
 const impact=[serviceId,...simulation.potentiallyAffected].sort()
 const essentialImpact=impact.filter(s=>classifications.get(s).essential)
 const blockers=[]
 if(!analysis.observedFailedServices.includes(serviceId))blockers.push('no-current-failure-evidence')
 if(analysis.cycleDetected)blockers.push('ambiguous-dependency-cycle')
 if(essentialImpact.length)blockers.push('essential-service-impact')
 if(!classifications.get(serviceId).isolationPermitted)blockers.push('isolation-not-permitted')
 const expiresAt=now+durationMs
 const planId=createHash('sha256').update(JSON.stringify(['tryamm-containment-v1',tenantId,applicationId,revision,twin.fingerprint,policy.policyDigest,serviceId,rollbackDigest,expiresAt,impact])).digest('hex')
 return {planId,tenantId,applicationId,revision,serviceId,snapshotFingerprint:twin.fingerprint,policyDigest:policy.policyDigest,rollbackDigest,expiresAt,potentialImpact:impact,essentialImpact,blockers,eligibleForHumanReview:blockers.length===0,executionAuthorized:false,requiresAuthenticatedEvidence:true,requiresIndependentRollbackValidation:true,automaticIsolation:false,productionMutations:0}
}
