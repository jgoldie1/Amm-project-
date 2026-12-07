import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileBusinessWorld} from '../api/_lib/business-world-builder.js';
import {createBusinessWorldMovement} from '../api/_lib/business-world-movement.js';
const catalog=JSON.parse(readFileSync(new URL('../docs/internal/business-world-catalog.json',import.meta.url),'utf8'));
const p=compileBusinessWorld(catalog.entries.find(e=>e.id==='bj-frances'));
test('locomotion spawns in valid space, moves through lobby doorway and rejects exterior escape',()=>{
 const m=createBusinessWorldMovement(p);let s=m.start();assert.equal(s.roomId,'room-1');
 for(let i=0;i<5;i++)s=m.move(s,1,0);
 assert.equal(s.roomId,'room-2');assert.ok(m.allowed(s.x,s.z));
 s=m.start();for(let i=0;i<12;i++)s=m.move(s,-1,0);
 assert.ok(s.x>=-4+0.24);assert.equal(s.roomId,'room-1');
});
test('master bedroom furnishings and wall boundaries block movement',()=>{
 const m=createBusinessWorldMovement(p);const r=p.rooms.find(r=>r.label==='BJ private master bedroom');
 assert.equal(m.allowed(r.x,-1.8),false);
 assert.equal(m.allowed(r.x,-3.9),false);
 assert.equal(m.allowed(r.x,1),true);
 let s={worldDigest:p.digest,x:r.x,z:1,roomId:r.id};
 for(let i=0;i<5;i++)s=m.move(s,0,-1);
 assert.ok(s.z> -0.46);assert.ok(m.allowed(s.x,s.z));
 assert.throws(()=>m.move(s,10,0),/invalid_move/);
 assert.throws(()=>m.move({...s,worldDigest:'tampered'},0.1,0),/invalid_position/);
});
test('every catalog world provides a valid initial position',()=>{
 for(const e of catalog.entries){const m=createBusinessWorldMovement(compileBusinessWorld(e));const s=m.start();assert.ok(m.allowed(s.x,s.z));}
});
