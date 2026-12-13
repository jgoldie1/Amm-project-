import test from 'node:test'
import assert from 'node:assert/strict'
import {BOT_FIXTURES,replayPracticeBot} from '../src/runtime/OmniExchangePracticeBot.mjs'
test('both fictional markets replay deterministically with next-observation fills and no order authority',()=>{
 for(const prices of Object.values(BOT_FIXTURES)){
  const r=replayPracticeBot({prices})
  assert.deepEqual(r,replayPracticeBot({prices}))
  assert.ok(r.orders.length>0)
  assert.equal(r.realTrading,false);assert.equal(r.orderAuthorized,false);assert.equal(r.brokerConnected,false)
  assert.equal(r.equityCurve.length,prices.length)
  assert.equal(r.endingEquityMinor,r.cashMinor+r.openUnits*prices.at(-1))
  assert.equal(r.feesMinor,r.orders.reduce((n,o)=>n+o.feeMinor,0))
  for(const o of r.orders){assert.equal(o.fillIndex,o.decisionIndex+1);assert.equal(o.price,prices[o.fillIndex]);if(o.side==='buy')assert.ok(o.units*o.price+o.feeMinor<=100000)}
 }
})
test('flat synthetic series never opens a trade',()=>{
 const r=replayPracticeBot({prices:[100,100,100,100,100,100]});assert.equal(r.orders.length,0);assert.equal(r.netChangeMinor,0)
})
test('drawdown halts new entries and schedules next observation exit',()=>{
 const r=replayPracticeBot({prices:[100,100,100,100,110,110,10,10,100,120,130,140,150],allocationBps:2000,drawdownLimitBps:100})
 assert.equal(r.halted,true);assert.deepEqual(r.orders.map(o=>o.side),['buy','sell']);assert.equal(r.orders[1].fillIndex,7);assert.equal(r.openUnits,0);assert.ok(r.maxDrawdownBps>=100)
})
test('reject invalid prices and risk settings',()=>{
 const prices=BOT_FIXTURES.stock
 for(const x of [{prices:[1,2,3]},{prices:[1,1,1,1,1,NaN]},{prices:[1,1,1,1,1,0]},{prices:new Array(6)},{allocationBps:2001},{drawdownLimitBps:0},{feeBps:-1},{startingCashMinor:Infinity}])assert.throws(()=>replayPracticeBot({prices,...x}))
})
