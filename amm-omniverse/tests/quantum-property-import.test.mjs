import test from 'node:test';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {compilePropertyProject} from '../src/lib/quantum-property-project.mjs';
import {importGeneratedProperty} from '../src/lib/quantum-property-import.mjs';
const {GLTFLoader}=await import(process.env.TRYAMM_THREE_LOADER?pathToFileURL(process.env.TRYAMM_THREE_LOADER).href:'three/addons/loaders/GLTFLoader.js');
test('actual Three.js loader imports default property with exact mesh inventory',async()=>{
 const p=compilePropertyProject(),r=await importGeneratedProperty(p,new GLTFLoader());
 assert.equal(r.meshCount,p.parts.length);
 assert.equal(r.formatRoundTripVerified,true);
 assert.equal(r.gameplayVerified,false);
 assert.equal(r.publishApproved,false);
 for(const part of p.parts){
 const mesh=r.scene.getObjectByName(part.id);
 assert.ok(mesh?.isMesh,part.id);
 assert.deepEqual(mesh.position.toArray(),[part.x,part.y,part.z]);
 assert.deepEqual(mesh.scale.toArray(),[part.w,part.h,part.d]);
 }
});
test('actual loader imports configured hotel without station',async()=>{
 const p=compilePropertyProject({type:'hotel',westFloors:2,eastFloors:5,showTransit:false}),r=await importGeneratedProperty(p,new GLTFLoader());
 assert.equal(r.meshCount,p.parts.length);
 assert.equal(r.scene.getObjectByName('platform'),undefined);
});
test('reject missing loader and mismatched imported inventory',async()=>{
 const p=compilePropertyProject();
 await assert.rejects(importGeneratedProperty(p,null));
 await assert.rejects(importGeneratedProperty(p,{parseAsync:async()=>({scene:{traverse:()=>{}}})}));
});
