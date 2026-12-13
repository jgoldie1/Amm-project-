import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeFrames,measureFrames} from '../lib/qga-benchmark.mjs';
test('constant 60 FPS',()=>{const r=summarizeFrames(Array(240).fill(1000/60));assert.ok(Math.abs(r.averageFps-60)<1e-9);assert.equal(r.over16_67Ms,0);});
test('percentiles and slow frames',()=>{const a=[40,10,20,30];const r=summarizeFrames(a);assert.equal(r.p50Ms,20);assert.equal(r.p95Ms,40);assert.equal(r.p99Ms,40);assert.equal(r.averageFps,40);assert.equal(r.over16_67Ms,3);assert.equal(r.over33_33Ms,1);assert.deepEqual(a,[40,10,20,30]);});
test('invalid samples rejected',()=>{for(const a of [null,[],[1],[0,1],[-1,1],[NaN,1],[Infinity,1],['1',2]])assert.throws(()=>summarizeFrames(a),RangeError);});
test('browser required',async()=>{await assert.rejects(measureFrames(),/Browser required/);});
test('invalid options',async()=>{await assert.rejects(measureFrames({count:0}),RangeError);});

test('sparse samples rejected',()=>{assert.throws(()=>summarizeFrames([16,,20]),RangeError);assert.throws(()=>summarizeFrames(Array(3)),RangeError);});
