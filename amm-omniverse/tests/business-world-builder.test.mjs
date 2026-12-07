import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileBusinessWorld,buildBusinessWorldGltf} from '../api/_lib/business-world-builder.js';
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
