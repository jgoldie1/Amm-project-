import {proposeApplicationRepairs} from './quantum-app-surgeon.js'
import {retrieveEngineeringMemory} from './quantum-memory-bank.js'
// Advisory retrieval only. Caller authenticates the tenant, health observations,
// reviewed memory records and their independently trusted evidence references.
export function recommendHistoricalRepairs({tenantId,observations,timing,memoryRecords,openFingerprints=[]}={}){
 if(typeof tenantId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(tenantId)||!Array.isArray(memoryRecords)||memoryRecords.length>10000)throw new TypeError('Invalid repair intelligence scope')
 const diagnosis=proposeApplicationRepairs(observations,timing,openFingerprints)
 const recommendations=diagnosis.proposals.map(proposal=>{
  const matching=memoryRecords.filter(r=>r?.tenantId===tenantId&&r.incidentFingerprint===proposal.incidentFingerprint)
  const query={tenantId,serviceId:proposal.service,revision:proposal.revision,now:timing.now??Date.now(),limit:20}
  const repairs=retrieveEngineeringMemory(matching,{...query,kind:'repair'}).records
  const antibodies=retrieveEngineeringMemory(matching,{...query,kind:'antibody'}).records
  return {proposal,historicalRepairReferences:repairs,antibodyReferences:antibodies,
   recommendation:repairs.length?'review-matching-repair-evidence':'investigate-new-repair',
   compatibilityConfirmed:false,executionAuthorized:false,requiresIndependentEvidenceVerification:true}
 })
 return {recommendations,assessment:diagnosis.assessment,evidenceRequests:diagnosis.evidenceRequests,humanApprovalRequired:true,automaticRepair:false,automaticDeployment:false}
}
