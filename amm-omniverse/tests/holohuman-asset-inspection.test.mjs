import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectHumanGlb} from '../src/runtime/HoloHumanAssetInspection.mjs'
const model={asset:{version:'2.0'},buffers:[{byteLength:4}],meshes:[{primitives:[{targets:[{}]}]}],nodes:[{mesh:0,skin:0},{}],skins:[{joints:[1]}],animations:[{name:'Walk'}]}
function fixture(doc=model){
 const raw=new TextEncoder().encode(JSON.stringify(doc)),length=Math.ceil(raw.length/4)*4
 const b=new ArrayBuffer(28+length+4),v=new DataView(b),bytes=new Uint8Array(b)
 v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,b.byteLength,true);v.setUint32(12,length,true);v.setUint32(16,0x4e4f534a,true);bytes.fill(32,20,20+length);bytes.set(raw,20);v.setUint32(20+length,4,true);v.setUint32(24+length,0x004e4942,true);return b
}
test('inventories body and morph candidates without asserting facial or hardware readiness',()=>{
 const r=inspectHumanGlb(fixture());assert.equal(r.bodyRigCandidate,true);assert.equal(r.jointCount,1);assert.equal(r.clipCount,1);assert.equal(r.facialMorphCandidate,true);assert.deepEqual(r.clipNames,['Walk'])
 for(const k of ['fullValidationPassed','lipSyncVerified','identityVerified','physicalHologramVerified','publishAuthority'])assert.equal(r[k],false)
})
test('unrigged files remain unrigged; invalid indices do not create rig evidence',()=>{
 const r=inspectHumanGlb(fixture({...model,nodes:[{mesh:0,skin:9}],skins:[{joints:[99]}],animations:[],meshes:[{primitives:[{}]}]}));assert.equal(r.bodyRigCandidate,false);assert.equal(r.facialMorphCandidate,false);assert.equal(r.clipCount,0)
})
test('reject malformed headers, truncated chunks and URI resources',()=>{
 const b=fixture();new DataView(b).setUint32(8,1,true);assert.throws(()=>inspectHumanGlb(b));assert.throws(()=>inspectHumanGlb(fixture().slice(0,-1)));assert.throws(()=>inspectHumanGlb(fixture({...model,images:[{uri:'https://example.com/x.png'}]})));assert.throws(()=>inspectHumanGlb(fixture({...model,buffers:[{byteLength:8}]})))
})
