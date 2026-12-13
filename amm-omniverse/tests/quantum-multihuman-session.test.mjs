import test from 'node:test'
import assert from 'node:assert/strict'
import {createSession,sessionEvent,sessionParticipants} from '../src/runtime/QuantumMultiHumanSession.mjs'
test('BJ flagship and bounded cast roster are preserved',()=>{
 const s=createSession();assert.equal(s.participants[0],'bj-stubbs');assert.equal(s.participants.length,4);assert.ok(Object.isFrozen(s.participants))
 assert.throws(()=>sessionParticipants(s,[]));assert.throws(()=>sessionParticipants(s,['ARIA','ARIA']));assert.throws(()=>sessionParticipants(s,['unknown']));assert.throws(()=>sessionParticipants(s,['bj-stubbs','ARIA','NOVA','JARVIS','jacobie-stubbs']))
})
test('one selected speaker at a time; stop before transfer',()=>{
 let s=createSession();assert.equal(sessionEvent(s,{type:'begin'}),s);assert.equal(sessionEvent(s,{type:'select',id:'jacobie-stubbs'}),s)
 s=sessionEvent(s,{type:'select',id:'bj-stubbs'});s=sessionEvent(s,{type:'begin'});assert.equal(s.sequence,1);assert.equal(s.phase,'speaking')
 assert.equal(sessionEvent(s,{type:'select',id:'ARIA'}),s);assert.equal(sessionEvent(s,{type:'begin'}),s);assert.equal(sessionParticipants(s,['ARIA']),s)
 s=sessionEvent(s,{type:'stop'});assert.equal(s.speaker,null)
 s=sessionEvent(s,{type:'select',id:'ARIA'});s=sessionEvent(s,{type:'begin'});assert.equal(s.sequence,2);assert.equal(s.externalActionAuthorized,false)
})
test('cast substitution and reset retain local-only controls',()=>{
 let s=sessionParticipants(createSession('film'),['jacobie-stubbs','lateasia-monroe']);assert.equal(s.participants.length,2)
 s=sessionEvent(s,{type:'select',id:'lateasia-monroe'});s=sessionEvent(s,{type:'reset'});assert.equal(s.topic,'film');assert.equal(s.sequence,0);assert.equal(s.phase,'idle');assert.equal(s.participants[0],'bj-stubbs')
 assert.throws(()=>createSession('unknown'));assert.throws(()=>sessionEvent(s,{type:'external-action'}))
})
