import {createHash} from 'node:crypto'
// Advisory registration policy. All evidence must originate from authenticated
// CI, an authorized incident registry and independently trusted review records.
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const rev=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
export function evaluateAntibodyCandidate({candidate,before,after,review}={}){
 const reject=reason=>({eligible:false,reason,registered:false,automaticDeployment:false})
 if(!candidate||!id(candidate.tenantId)||!hash(candidate.incidentFingerprint)||!hash(candidate.regressionCandidateId)||!hash(candidate.testDigest)||!rev(candidate.defectiveRevision)||!rev(candidate.repairedRevision)||candidate.defectiveRevision===candidate.repairedRevision)return reject('invalid-candidate')
 for(const [e,revision] of [[before,candidate.defectiveRevision],[after,candidate.repairedRevision]]){
  if(!e||e.tenantId!==candidate.tenantId||e.regressionCandidateId!==candidate.regressionCandidateId||e.revision!==revision||e.testDigest!==candidate.testDigest||!hash(e.evidenceDigest)||!id(e.runId)||e.executed!==true)return reject('missing-or-mismatched-execution-evidence')
 }
 if(before.runId===after.runId||before.status!=='fail'||before.failureKind!=='assertion'||after.status!=='pass'||after.failureKind!=null)return reject('defect-detection-not-demonstrated')
 if(!review||review.tenantId!==candidate.tenantId||review.regressionCandidateId!==candidate.regressionCandidateId||review.beforeEvidenceDigest!==before.evidenceDigest||review.afterEvidenceDigest!==after.evidenceDigest||review.approved!==true||!id(review.reviewId))return reject('human-review-required')
 const antibodyId=createHash('sha256').update(JSON.stringify(['tryamm-antibody-v1',candidate.tenantId,candidate.incidentFingerprint,candidate.regressionCandidateId,candidate.testDigest])).digest('hex')
 return {eligible:true,antibodyId,tenantId:candidate.tenantId,incidentFingerprint:candidate.incidentFingerprint,testDigest:candidate.testDigest,defectiveRevision:candidate.defectiveRevision,repairedRevision:candidate.repairedRevision,registered:false,requiresAuthenticatedEvidence:true,requiresDurableRegistration:true,automaticDeployment:false}
}
