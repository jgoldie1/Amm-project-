'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { dailyActivity } = require('../lib/golden-era-daily-life.cjs');
test('worker schedule boundaries', () => {
  for (const [minute, expected] of [[0,'sleep'],[360,'prepare'],[420,'commute'],[480,'work'],[720,'meal'],[780,'work'],[1020,'commute'],[1080,'errands'],[1140,'leisure'],[1320,'sleep'],[1439,'sleep']]) assert.equal(dailyActivity(minute),expected);
});
test('role differences', () => {
  assert.equal(dailyActivity(500,'student'),'study');
  assert.equal(dailyActivity(500,'resident'),'personal');
});
test('invalid inputs', () => {
  for (const minute of [-1,1440,NaN,0.5]) assert.throws(()=>dailyActivity(minute),RangeError);
  assert.throws(()=>dailyActivity(500,'unknown'),TypeError);
});
