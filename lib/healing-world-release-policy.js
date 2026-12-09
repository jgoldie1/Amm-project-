"use strict";

// Pure release-policy evaluation; evidence must be supplied by a trusted server.
// Never expose this function as a client-controlled authorization endpoint.
const REQUIRED = Object.freeze([
  "checkout", "refund", "tenantIsolation", "secretReview", "backupRestore",
  "accessibility", "employerVerification", "humanReview", "privacy",
  "sponsorAccounting", "productionSmoke", "regression"
]);

function evaluateRelease(evidence, options = {}) {
  const missing = REQUIRED.filter(key =>
    !Object.hasOwn(evidence || {}, key) || evidence[key] !== true
  );
  if (options.youth === true && evidence?.youthSafeguarding !== true) {
    missing.push("youthSafeguarding");
  }
  if (options.donations === true && evidence?.charitableCompliance !== true) {
    missing.push("charitableCompliance");
  }
  return { ready: missing.length === 0, missing };
}

module.exports = { REQUIRED, evaluateRelease };
