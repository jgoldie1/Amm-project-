import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateVaccineTransfer} from '../api/_lib/quantum-vaccine.js'
import {evaluateAntibodyCandidate} from '../api/_lib/quantum-antibody.js'
const fixture=()=>{
 const tenantId='tenant-a',candidate={tenantId,incidentFingerprint:'b'.repeat(64),regressionCandidateId:'c'.repeat(64),testDigest:'d'.repeat(64),defectiveRevision:'a'.repeat(40),repairedRevision:'b'.repeat(40)}
 const base={tenantId,regressionCandidateId:candidate.regressionCandidateId,testDigest:candidate.testDigest,executed:true}
 const before={...base,revision:candidate.defectiveRevision,runId:'run-1',status:'fail',failureKind:'assertion',evidenceDigest:'e'.repeat(64)}
 const after={...base,revision:candidate.repairedRevision,runId:'run-2',status:'pass',evidenceDigest:'f'.repeat(64)}
 const antibodyEvidence={candidate,before,after,review:{tenantId,regressionCandidateId:candidate.regressionCandidateId,beforeEvidenceDigest:before.evidenceDigest,afterEvidenceDigest:after.evidenceDigest,approved:true,reviewId:'review-1'}}
 const antibodyId=evaluateAntibodyCandidate(antibodyEvidence).antibodyId,contractDigest='1'.repeat(64)
 const source={tenantId,applicationId:'app-a',revision:candidate.repairedRevision,contractDigest},target={tenantId,applicationId:'app-b',revision:'c'.repeat(40),contractDigest}
 const bound={tenantId,sourceApplicationId:source.applicationId,targetApplicationId:target.applicationId,sourceRevision:source.revision,targetRevision:target.revision,antibodyId,testDigest:candidate.testDigest,contractDigest}
 const compatibility={...bound,status:'pass',evidenceDigest:'2'.repeat(64)},validation={...bound,status:'pass',executed:true,isolated:true,runId:'run-3',evidenceDigest:'3'.repeat(64)}
 return {antibodyEvidence,source,target,compatibility,validation,review:{...bound,approved:true,reviewId:'review-2',compatibilityDigest:compatibility.evidenceDigest,validationDigest:validation.evidenceDigest}}
}
test('approved compatible transfer remains advisory',()=>{const f=fixture(),r=evaluateVaccineTransfer(f);assert.equal(r.eligible,true);assert.equal(r.installed,false);assert.equal(r.automaticDeployment,false);assert.equal(r.vaccineId,evaluateVaccineTransfer(f).vaccineId)})
test('cross tenant, same application, incompatible contracts and stale revisions rejected',()=>{for(const mutate of [f=>f.target.tenantId='tenant-b',f=>f.target.applicationId='app-a',f=>f.target.contractDigest='9'.repeat(64),f=>f.target.revision='e'.repeat(40)]){const f=fixture();mutate(f);assert.equal(evaluateVaccineTransfer(f).eligible,false)}})
test('independent isolated execution and validated source required',()=>{for(const mutate of [f=>f.validation.runId='run-2',f=>f.validation.isolated=false,f=>f.validation.status='fail',f=>f.antibodyEvidence.before.status='pass']){const f=fixture();mutate(f);assert.equal(evaluateVaccineTransfer(f).eligible,false)}})
test('review must bind exact compatibility and validation evidence',()=>{for(const mutate of [f=>delete f.review,f=>f.review.approved=false,f=>f.review.validationDigest='0'.repeat(64),f=>f.compatibility.status='fail']){const f=fixture();mutate(f);assert.equal(evaluateVaccineTransfer(f).eligible,false)}})
