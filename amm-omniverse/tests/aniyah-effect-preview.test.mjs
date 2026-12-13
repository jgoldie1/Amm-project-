import test from 'node:test';
import assert from 'node:assert/strict';
import {renderEffectPreview} from '../src/lib/music/effect-preview.mjs';
import {QUANTUM_EFFECTS} from '../src/lib/music/quantum-effects.mjs';
const bytes=b=>new Uint8Array(b);
test('seven effect previews produce valid WAVs with equal lengths and bounded peaks',()=>{
 for(const type of QUANTUM_EFFECTS){
  const result=renderEffectPreview({bpm:120,type,strength:.8});
  assert.equal(result.durationSeconds,4);
  assert.equal(result.dryWav.byteLength,44+4*22050*2);
  assert.equal(result.wetWav.byteLength,result.dryWav.byteLength);
  assert.equal(Buffer.from(result.dryWav).toString('ascii',0,4),'RIFF');
  assert.equal(Buffer.from(result.wetWav).toString('ascii',8,12),'WAVE');
  assert.ok(result.dryPeak<=.700001&&result.wetPeak<=.700001);
  assert.notDeepEqual(bytes(result.dryWav),bytes(result.wetWav),type);
  assert.equal(result.published,false);
 }
});
test('zero strength produces byte-identical dry and wet audio',()=>{
 for(const type of QUANTUM_EFFECTS){
  const r=renderEffectPreview({bpm:180,type,strength:0});
  assert.deepEqual(bytes(r.dryWav),bytes(r.wetWav),type);
 }
});
test('deterministic preview and bounded parameters',()=>{
 assert.deepEqual(renderEffectPreview({type:'delay'}),renderEffectPreview({type:'delay'}));
 for(const input of [{type:'unknown'},{bpm:0},{strength:NaN},{strength:1.1}])assert.throws(()=>renderEffectPreview(input));
});
