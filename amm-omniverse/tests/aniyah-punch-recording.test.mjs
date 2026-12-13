import test from 'node:test';
import assert from 'node:assert/strict';
import {punchTake,planPunch} from '../src/lib/music/punch-recording.mjs';
test('replace only selected range without mutating original',()=>{const original=new Float32Array([0,1,2,3,4]);const out=punchTake({original,take:new Float32Array([.2,.3]),start:1,end:3,fadeSamples:0});assert.deepEqual(out,new Float32Array([0,.2,.3,3,4]));assert.deepEqual(original,new Float32Array([0,1,2,3,4]));});
test('crossfade preserves boundaries',()=>{const out=punchTake({original:new Float32Array(8),take:new Float32Array(8).fill(1),start:0,end:8,fadeSamples:2});assert.equal(out[0],0);assert.equal(out[7],0);assert.equal(out[3],1);});
test('reject mismatched take length',()=>assert.throws(()=>punchTake({original:new Float32Array(8),take:new Float32Array(2),start:1,end:4})));
test('pre-roll clamps to beginning',()=>assert.deepEqual(planPunch({startSeconds:1,endSeconds:2}),{start:48000,end:96000,playFrom:0,durationSamples:48000}));
test('reject reversed range',()=>assert.throws(()=>planPunch({startSeconds:2,endSeconds:1})));
