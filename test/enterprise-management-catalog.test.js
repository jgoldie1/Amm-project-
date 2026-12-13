"use strict";
const assert = require("node:assert/strict");
const { departments, kits } = require("../lib/enterprise-management-catalog");
assert.equal(departments.length, 15);
assert.equal(new Set(departments).size, departments.length);
assert.equal(new Set(kits.map(k => k.id)).size, kits.length);
for (const kit of kits) {
  assert.ok(kit.name && kit.id);
  assert.ok(kit.tools.length >= 4);
  assert.equal(new Set(kit.tools).size, kit.tools.length);
  assert.ok(Object.isFrozen(kit.tools));
  assert.ok(Object.isFrozen(kit));
}
assert.ok(Object.isFrozen(kits));
console.log("Enterprise management catalog checks passed");
