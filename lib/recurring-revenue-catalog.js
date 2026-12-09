"use strict";

// Planning metadata only; not provider prices, entitlements or collected revenue.
const plans = Object.freeze([
  ["directory", 2900], ["appcare-basic", 4900], ["appcare-pro", 9900],
  ["business-pass", 14900], ["executive", 29900], ["enterprise", 49900]
].map(([id, monthlyCents]) => Object.freeze({ id, monthlyCents, currency: "USD" })));

function projectMonthlyRevenue(counts = {}) {
  let total = 0;
  for (const plan of plans) {
    const count = Object.hasOwn(counts, plan.id) ? counts[plan.id] : 0;
    if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Invalid subscription count");
    total += count * plan.monthlyCents;
    if (!Number.isSafeInteger(total)) throw new RangeError("Projection exceeds safe integer range");
  }
  return { projectedMonthlyCents: total, currency: "USD", actualRevenue: false };
}
module.exports = { plans, projectMonthlyRevenue };
