import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePropertyProject} from '../src/lib/quantum-property-project.mjs';
import {prepareScaleModelComponent} from '../src/lib/quantum-property-fabrication.mjs';
test('scale model STL has correct dimensions, triangle count and review gates',async()=>{
 const p=compilePropertyProject(),a=await prepareScaleModelComponent(p,{partId:'west-floor-0',scale:200});
 const part=p.parts.find(x=>x.id==='west-floor-0'),d=new DataView(a.bytes);
 assert.deepEqual(a.manifest.dimensionsMm,[part.w*5,part.d*5,part.h*5]);
 assert.equal(a.bytes.byteLength,684);assert.equal(d.getUint32(80,true),12);
 const bounds=[0,0,0];
 for(let i=0;i<12;i++){
 const at=84+i*50,read=n=>Array.from({length:3},(_,j)=>d.getFloat32(at+n+j*4,true));
 const normal=read(0),u=read(12),v=read(24),w=read(36);
 const b=v.map((n,j)=>n-u[j]),c=w.map((n,j)=>n-u[j]);
 const cross=[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]];
 assert.ok(normal.reduce((sum,n,j)=>sum+n*cross[j],0)>0);
 for(const point of [u,v,w])point.forEach((n,j)=>{assert.ok(n>=0);bounds[j]=Math.max(bounds[j],n);});
 }
 bounds.forEach((n,j)=>assert.ok(Math.abs(n-a.manifest.dimensionsMm[j])<.001));
 for(const key of ['physicalFabricationAuthorized','machineCommands','engineeringApproved','constructionUseAuthorized'])assert.equal(a.manifest[key],false);
 assert.equal(a.manifest.state,'review-required');
});
test('deterministic STL fingerprints and distinct scale dimensions',async()=>{
 const p=compilePropertyProject(),opts={partId:'west-floor-0',scale:200};
 const a=await prepareScaleModelComponent(p,opts),b=await prepareScaleModelComponent(p,opts),c=await prepareScaleModelComponent(p,{...opts,scale:400});
 assert.equal(a.manifest.sha256,b.manifest.sha256);assert.notEqual(a.manifest.sha256,c.manifest.sha256);
});
test('reject unknown components and invalid scales',async()=>{
 const p=compilePropertyProject();
 for(const opts of [{partId:'unknown'},{partId:'west-floor-0',scale:1},{partId:'west-floor-0',scale:Infinity}])await assert.rejects(prepareScaleModelComponent(p,opts));
});
