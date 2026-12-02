import test from 'node:test';import assert from 'node:assert/strict';import {performanceReferences,quantumSlideLesson,scoreTiming} from '../src/runtime/streetversePerformanceAcademy.mjs';
test('reference collection does not claim licenses',()=>{assert.equal(performanceReferences.length,12);assert.ok(performanceReferences.every(x=>x.status==='reference-only'&&x.musicRightsRequired))});
test('original lesson supports seated practice',()=>{const l=quantumSlideLesson({seatedMode:true,bpm:120});assert.equal(l.steps.length,16);assert.equal(l.steps[0].action,'reach-left');assert.equal(l.visualCertified,false)});
test('timing score and invalid input',()=>{assert.equal(scoreTiming([0,1],[0,1.5]),50);assert.throws(()=>scoreTiming([],[]));});
