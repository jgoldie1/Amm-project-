import test from 'node:test'
import assert from 'node:assert/strict'
import {compareBotDesign} from '../src/runtime/OmniExchangeBotFactory.mjs'
const config={market:'stock',fastWindow:2,slowWindow:5,allocationBps:1000,drawdownLimitBps:500,feeBps:10}
test('four stress scenarios preserve simulation boundaries and deterministic accounting',()=>{
 for(const market of ['stock','forex']){
  const r=compareBotDesign({...config,market})
  assert.deepEqual(r,compareBotDesign({...config,market}))
  assert.deepEqual(r.results.map(x=>x.scenario),['baseline','flat','falling','gap'])
  assert.equal(r.liveReady,false);assert.equal(r.orderAuthorized,false);assert.equal(r.brokerConnected,false);assert.equal(r.credentialAwarded,false)
  assert.equal(r.results[1].orders.length,0);assert.equal(r.results[2].orders.length,0)
  for(const x of r.results)for(const o of x.orders)assert.equal(o.fillIndex,o.decisionIndex+1)
 }
})
test('invalid strategy parameters and unsupported markets rejected',()=>{
 for(const x of [{market:'__proto__'},{fastWindow:5,slowWindow:5},{slowWindow:16},{allocationBps:2001},{feeBps:-1}])assert.throws(()=>compareBotDesign({...config,...x}))
})
test('alternative windows change the synthetic decision schedule without granting live authority',()=>{
 const a=compareBotDesign(config),b=compareBotDesign({...config,fastWindow:3,slowWindow:10})
 assert.notDeepEqual(a.results[0].orders,b.results[0].orders)
 assert.equal(b.orderAuthorized,false)
})
