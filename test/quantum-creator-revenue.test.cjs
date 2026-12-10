'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { allocateCreatorRevenue } = require('../lib/quantum-creator-revenue.cjs');
test('70/30 allocation',()=>assert.deepEqual(allocateCreatorRevenue(10000),{creatorCents:7000,platformCents:3000}));
test('integer rounding conserves cents',()=>{for(const n of [0,1,99,101,Number.MAX_SAFE_INTEGER]){const r=allocateCreatorRevenue(n);assert.equal(r.creatorCents+r.platformCents,n);assert.ok(Number.isSafeInteger(r.creatorCents));}});
test('reject invalid amounts',()=>{for(const n of [-1,1.5,NaN,Infinity,'100'])assert.throws(()=>allocateCreatorRevenue(n),RangeError);});
