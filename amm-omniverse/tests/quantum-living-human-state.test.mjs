import test from 'node:test'
import assert from 'node:assert/strict'
import {createLivingState,advanceLivingState,characterPerformance,restoreLivingState} from '../src/runtime/QuantumLivingHumanState.mjs'
test('character state survives serialization',()=>{const a=advanceLivingState(createLivingState('bj'),{type:'activity',amount:.25});assert.deepEqual(restoreLivingState('bj',JSON.stringify(a)),a)})
test('identity mismatch rejected',()=>assert.throws(()=>restoreLivingState('other',JSON.stringify(createLivingState('bj')))))
test('rest is bounded',()=>{const a=advanceLivingState(createLivingState('bj'),{type:'rest',amount:1});assert.equal(a.energy,1)})
test('scripted recovery restores fictional state without mutating original',()=>{const a=createLivingState('bj',{discomfort:.8,recovery:.2});const b=advanceLivingState(a,{type:'scripted-recovery',amount:.5});assert.ok(Math.abs(b.discomfort-.3)<1e-9);assert.equal(a.discomfort,.8);assert.equal(b.revision,1)})
test('performance exposes bounded animation signals',()=>{const p=characterPerformance(createLivingState('holo'),{seconds:2});assert.ok(Math.abs(p.breathingPhase)<=1);assert.ok(Math.abs(p.idlePulse)<=1);assert.equal(p.fictional,true)})
test('invalid events and nonfinite inputs rejected',()=>{const a=createLivingState('bj');assert.throws(()=>advanceLivingState(a,{type:'unknown',amount:1}));assert.throws(()=>advanceLivingState(a,{type:'rest',amount:NaN}));assert.throws(()=>characterPerformance(a,{seconds:-1}))})
