'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { planPopulation } = require('../lib/golden-era-population.cjs');

test('nearest agents get bounded detail; distant agents aggregate', () => {
  assert.deepEqual(planPopulation([{id:'far',distance:200},{id:'b',distance:5},{id:'a',distance:5}],{maxDetailed:1}),[{id:'a',tier:'detailed'},{id:'b',tier:'coarse'},{id:'far',tier:'aggregate'}]);
});
test('zero budget and empty population', () => {
  assert.deepEqual(planPopulation([]),[]);
  assert.deepEqual(planPopulation([{id:'a',distance:0}],{maxDetailed:0}),[{id:'a',tier:'coarse'}]);
});
test('rejects invalid and duplicate inputs', () => {
  assert.throws(()=>planPopulation([{id:'a',distance:-1}]),TypeError);
  assert.throws(()=>planPopulation([{id:'a',distance:1},{id:'a',distance:2}]),TypeError);
  assert.throws(()=>planPopulation([],{maxDetailed:-1}),TypeError);
});
