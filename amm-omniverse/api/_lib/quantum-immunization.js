import {evaluateVaccineTransfer} from './quantum-vaccine.js'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const rev=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
// Digital variant coverage, not malware execution or biological simulation.
// Policies and execution evidence must be independently authenticated by the caller.
// Each required variant is explicit; passing a related variant never establishes coverage.
export function assessDigitalImmunization({tenantId,applicationId,revision,requirements,transfers=[],results=[],now=Date.now(),maxAgeMs=86400000}={}){
 if(!id(tenantId)||!id(applicationId)||!rev(revision)||!Number.isSafeInteger(now)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<1||maxAgeMs>2592000000||!Array.isArray(requirements)||requirements.length<1||requirements.length>500||!Array.isArray(transfers)||transfers.length>500||!Array.isArray(results)||results.length>5000)throw new TypeError('Invalid immunization policy')
 const vaccines=new Map()
 for(const transfer of transfers){
  const v=evaluateVaccineTransfer(transfer)
  if(v.eligible&&v.tenantId===tenantId&&v.targetApplicationId===applicationId&&v.targetRevision===revision)vaccines.set(v.vaccineId,v)
 }
 const keys=new Set(),evidence=new Map()
 for(const r of results){
  if(!r||r.tenantId!==tenantId||r.applicationId!==applicationId||!id(r.familyId)||!id(r.variantId)||!hash(r.vaccineId))throw new TypeError('Invalid or cross-scope variant evidence')
  const key=JSON.stringify([r.familyId,r.variantId,r.vaccineId])
  if(evidence.has(key))throw new TypeError('Duplicate variant evidence')
  evidence.set(key,r)
 }
 const coverage=requirements.map(q=>{
  if(!q||!id(q.familyId)||!id(q.variantId)||!hash(q.vaccineId)||!hash(q.scenarioDigest)||!hash(q.testDigest))throw new TypeError('Invalid variant requirement')
  const key=JSON.stringify([q.familyId,q.variantId])
  if(keys.has(key))throw new TypeError('Duplicate variant requirement')
  keys.add(key)
  const v=vaccines.get(q.vaccineId),r=evidence.get(JSON.stringify([q.familyId,q.variantId,q.vaccineId]))
  let status='missing-protection'
  if(v&&v.testDigest===q.testDigest){
   status='missing-evidence'
   if(r){
    if(r.revision!==revision||!Number.isSafeInteger(r.observedAt)||r.observedAt>now||now-r.observedAt>maxAgeMs)status='booster-required'
    else if(r.testDigest!==q.testDigest||r.scenarioDigest!==q.scenarioDigest||!hash(r.evidenceDigest)||!id(r.runId)||r.executed!==true||r.isolated!==true)status='invalid-evidence'
    else status=r.status==='pass'?'covered':r.status==='fail'?'variant-detected-gap':'invalid-evidence'
   }
  }
  return {familyId:q.familyId,variantId:q.variantId,status}
 })
 const covered=coverage.filter(x=>x.status==='covered').length
 return {tenantId,applicationId,revision,coverage,covered,required:coverage.length,coverageRatio:covered/coverage.length,eligibleForHumanReview:covered===coverage.length,unknownVariantsProtected:false,requiresAuthenticatedEvidence:true,automaticIsolation:false,automaticDeployment:false}
}
