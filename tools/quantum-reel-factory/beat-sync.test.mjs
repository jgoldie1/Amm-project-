import test from 'node:test';
import assert from 'node:assert/strict';
import {buildBeatCueSheet,beatCueCsv} from './beat-sync.mjs';
test('120 BPM exact cue and total',()=>{const p=buildBeatCueSheet({bpm:120});assert.equal(p.cues[0].frame,240);assert.equal(p.totalFrames,9000);assert.equal(p.shots.reduce((a,s)=>a+s.frameCount,0),9000);assert.equal(p.shots.at(-1).endFrame,9000);assert.equal(p.rendererIntegrated,false);assert.match(beatCueCsv(p),/^beat,frame,seconds\n/);});
test('offset and no cumulative timing drift',()=>{assert.equal(buildBeatCueSheet({bpm:120,firstBeatSeconds:.5}).cues[0].frame,15);assert.ok(buildBeatCueSheet({bpm:93}).cues.every(c=>Math.abs(c.frame-(c.beat-1)*1800/93)<=.5));assert.ok(buildBeatCueSheet({bpm:240,duration:1,beatsPerCut:1}).shots.every(s=>s.frameCount>0));});
test('reject invalid settings',()=>{for(const bad of [{bpm:0},{bpm:NaN},{duration:301},{beatsPerCut:0},{firstBeatSeconds:-1},{firstBeatSeconds:300}])assert.throws(()=>buildBeatCueSheet({bpm:120,...bad}));});
