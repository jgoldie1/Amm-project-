import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareReparatoryJusticeReview,REMEDY_CATEGORIES} from '../src/runtime/TRYAMMReparatoryJustice.mjs'
const base={matterId:'review-1',ownerId:'owner',revision:'a'.repeat(40),jurisdiction:'US-IL',nowMs:1000}
test('five remedy categories and Illinois sources remain research only',()=>{
 const r=prepareReparatoryJusticeReview({...base,remedies:[...REMEDY_CATEGORIES]})
 assert.equal(r.requestedRemedyCategories.length,5)
 assert.ok(r.researchSources.some(s=>s.id==='illinois-reparations-commission'))
 assert.ok(r.reviewNeeds.includes('enforceable-authority-not-established'))
 assert.equal(r.awardAuthorized,false)
})
test('a proposal or guideline cannot establish enforceable entitlement',()=>{
 for(const authorityType of ['proposal','guideline','unconfirmed']){
 const r=prepareReparatoryJusticeReview({...base,authorityType,authorityRef:'source-1'})
 assert.ok(r.reviewNeeds.includes('enforceable-authority-not-established'))
 assert.equal(r.eligibilityDetermined,false)
 }
})
test('asserted court order and historical evidence do not authorize compensation',()=>{
 const r=prepareReparatoryJusticeReview({...base,authorityType:'court-order',authorityRef:'order-1',consentRef:'consent-1',historicalReferences:[{ref:'record-1',kind:'archive',sha256:'b'.repeat(64),privateFacts:'private-example'}]})
 assert.equal(r.references[0].provenanceVerified,false)
 assert.equal(r.authority.verified,false)
 assert.equal(r.consentVerified,false)
 assert.ok(!JSON.stringify(r).includes('private-example'))
 for(const key of ['eligibilityDetermined','compensationCalculated','awardAuthorized','filingAuthorized','unAffiliationVerified'])assert.equal(r[key],false)
})
test('local sources excluded for other jurisdictions and malformed records rejected',()=>{
 assert.ok(!prepareReparatoryJusticeReview({...base,jurisdiction:'US-NY'}).researchSources.some(s=>s.scope==='US-IL'))
 const ref={ref:'archive-1',kind:'archive',sha256:'b'.repeat(64)}
 for(const patch of [{historicalReferences:[ref,ref]},{remedies:['compensation','compensation']},{authorityType:'guaranteed'},{consentRef:'https://example.org'}])assert.throws(()=>prepareReparatoryJusticeReview({...base,...patch}))
})
