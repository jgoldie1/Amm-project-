import {test} from 'node:test'
import assert from 'node:assert/strict'
import {HORROR_GAMES,newHorrorSession,horrorAction,reviewHorrorAsset} from '../src/quantum-character-engine/horrorVerse.mjs'
test('all five original horror concepts support safe mystery progression',()=>{
 assert.equal(new Set(HORROR_GAMES.map(g=>g.id)).size,5)
 for(const g of HORROR_GAMES){
 let s=newHorrorSession(g.id,{mode:'vr'})
 assert.equal(s.display.mode,'screen');assert.equal(s.jumpScares,false);assert.equal(s.flashingEffects,false)
 assert.equal(horrorAction(s,'escape'),s)
 s=horrorAction(s,'pause');assert.equal(horrorAction(s,'clue-a'),s)
 s=horrorAction(s,'resume')
 for(const a of ['clue-a','clue-b','rescue','clue-c','escape'])s=horrorAction(s,a)
 assert.equal(s.escaped,true);assert.equal(s.rewardAuthorized,false)
 }
})
test('character review never authorizes release',()=>{
 assert.equal(reviewHorrorAsset().status,'blocked')
 const e=Object.fromEntries(reviewHorrorAsset().missing.map(k=>[k,true]))
 assert.equal(reviewHorrorAsset(e).status,'independent-review-required')
 assert.equal(reviewHorrorAsset(e).publicationAuthorized,false)
})
