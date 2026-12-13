import test from 'node:test';
import assert from 'node:assert/strict';
import {renderInstrumental} from '../src/lib/music/instrumental-preview.mjs';
import {analyzePCM} from '../src/lib/music/audio-master.mjs';
test('instrumental produces four distinct non-silent tracks and valid WAV',()=>{
 const r=renderInstrumental({bpm:120,bars:1});
 assert.equal(r.tracks.length,4);
 assert.equal(new Set(r.tracks).size,4);
 for(const t of r.tracks){assert.equal(t.length,44100);assert.ok(analyzePCM([t]).rms>0.001);}
 assert.notDeepEqual(r.tracks[0],r.tracks[1]);
 const v=new DataView(r.wav);
 assert.equal(v.getUint32(0,false),0x52494646);
 assert.equal(v.getUint32(24,true),22050);
 assert.equal(v.getUint32(40,true),88200);
 assert.equal(r.wav.byteLength,88244);
});
test('invalid tempo and arrangement rejected',()=>{assert.throws(()=>renderInstrumental({bpm:0}));assert.throws(()=>renderInstrumental({bars:17}));});
