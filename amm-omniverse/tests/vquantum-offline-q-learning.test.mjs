import test from 'node:test'
import assert from 'node:assert/strict'
import {allowedActions,baseline,reward,createOfflineLearner,benchmark} from '../api/_lib/vquantum-offline-q-learning.js'
const s={load:'low',complexity:'simple',authorized:true,healthy:true,parallelApproved:true,costBudget:true,cacheAuthorized:false,cacheFresh:false}
test('authorization and health override learning and exploration',()=>{
 const m=createOfflineLearner()
 for(const state of [{...s,authorized:false},{...s,healthy:false}]){
  assert.deepEqual(allowedActions(state),[])
  assert.equal(m.select(state,{explore:true,random:()=>0}),null)
  assert.throws(()=>m.observe(state,'serial',{ok:true,qualityOk:true,latencyMs:1,costUnits:0}))
 }
 assert.deepEqual(allowedActions({...s,costBudget:false}),['serial'])
 assert.deepEqual(allowedActions({...s,cacheFresh:true}),['serial','parallel-safe'])
})
test('cold start and insufficient observations fall back to deterministic policy',()=>{
 const m=createOfflineLearner();assert.equal(m.select(s),baseline(s))
 m.observe(s,'serial',{ok:true,qualityOk:true,latencyMs:1,costUnits:0})
 assert.equal(m.select(s),baseline(s))
})
test('learned decisions stay within current allowlist; quality failures are penalized',()=>{
 const m=createOfflineLearner()
 for(let i=0;i<20;i++){
  m.observe(s,'serial',{ok:true,qualityOk:true,latencyMs:800,costUnits:1})
  m.observe(s,'parallel-safe',{ok:true,qualityOk:false,latencyMs:1,costUnits:0})
 }
 assert.equal(m.select(s),'serial')
 assert.equal(m.select({...s,costBudget:false}),'serial')
 assert.equal(reward({ok:true,qualityOk:false,latencyMs:1,costUnits:0}),-100)
 assert.equal(reward({ok:true,qualityOk:true,latencyMs:NaN,costUnits:0}),-100)
})
test('repeatable held-out baseline comparison, no real API calls',()=>{
 const r=benchmark();assert.deepEqual(r,benchmark())
 assert.equal(r.synthetic,true);assert.equal(r.externalCalls,0);assert.equal(r.holdout,1000)
 assert.ok(r.learned.meanReward>=r.baseline.meanReward,'learned policy must not regress simulated composite reward')
 console.log(JSON.stringify(r))
})
