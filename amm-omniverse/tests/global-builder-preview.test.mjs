import {QUANTUM_DISTRIBUTION_CHANNELS,NUMERICA_COMMUNITY_OPPORTUNITIES,DISTRIBUTION_POLICY,assessDistribution} from '../src/data/QuantumExperienceDistribution.ts'
import {CHRONO_ERAS,CHRONO_REVENUE_CATALOG,CHRONO_COMMERCE_POLICY,makeChronoRequest} from '../src/data/ChronoExperienceCatalog.ts'
import {STREETVERSE_QUALITY_TARGET,assessStreetVerseQuality,assertGeometryProofQuality,GEOMETRY_PROOF_QUALITY} from '../src/data/StreetVerseQualityTarget.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {planPreview,buildPreview} from '../scripts/global-builder-preview.mjs'
import {STREETVERSE_GLOBAL_CITIES} from '../src/data/StreetVerseGlobalRegistry.ts'
test('every registered city supports a deterministic bounded synthetic plan',()=>{
 for(const city of STREETVERSE_GLOBAL_CITIES){
  const a=planPreview(city.id)
  assert.deepEqual(a,planPreview(city.id))
  assert.equal(a.buildings.length,16)
  assert.equal(a.productionCertified,false)
  assert.equal(a.publishAuthority,false)
  assert.equal(a.realWorldReconstruction,false)
  for(const b of a.buildings){
   assert.ok(Math.abs(b.position[0])-b.size[0]/2>6)
   assert.ok(Math.abs(b.position[2])-b.size[2]/2>6)
   assert.ok(b.size.every(n=>n>0&&Number.isFinite(n)))
  }
 }
})
test('reject unknown and path traversal city ids',()=>{
 for(const id of ['unknown','../chicago','chicago/../../x'])assert.throws(()=>planPreview(id),/Unknown registered city/)
})
test('generated GLB includes real mesh data and matching digest',async()=>{
 for(const id of ['chicago','tampa','detroit']){
  const a=await buildPreview(id),b=await buildPreview(id)
  assert.equal(a.manifest.geometry.sha256,createHash('sha256').update(a.bytes).digest('hex'))
  assert.deepEqual(a.bytes,b.bytes)
  assert.equal(a.bytes.readUInt32LE(8),a.bytes.length)
  const length=a.bytes.readUInt32LE(12)
  assert.equal(a.bytes.toString('ascii',16,20),'JSON')
  const gltf=JSON.parse(a.bytes.toString('utf8',20,20+length))
  assert.equal(gltf.meshes.length,19)
  assert.ok(gltf.accessors.length>0&&gltf.buffers[0].byteLength>0)
  assert.equal(gltf.scenes[0].extras.productionCertified,false)
 }
})

test('geometry evidence never qualifies as a release or gives publication authority',()=>{
 const result=assessStreetVerseQuality(['collision-and-navigation'])
 assert.equal(result.evidenceCoverageComplete,false)
 assert.ok(result.missing.includes('founder-visual-review'))
 assert.ok(result.missing.includes('character-rig-and-animation'))
 assert.equal(result.productionCertified,false)
 const full=assessStreetVerseQuality(STREETVERSE_QUALITY_TARGET.requiredReleaseEvidence)
 assert.equal(full.evidenceCoverageComplete,true)
 assert.equal(full.productionCertified,false)
 assert.equal(full.publishAuthority,false)
})

test('reject false immersive-action and AAA certification claims in geometry manifests',()=>{
 const q=planPreview('chicago').quality
 assert.deepEqual(assertGeometryProofQuality(q),GEOMETRY_PROOF_QUALITY)
 for(const invalid of [undefined,{...q,achievedTier:'release-candidate'},{...q,immersiveActionVerified:true},{...q,comparableAAAQualityVerified:true},{...q,productionCertified:true},{...q,publishAuthority:true}])assert.throws(()=>assertGeometryProofQuality(invalid),/quality classification/)
 const coverage=assessStreetVerseQuality(['collision-and-navigation'])
 assert.ok(coverage.missing.includes('immersive-action-playtest'))
 assert.ok(coverage.missing.includes('comparative-quality-review'))
})

test('Chrono timeline preserves unique destinations and simulation boundaries',()=>{
 assert.equal(CHRONO_ERAS.length,18)
 assert.equal(new Set(CHRONO_ERAS.map(e=>e.id)).size,CHRONO_ERAS.length)
 for(const e of CHRONO_ERAS){
  const request=makeChronoRequest(e.id)
  assert.equal(request.mode,e.mode)
  assert.equal(request.autoPreview,true)
  assert.ok(request.objective.length>0)
 }
 assert.equal(makeChronoRequest('future-2050').mode,'SIMULATION')
 assert.equal(makeChronoRequest('future-2050').evidenceLevel,'hypothetical scenario')
 assert.throws(()=>makeChronoRequest('../unknown'),/Unknown timeline era/)
})
test('Chrono revenue catalog is proposal-only and grants no paid entitlement',()=>{
 assert.equal(CHRONO_COMMERCE_POLICY.checkoutEnabled,false)
 assert.equal(CHRONO_COMMERCE_POLICY.requireVerifiedPayment,true)
 assert.equal(CHRONO_COMMERCE_POLICY.entitlementAuthority,'server')
 assert.equal(CHRONO_COMMERCE_POLICY.noAutomaticCharges,true)
 for(const offer of CHRONO_REVENUE_CATALOG)assert.ok(offer.suggestedPriceCents===null||Number.isSafeInteger(offer.suggestedPriceCents)&&offer.suggestedPriceCents>=0)
})

test('multi-store roadmap cannot publish or charge even when all client evidence is present',()=>{
 assert.equal(QUANTUM_DISTRIBUTION_CHANNELS.length,11)
 for(const c of QUANTUM_DISTRIBUTION_CHANNELS){
  assert.equal(assessDistribution(c.id,[]).evidenceCoverageComplete,false)
  const result=assessDistribution(c.id,c.gates)
  assert.equal(result.evidenceCoverageComplete,true)
  assert.equal(result.approved,false)
  assert.equal(result.publishAuthority,false)
  assert.equal(result.canCharge,false)
 }
 assert.equal(DISTRIBUTION_POLICY.automaticPurchase,false)
 assert.equal(DISTRIBUTION_POLICY.privateCoreExcluded,true)
 assert.equal(DISTRIBUTION_POLICY.storeSpecificBilling,true)
 assert.equal(NUMERICA_COMMUNITY_OPPORTUNITIES.length,6)
 assert.throws(()=>assessDistribution('unknown',[]),/Unknown distribution channel/)
})
