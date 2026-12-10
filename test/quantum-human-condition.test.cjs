'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {condition,feedback}=require('../lib/quantum-human-condition.cjs');
test('conditions remain bounded and immutable',()=>{const s={pain:95,energy:5};assert.equal(condition(s,'simulated-injury').pain,100);assert.equal(condition(s,'exertion').energy,0);assert.equal(s.pain,95);});
test('rest updates fictional condition',()=>assert.deepEqual(condition({pain:3,energy:95},'rest'),{pain:0,energy:100}));
test('feedback defaults off and never actuates hardware',()=>{assert.deepEqual(feedback(100,false),{visual:0,haptic:0});assert.equal(feedback(100,true,.25).haptic,0);assert.throws(()=>feedback(100,true,1));assert.throws(()=>condition({pain:101,energy:0},'rest'));});
