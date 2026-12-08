import test from 'node:test'
import assert from 'node:assert/strict'
import {comparePaperScenario,SCENARIOS} from '../src/runtime/quantumPaperScenario.mjs'
test('all fictional scenarios produce deterministic cost-aware reports',()=>{
 for(const scenario of SCENARIOS){const r=comparePaperScenario({scenario});assert.deepEqual(r,comparePaperScenario({scenario}));assert.equal(r.synthetic,true);assert.equal(r.realMoney,false);assert.equal(r.robot.equity.length,60);assert.equal(r.robot.equity.at(-1),r.robot.endingCashCents);assert.equal(r.cashBaselineCents,1000000);assert.ok(r.benchmark.feesCents>0)}
})
test('gap-loss triggers stop at sufficiently high exposure and falling scenario abstains on untrained downward signals',()=>{
 const r=comparePaperScenario({scenario:'gap-loss',maxExposureBps:2500,maxDrawdownBps:100});assert.equal(r.robot.stopped,true);assert.ok(r.robot.maxDrawdownBps>=100);assert.ok(r.robot.endingCashCents<r.robot.initialCashCents)
 const down=comparePaperScenario({scenario:'falling'});assert.equal(down.robot.trades.length,0);assert.equal(down.robot.endingCashCents,1000000)
})
test('invalid settings are rejected',()=>{assert.throws(()=>comparePaperScenario({scenario:'live'}));assert.throws(()=>comparePaperScenario({maxExposureBps:2600}))})
