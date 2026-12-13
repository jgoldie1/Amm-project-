import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVocalPitch} from '../src/lib/music/vocal-coach-analysis.mjs';
for(const hz of [110,220,440,880])test('pitch '+hz+' Hz',()=>{const rate=48000;const x=Float32Array.from({length:4096},(_,i)=>.3*Math.sin(2*Math.PI*hz*i/rate));const r=analyzeVocalPitch(x,rate);assert.equal(r.voiced,true);assert.ok(Math.abs(r.hz/hz-1)<.02);});
test('silence',()=>assert.equal(analyzeVocalPitch(new Float32Array(4096),48000).voiced,false));
test('invalid input',()=>assert.throws(()=>analyzeVocalPitch(new Float32Array(10),48000)));
