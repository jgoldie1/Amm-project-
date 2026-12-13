import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installNovaCampusInstructors,NOVA_CAMPUS_STATIONS} from '../src/runtime/StreetVerseNovaCampusRuntime.ts';
import {auditNovaProductionCandidate} from '../src/runtime/NovaProductionModelAudit.ts';
test('three original NOVA teaching stations are actual scene objects with disposable geometry',()=>{
 const root=new THREE.Group(),nova=installNovaCampusInstructors(root);
 assert.equal(root.children.length,1);
 assert.equal(nova.root.children.length,3);
 assert.deepEqual(nova.root.children.map(a=>a.userData.characterId),['nova','miriam','ezra']);
 for(const station of NOVA_CAMPUS_STATIONS){
 const actor=root.getObjectByName('nova-instructor-'+station.id);
 assert.ok(actor);assert.equal(actor.position.x,station.x);assert.equal(actor.position.z,station.z);
 assert.equal(actor.userData.productionModel,false);
 let meshes=0;actor.traverse(o=>{if(o instanceof THREE.Mesh)meshes++});
 assert.ok(meshes>=12);
 }
 const actor=nova.root.children[0];
 const audit=auditNovaProductionCandidate(actor,[]);
 assert.equal(audit.ok,false);assert.equal(audit.productionApproved,false);
 assert.ok(audit.issues.includes('No deforming skinned body/face'));
 nova.dispose();assert.equal(root.children.length,0);
});
test('compatibility audit cannot certify synthetic geometry or visual quality',()=>{
 const root=new THREE.Group(),g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshStandardMaterial();
 const mesh=new THREE.SkinnedMesh(g,m);
 const bone=new THREE.Bone();mesh.add(bone);mesh.bind(new THREE.Skeleton([bone]));
 mesh.morphTargetDictionary={blink:0,jawOpen:1};root.add(mesh);
 const clips=['idle','walk','teach'].map(name=>new THREE.AnimationClip(name,1,[new THREE.NumberKeyframeTrack('.position[x]',[0,1],[0,0])]));
 const r=auditNovaProductionCandidate(root,clips);
 assert.equal(r.productionApproved,false);assert.equal(r.visualQualityVerified,false);assert.equal(r.licenseVerified,false);
 assert.ok(r.requiresReview.includes('independent-visual-review'));
 g.dispose();m.dispose();
});
