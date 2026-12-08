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
