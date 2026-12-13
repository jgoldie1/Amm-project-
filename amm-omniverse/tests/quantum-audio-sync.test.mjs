import test from 'node:test'
import assert from 'node:assert/strict'
import {detectAudioTransients,alignSceneCuts} from '../src/runtime/QuantumAudioSync.ts'
function wav(seconds=6,pulses=[1.1,2.9,5.1],channels=1){
 const rate=8000,frames=seconds*rate,bytes=new ArrayBuffer(44+frames*channels*2),d=new DataView(bytes)
 const tag=(p,s)=>[...s].forEach((c,i)=>d.setUint8(p+i,c.charCodeAt(0)))
 tag(0,'RIFF');d.setUint32(4,bytes.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,channels,true);d.setUint32(24,rate,true);d.setUint32(28,rate*channels*2,true);d.setUint16(32,channels*2,true);d.setUint16(34,16,true);tag(36,'data');d.setUint32(40,frames*channels*2,true)
 for(const p of pulses)for(let i=Math.round(p*rate);i<Math.min(frames,Math.round((p+.04)*rate));i++)for(let c=0;c<channels;c++)d.setInt16(44+(i*channels+c)*2,c===0?20000:-20000,true)
 return bytes
}
test('detect known synthetic PCM transients, including opposite-phase stereo',()=>{
 for(const channels of [1,2]){
  const r=detectAudioTransients(wav(6,[1.1,2.9,5.1],channels))
  assert.equal(r.durationSeconds,6);assert.equal(r.channels,channels)
  assert.equal(r.transientSeconds.length,3)
  r.transientSeconds.forEach((x,i)=>assert.ok(Math.abs(x-[1.1,2.9,5.1][i])<=.011))
  assert.equal(r.beatGridVerified,false)
 }
})
test('silence yields no transients',()=>assert.deepEqual(detectAudioTransients(wav(2,[])).transientSeconds,[]))
test('cuts shift within tolerance while duration and continuity remain intact',()=>{
 const a=alignSceneCuts([3,3],[2.9,5.1],6)
 assert.deepEqual(a.boundaries,[{sceneIndex:0,startSeconds:0,endSeconds:2.9,alignedToTransient:true},{sceneIndex:1,startSeconds:2.9,endSeconds:6,alignedToTransient:false}])
 assert.equal(a.durationSeconds,6);assert.equal(a.mediaRendered,false)
 assert.equal(alignSceneCuts([3,3],[2.5],6).boundaries[0].endSeconds,3)
})
test('reject unsupported WAV format, truncated data, malformed chunk and oversized input',()=>{
 for(const [offset,value] of [[20,3],[22,4],[34,24],[40,999999]]){
  const b=wav();new DataView(b).setUint16(offset,value,true);assert.throws(()=>detectAudioTransients(b))
 }
 assert.throws(()=>detectAudioTransients(wav().slice(0,-1)))
 assert.throws(()=>detectAudioTransients(new ArrayBuffer(16*1024*1024+1)))
})
test('reject insufficient audio and unsorted, repeated or nonfinite timing',()=>{
 for(const times of [[2,1],[1,1],[NaN],[7]])assert.throws(()=>alignSceneCuts([3,3],times,6))
 assert.throws(()=>alignSceneCuts([3,3],[],5))
 assert.throws(()=>alignSceneCuts([0,6],[],6))
})
