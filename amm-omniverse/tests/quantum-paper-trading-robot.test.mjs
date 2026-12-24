import test from 'node:test'
import assert from 'node:assert/strict'
import {runPaperRobot,learnPaperSignals} from '../src/runtime/quantumPaperTradingRobot.mjs'
const training=Array.from({length:30},(_,i)=>1000+i*20);
const prices=Array.from({length:20},(_,i)=>2000+i*30);
const input={instrumentId:'DEMO-A',training,prices};
test('offline signal training and deterministic paper execution',()=>{
 const r=runPaperRobot(input);assert.deepEqual(r,runPaperRobot(input));assert.equal(r.paperOnly,true);assert.equal(r.realMoney,false);assert.equal(r.externalCalls,0);assert.ok(r.trades.length>0);assert.ok(r.feesCents>0);assert.equal(r.certifiedProfitability,false);assert.equal(r.equity.at(-1),r.endingCashCents)
})
test('no real instruments, leverage, invalid price or identical evaluation series',()=>{
 for(const patch of [{instrumentId:'AAPL'},{maxExposureBps:10000},{prices:[1,2,3,NaN]},{prices:training.slice()},{feeBps:0}])assert.throws(()=>runPaperRobot({...input,...patch}))
})
test('prior bar decisions and simulated position/cash conservation',()=>{
 const r=runPaperRobot(input);let units=0,cash=r.initialCashCents;
 for(const t of r.trades){assert.ok(t.bar>=3);assert.equal(t.price,prices[t.bar]);units+=t.side==='buy'?t.units:-t.units;cash+=(t.side==='buy'?-1:1)*t.units*t.price-t.feeCents;assert.ok(units>=0&&cash>=0)}
 assert.equal(units,0);assert.equal(cash,r.endingCashCents);
 const other=prices.slice();other[other.length-1]=1;
 assert.deepEqual(r.trades.filter(t=>t.bar<prices.length-1),runPaperRobot({...input,prices:other}).trades.filter(t=>t.bar<prices.length-1))
})
test('large fictional price loss activates stop and prevents new buys',()=>{
 const series=[2000,2050,2100,2150,2200,100,110,120,130,140,150];
 const r=runPaperRobot({...input,prices:series,maxDrawdownBps:100});assert.equal(r.stopped,true);assert.ok(r.maxDrawdownBps>=100);assert.ok(r.trades.filter(t=>t.bar>=5).every(t=>t.side==='sell'))
})
test('insufficient observations abstain',()=>{const r=runPaperRobot({...input,training:[10,11,12,13]});assert.equal(r.trades.length,0);assert.equal(learnPaperSignals([10,11,12,13]).up.samples,1)})
