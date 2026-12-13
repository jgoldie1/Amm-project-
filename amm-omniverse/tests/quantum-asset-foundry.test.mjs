import test from 'node:test'
import assert from 'node:assert/strict'
import {planAsset,capabilities} from '../src/runtime/QuantumAssetFoundry.mjs'
import {inspectGlbEnvelope} from '../api/_lib/quantum-glb-envelope.mjs'
const p={kind:'character',existing:false,proceduralSuitable:false,rightsReviewed:true,providerApproved:true,maxCredits:40,quotedCredits:40}
test('prefer recovery and procedural generation before a provider quote',()=>{
 assert.equal(capabilities.length,22)
 assert.equal(planAsset({...p,existing:true}).route,'recover-existing')
 assert.equal(planAsset({...p,proceduralSuitable:true}).route,'native-procedural')
 assert.equal(planAsset(p).route,'provider-quote-review')
 assert.equal(planAsset({...p,maxCredits:39}).route,'manual-review')
 assert.equal(planAsset({...p,rightsReviewed:false}).route,'manual-review')
 assert.equal(planAsset({...p,quotedCredits:0}).route,'manual-review')
 assert.equal(planAsset({...p,providerApproved:false}).route,'manual-review')
 assert.ok(planAsset(p).requiredStages.includes('skin-weight-review'))
 assert.equal(planAsset(p).generationAuthorized,false)
 assert.equal(planAsset(p).publishAuthority,false)
})
const model={asset:{version:'2.0'},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0}],scenes:[{nodes:[0]}],scene:0}
function fixture(doc=model){
 const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.alloc(Math.ceil(raw.length/4)*4,32);raw.copy(json)
 const bin=Buffer.alloc(36);bin.writeFloatLE(1,12);bin.writeFloatLE(1,28)
 const b=Buffer.alloc(28+json.length+bin.length);b.writeUInt32LE(0x46546c67);b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(json.length,12);b.writeUInt32LE(0x4e4f534a,16);json.copy(b,20);b.writeUInt32LE(bin.length,20+json.length);b.writeUInt32LE(0x004e4942,24+json.length);bin.copy(b,28+json.length);return b
}
test('structural fixture is accepted without claiming full validation',()=>{
 const r=inspectGlbEnvelope(fixture());assert.equal(r.meshCount,1);assert.equal(r.fullValidationPassed,false);assert.equal(r.releaseCertified,false)
})
test('reject truncated data, bad header and unsupported URI resources',()=>{
 assert.throws(()=>inspectGlbEnvelope(fixture().subarray(0,-1)))
 const b=fixture();b.writeUInt32LE(1,4);assert.throws(()=>inspectGlbEnvelope(b))
 assert.throws(()=>inspectGlbEnvelope(fixture({...model,images:[{uri:'https://example.com/texture.png'}]})))
 assert.throws(()=>inspectGlbEnvelope(fixture({...model,bufferViews:[{buffer:0,byteOffset:32,byteLength:8}]})))
 assert.throws(()=>inspectGlbEnvelope(fixture({...model,meshes:[]})))
})
