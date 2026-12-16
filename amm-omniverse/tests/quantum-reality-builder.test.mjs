import test from 'node:test';
import assert from 'node:assert/strict';
import {startReality,moveReality,nextGoal,completeRealityGoal} from '../src/runtime/QuantumRealityBuilder.mjs';
test('all three worlds spawn with seven zones',()=>{for(const id of ['belleville-family','detroit-family','greenville-family'])assert.equal(startReality(id).zones.length,7)});
test('movement bounded and invalid values rejected',()=>{let s=startReality();for(let i=0;i<100;i++)s=moveReality(s,100,0);assert.equal(s.position.x,85);assert.throws(()=>moveReality(s,NaN,0))});
test('cannot complete mission outside zone',()=>{const s=startReality();assert.equal(completeRealityGoal(s),s)});
test('athlete completes three distinct goals only on arrival',()=>{let s=startReality();for(const id of ['campus','track','gym']){assert.equal(nextGoal(s),id);const z=s.zones.find(x=>x.id===id);for(let i=0;i<100&&Math.hypot(z.x-s.position.x,z.z-s.position.z)>0.01;i++)s=moveReality(s,z.x-s.position.x,z.z-s.position.z);s=completeRealityGoal(s)}assert.equal(s.xp,75);assert.equal(nextGoal(s),null);assert.equal(completeRealityGoal(s),s)});
