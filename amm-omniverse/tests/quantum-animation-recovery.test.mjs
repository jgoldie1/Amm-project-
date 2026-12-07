import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverAnimation,verifyAnimationGlb} from '../src/runtime/quantumAnimationRecovery.mjs';
const source=()=>({name:'Original RP wrist gesture',joints:[{name:'Hips',parent:null,translation:[0,1,0]},{name:'Wrist',parent:0,translation:[.3,.4,0],frames:[{time:0,rotation:[0,0,0,2]},{time:0,rotation:[0,0,0,-1]},{time:1,rotation:[0,0,-1,-1]}]}]});
test('bounded healing preserves original, normalizes rotations, removes equivalent duplicates and verifies export',()=>{
 const s=source(),before=JSON.stringify(s),r=recoverAnimation(s);
 assert.equal(JSON.stringify(s),before);assert.equal(r.repaired.joints[1].frames.length,2);
 for(const kind of ['quaternion_normalization','quaternion_sign_continuity','identical_duplicate_removed'])assert.ok(r.repairs.some(x=>x.kind===kind));
 assert.equal(r.verified.structuralPass,true);assert.equal(r.verified.visualAcceptance,false);assert.equal(r.publicationAuthorized,false);
 assert.equal(r.artifactDigest,r.verified.sha256);assert.equal(recoverAnimation(s).artifactDigest,r.artifactDigest);
 assert.deepEqual(recoverAnimation(r.repaired).repairs,[]);
});
test('rejects conflicting duplicate, missing rotations, reversed timing, hierarchy defects and float32 time collisions',()=>{
 for(const frames of [
 [{time:0,rotation:[0,0,0,1]},{time:0,rotation:[0,0,1,0]}],
 [{time:0,rotation:[0,0,0,1]},{time:1,rotation:[0,0,0,0]}],
 [{time:1,rotation:[0,0,0,1]},{time:0,rotation:[0,0,0,1]}],
 [{time:1,rotation:[0,0,0,1]},{time:1+1e-10,rotation:[0,0,0,1]}]
 ]){const s=source();s.joints[1].frames=frames;assert.throws(()=>recoverAnimation(s));}
 const s=source();s.joints[1].parent=1;assert.throws(()=>recoverAnimation(s),/hierarchy/);
});
test('independent export checks reject corrupted header and rotation payload',()=>{
 const r=recoverAnimation(source());const header=Buffer.from(r.bytes);header.writeUInt32LE(0,0);assert.throws(()=>verifyAnimationGlb(header),/header/);
 const bin=Buffer.from(r.bytes),offset=28+bin.readUInt32LE(12);bin.writeFloatLE(NaN,offset+8);assert.throws(()=>verifyAnimationGlb(bin),/rotation/);
});
