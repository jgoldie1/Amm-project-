import test from 'node:test';
import assert from 'node:assert/strict';
import {QUANTUM_EFFECTS,processQuantumEffects} from '../src/lib/music/quantum-effects.mjs';
import {renderStudioSession} from '../src/lib/music/session-render.mjs';
const rate=8000;
test('all seven effects return finite PCM without modifying input',()=>{
 const source=Float32Array.from({length:8000},(_,i)=>.25*Math.sin(i*.17)),original=source.slice();
 assert.equal(QUANTUM_EFFECTS.length,7);
 for(const type of QUANTUM_EFFECTS){
  const settings=type==='eq'?{type,lowDb:6,highDb:-3}:{type};
  const [out]=processQuantumEffects([source],rate,[settings]);
  assert.equal(out.length,source.length);
  assert.ok(out.every(Number.isFinite));
  assert.notDeepEqual(out,source,type);
 }
 assert.deepEqual(source,original);
});
test('delay produces known repeats and reverb produces a delayed reflection',()=>{
 const impulse=new Float32Array(rate);impulse[0]=.5;
 const [delay]=processQuantumEffects([impulse],rate,[{type:'delay',seconds:.1,feedback:.5,mix:1}]);
 assert.equal(delay[800],.5);assert.equal(delay[1600],.25);assert.equal(delay[0],0);
 const [reverb]=processQuantumEffects([impulse],rate,[{type:'reverb',room:1,mix:1}]);
 assert.ok(Math.abs(reverb[248]-.11)<1e-6);
});
test('bypass and flat EQ preserve audio',()=>{
 const source=Float32Array.from([.1,-.2,.3]);
 assert.deepEqual(processQuantumEffects([source],rate,[{type:'chorus',mix:0}]),[source]);
 assert.deepEqual(processQuantumEffects([source],rate,[{type:'eq'}]),[source]);
});
test('invalid effect settings and resource bounds fail closed',()=>{
 const source=new Float32Array(800).fill(.1);
 for(const effects of [[{type:'unknown'}],[{type:'delay',feedback:1}],[{type:'chorus',rate:NaN}],[{type:'distortion',script:'invalid'}],Array(7).fill({type:'eq'})])assert.throws(()=>processQuantumEffects([source],rate,effects));
 assert.throws(()=>processQuantumEffects([new Float32Array(2000001)],rate,[]));
});
test('session renderer applies effects and returns actual WAV bytes',()=>{
 const source=Float32Array.from({length:8000},(_,i)=>.1*Math.sin(i*.17));
 const track={channels:[source],sampleRate:rate};
 const dry=renderStudioSession({tracks:[track],sampleRate:rate});
 const wet=renderStudioSession({tracks:[{...track,effects:[{type:'distortion',drive:3}]}],sampleRate:rate});
 assert.notDeepEqual(wet.channels,dry.channels);
 assert.equal(wet.wav.byteLength,32044);
 assert.ok(wet.peak<=.98);
});
