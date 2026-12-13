import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePropertyProject} from '../src/lib/quantum-property-project.mjs';
import {exportPropertyGLB} from '../src/lib/quantum-property-glb.mjs';
function decode(bytes){
 const d=new DataView(bytes);assert.equal(d.getUint32(0,true),0x46546c67);assert.equal(d.getUint32(4,true),2);assert.equal(d.getUint32(8,true),bytes.byteLength);
 const n=d.getUint32(12,true);assert.equal(n%4,0);assert.equal(d.getUint32(16,true),0x4e4f534a);
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n)));
 assert.equal(d.getUint32(24+n,true),0x004e4942);assert.equal(d.getUint32(20+n,true),json.buffers[0].byteLength);assert.equal(28+n+json.buffers[0].byteLength,bytes.byteLength);
 return json;
}
test('export preserves every part in assembled coordinates',()=>{
 const p=compilePropertyProject(),g=decode(exportPropertyGLB(p));
 assert.equal(g.nodes.length,p.parts.length);assert.equal(g.asset.version,'2.0');
 for(let i=0;i<p.parts.length;i++){const n=g.nodes[i],part=p.parts[i];assert.equal(n.name,part.id);assert.deepEqual(n.translation,[part.x,part.y,part.z]);assert.deepEqual(n.scale,[part.w,part.h,part.d]);assert.ok(g.meshes[n.mesh]);}
 assert.ok(g.meshes.length<g.nodes.length);assert.equal(g.extras.publishApproved,false);
});
test('station exclusion and floor configurations survive export',()=>{
 const p=compilePropertyProject({type:'hotel',westFloors:2,eastFloors:5,showTransit:false}),g=decode(exportPropertyGLB(p));
 assert.ok(g.nodes.every(n=>n.extras.level!=='transit'));assert.equal(g.nodes.filter(n=>n.extras.kind==='room').length,21);
});
test('all buffer views stay inside binary payload',()=>{
 const g=decode(exportPropertyGLB(compilePropertyProject()));for(const v of g.bufferViews){assert.equal(v.byteOffset%4,0);assert.ok(v.byteOffset+v.byteLength<=g.buffers[0].byteLength);}
});
test('invalid and duplicate geometry rejected',()=>{
 const p=compilePropertyProject();assert.throws(()=>exportPropertyGLB({...p,parts:[...p.parts,p.parts[0]]}));assert.throws(()=>exportPropertyGLB({...p,parts:[{...p.parts[0],w:NaN}]}));assert.throws(()=>exportPropertyGLB({...p,source:'unknown'}));
});
