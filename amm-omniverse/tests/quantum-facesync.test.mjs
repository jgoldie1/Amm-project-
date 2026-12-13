import test from 'node:test'
import assert from 'node:assert/strict'
import {boundaryMouthCue,boundaryCueTrack} from '../src/runtime/QuantumFaceSync.mjs'
import {samplePerformance} from '../src/runtime/QuantumMetaCharacterPerformance.mjs'
test('word events produce bounded local mouth approximations',()=>{
 const text='My voice opens every day'
 const words=[['My','closed'],['voice','teeth'],['opens','round'],['every','wide'],['day','open']]
 for(const [word,shape] of words){const cue=boundaryMouthCue(text,text.indexOf(word),.2,1000);assert.equal(cue.shape,shape);assert.equal(cue.elapsedMs,200);assert.equal(cue.source,'browser-word-boundary-estimate');assert.equal(cue.durationMs,140)}
})
test('cue expires and future timestamps are rejected',()=>{
 const cue=boundaryMouthCue('open',0,0,1000)
 assert.equal(boundaryCueTrack(cue,999),null);assert.equal(boundaryCueTrack(cue,1140),null)
 const active=boundaryCueTrack(cue,1100);assert.equal(active.speechMs,100)
 assert.equal(samplePerformance({...active,speaking:true}).mouthRound,.7)
 assert.equal(samplePerformance({...active,speaking:true,reducedMotion:true}).jawOpen,0)
 assert.equal(samplePerformance({...active,speaking:false}).jawOpen,0)
})
test('invalid and unsupported word events produce no cue',()=>{
 for(const args of [['',0,0,0],['word',-1,0,0],['word',4,0,0],['word',0,NaN,0],['word',0,0,-1],['שלום',0,0,0],[' word',0,0,0]])assert.equal(boundaryMouthCue(...args),null)
 assert.equal(boundaryCueTrack(null,1),null)
})
