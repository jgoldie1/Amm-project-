import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateVaccineTransfer} from '../api/_lib/quantum-vaccine.js'
import {evaluateAntibodyCandidate} from '../api/_lib/quantum-antibody.js'
import {assessDigitalImmunization} from '../api/_lib/quantum-immunization.js'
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

const setup=()=>{
 const transfer=fixture(),v=evaluateVaccineTransfer(transfer),now=1800000000000
 const base={tenantId:v.tenantId,applicationId:v.targetApplicationId,revision:v.targetRevision,now}
 const requirements=['original','variant-a','variant-b'].map((variantId,i)=>({familyId:'authorization',variantId,vaccineId:v.vaccineId,testDigest:v.testDigest,scenarioDigest:String(i+4).repeat(64)}))
 const results=requirements.map((q,i)=>({...base,...q,executed:true,isolated:true,status:'pass',observedAt:now-1000,runId:'variant-run-'+i,evidenceDigest:'8'.repeat(64)}))
 return {...base,requirements,transfers:[transfer],results}
}
test('every explicitly required variant has independent matching coverage',()=>{const f=setup(),r=assessDigitalImmunization(f);assert.equal(r.covered,3);assert.equal(r.coverageRatio,1);assert.equal(r.eligibleForHumanReview,true);assert.equal(r.unknownVariantsProtected,false);assert.equal(r.automaticDeployment,false)})
test('missing or failed variants do not inherit coverage from the original',()=>{const f=setup();f.results.pop();f.results[1].status='fail';const r=assessDigitalImmunization(f);assert.deepEqual(r.coverage.map(x=>x.status),['covered','variant-detected-gap','missing-evidence']);assert.equal(r.eligibleForHumanReview,false)})
test('old evidence requires a booster and scenario mismatch fails',()=>{const f=setup();f.results[0].observedAt=f.now-86400001;f.results[1].scenarioDigest='9'.repeat(64);assert.deepEqual(assessDigitalImmunization(f).coverage.map(x=>x.status),['booster-required','invalid-evidence','covered'])})
test('cross-tenant or duplicate evidence rejected; unverified vaccine cannot cover variants',()=>{const f=setup();f.results[0].tenantId='tenant-b';assert.throws(()=>assessDigitalImmunization(f),TypeError);const g=setup();g.results.push(g.results[0]);assert.throws(()=>assessDigitalImmunization(g),TypeError);const h=setup();h.transfers[0].review.approved=false;assert.equal(assessDigitalImmunization(h).covered,0)})
