import test from 'node:test';
import assert from 'node:assert/strict';
import {renderStudioSession} from '../src/lib/music/session-render.mjs';
test('mixed sample rates render stereo WAV without modifying originals',()=>{
 const a=new Float32Array(800).fill(.2),b=new Float32Array(1600).fill(.1);
 const r=renderStudioSession({sampleRate:16000,tracks:[{channels:[a],sampleRate:8000,automation:[{sample:0,value:1},{sample:1599,value:.5}]},{channels:[b],sampleRate:16000,dynamics:{}}]});
 assert.equal(r.channels.length,2);assert.equal(r.channels[0].length,1600);
 assert.ok(r.peak>0&&r.peak<=.98);assert.equal(r.wav.byteLength,6444);
 assert.deepEqual(a,new Float32Array(800).fill(.2));assert.deepEqual(b,new Float32Array(1600).fill(.1));
});
test('mute and solo isolate tracks',()=>{
 const t={channels:[new Float32Array(8).fill(.2)],sampleRate:8000};
 const a=renderStudioSession({sampleRate:8000,tracks:[{...t,solo:true},{...t,gain:4}]});
 const b=renderStudioSession({sampleRate:8000,tracks:[t]});
 assert.deepEqual(a.channels,b.channels);
});
test('reject sessions exceeding 64 tracks',()=>assert.throws(()=>renderStudioSession({tracks:Array(65).fill({})})));
