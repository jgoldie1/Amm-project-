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

import {newFieldSport,fieldSportAct} from '../src/runtime/sportVerseFieldPractice.mjs'
test('soccer practice supports passing, goals and bounded match length',()=>{
 let s=newFieldSport('soccer');s=fieldSportAct('soccer',s,'pass',()=>.4);s=fieldSportAct('soccer',s,'shoot',()=>.2);assert.equal(s.score,1);assert.equal(s.rewardAuthorized,false);while(!s.done)s=fieldSportAct('soccer',s,'defend',()=>.5);assert.equal(s.turn,20);assert.equal(fieldSportAct('soccer',s,'shoot',()=>0),s)
})
test('baseball practice supports walks, forced runs and home runs',()=>{
 let s=newFieldSport('baseball');for(let i=0;i<16;i++)s=fieldSportAct('baseball',s,'take',()=>.8);assert.equal(s.score,1);assert.deepEqual(s.bases,[true,true,true]);s=fieldSportAct('baseball',s,'swing',()=>.01);assert.equal(s.score,5);assert.deepEqual(s.bases,[false,false,false]);assert.equal(s.rewardAuthorized,false)
})
test('field sport state survives display selection and rejects stale commands',()=>{
 for(const sport of ['soccer','baseball']){let s=createHoloSportSession({sport});s=advanceHoloSport(s,{sequence:0,type:'display',mode:'vr',capabilities:{immersiveVR:true}});assert.equal(s.display.mode,'vr');assert.deepEqual(s.game,newFieldSport(sport));assert.throws(()=>advanceHoloSport(s,{sequence:0,type:'play',action:'shoot'}))}
})
