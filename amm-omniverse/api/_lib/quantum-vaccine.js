import {createHash} from 'node:crypto'
import {evaluateAntibodyCandidate} from './quantum-antibody.js'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const rev=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
// Server must authenticate all CI, registry and approval evidence independently.
// No source code transfer, test installation, or production changes occur here.
export function evaluateVaccineTransfer({antibodyEvidence,source,target,compatibility,validation,review}={}){
 const reject=reason=>({eligible:false,reason,installed:false,automaticDeployment:false})
 const antibody=evaluateAntibodyCandidate(antibodyEvidence)
 if(!antibody.eligible)return reject('unverified-source-antibody')
 if(!source||!target||!id(source.applicationId)||!id(target.applicationId)||source.applicationId===target.applicationId||source.tenantId!==antibody.tenantId||target.tenantId!==source.tenantId||source.revision!==antibody.repairedRevision||!rev(target.revision)||!hash(source.contractDigest)||source.contractDigest!==target.contractDigest)return reject('incompatible-application-scope')
 const bound=e=>e&&e.tenantId===target.tenantId&&e.sourceApplicationId===source.applicationId&&e.targetApplicationId===target.applicationId&&e.sourceRevision===source.revision&&e.targetRevision===target.revision&&e.antibodyId===antibody.antibodyId&&e.testDigest===antibody.testDigest&&e.contractDigest===target.contractDigest
 if(!bound(compatibility)||compatibility.status!=='pass'||!hash(compatibility.evidenceDigest))return reject('compatibility-evidence-required')
 if(!bound(validation)||validation.executed!==true||validation.status!=='pass'||validation.isolated!==true||!id(validation.runId)||!hash(validation.evidenceDigest)||validation.runId===antibodyEvidence.before.runId||validation.runId===antibodyEvidence.after.runId)return reject('independent-target-validation-required')
 if(!bound(review)||review.approved!==true||!id(review.reviewId)||review.compatibilityDigest!==compatibility.evidenceDigest||review.validationDigest!==validation.evidenceDigest)return reject('transfer-review-required')
 const vaccineId=createHash('sha256').update(JSON.stringify(['tryamm-vaccine-v1',target.tenantId,source.applicationId,source.revision,target.applicationId,target.revision,antibody.antibodyId,target.contractDigest])).digest('hex')
 return {eligible:true,vaccineId,antibodyId:antibody.antibodyId,tenantId:target.tenantId,targetApplicationId:target.applicationId,targetRevision:target.revision,testDigest:antibody.testDigest,installed:false,requiresAuthenticatedEvidence:true,requiresDurableRegistration:true,automaticDeployment:false}
}
