import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomBytes,createHash} from 'node:crypto';
import {compilePropertyProject,PROPERTY_TYPES} from '../amm-omniverse/src/lib/quantum-property-project.mjs';
import {compilePropertyNavigation,routePropertyRoom,canOccupyPropertyPoint} from '../amm-omniverse/src/lib/quantum-property-navigation.mjs';
import {compileBuildingServices,BUILDING_SERVICE_TYPES} from '../amm-omniverse/src/lib/quantum-building-services.mjs';
import {prepareScaleModelComponent} from '../amm-omniverse/src/lib/quantum-property-fabrication.mjs';
import {compilePropertyTimeline,propertyStateAt} from '../amm-omniverse/src/lib/quantum-property-timeline.mjs';
import {exportPropertyGLB} from '../amm-omniverse/src/lib/quantum-property-glb.mjs';
import {runFoundryWorker,runFoundryJob} from '../lib/qdcos-foundry-worker.mjs';
import {openCheckpointStore} from '../lib/qdcos-checkpoint-store.mjs';
const {GLTFLoader}=await import(process.env.TRYAMM_THREE_LOADER?pathToFileURL(process.env.TRYAMM_THREE_LOADER).href:'three/addons/loaders/GLTFLoader.js');
const sha=b=>createHash('sha256').update(b).digest('hex');
const workerBudget={available:{memoryMiB:256,diskMiB:256,cpuSlots:2},reserve:{memoryMiB:64,diskMiB:64,cpuSlots:1},energyBudgetWh:20};
async function verifyScene(project,evidence){
 const bytes=Buffer.from(evidence.base64,'base64');
 assert.equal(sha(bytes),evidence.sha256);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
 const meshes=[];scene.traverse(n=>{if(n.isMesh)meshes.push(n);});
 assert.equal(meshes.length,project.parts.length);
 const unique=new Set(meshes.map(n=>n.name));assert.equal(unique.size,meshes.length);
 for(const part of project.parts){
  const mesh=scene.getObjectByName(part.id);
  assert.ok(mesh?.isMesh,part.id);
  assert.deepEqual(mesh.position.toArray(),[part.x,part.y,part.z]);
  assert.deepEqual(mesh.scale.toArray(),[part.w,part.h,part.d]);
 }
 const geometries=new Set(meshes.map(m=>m.geometry)),materials=new Set(meshes.map(m=>m.material));
 for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
 return bytes;
}
function verifyServices(graph){
 const ids=new Set(graph.nodes.map(n=>n.id));
 assert.equal(ids.size,graph.nodes.length);
 assert.ok(graph.links.every(l=>ids.has(l.from)&&ids.has(l.to)));
 for(const b of graph.buildings)for(let f=0;f<b.floors;f++){
  for(const kind of BUILDING_SERVICE_TYPES){
   const id=b.id+'-'+kind+'-floor-'+f;
   assert.ok(ids.has(id),id);
   assert.ok(graph.links.some(l=>l.kind===kind&&(l.to===id||l.from===id)),id);
  }
 }
 assert.equal(graph.engineeringApproved,false);
 assert.equal(graph.gameplayVerified,false);
}
for(const type of PROPERTY_TYPES)test(type+' maximum floor configuration: worker to real loader and service network',async()=>{
 const options={type,westFloors:5,eastFloors:5,showTransit:true};
 const project=compilePropertyProject(options);
 await verifyScene(project,await runFoundryWorker(options));
 const navigation=compilePropertyNavigation(project);
 for(const b of navigation.buildings)for(const room of b.rooms){
  const route=routePropertyRoom(navigation,b.id,room.id);
  assert.ok(route?.length>1,room.id);
  assert.ok(route.every(p=>canOccupyPropertyPoint(b,p)));
 }
 verifyServices(compileBuildingServices(project));
});
test('full workflow recovers encrypted asset, imports it and prepares a review-only STL',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'vquantum-industrial-'));
 t.after(()=>rm(directory,{recursive:true,force:true}));
 const config={directory,key:randomBytes(32),scope:'industrial'};
 const options={type:'apartment',westFloors:2,eastFloors:3,showTransit:false};
 const project=compilePropertyProject(options);
 const store=await openCheckpointStore(config);let original;
 try{original=await runFoundryJob({store,options,workerBudget});}finally{await store.close();}
 const recovered=await openCheckpointStore(config);let result;
 try{result=await runFoundryJob({store:recovered,options,workerBudget});assert.equal(result.status,'already-completed');assert.equal(recovered.snapshot().jobs[0].attempts,1);}finally{await recovered.close();}
 assert.deepEqual(result.evidence,original.evidence);
 const glb=await verifyScene(project,result.evidence);
 const stl=await prepareScaleModelComponent(project,{partId:'west-floor-0',scale:200});
 assert.equal(sha(Buffer.from(stl.bytes)),stl.manifest.sha256);
 assert.equal(stl.manifest.physicalFabricationAuthorized,false);
 assert.equal(stl.manifest.constructionUseAuthorized,false);
 assert.equal(result.publishApproved,false);
 if(process.env.TRYAMM_REVIEW_ARTIFACT_DIR){
  const out=process.env.TRYAMM_REVIEW_ARTIFACT_DIR;await mkdir(out,{recursive:true});
  await writeFile(join(out,'synthetic-property.glb'),glb);
  await writeFile(join(out,'scale-component-review.stl'),Buffer.from(stl.bytes));
  await writeFile(join(out,'review-evidence.json'),JSON.stringify({schema:'tryamm.industrial-review.v1',revision:process.env.GITHUB_SHA??'local',glbSha256:sha(glb),stl:stl.manifest,loaderVerified:true,recoveryVerified:true,gameplayVerified:false,engineeringApproved:false,publishApproved:false},null,2));
 }
});

test('4D timeline exports real stage geometry and a review-only time manifest',async()=>{
 const timeline=compilePropertyTimeline({type:'apartment',westFloors:2,eastFloors:3,showTransit:false});
 const snapshots=[];
 for(const tick of [1,2,3,7]){
  const state=propertyStateAt(timeline,tick),bytes=Buffer.from(exportPropertyGLB(state.project));
  await verifyScene(state.project,{base64:bytes.toString('base64'),sha256:sha(bytes)});
  const filename='timeline-stage-'+tick+'.glb';
  snapshots.push({tick,stage:state.stage,filename,sha256:sha(bytes),partCount:state.project.parts.length});
  if(process.env.TRYAMM_REVIEW_ARTIFACT_DIR){
   const out=process.env.TRYAMM_REVIEW_ARTIFACT_DIR;await mkdir(out,{recursive:true});await writeFile(join(out,filename),bytes);
  }
 }
 assert.ok(snapshots[0].partCount<snapshots[1].partCount);
 assert.equal(snapshots[2].partCount,snapshots[3].partCount);
 if(process.env.TRYAMM_REVIEW_ARTIFACT_DIR)await writeFile(join(process.env.TRYAMM_REVIEW_ARTIFACT_DIR,'4d-timeline-review.json'),JSON.stringify({schema:'tryamm.4d-review.v1',revision:process.env.GITHUB_SHA??'local',snapshots,calendarVerified:false,engineeringApproved:false,publishApproved:false},null,2));
});
