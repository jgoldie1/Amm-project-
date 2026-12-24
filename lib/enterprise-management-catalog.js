"use strict";

// Public product metadata only. Not an authorization or entitlement mechanism.
const departments = Object.freeze([
  "executive", "finance", "operations", "engineering", "security",
  "human-resources", "sales", "marketing", "legal", "procurement",
  "logistics", "customer-service", "sponsorship", "entertainment",
  "humanitarian"
]);
const kits = Object.freeze([
  { id: "owner", name: "Business Owner Kit", tools: ["business-plan", "budget", "dashboard", "launch-checklist"] },
  { id: "management", name: "Management Team Kit", tools: ["roles", "tasks", "sops", "meeting-agenda", "performance-review"] },
  { id: "finance", name: "Finance Kit", tools: ["cash-flow", "invoice", "expense-policy", "reconciliation"] },
  { id: "hr", name: "HR and Onboarding Kit", tools: ["job-description", "interview-guide", "onboarding", "training"] },
  { id: "sales", name: "Sales Kit", tools: ["lead-tracker", "proposal", "commission-policy", "customer-onboarding"] },
  { id: "security", name: "Security Kit", tools: ["access-review", "incident-plan", "backup-checklist", "vendor-review"] },
  { id: "sponsor", name: "Sponsorship Kit", tools: ["agreement-checklist", "deliverables", "impact-report", "fund-accounting"] }
].map(kit => Object.freeze({ ...kit, tools: Object.freeze(kit.tools) })));

module.exports = { departments, kits };
