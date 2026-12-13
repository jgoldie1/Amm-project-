import test from 'node:test'
import assert from 'node:assert/strict'
import {HOLO_MISSIONS,holoMarketReplay,reviewHoloMission} from '../src/runtime/OmniExchangeHoloAcademy.mjs'
test('knowledge awards are idempotent, not cash or credentials',()=>{
 assert.equal(HOLO_MISSIONS.length,8)
 let completed=[]
 for(const m of HOLO_MISSIONS){
  const r=reviewHoloMission(completed,m.id,m.answer)
  completed=r.completed
  assert.equal(r.cashValueMinor,0);assert.equal(r.credentialAwarded,false);assert.equal(r.realTrading,false)
  assert.deepEqual(reviewHoloMission(completed,m.id,m.answer).completed,completed)
 }
 assert.equal(reviewHoloMission(completed,HOLO_MISSIONS[0].id,1).xp,800)
})
test('wrong answers and invalid progress cannot award extra XP',()=>{
 assert.equal(reviewHoloMission([],HOLO_MISSIONS[0].id,0).xp,0)
 for(const x of [['unknown'],['market-literacy','market-literacy'],new Array(1)])assert.throws(()=>reviewHoloMission(x,HOLO_MISSIONS[0].id,1))
 assert.throws(()=>reviewHoloMission([],'unknown',0))
 assert.throws(()=>reviewHoloMission([],HOLO_MISSIONS[0].id,NaN))
})
test('both chart series derive from the existing bot and remain synthetic',()=>{
 for(const market of ['stock','forex']){
  const result=holoMarketReplay(market)
  assert.equal(result.source,'synthetic-education');assert.equal(result.realTrading,false);assert.equal(result.prices.length,16)
  for(const o of result.replay.orders)assert.equal(o.price,result.prices[o.fillIndex])
 }
 assert.throws(()=>holoMarketReplay('__proto__'))
})
