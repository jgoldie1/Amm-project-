import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareLiveSafetyReport,AGENCY_SAFETY_REVIEW} from '../src/runtime/HoloLiveAgencySafety.mjs'
test('reports scope to room and retain unverified message references',()=>{
 const r=prepareLiveSafetyReport({room:'tryamm-live-1',reason:'harassment',messageId:'msg-1'})
 assert.equal(r.targetType,'live');assert.equal(r.targetId,r.roomName);assert.deepEqual(r.messageIds,['msg-1']);assert.equal(r.context.messageReferenceVerified,false);assert.equal(r.accountSanctionAuthorized,false)
})
test('reject malformed room identifiers and personal freeform fields in youth mode',()=>{
 for(const p of [{room:'../bad'},{reason:'constructor'},{messageId:'https://example.com'},{observation:'x'.repeat(1201)},{youthViewerOnly:true,observation:'text'},{youthViewerOnly:true,messageId:'id'}])assert.throws(()=>prepareLiveSafetyReport({room:'live-1',reason:'spam',...p}))
 assert.deepEqual(prepareLiveSafetyReport({room:'live-1',reason:'minor-safety',youthViewerOnly:true}).messageIds,[])
})
test('agency review preserves independence, earnings and appeal',()=>{
 assert.ok(AGENCY_SAFETY_REVIEW.some(s=>s.includes('independent')))
 assert.ok(AGENCY_SAFETY_REVIEW.some(s=>s.includes('earnings')))
 assert.ok(AGENCY_SAFETY_REVIEW.some(s=>s.includes('appeal')))
})
