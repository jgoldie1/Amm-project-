'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {assess}=require('../lib/quantum-profit-guardian.cjs');
test('65 percent boundary',()=>{assert.deepEqual(assess(10000,3500),{contributionCents:6500,maxCostCents:3500,meetsTarget:true});assert.equal(assess(10000,3501).meetsTarget,false);});
test('zero revenue and losses fail target',()=>{assert.equal(assess(0,0).meetsTarget,false);assert.equal(assess(100,200).contributionCents,-100);});
test('integer precision and invalid inputs',()=>{assert.equal(assess(101,35).maxCostCents,35);assert.throws(()=>assess(1.5,0));assert.throws(()=>assess(100,-1));assert.throws(()=>assess(100,0,10001));});
