import test from 'node:test'
import assert from 'node:assert/strict'
import {createSpeechCueTrack,samplePerformance,performanceChannels} from '../src/runtime/QuantumMetaCharacterPerformance.mjs'
test('deterministic original motion and bounded face controls',()=>{
 const input={timeMs:4550,speaking:true,motion:true,mood:'friendly'}
 const p=samplePerformance(input);assert.deepEqual(p,samplePerformance(input))
 assert.equal(p.blink,1);assert.equal(p.source,'speaking-visual-fallback')
 assert.ok(p.jawOpen>=0&&p.jawOpen<=1)
 assert.ok(performanceChannels.every(k=>Number.isFinite(p[k])))
 assert.equal(p.externalActionAuthorized,false)
 assert.equal(p.lipSyncVerified,false)
})
test('supplied playback timing selects mouth shapes and rests in gaps',()=>{
 const cues=createSpeechCueTrack([{startMs:0,endMs:100,shape:'closed'},{startMs:200,endMs:400,shape:'open'},{startMs:400,endMs:500,shape:'round'}])
 const read=speechMs=>samplePerformance({speechMs,cues,speaking:true})
 assert.equal(read(25).jawOpen,.02);assert.equal(read(150).jawOpen,0)
 assert.equal(read(200).jawOpen,1);assert.equal(read(400).mouthRound,.7);assert.equal(read(500).jawOpen,0)
 assert.equal(read(200).source,'supplied-timing');assert.equal(read(200).lipSyncVerified,false)
 assert.ok(Object.isFrozen(cues)&&Object.isFrozen(cues[0]))
})
test('reject overlapping and invalid cues',()=>{
 for(const cues of [[{startMs:-1,endMs:20,shape:'open'}],[{startMs:0,endMs:20,shape:'unknown'}],[{startMs:0,endMs:20,shape:'open'},{startMs:19,endMs:40,shape:'wide'}],[{startMs:0,endMs:600001,shape:'open'}]])assert.throws(()=>createSpeechCueTrack(cues))
})
test('reduced motion overrides gestures and mouth animation',()=>{
 const p=samplePerformance({timeMs:4550,speaking:true,motion:true,reducedMotion:true})
 assert.equal(p.jawOpen,0);assert.equal(p.blink,0);assert.equal(p.bodyYaw,0);assert.equal(p.rightElbow,0);assert.equal(p.source,'reduced-motion')
})
test('idle state remains neutral and rejects malformed input',()=>{
 const p=samplePerformance();assert.equal(p.jawOpen,0);assert.equal(p.source,'idle')
 assert.throws(()=>samplePerformance({timeMs:NaN}));assert.throws(()=>samplePerformance({mood:'angry'}));assert.throws(()=>samplePerformance({speaking:'yes'}))
})
