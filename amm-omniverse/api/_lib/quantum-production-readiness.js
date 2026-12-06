import {createHash} from 'node:crypto'
import {prepareUnifiedProduction} from './quantum-unified-production.js'
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
export const PRODUCTION_GATES=Object.freeze(['rights','license-inventory','security','accessibility','media-integrity','recovery','cost-review'])
// Advisory preflight only. Trusted services must independently verify evidence,
// obtain durable leases and enforce budgets atomically before execution.
export function inspectProductionReadiness({productionInput,budget,jobs,evidence},{tenantId,nowMs}={}){
 const plan=prepareUnifiedProduction(productionInput,{tenantId,nowMs})
 if(!budget||budget.tenantId!==tenantId||budget.productionDigest!==plan.productionDigest||!Number.isSafeInteger(budget.maxCostMinor)||budget.maxCostMinor<0||!Number.isSafeInteger(budget.spentMinor)||budget.spentMinor<0||!Number.isSafeInteger(budget.reservedMinor)||budget.reservedMinor<0||!Number.isSafeInteger(budget.maxConcurrent)||budget.maxConcurrent<1||budget.maxConcurrent>100||!['USD','EUR','GBP','INR','NGN'].includes(budget.currency)||!Array.isArray(jobs)||jobs.length>1200||!Array.isArray(evidence)||evidence.length>PRODUCTION_GATES.length)throw new TypeError('Invalid readiness scope')
 let requested=0,active=0;const seen=new Set()
 for(const j of jobs){
  if(!j||j.tenantId!==tenantId||j.productionDigest!==plan.productionDigest||!id(j.jobId)||seen.has(j.jobId)||!['queued','running','completed','failed'].includes(j.status)||!Number.isSafeInteger(j.estimatedCostMinor)||j.estimatedCostMinor<0||!Number.isSafeInteger(j.attempts)||!Number.isSafeInteger(j.maxAttempts)||j.maxAttempts<1||j.maxAttempts>5||j.attempts<0||j.attempts>j.maxAttempts||j.status==='queued'&&j.attempts===j.maxAttempts)throw new TypeError('Invalid production job')
  if(j.status==='queued')requested+=j.estimatedCostMinor
  if(j.status==='running')active++
  seen.add(j.jobId)
 }
 const total=budget.spentMinor+budget.reservedMinor+requested
 if(!Number.isSafeInteger(total))throw new TypeError('Budget overflow')
 const passed=new Set(),observed=new Set()
 for(const e of evidence){
  if(!e||e.tenantId!==tenantId||e.productionDigest!==plan.productionDigest||!PRODUCTION_GATES.includes(e.gate)||observed.has(e.gate)||!hash(e.evidenceDigest)||!['pass','fail'].includes(e.status)||!Number.isSafeInteger(e.observedMs)||!Number.isSafeInteger(e.expiresMs)||e.observedMs>nowMs||e.expiresMs<=e.observedMs||e.expiresMs-e.observedMs>86400000)throw new TypeError('Invalid gate evidence')
  observed.add(e.gate);if(e.status==='pass'&&nowMs<e.expiresMs)passed.add(e.gate)
 }
 const blockers=[]
 if(total>budget.maxCostMinor)blockers.push('budget-exceeded')
 if(active>=budget.maxConcurrent)blockers.push('concurrency-limit')
 if(!jobs.some(j=>j.status==='queued'))blockers.push('no-queued-jobs')
 for(const g of PRODUCTION_GATES)if(!passed.has(g))blockers.push('missing-fresh-'+g)
 const report={tenantId,productionDigest:plan.productionDigest,currency:budget.currency,projectedCostMinor:total,activeJobs:active,blockers}
 return {...report,reportDigest:digest(['tryamm-readiness-v1',report]),eligibleForIndependentReview:blockers.length===0,executionAuthorized:false,billingAuthorized:false,releaseAuthorized:false,requiresAtomicBudgetReservation:true,requiresIndependentEvidenceVerification:true}
}
