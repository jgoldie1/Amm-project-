import {guardAgainstRepairLoop,type RepairCase} from './HoloGPTAutonomousRepairEngine.ts'
import {authorizeAction} from './HoloGPTHumanAuthorityKernel.ts'

type Benchmark={revision:string;suiteHash:string;environmentHash:string;passed:number;failed:number;skipped:number;medianMs:number;costCents:number;samples:number}
type Proposal={id:string;signature:string;baseRevision:string;candidateRevision:string;summary:string;files:string[]}
const sha=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
const hash=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const natural=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
function validBenchmark(b:Benchmark){
 return !!b&&sha(b.revision)&&hash(b.suiteHash)&&hash(b.environmentHash)&&[b.passed,b.failed,b.skipped,b.costCents,b.samples].every(natural)&&b.passed>0&&b.samples>=5&&Number.isFinite(b.medianMs)&&b.medianMs>0
}
// Advisory evaluation of supplied measurements. This function does not authenticate CI,
// launch agents, apply patches, grant permission, merge, spend, publish or send messages.
export function reviewHoloGPTUpgrade(input:{proposal:Proposal;baseline:Benchmark;candidate:Benchmark;repairCase:RepairCase;maxCostCents:number;maxLatencyIncreasePct:number}){
 const {proposal:p,baseline:b,candidate:c,repairCase:r}=input
 if(!p||typeof p.id!=='string'||!p.id||p.id.length>128||typeof p.signature!=='string'||!p.signature||p.signature.length>800||typeof p.summary!=='string'||!p.summary.trim()||p.summary.length>2000||!sha(p.baseRevision)||!sha(p.candidateRevision)||p.baseRevision===p.candidateRevision||!Array.isArray(p.files)||!p.files.length||p.files.length>20||p.files.some(f=>typeof f!=='string'||!f||f.length>240||f.startsWith('/')||f.includes('..')||f.includes('\\'))||new Set(p.files).size!==p.files.length)throw Error('Invalid upgrade proposal')
 if(!validBenchmark(b)||!validBenchmark(c)||!natural(input.maxCostCents)||!Number.isFinite(input.maxLatencyIncreasePct)||input.maxLatencyIncreasePct<0||input.maxLatencyIncreasePct>100)throw Error('Invalid benchmark or budget')
 if(!r||!Array.isArray(r.attempts)||r.attempts.length>100||!natural(r.maxAttempts)||r.maxAttempts<1||r.maxAttempts>5)throw Error('Invalid repair history')
 const reasons:string[]=[]
 try{guardAgainstRepairLoop(r,p.signature)}catch{reasons.push('repair-budget-or-repeat-limit')}
 if(p.baseRevision!==b.revision||p.candidateRevision!==c.revision)reasons.push('revision-mismatch')
 if(b.suiteHash!==c.suiteHash||b.environmentHash!==c.environmentHash||b.samples!==c.samples)reasons.push('incomparable-measurements')
 if(b.failed||c.failed||b.skipped||c.skipped||b.passed!==c.passed)reasons.push('regression-not-clean')
 if(c.costCents>input.maxCostCents)reasons.push('cost-budget-exceeded')
 const latencyChangePct=(c.medianMs-b.medianMs)/b.medianMs*100
 if(latencyChangePct>input.maxLatencyIncreasePct)reasons.push('latency-regression')
 if(!Number.isFinite(latencyChangePct))reasons.push('invalid-latency-comparison')
 const protectedPaths=p.files.some(f=>/(^|\/)(\.github|\.env[^\/]*|.*authority.*|.*guardian.*|.*permission.*|.*secret.*|.*improvementreview.*|.*checkpoint.*)(\/|$)/i.test(f))
 if(protectedPaths)reasons.push('protected-policy-path')
 const decision=authorizeAction({id:p.id,actor:'hologpt-evolver',action:'publish upgrade',risk:'PUBLICATION',ownerApproved:false,permissionGranted:false,evidenceRefs:[]})
 return {schema:'tryamm.hologpt-upgrade-review.v1',proposalId:p.id,baselineRevision:b.revision,candidateRevision:c.revision,critic:{reasons,passed:reasons.length===0},evolver:{status:reasons.length?'REJECT_OR_REVISE':'READY_FOR_HUMAN_REVIEW',latencyChangePct:reasons.includes('incomparable-measurements')||reasons.includes('revision-mismatch')||!Number.isFinite(latencyChangePct)?null:latencyChangePct},guardian:{publicationAllowed:decision.allowed,executionAllowed:false,permissionChangeAllowed:false,spendingAllowed:false},reviewOnly:true,evidenceIndependentlyVerified:false,requiresHumanReview:true}
}
