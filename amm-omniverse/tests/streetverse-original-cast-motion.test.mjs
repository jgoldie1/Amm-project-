import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import manifest from '../config/streetverse-original-three-cast-manifest.json' with {type:'json'}
import {pinnedCastAsset,matchesOriginalCast} from '../src/runtime/StreetVerseRecoveredAssetPolicy.ts'
import {auditOriginalMotion} from '../scripts/original-cast-motion-audit.mjs'
const files=new URL('../public/tryamm-assets/meshy/characters/',import.meta.url)
test('all three exact registered GLB identities match actual original bytes',async()=>{
 for(const spec of manifest.models){
  const b=await readFile(new URL(spec.filename,files))
  const bytes=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
  assert.equal(pinnedCastAsset(spec.id).sha256,spec.sha256)
  assert.equal(await matchesOriginalCast(spec.id,bytes),true)
 }
})
test('same-size modified original fails digest and a short impostor fails header',async()=>{
 const entry=manifest.models[1],b=await readFile(new URL(entry.filename,files))
 b[b.length-1]^=1
 assert.equal(await matchesOriginalCast(entry.id,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),false)
 assert.equal(await matchesOriginalCast(entry.id,new ArrayBuffer(20)),false)
})
test('another character does not substitute for the selected model',async()=>{
 const entry=manifest.models[0],b=await readFile(new URL(entry.filename,files))
 assert.equal(await matchesOriginalCast('lateasia-monroe',b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),false)
})
test('all 27 actual GLB clips move finite poses, but diagnostics stay explicitly labeled',async()=>{
 const report=await auditOriginalMotion()
 assert.equal(report.models.length,3);assert.equal(report.productionCertified,false);assert.equal(report.physicalDevice,false);assert.equal(report.textureDecodingVerified,false)
 assert.ok(report.models.every(m=>m.status==='CPU_MOTION_PASS'&&m.originalManifestMatched))
 assert.equal(report.models.flatMap(x=>x.clips).length,27)
 assert.equal(report.models.find(m=>m.id==='bj-stubbs').bones,17)
 assert.equal(report.models.find(m=>m.id==='jacobie-stubbs').approximateClips,7)
 const lateasia=report.models.find(m=>m.id==='lateasia-monroe')
 assert.equal(lateasia.bones,9);assert.equal(lateasia.diagnosticClips,5);assert.equal(lateasia.rigReviewRequired,true)
})
test('missing original assets report missing, not synthetic success',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'cast-empty-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const result=await auditOriginalMotion(dir);assert.equal(result.models.length,3);assert.ok(result.models.every(m=>m.status==='MISSING'))
})
