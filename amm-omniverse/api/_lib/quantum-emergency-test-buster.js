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
