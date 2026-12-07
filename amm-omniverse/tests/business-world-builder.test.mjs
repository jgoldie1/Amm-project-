import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileBusinessWorld,buildBusinessWorldGltf,buildBusinessWorldGlb} from '../api/_lib/business-world-builder.js';
const catalog=JSON.parse(readFileSync(new URL('../docs/internal/business-world-catalog.json',import.meta.url),'utf8'));
test('all catalog entries generate deterministic conceptual worlds with unique identifiers',()=>{
 const ids=new Set();
 assert.equal(catalog.entries.length,43);
 for(const entry of catalog.entries){
  assert.ok(!ids.has(entry.id));ids.add(entry.id);
  const plan=compileBusinessWorld(entry);
  assert.deepEqual(plan,compileBusinessWorld(entry));
  assert.ok(plan.rooms.length>=2);
  assert.equal(plan.portals.length,plan.rooms.length-1);
  assert.equal(plan.characters.length,plan.rooms.length);
  assert.ok(plan.characters.every(c=>c.synthetic&&!c.realLikeness));
  assert.ok(plan.integrations.every(a=>!a.verified));
  assert.equal(plan.published,false);
  assert.equal(plan.certified,false);
  assert.equal(plan.clinicalServicesEnabled,false);
  assert.equal(plan.checkoutEnabled,false);
  const gltf=buildBusinessWorldGltf(plan);
  assert.equal(gltf.asset.version,'2.0');
  assert.ok(gltf.nodes.length>0);
  assert.equal(gltf.extras.manifestDigest,plan.digest);
  assert.equal(Buffer.from(gltf.buffers[0].uri.split(',')[1],'base64').length,gltf.buffers[0].byteLength);
  assert.ok(gltf.scenes[0].nodes.every(n=>Number.isInteger(n)&&n>=0&&n<gltf.nodes.length));
 }
});
test('Rebecca has Southern California virtual travel plans, not certified routes',()=>{
 const plan=compileBusinessWorld(catalog.entries.find(x=>x.id==='rebecca-jameson'));
 assert.equal(plan.region,'sherman-oaks');
 assert.ok(plan.travel.some(t=>t.region==='hollywood'));
 assert.ok(plan.travel.some(t=>t.region==='los-angeles'));
 assert.ok(plan.travel.some(t=>t.region==='san-diego'));
 assert.ok(plan.travel.every(t=>!t.verified));
});
test('website and subscription packages do not generate 3D inventory',()=>{
 for(const id of ['website','business-pass']){
  const p=compileBusinessWorld(catalog.entries[0],id);
  assert.equal(p.rooms.length,0);
  assert.equal(p.spawn,null);
  assert.equal(buildBusinessWorldGltf(p).nodes.length,0);
 }
});
test('invalid or modified plans fail closed',()=>{
 const entry=catalog.entries[0];
 assert.throws(()=>compileBusinessWorld({...entry,id:'../../outside'}),/invalid_world_id/);
 assert.throws(()=>compileBusinessWorld({...entry,sector:'constructor'}),/unknown_sector/);
 assert.throws(()=>compileBusinessWorld({...entry,region:'unknown'}),/unknown_region/);
 assert.throws(()=>compileBusinessWorld(entry,'unknown'),/unknown_package/);
 const p=compileBusinessWorld(entry);
 p.rooms[0].width=100;
 assert.throws(()=>buildBusinessWorldGltf(p),/plan_digest_mismatch/);
});

test('BJ Frances mansion exports 53 rooms as a validly framed binary GLB',()=>{
 const entry=catalog.entries.find(x=>x.id==='bj-frances');
 const plan=compileBusinessWorld(entry);
 assert.equal(plan.region,'detroit');assert.equal(plan.rooms.length,53);
 assert.equal(plan.portals.length,52);
 const glb=buildBusinessWorldGlb(plan);
 assert.equal(glb.readUInt32LE(0),0x46546c67);
 assert.equal(glb.readUInt32LE(4),2);
 assert.equal(glb.readUInt32LE(8),glb.length);
 const len=glb.readUInt32LE(12);assert.equal(len%4,0);
 assert.equal(glb.readUInt32LE(16),0x4e4f534a);
 const doc=JSON.parse(glb.subarray(20,20+len).toString('utf8'));
 assert.equal(doc.asset.version,'2.0');assert.equal(doc.buffers[0].uri,undefined);
 const offset=20+len;assert.equal(glb.readUInt32LE(offset+4),0x004e4942);
 assert.equal(glb.readUInt32LE(offset)+offset+8,glb.length);
 assert.ok(doc.buffers[0].byteLength<=glb.readUInt32LE(offset));
 assert.equal(doc.extras.published,false);
});

