import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectGlb} from '../scripts/genie-gltf-inventory.mjs';
function fixture(g){
  const raw=Buffer.from(JSON.stringify(g));
  const size=Math.ceil(raw.length/4)*4;
  const b=Buffer.alloc(20+size,32);
  b.writeUInt32LE(0x46546c67,0); b.writeUInt32LE(2,4); b.writeUInt32LE(b.length,8);
  b.writeUInt32LE(size,12); b.writeUInt32LE(0x4e4f534a,16); raw.copy(b,20); return b;
}
const model=()=>({asset:{version:'2.0'},nodes:[{},{}],skins:[{joints:[0,1]}],accessors:[{type:'SCALAR',componentType:5126,max:[2]},{type:'VEC3'}],animations:[{name:'wave',samplers:[{input:0,output:1}],channels:[{sampler:0,target:{node:1,path:'translation'}}]}]});
test('extracts joint and animation metadata without authorizing execution',()=>assert.deepEqual(inspectGlb(fixture(model())),{jointCount:2,clips:[{name:'wave',durationSeconds:2,trackCount:1}],metadataOnly:true,executionAuthorized:false}));
test('rejects truncated header',()=>assert.throws(()=>inspectGlb(Buffer.alloc(12)),/header/));
test('rejects invalid chunk type',()=>{const b=fixture(model());b.writeUInt32LE(0,16);assert.throws(()=>inspectGlb(b),/chunk/);});
test('rejects invalid joint reference',()=>{const g=model();g.skins[0].joints.push(99);assert.throws(()=>inspectGlb(fixture(g)),/joint/);});
test('rejects invalid animation target',()=>{const g=model();g.animations[0].channels[0].target.node=99;assert.throws(()=>inspectGlb(fixture(g)),/animation/);});
test('rejects missing duration metadata',()=>{const g=model();delete g.accessors[0].max;assert.throws(()=>inspectGlb(fixture(g)),/animation/);});
test('reports static model without pretending it is rigged',()=>assert.equal(inspectGlb(fixture({asset:{version:'2.0'}})).jointCount,0));
