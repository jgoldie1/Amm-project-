import test from 'node:test';
import assert from 'node:assert/strict';
import {planParallelWork} from '../src/runtime/QuantumSuperpositionPlanner.mjs';
const task=(id,dependsOn=[],costUnits=1,priority=0)=>({id,dependsOn,costUnits,priority});
test('bounded waves honor dependencies',()=>{
 const p=planParallelWork([task('a'),task('b'),task('c'),task('d'),task('release',['a','b','c','d'])]);
 assert.deepEqual(p.waves,[['a','b','c'],['d'],['release']]);
 assert.equal(p.executionAuthorized,false);assert.equal(p.deploymentAuthorized,false);
});
test('budget defers tasks and dependents',()=>{
 const p=planParallelWork([task('a',[],2),task('b',[],2),task('c',['b'])],{budgetUnits:2});
 assert.deepEqual(p.waves,[['a']]);assert.deepEqual(p.deferred,['b','c']);
});
test('priority and malformed inputs',()=>{
 assert.deepEqual(planParallelWork([task('a',[],1,2),task('b',[],1,0)],{maxParallel:1}).waves,[['b'],['a']]);
 assert.throws(()=>planParallelWork([task('a',['missing'])]));
 assert.throws(()=>planParallelWork([task('a',['b']),task('b',['a'])]));
 assert.throws(()=>planParallelWork([task('a'),task('a')]));
 assert.throws(()=>planParallelWork([],{maxParallel:4}));
});
