import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHoloSportSession,advanceHoloSport} from '../src/quantum-character-engine/holoSportRealityBridge.mjs'
test('football career survives mode switch and virtual hand actions',()=>{
 let s=createHoloSportSession({mode:'vr'})
 assert.equal(s.display.mode,'screen')
 s=advanceHoloSport(s,{sequence:0,type:'play',action:'warmup'})
 assert.equal(s.game.stage,1)
 const game=s.game
 s=advanceHoloSport(s,{sequence:1,type:'display',mode:'vr',capabilities:{immersiveVR:true}})
 assert.equal(s.display.mode,'vr')
 assert.deepEqual(s.game,game)
 s=advanceHoloSport(s,{sequence:2,type:'hand',action:{type:'switch'}})
 assert.equal(s.hands.activeHand,'left')
 assert.deepEqual(s.game,game)
 assert.throws(()=>advanceHoloSport(s,{sequence:2,type:'play',action:'focus'}))
})
test('unimplemented adapters cannot pretend to launch',()=>assert.throws(()=>createHoloSportSession({sport:'unknown'})))

import {newBasketball,basketballAct} from '../src/runtime/circleParkBasketballCore.mjs'
test('basketball AND1, stamina and XR continuity',()=>{
 let g=basketballAct(newBasketball(),'dunk',()=>0)
 assert.equal(g.score,2);assert.equal(g.freeThrow,true)
 assert.equal(basketballAct(g,'three'),g)
 g=basketballAct(g,'freeThrow',()=>0)
 assert.equal(g.score,3);assert.equal(g.freeThrow,false);assert.equal(g.rewardAuthorized,false)
 let s=createHoloSportSession({sport:'basketball'})
 s=advanceHoloSport(s,{sequence:0,type:'play',action:'jumper'})
 const saved=s.game
 s=advanceHoloSport(s,{sequence:1,type:'display',mode:'ar',capabilities:{immersiveAR:true}})
 assert.equal(s.display.mode,'ar');assert.deepEqual(s.game,saved)
})
