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

import {ARENA_PACKAGES,ARENA_SUPPLIERS,ARENA_GATES,arenaReadiness,estimateArenaDay} from '../src/game/holographic/QuantumArenaBusiness.mjs'
test('arena packages and suppliers are proposal-only and cannot authorize commercial operation',()=>{
 assert.equal(ARENA_PACKAGES.length,4)
 assert.equal(new Set(ARENA_PACKAGES.map(p=>p.id)).size,4)
 for(const p of ARENA_PACKAGES){
  assert.equal(p.checkoutEnabled,false)
  assert.equal(p.hardwareCertified,false)
  assert.equal(arenaReadiness(p.id).missing.length,ARENA_GATES.length)
  const r=arenaReadiness(p.id,[...ARENA_GATES])
  assert.equal(r.reviewReady,true);assert.equal(r.canCharge,false);assert.equal(r.canActivateVenue,false)
 }
 assert.throws(()=>arenaReadiness('unknown'))
 assert.equal(ARENA_SUPPLIERS.length,3)
 assert.ok(ARENA_SUPPLIERS.every(s=>!s.approved&&!s.verifiedQuote))
 assert.equal(ARENA_SUPPLIERS.find(s=>s.id==='step-cool').advertisedMOQ,1000)
})
test('arena estimate respects occupancy and costs; rejects invalid inputs',()=>{
 const input={players:20,ticketCents:1500,sessions:4,occupancyPercent:50,dailyCostCents:30000}
 assert.deepEqual(estimateArenaDay(input),{capacity:80,estimatedAdmissions:40,grossCents:60000,illustrativeBalanceCents:30000,forecast:false,guaranteed:false})
 assert.equal(estimateArenaDay({...input,occupancyPercent:0}).illustrativeBalanceCents,-30000)
 for(const invalid of [{players:-1},{ticketCents:NaN},{sessions:1.2},{occupancyPercent:101},{dailyCostCents:-1}])assert.throws(()=>estimateArenaDay({...input,...invalid}))
})

import {HOLO_CREATURES} from '../src/game/holographic/HoloCreatureMusicEncounter.ts'
import {CREATURE_DISCOVERY_ZONES,newCreatureJourney,enterDiscoveryZone,scanDiscovery,befriendDiscovery,restoreCreatureJourney} from '../src/game/holographic/QuantumCreatureDiscovery.mjs'
test('creature exploration uses existing original creature identities and ordered discovery',()=>{
 let state=newCreatureJourney()
 assert.equal(befriendDiscovery(state),state)
 for(const zone of CREATURE_DISCOVERY_ZONES){
  assert.ok(HOLO_CREATURES[zone.creature])
  state=enterDiscoveryZone(state,zone.id)
  assert.equal(state.stage,'scan')
  assert.equal(befriendDiscovery(state),state)
  state=befriendDiscovery(scanDiscovery(state))
  assert.equal(state.stage,'completed')
  assert.equal(befriendDiscovery(state),state)
 }
 assert.equal(state.companions.length,4)
 assert.equal(state.completed.length,4)
 assert.equal(state.gpsCollected,false)
 assert.equal(state.realMoney,false)
 assert.equal(state.rankedAuthority,false)
 assert.throws(()=>enterDiscoveryZone(state,'unknown'))
})
test('local creature restore rebuilds only known collections and discards forged authority',()=>{
 const state=restoreCreatureJourney({version:1,completed:['circle-park','circle-park','unknown'],companions:['forged'],realMoney:true,rankedAuthority:true,gpsCollected:true,serverEntitlements:true})
 assert.deepEqual(state.companions,['astral-lion'])
 assert.deepEqual(state.completed,['circle-park'])
 assert.equal(state.realMoney,false)
 assert.equal(state.rankedAuthority,false)
 assert.equal(state.serverEntitlements,false)
 assert.equal(state.gpsCollected,false)
 assert.equal(state.stage,'explore')
 assert.deepEqual(restoreCreatureJourney(null),newCreatureJourney())
})

import {BUSINESS_MISSION_TYPES,BUSINESS_MISSION_GATES,prepareBusinessMission,estimateBusinessMission,assessBusinessMission} from '../src/game/holographic/QuantumBusinessMissions.mjs'
test('sponsored business mission drafts require terms and never grant discount or payment authority',()=>{
 const valid={type:'creature-discovery',business:'Example store',title:'Virtual guardian challenge',terms:'Example discount subject to merchant review',start:'2026-12-09',end:'2026-12-12',limit:50}
 for(const t of BUSINESS_MISSION_TYPES){
  const draft=prepareBusinessMission({...valid,type:t.id,canCharge:true,livePublished:true})
  assert.equal(draft.previewOnly,true);assert.equal(draft.canCharge,false);assert.equal(draft.canRedeem,false);assert.equal(draft.livePublished,false);assert.equal(draft.homeAlternative,true);assert.equal(draft.verifiedVisit,false)
 }
 for(const patch of [{type:'unknown'},{terms:''},{start:'2026-02-30'},{end:'2026-12-01'},{limit:0},{limit:1.5}])assert.throws(()=>prepareBusinessMission({...valid,...patch}))
 const r=assessBusinessMission([...BUSINESS_MISSION_GATES])
 assert.equal(r.reviewReady,true);assert.equal(r.canCharge,false);assert.equal(r.canRedeem,false)
})
test('synthetic campaign analytics cannot masquerade as actual traffic or purchases',()=>{
 const r=estimateBusinessMission({impressions:1000,clicks:100,simulatedCompletions:30})
 assert.equal(r.clickRate,.1);assert.equal(r.completionRate,.3);assert.equal(r.verifiedVisits,null);assert.equal(r.verifiedPurchases,null);assert.equal(r.verifiedRedemptions,null);assert.equal(r.synthetic,true)
 assert.throws(()=>estimateBusinessMission({impressions:1,clicks:2,simulatedCompletions:0}))
 assert.throws(()=>estimateBusinessMission({impressions:2,clicks:1,simulatedCompletions:2}))
})
