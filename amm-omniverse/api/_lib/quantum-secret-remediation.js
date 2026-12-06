import {createHash} from 'node:crypto'
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const rules=Object.freeze(['generic-api-key','curl-auth-header','private-key','github-oauth','stripe-access-token'])
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
// Metadata only. Never accept credential material, raw scanner matches or provider secrets.
// An authenticated reviewer and independent provider evidence are required for closure.
export function classifyHistoricalFindings({revision,findings,decisions=[],currentScan},{nowMs}={}){
 if(typeof revision!=='string'||!/^[a-f0-9]{40}$/.test(revision)||!Number.isSafeInteger(nowMs)||nowMs<0||!Array.isArray(findings)||findings.length>10000||!Array.isArray(decisions)||decisions.length>findings.length||!currentScan||currentScan.revision!==revision||!Number.isSafeInteger(currentScan.count)||currentScan.count<0||!hash(currentScan.evidenceDigest))throw new TypeError('Invalid scan metadata')
 const byId=new Map()
 for(const f of findings){
  if(!f||!rules.includes(f.rule)||typeof f.commit!=='string'||!/^[a-f0-9]{40}$/.test(f.commit)||typeof f.path!=='string'||!/^[a-zA-Z0-9_. /@+-]{1,240}$/.test(f.path)||!Number.isSafeInteger(f.line)||f.line<1)throw new TypeError('Invalid finding metadata')
  const findingId=digest(['tryamm-finding-v1',f.rule,f.commit,f.path,f.line])
  if(byId.has(findingId))throw new TypeError('Duplicate finding')
  byId.set(findingId,{findingId,rule:f.rule,status:'unreviewed'})
 }
 const seen=new Set()
 for(const d of decisions){
  const f=byId.get(d?.findingId)
  if(!f||seen.has(d.findingId)||!['provider-revocation','verified-fixture','verified-placeholder'].includes(d.disposition)||!hash(d.evidenceDigest)||!hash(d.reviewerDigest)||!Number.isSafeInteger(d.reviewedMs)||d.reviewedMs<0||d.reviewedMs>nowMs)throw new TypeError('Invalid remediation evidence reference')
  if(d.disposition!=='provider-revocation'&&['github-oauth','stripe-access-token'].includes(f.rule))throw new TypeError('Provider credential requires revocation evidence')
  seen.add(d.findingId)
  byId.set(d.findingId,{...f,status:'evidence-pending-verification',disposition:d.disposition,evidenceDigest:d.evidenceDigest,reviewerDigest:d.reviewerDigest,reviewedMs:d.reviewedMs})
 }
 const records=[...byId.values()].sort((a,b)=>a.findingId.localeCompare(b.findingId))
 const report={revision,currentFindings:currentScan.count,currentEvidenceDigest:currentScan.evidenceDigest,historicalFindings:records.length,unreviewed:records.length-seen.size,evidenceReferences:seen.size,records}
 return {...report,reportDigest:digest(['tryamm-secret-review-v1',report]),requiresIndependentVerification:true,historyClean:false,releaseAuthorized:false,credentialsRevoked:false}
}
