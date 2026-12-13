import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareConductReport,practiceTrafficTicket} from '../src/runtime/StreetVerseConductReview.mjs'
const base={cityId:'chicago',reason:'harassment',observation:'Observed repeated unwanted messages.'}
test('report draft keeps media and caption unverified and grants no sanction or posting authority',()=>{
 const r=prepareConductReport({...base,mediaRef:'clip-123',caption:'Reporter observation'})
 assert.equal(r.targetType,'game');assert.equal(r.targetId,'streetverse:chicago')
 assert.deepEqual(r.mediaRefs,['clip-123']);assert.equal(r.context.mediaVerified,false)
 assert.equal(r.context.captionSource,'reporter-authored-unverified');assert.equal(r.reviewOnly,true)
 assert.equal(r.accountSanctionAuthorized,false);assert.equal(r.publicPostingAuthorized,false)
})
test('invalid IDs, external media URLs, unsupported categories and oversized reports rejected',()=>{
 for(const extra of [{cityId:'../x'},{reason:'constructor'},{reportedUserId:'not-a-uuid'},{mediaRef:'https://example.com/a'},{observation:' '},{observation:'a'.repeat(1201)},{caption:'no media'},{mediaRef:'clip',caption:'a'.repeat(301)}])assert.throws(()=>prepareConductReport({...base,...extra}))
})
test('fictional traffic tickets never authorize monetary fines or account penalties',()=>{
 for(const s of ['parking','signal','speed']){const t=practiceTrafficTicket(s);assert.equal(t.fineMinor,0);assert.equal(t.realPenaltyAuthorized,false);assert.equal(t.accountSanctionAuthorized,false);assert.equal(t.publicPostingAuthorized,false)}
 assert.throws(()=>practiceTrafficTicket('__proto__'))
})
