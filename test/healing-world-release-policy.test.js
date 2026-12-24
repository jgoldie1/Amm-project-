"use strict";
const assert = require("node:assert/strict");
const { REQUIRED, evaluateRelease } = require("../lib/healing-world-release-policy");
const complete = Object.fromEntries(REQUIRED.map(key => [key, true]));
assert.equal(evaluateRelease({}).ready, false);
assert.equal(evaluateRelease(complete).ready, true);
for (const key of REQUIRED) {
  assert.equal(evaluateRelease({ ...complete, [key]: false }).ready, false);
  assert.equal(evaluateRelease({ ...complete, [key]: "true" }).ready, false);
}
assert.equal(evaluateRelease(Object.create(complete)).ready, false);
assert.equal(evaluateRelease(complete, { youth: true }).ready, false);
assert.equal(evaluateRelease(complete, { donations: true }).ready, false);
assert.equal(evaluateRelease({ ...complete, youthSafeguarding: true, charitableCompliance: true }, { youth: true, donations: true }).ready, true);
console.log("Healing the World release policy assertions passed");
