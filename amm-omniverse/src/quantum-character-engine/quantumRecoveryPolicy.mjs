// Original TRYAMM recovery planning policy. No network, credentials or execution.
export const RECOVERY_SERVICES=Object.freeze(['github','vercel','supabase','render','livekit','hologpt','streetverse','android','app-stores','quantum-blockchain','payments'])
const SAFE_OPS=new Set(['read','health-check','download','build'])
export function planRecovery({service,operation,status,attempt=0,idempotencyVerified=false,retryAfterSeconds=0}={}){
 const stop=(reason)=>({action:'stop',reason,executeAuthorized:false,delaySeconds:0})
 if(!RECOVERY_SERVICES.includes(service))return stop('unknown-service')
 if(!Number.isSafeInteger(attempt)||attempt<0||attempt>=2)return stop('retry-budget-exhausted')
 if(['quantum-blockchain','payments'].includes(service)||!SAFE_OPS.has(operation))return stop('manual-reconciliation-required')
 if(idempotencyVerified!==true)return stop('idempotency-unverified')
 if(![429,502,503,504].includes(status))return stop('non-transient-or-unclassified')
 if(!Number.isFinite(retryAfterSeconds)||retryAfterSeconds<0)return stop('invalid-retry-after')
 if(retryAfterSeconds>300)return stop('provider-cooldown-exceeds-budget')
 return {action:'retry-review',reason:'transient-provider-failure',executeAuthorized:false,delaySeconds:Math.max(60*2**attempt,Math.ceil(retryAfterSeconds))}
}
export function reviewRecoveryEvidence({revision,testedRevision,integrityVerified,artifactsVerified,securityReviewed}={}){
 const exact=typeof revision==='string'&&/^[a-f0-9]{40}$/.test(revision)&&revision===testedRevision
 return {status:exact&&[integrityVerified,artifactsVerified,securityReviewed].every(v=>v===true)?'human-review-required':'blocked',publicationAuthorized:false}
}
