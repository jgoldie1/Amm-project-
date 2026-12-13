import {assessTimestampedEmergencyHealth} from './quantum-emergency-test-buster.js'
import {recommendIncidentAction} from './quantum-incident-identity.js'

const PLAYBOOKS=Object.freeze({
 security:{code:'security-failed',team:'security',checks:['inspect-redacted-scan-findings','verify-provider-credential-remediation','rerun-security-gates']},
 backend:{code:'unavailable',team:'platform',checks:['inspect-hosting-deployment-status','verify-startup-and-environment-variable-names','probe-dependency-readiness']},
 financial:{code:'unavailable',team:'financial-human-review',checks:['verify-provider-connectivity','inspect-rate-limit-evidence','verify-reconciliation-integrity']},
 regression:{code:'regression-failed',team:'engineering',checks:['identify-failing-test-and-revision','reproduce-in-isolated-branch','add-targeted-regression']},
 recovery:{code:'restore-failed',team:'recovery',checks:['verify-backup-integrity','repeat-isolated-restore-drill','record-recovery-evidence']}
})
// Internal advisory function. The caller must authenticate monitor observations.
export function diagnoseApplicationHealth(observations,timing,openFingerprints=[]){
 const assessment=assessTimestampedEmergencyHealth(observations,timing)
 const incidents=assessment.failed.map(service=>{
  const playbook=PLAYBOOKS[service]
  return {...recommendIncidentAction({service,code:playbook.code},openFingerprints),
   team:playbook.team,checks:[...playbook.checks],rootCauseConfirmed:false}
 })
 const evidenceRequests=assessment.unknown.map(service=>({service,reason:assessment.rejected[service]||'unknown-status',
  action:'collect-authenticated-current-evidence'}))
 return {assessment,incidents,evidenceRequests,humanApprovalRequired:true,executedRepairs:0,
  automaticDeployment:false,automaticCredentialRotation:false,automaticPayment:false}
}
