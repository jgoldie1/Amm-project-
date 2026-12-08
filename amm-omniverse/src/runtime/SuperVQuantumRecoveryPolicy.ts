import {normalizeErrorSignature,guardAgainstRepairLoop,type RepairCase} from './HoloGPTAutonomousRepairEngine'
export type RecoveryDomain='game'|'app'|'platform'|'blockchain'
export type RecoveryFailure='renderer'|'navigation'|'provider'|'dependency'|'signature'|'ledger-integrity'|'settlement'|'unknown'
export const RECOVERY_GATES={
 game:['startup','rendering','controls','saved-progress'],
 app:['startup','navigation','accessibility','authorization'],
 platform:['startup','provider-health','authorization','commerce-integrity'],
 blockchain:['signature-validation','ledger-integrity','independent-checkpoint','authorization','replay-protection'],
} as const
export function planRecovery(domain:RecoveryDomain,failure:RecoveryFailure,repair:RepairCase,log:string){
 const signature=normalizeErrorSignature(log)
 const protectedFailure=domain==='blockchain'||failure==='signature'||failure==='ledger-integrity'||failure==='settlement'
 if(protectedFailure)return {action:'quarantine-and-escalate' as const,signature,requiredChecks:RECOVERY_GATES[domain],automaticMutation:false,financialAuthority:false,deploymentAuthorized:false}
 guardAgainstRepairLoop(repair,signature)
 const action=domain==='game'&&failure==='renderer'?'offer-verified-safe-renderer':failure==='dependency'?'propose-reversible-source-repair':'isolate-and-diagnose'
 return {action,signature,requiredChecks:RECOVERY_GATES[domain],automaticMutation:false,financialAuthority:false,deploymentAuthorized:false}
}
export function evaluateRecoveryEvidence(domain:RecoveryDomain,sha:string,evidence:readonly {sha:string;check:string;passed:boolean}[]){
 const validSha=/^[a-f0-9]{40}$/.test(sha)
 const required:readonly string[]=RECOVERY_GATES[domain]
 const missing=required.filter(check=>!evidence.some(e=>e.sha===sha&&e.check===check&&e.passed===true)||evidence.some(e=>e.sha===sha&&e.check===check&&e.passed!==true))
 return {eligibleForReview:validSha&&missing.length===0,missing,independentVerificationRequired:true,deploymentAuthorized:false,financialAuthority:false}
}
