import {diagnoseApplicationHealth} from './quantum-app-doctor.js'
const REPAIR_POLICY=Object.freeze({
 security:{scope:['credential-remediation','security-configuration'],acceptance:['source-secret-scan','credential-remediation-evidence']},
 backend:{scope:['backend-startup','dependency-readiness'],acceptance:['backend-startup-regression','live-backend-health']},
 financial:{scope:['financial-health','provider-resilience'],acceptance:['financial-regression','live-financial-health','reconciliation-integrity']},
 regression:{scope:['reproduced-failing-contract'],acceptance:['targeted-regression','full-ci']},
 recovery:{scope:['backup-and-restore-procedures'],acceptance:['isolated-restore-drill','recovery-integrity']}
})
// Proposals only: authenticated observations must be supplied by the server.
export function proposeApplicationRepairs(observations,timing,openFingerprints=[]){
 const diagnosis=diagnoseApplicationHealth(observations,timing,openFingerprints)
 const proposals=diagnosis.incidents.map(incident=>{
  const policy=REPAIR_POLICY[incident.service]
  return {incidentFingerprint:incident.fingerprint,service:incident.service,team:incident.team,
   revision:timing.expectedRevision,scope:[...policy.scope],requiredDiagnostics:[...incident.checks],
   acceptance:[...policy.acceptance,'super-quantum-regression'],rollbackPlanRequired:true,
   isolatedBranchRequired:true,rootCauseConfirmationRequired:true,
   status:'awaiting-diagnosis-and-human-review',executionAuthorized:false}
 })
 return {proposals,evidenceRequests:diagnosis.evidenceRequests,assessment:diagnosis.assessment,
  humanApprovalRequired:true,executedRepairs:0,automaticDeployment:false,automaticRollback:false}
}
