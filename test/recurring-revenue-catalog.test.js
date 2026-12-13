"use strict";
const assert = require("node:assert/strict");
const { plans, projectMonthlyRevenue } = require("../lib/recurring-revenue-catalog");
assert.equal(new Set(plans.map(p => p.id)).size, plans.length);
assert.deepEqual(projectMonthlyRevenue(), { projectedMonthlyCents: 0, currency: "USD", actualRevenue: false });
assert.equal(projectMonthlyRevenue({ "business-pass": 10, "appcare-basic": 20, directory: 30, executive: 5 }).projectedMonthlyCents, 483500);
for (const count of [-1, 1.5, "2", NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
  assert.throws(() => projectMonthlyRevenue({ directory: count }), RangeError);
}
console.log("Recurring revenue projection checks passed");
