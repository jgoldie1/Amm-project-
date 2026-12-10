'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { transition } = require('../lib/quantum-agent-lifecycle.cjs');
const initial = () => ({mode:'idle',assignment:null,rewards:0,completed:[]});
const review = () => transition(transition(initial(),{type:'assign',id:'job-1'}),{type:'submit',id:'job-1'});
test('verified work earns one simulated reward and enables off-duty mode',()=>{
  const s = transition(review(),{type:'accept',id:'job-1',verified:true});
  assert.equal(s.mode,'off-duty'); assert.equal(s.rewards,1);
  assert.throws(()=>transition(s,{type:'accept',id:'job-1',verified:true}));
  assert.throws(()=>transition(s,{type:'assign',id:'job-1'}));
  assert.equal(transition(s,{type:'assign',id:'job-2'}).mode,'working');
});
test('unverified or mismatched acceptance is denied',()=>{
  assert.throws(()=>transition(review(),{type:'accept',id:'job-1',verified:false}));
  assert.throws(()=>transition(review(),{type:'accept',id:'job-2',verified:true}));
});
test('rejected work returns to working without rewards',()=>{
  const s=transition(review(),{type:'reject',id:'job-1'});
  assert.equal(s.mode,'working'); assert.equal(s.rewards,0);
});
