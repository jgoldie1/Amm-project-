// Advisory emergency policy: missing evidence is never healthy.
const STATES=new Set(['pass','fail','unknown'])
export function assessEmergencyHealth(observations){
 const required=['security','backend','financial','regression','recovery']
 const evidence=Object.fromEntries(required.map(key=>{
  const value=observations&&Object.hasOwn(observations,key)?observations[key]:null
  return [key,STATES.has(value)?value:'unknown']
 }))
 const failed=required.filter(k=>evidence[k]==='fail')
 const unknown=required.filter(k=>evidence[k]==='unknown')
 const critical=failed.some(k=>['security','financial','backend'].includes(k))
 const severity=critical?'critical':failed.length?'warning':unknown.length?'unknown':'healthy'
 return {severity,evidence,failed,unknown,releaseEligibleForReview:!failed.length&&!unknown.length,
  actions:failed.length?['open-or-update-incident','preserve-evidence','propose-scoped-repair','run-regressions','request-human-review']:unknown.length?['collect-missing-evidence']:['continue-monitoring'],
  autonomousDeploy:false,autonomousRollback:false,autonomousPayments:false,humanApprovalRequired:true}
}


export const EMERGENCY_EVIDENCE_SOURCES=Object.freeze({
 security:'source-secret-scan',backend:'production-convergence',financial:'financial-truth-health',
 regression:'super-quantum-regression',recovery:'verified-restore-drill'
})
// Call only after the server authenticates the evidence producer. Source names
// and timestamps are validation fields, not proof of identity.
export function assessTimestampedEmergencyHealth(observations,{now=Date.now(),maxAgeMs=900000,expectedRevision}={}){
 if(!Number.isFinite(now)||!Number.isFinite(maxAgeMs)||maxAgeMs<=0||maxAgeMs>86400000)throw new TypeError('Invalid evidence timing policy')
 const revisionValid=typeof expectedRevision==='string'&&/^[a-f0-9]{40}$/i.test(expectedRevision)
 const normalized={},rejected={}
 for(const [key,source] of Object.entries(EMERGENCY_EVIDENCE_SOURCES)){
  const record=observations&&Object.hasOwn(observations,key)?observations[key]:null
  const timestamp=record?.observedAt
  let reason=null
  if(!record||typeof record!=='object'||Array.isArray(record))reason='missing'
  else if(record.source!==source)reason='unexpected-source'
  else if(!revisionValid||record.revision!==expectedRevision)reason='revision-mismatch'
  else if(!Number.isFinite(timestamp)||timestamp>now)reason='invalid-timestamp'
  else if(now-timestamp>maxAgeMs)reason='stale'
  else if(!STATES.has(record.status))reason='invalid-status'
  normalized[key]=reason?'unknown':record.status
  if(reason)rejected[key]=reason
 }
 return {...assessEmergencyHealth(normalized),rejected,assessedAt:now,evidenceAuthenticationRequired:true}
}