test('BJ creator mansion exports 53 rooms and holographic GLB v2',()=>{
 const p=compileBusinessWorld(catalog.entries.find(e=>e.id==='bj-frances'));
 assert.equal(p.region,'detroit');assert.equal(p.rooms.length,53);
 const b=buildBusinessWorldGlb(p);
 assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);
 assert.equal(b.readUInt32LE(8),b.length);
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString('utf8'));
 assert.equal(j.materials[2].alphaMode,'BLEND');
 assert.equal(j.nodes.filter(n=>n.name.endsWith('holographic display')).length,53);
 assert.ok(j.nodes.every(n=>n.mesh<j.meshes.length));
 assert.equal(j.extras.published,false);
});

test('podcast and store wings agree with catalog and never activate checkout',()=>{const e=catalog.entries.find(x=>x.id==='bj-frances');const p=compileBusinessWorld(e);assert.deepEqual(p.rooms.map(r=>r.label),e.mansionRooms);assert.ok(p.rooms.some(r=>r.label==='Podcast studio'));assert.ok(p.rooms.some(r=>r.label==='Online store'));assert.equal(p.checkoutEnabled,false);});

test('luxury mansion preserves creator facilities and includes fifteen bedroom suites and bathrooms',()=>{const p=compileBusinessWorld(catalog.entries.find(e=>e.id==='bj-frances'));assert.equal(p.rooms.filter(r=>r.label.startsWith('Bedroom suite ')||r.label==='BJ private master bedroom').length,15);assert.equal(p.rooms.filter(r=>r.label.startsWith('Suite bathroom ')||r.label==='BJ master ensuite bathroom').length,15);for(const label of ['Main kitchen','Catering kitchen','Private cinema','Luxury garage','Business administration'])assert.ok(p.rooms.some(r=>r.label===label));});

test('BJ master bedroom and ensuite preserve the 15-suite estate',()=>{const e=catalog.entries.find(x=>x.id==='bj-frances');const p=compileBusinessWorld(e);assert.equal(p.rooms.filter(r=>r.label==='BJ private master bedroom').length,1);assert.equal(p.rooms.filter(r=>r.label==='BJ master ensuite bathroom').length,1);assert.equal(e.residentialConcept.masterSuite.assignedTo,'BJ Francie');assert.equal(p.rooms.length,53);});

test('native mansion furnishings preserve all bedrooms and valid material indices',()=>{const p=compileBusinessWorld(catalog.entries.find(e=>e.id==='bj-frances'));const g=buildBusinessWorldGltf(p);assert.equal(g.nodes.filter(n=>n.name.endsWith(' / bed base')).length,15);assert.equal(g.nodes.filter(n=>n.name.endsWith(' / vanity')).length,15);assert.ok(g.nodes.some(n=>n.name==='BJ private master bedroom / gaming desk'));assert.ok(g.nodes.some(n=>n.name==='Main kitchen / island'));assert.ok(g.nodes.some(n=>n.name==='Private cinema / media screen'));assert.ok(g.nodes.every(n=>n.mesh<g.meshes.length));assert.ok(g.meshes.every(m=>m.primitives.every(p=>p.material<g.materials.length)));});

test('creator mansion production and retail furnishings are present and bounded',()=>{const p=compileBusinessWorld(catalog.entries.find(e=>e.id==='bj-frances'));const g=buildBusinessWorldGltf(p);for(const name of ['Podcast studio / microphone capsule','Recording studio / production desk','Creator academy / production monitor','Game creation lab / operator seat','Online store / service counter','Formal dining room / dining table'])assert.ok(g.nodes.some(n=>n.name===name),name);assert.ok(g.nodes.every(n=>n.translation.every(Number.isFinite)&&n.scale.every(v=>Number.isFinite(v)&&v>0)));assert.ok(g.nodes.every(n=>n.mesh>=0&&n.mesh<g.meshes.length));});
