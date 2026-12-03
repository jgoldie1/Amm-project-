import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluatePassWorkflow,workflows} from '../public/tryamm-ai-pass-workflows.mjs'
const cases=[
 ['holdAssistant',{estimatedWaitMinutes:45,preferredWaitMinutes:10},r=>assert.equal(r.recommendation,'request-callback-review')],
 ['concierge',{service:'retail',partners:[{id:'P1',service:'retail',agreementReviewed:true},{id:'P2',service:'retail'}]},r=>assert.deepEqual(r.candidates,['P1'])],
 ['resolutionTracker',{currentHour:50,cases:[{id:'C1',status:'open',openedHour:20},{id:'C2',status:'resolved',openedHour:1}]},r=>assert.deepEqual(r.unresolved,[{id:'C1',ageHours:30,reviewRecommended:true}])],
 ['agentMarketplace',{skill:'support',agents:[{id:'A1',skill:'support',trainingReviewed:true,available:true}]},r=>assert.deepEqual(r.candidates,['A1'])],
 ['accessibilityConcierge',{preferences:['captions','large-controls','captions']},r=>{assert.equal(r.paidMembershipRequired,false);assert.equal(r.requested.length,2)}],
 ['holoPass',{customerConsent:true},r=>{assert.equal(r.missing.length,3);assert.equal(r.streamPublic,false)}],
 ['translation',{sourceLanguage:'English',targetLanguage:'Spanish'},r=>{assert.equal(r.interpreterReviewRecommended,true);assert.equal(r.translationPerformed,false)}],
 ['businessWidget',{partnerReference:'DEMO-001'},r=>{assert.equal(new URL(r.previewUrl).searchParams.get('partner'),'DEMO-001');assert.equal(r.installed,false)}],
 ['serviceGuardian',{reviewAfterHours:24,cases:[{id:'C1',ageHours:1,status:'open',complaint:true},{id:'C2',ageHours:40,status:'resolved'}]},r=>assert.deepEqual(r.review,['C1'])],
 ['enterpriseApi',{partnerAgreement:true},r=>{assert.equal(r.missing.length,5);assert.equal(r.credentialsIssued,false)}],
 ['familyAssistant',{memberReference:'DEMO',memberConsent:true},r=>{assert.equal(r.reviewRequired.length,2);assert.equal(r.familyAccessGranted,false)}],
 ['workforceAcademy',{completed:['privacy','accessibility','human-handoff','service-quality']},r=>{assert.equal(r.trainingChecklistComplete,true);assert.equal(r.certificationIssued,false)}]
]
for(const [id,input,check] of cases)test(id,()=>{const r=evaluatePassWorkflow(id,input);assert.equal(r.advisoryOnly,true);assert.equal(r.verified,false);assert.equal(r.executionAuthorized,false);check(r)})
test('registry coverage and input rejection',()=>{assert.equal(Object.keys(workflows).length,cases.length);assert.throws(()=>evaluatePassWorkflow('constructor',{}));assert.throws(()=>evaluatePassWorkflow('businessWidget',{partnerReference:'https://evil.example'}));assert.throws(()=>evaluatePassWorkflow('holdAssistant',{estimatedWaitMinutes:-1,preferredWaitMinutes:2}));assert.throws(()=>evaluatePassWorkflow('concierge',{service:'retail',partners:[{id:'P1'},{id:'P1'}]}))})
