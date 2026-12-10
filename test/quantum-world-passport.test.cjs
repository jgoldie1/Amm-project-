'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { travel } = require('../lib/quantum-world-passport.cjs');
test('round trip preserves identity and inventory without mutation', () => {
  const original = {id:'pilot',world:'streetverse',inventory:['shirt']};
  const next = travel(original,'sportsverse',['sportsverse']);
  assert.notEqual(next.inventory,original.inventory);
  assert.deepEqual(travel(next,'streetverse',['streetverse']),original);
  assert.equal(original.world,'streetverse');
});
test('reject unauthorized or unknown destination', () => {
  const p = {id:'pilot',world:'streetverse',inventory:[]};
  assert.throws(()=>travel(p,'sportsverse',[]));
  assert.throws(()=>travel(p,'unknown',['unknown']));
});
test('reject malformed passport',()=>assert.throws(()=>travel({},'sportsverse',['sportsverse']),TypeError));
