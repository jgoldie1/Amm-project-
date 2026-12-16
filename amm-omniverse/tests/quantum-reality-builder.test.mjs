import test from 'node:test';
import assert from 'node:assert/strict';
import {startReality,moveReality,nextGoal,completeRealityGoal,campusWalls} from '../src/runtime/QuantumRealityBuilder.mjs';
function walk(s,x,z){for(let i=0;i<200&&Math.hypot(x-s.position.x,z-s.position.z)>.001;i++){const n=moveReality(s,x-s.position.x,z-s.position.z);if(Math.hypot(n.position.x-s.position.x,n.position.z-s.position.z)<.00001)break;s=n}return s}
test('all three worlds spawn with seven zones',()=>{for(const id of ['belleville-family','detroit-family','greenville-family'])assert.equal(startReality(id).zones.length,7)});
test('movement bounded and invalid values rejected',()=>{let s=walk(startReality(),0,-75);s=walk(s,85,-75);assert.equal(s.position.x,85);assert.throws(()=>moveReality(s,NaN,0))});
test('cannot complete mission outside zone',()=>{const s=startReality();assert.equal(completeRealityGoal(s),s)});
test('walls prevent crossing and doorway allows entry',()=>{let s=walk(startReality(),8,-12);s=walk(s,8,0);assert.ok(s.position.z<-10);s=walk(startReality(),0,0);assert.ok(Math.abs(s.position.z)<.001);assert.equal(campusWalls(s.zones).length,20)});
test('athlete completes three distinct goals via entrances',()=>{let s=walk(startReality(),0,0);s=completeRealityGoal(s);assert.equal(s.xp,25);s=walk(s,0,-13);s=walk(s,55,-13);s=walk(s,55,0);s=completeRealityGoal(s);assert.equal(s.xp,50);s=walk(s,55,26);s=walk(s,0,26);s=walk(s,0,40);s=completeRealityGoal(s);assert.equal(s.xp,75);assert.equal(nextGoal(s),null);assert.equal(completeRealityGoal(s),s)});
