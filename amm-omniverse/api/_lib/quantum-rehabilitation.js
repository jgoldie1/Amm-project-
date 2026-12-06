import {assessTimestampedEmergencyHealth} from './quantum-emergency-test-buster.js'

// Advisory recovery verification; callers must authenticate the monitor samples.
export function verifyApplicationRecovery(samples,{expectedRevision,repairCompletedAt,now=Date.now(),minimumSpacingMs=60000,maxAgeMs=900000}={}){
 if(!Number.isFinite(now)||!Number.isFinite(repairCompletedAt)||repairCompletedAt>now||
 !Number.isFinite(minimumSpacingMs)||minimumSpacingMs<60000||!Number.isFinite(maxAgeMs)||maxAgeMs<minimumSpacingMs*2||maxAgeMs>86400000)throw new TypeError('Invalid recovery timing policy')
 const blocked=reason=>({state:'recovery-unverified',reason,eligibleForHumanClosure:false,automaticClosure:false,automaticDeployment:false})
 if(!Array.isArray(samples)||samples.length<3||samples.length>100)return blocked('insufficient-or-invalid-samples')
 let previous=-Infinity
 for(const sample of samples){
  if(!sample||!Number.isFinite(sample.observedAt)||sample.observedAt<=repairCompletedAt||sample.observedAt>now||now-sample.observedAt>maxAgeMs)return blocked('invalid-recovery-sample-time')
  if(sample.observedAt-previous<minimumSpacingMs)return blocked('insufficient-probe-spacing')
  const result=assessTimestampedEmergencyHealth(sample.observations,{now:sample.observedAt,maxAgeMs,expectedRevision})
  if(!result.releaseEligibleForReview)return blocked('unhealthy-or-incomplete-evidence')
  // Each required observation must itself be new since the repair and previous sample.
  if(Object.keys(result.evidence).some(key=>sample.observations[key].observedAt<=Math.max(repairCompletedAt,previous)))return blocked('reused-or-pre-repair-evidence')
  previous=sample.observedAt
 }
 return {state:'recovery-candidate',verifiedSamples:samples.length,eligibleForHumanClosure:true,automaticClosure:false,automaticDeployment:false,evidenceAuthenticationRequired:true}
}
