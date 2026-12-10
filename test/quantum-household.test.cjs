'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {interact}=require('../lib/quantum-household.cjs');
const initial={light:false,tv:false,food:1,energy:50};
test('light and television toggle without mutation',()=>{const s=interact(interact(initial,'light',true),'tv',true);assert.equal(s.light,true);assert.equal(s.tv,true);assert.equal(initial.light,false);});
test('food sleep and work preserve bounded energy',()=>{const s=interact(initial,'eat',true);assert.equal(s.food,0);assert.equal(s.energy,60);assert.throws(()=>interact(s,'eat',true));assert.equal(interact(interact(s,'sleep',true),'work',true).energy,90);});
test('denies unauthorized and unknown actions',()=>{assert.throws(()=>interact(initial,'light',false));assert.throws(()=>interact(initial,'unknown',true));});
