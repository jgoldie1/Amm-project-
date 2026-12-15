import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReelPlan} from './planner.mjs';
const base={characterName:'Nova Rose',age:25,identityType:'fictional'};
test('300-second timeline',()=>{const p=buildReelPlan(base);assert.equal(p.clips.length,30);assert.equal(p.clips.reduce((a,c)=>a+c.duration,0),300);assert.ok(p.clips.every((c,i)=>c.start===i*10));assert.equal(p.generationEnabled,false);});
test('partial final clip',()=>assert.equal(buildReelPlan({...base,duration:299}).clips.at(-1).duration,9));
test('budget limit',()=>assert.equal(buildReelPlan({...base,creditLimit:29,creditsPerClip:1}).withinCreditLimit,false));
test('invalid declarations and settings',()=>{for(const invalid of [{age:17},{identityType:'real'},{maxClips:1},{creditLimit:-1},{clipSeconds:0}])assert.throws(()=>buildReelPlan({...base,...invalid}));});
