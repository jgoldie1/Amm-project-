import {test} from 'node:test'
import assert from 'node:assert/strict'
import {HISTORY,reviewHistoricalMedia} from '../src/quantum-character-engine/numericaHistory.mjs'
test('historical seeds have unique identifiers and distinguish fictional missions',()=>{
 assert.equal(new Set(HISTORY.map(x=>x.id)).size,HISTORY.length)
 assert.ok(HISTORY.every(x=>x.missionFictional===true&&x.source.startsWith('https://')))
})
test('archive rights and authenticity review fails closed',()=>{
 const base={kind:'archive',rights:'public-domain-verified',rightsReviewed:true,contextReviewed:true,captioned:true,privacyReviewed:true,editorialReviewed:true,synthetic:false,source:HISTORY[0].source}
 assert.equal(reviewHistoricalMedia(base).status,'independent-review-required')
 assert.equal(reviewHistoricalMedia(base).publicationAuthorized,false)
 assert.equal(reviewHistoricalMedia({...base,synthetic:true}).status,'blocked')
 assert.equal(reviewHistoricalMedia({...base,rightsReviewed:false}).status,'blocked')
 assert.equal(reviewHistoricalMedia({...base,kind:'reenactment'}).status,'blocked')
 assert.equal(reviewHistoricalMedia({...base,kind:'reenactment',disclosureVisible:true}).autoplay,false)
 assert.equal(reviewHistoricalMedia().status,'blocked')
})
