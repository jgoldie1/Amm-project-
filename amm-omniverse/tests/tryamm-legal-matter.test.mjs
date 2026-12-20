import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareLegalMatterReview,LEGAL_PRACTICE_PROFILES} from '../src/runtime/TRYAMMLegalMatterReview.mjs'
import {complianceControls,COMPLIANCE_PROFILES} from '../src/runtime/TRYAMMComplianceEvidence.mjs'
const base={matterId:'matter-001',ownerId:'owner',revision:'a'.repeat(40),jurisdiction:'US-IL',nowMs:1000}
test('all twenty-five legal profiles extend shared ten quality controls',()=>{
 assert.equal(LEGAL_PRACTICE_PROFILES.length,25)
 assert.equal(COMPLIANCE_PROFILES.length,32)
 for(const practice of LEGAL_PRACTICE_PROFILES){
  const r=prepareLegalMatterReview({...base,practice})
  assert.ok(r.controls.length>=13)
  assert.equal(r.review.complete,0)
  assert.ok(r.controls.every(c=>typeof c.label==='string'&&c.label.length>0))
  assert.equal(r.review.productionReleaseAuthorized,false)
 }
})
test('patent copyright and Illinois probate link to official starting points',()=>{
 for(const [practice,domain] of [['patent','www.uspto.gov'],['copyright','www.copyright.gov'],['probate','www.illinoiscourts.gov']]){
  const r=prepareLegalMatterReview({...base,practice})
  assert.equal(new URL(r.officialStartingPoint).hostname,domain)
 }
 assert.equal(prepareLegalMatterReview({...base,practice:'probate',jurisdiction:'US-CA'}).officialStartingPoint,null)
})
test('deadline docket sorts supplied dates without calculating or verifying legal deadlines',()=>{
 const deadlines=[{id:'later',sourceRef:'court-record-2',dueAtMs:2000,sourceKind:'official-record'},{id:'due',sourceRef:'counsel-1',dueAtMs:1000,sourceKind:'counsel'},{id:'unknown',sourceRef:'note-1',dueAtMs:500,sourceKind:'unconfirmed'}]
 const r=prepareLegalMatterReview({...base,practice:'probate',deadlines})
 assert.deepEqual(r.docket.map(d=>d.reviewStatus),['CONFIRM_DEADLINE','URGENT_REVIEW','UPCOMING_REVIEW'])
 assert.ok(r.docket.every(d=>!d.deadlineIndependentlyVerified))
 for(const key of ['legalAdviceAuthorized','filingAuthorized','assetTransferAuthorized','externalCommunicationAuthorized','deadlineCalculated','persistentStorageVerified'])assert.equal(r[key],false)
})
test('duplicate references and malformed dates or jurisdictions fail closed',()=>{
 const d={id:'due',sourceRef:'record-1',dueAtMs:1000,sourceKind:'counsel'}
 for(const patch of [{deadlines:[d,d]},{deadlines:[{...d,dueAtMs:NaN}]},{deadlines:[{...d,sourceRef:'https://example.org'}]},{jurisdiction:'unknown'},{practice:'__proto__'}])assert.throws(()=>prepareLegalMatterReview({...base,practice:'patent',...patch}))
})
test('private content and arbitrary fields are excluded from returned review',()=>{
 const r=prepareLegalMatterReview({...base,practice:'patent',privateInvention:'private-example',deadlines:[{id:'d',sourceRef:'record',dueAtMs:500,sourceKind:'unconfirmed',caseFacts:'private-example'}]})
 assert.equal(r.confidentialContentAccepted,false)
 assert.ok(!JSON.stringify(r).includes('private-example'))
})

test('HoloGPT routes legal objectives to review-only roles',async()=>{
 const {planMasterObjective}=await import('../src/runtime/HoloGPTMasterOrchestrator.mjs')
 const p=planMasterObjective({objectiveId:'legal-1',objective:'Prepare patent probate and copyright review'})
 assert.deepEqual(p.workflows.map(w=>w.mode),['compliance'])
 assert.deepEqual(p.workflows[0].steps.map(s=>s.role),['researcher','memory','critic','guardian'])
 assert.equal(p.externalExecutionAllowed,false)
 assert.equal(p.agentsExecuted,false)
})
