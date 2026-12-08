import {test} from 'node:test'
import assert from 'node:assert/strict'
import {REALITY_MODES,beginRealityRound,activeRealityTargets,advanceRealityRound,tagRealityTarget} from '../src/game/holographic/QuantumInteractiveReality.mjs'
test('all three original modes share local scoring and cannot grant real authority',()=>{
 for(const mode of Object.keys(REALITY_MODES)){
  const s=beginRealityRound(mode,100)
  assert.equal(s.previewOnly,true);assert.equal(s.hardwareCertified,false)
  assert.equal(s.realMoney,false);assert.equal(s.rankedAuthority,false)
  assert.equal(s.remoteMultiplayer,false)
  assert.deepEqual(activeRealityTargets(s,100).map(t=>t.id),['signal-1'])
 }
})
test('reject early, repeated, expired and unsupported hits; preserve monotonic time',()=>{
 let s=beginRealityRound('quantum-tag',100)
 const hit=(id,now,input='touch')=>tagRealityTarget(s,{id,now,input})
 assert.equal(hit('signal-2',100).score,0)
 assert.equal(hit('signal-1',100,'unknown').score,0)
 s=hit('signal-1',100)
 assert.equal(s.score,1)
 assert.equal(hit('signal-1',150).score,1)
 assert.equal(hit('signal-2',99).score,1)
 assert.equal(hit('signal-2',18000).score,1)
})
test('touch and XR use the same score and story outcome without replay rewards',()=>{
 let s=beginRealityRound('specter-response',0)
 for(const [id,now,input] of [['signal-1',0,'touch'],['signal-2',2000,'keyboard'],['signal-3',6000,'xr-controller'],['signal-4',14000,'screen-pointer']])s=tagRealityTarget(s,{id,now,input})
 assert.equal(s.score,8)
 s=advanceRealityRound(s,45000)
 assert.equal(s.branch,'rescue-success')
 assert.equal(s.finished,true)
 assert.deepEqual(activeRealityTargets(s,45000),[])
 assert.deepEqual(tagRealityTarget(s,{id:'signal-5',now:45001,input:'touch'}),s)
 assert.equal(advanceRealityRound(beginRealityRound('gremlin-chaos',0),45000).branch,'training-retry')
 assert.throws(()=>beginRealityRound('unknown',0))
})

import {QUANTUM_GAMING_PRODUCTS,GAMING_RELEASE_GATES,gamingProductReadiness} from '../src/game/holographic/QuantumGamingProductCatalog.mjs'
test('draft gaming SKUs are unique, unpriced and cannot authorize orders or charges',()=>{
 assert.equal(new Set(QUANTUM_GAMING_PRODUCTS.map(p=>p.id)).size,QUANTUM_GAMING_PRODUCTS.length)
 for(const p of QUANTUM_GAMING_PRODUCTS){
  assert.equal(p.availableForSale,false);assert.equal(p.priceCents,null);assert.equal(p.verifiedSupplier,false)
  assert.equal(gamingProductReadiness(p.id).missing.length,GAMING_RELEASE_GATES.length)
  const reviewed=gamingProductReadiness(p.id,[...GAMING_RELEASE_GATES])
  assert.equal(reviewed.reviewReady,true);assert.equal(reviewed.canCharge,false);assert.equal(reviewed.canOrder,false)
 }
 assert.throws(()=>gamingProductReadiness('unknown'))
})
