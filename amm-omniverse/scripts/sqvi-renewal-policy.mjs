// First-party SQVI pricing policy. Pure calculations only; never charges customers.
export const PLANS = Object.freeze({
  basicMonthly: Object.freeze({ cents: 4900, months: 1 }),
  basicAnnual: Object.freeze({ cents: 49000, months: 12 }),
  plusMonthly: Object.freeze({ cents: 9900, months: 1 }),
  plusAnnual: Object.freeze({ cents: 99000, months: 12 }),
  proMonthly: Object.freeze({ cents: 14900, months: 1 }),
  proAnnual: Object.freeze({ cents: 149000, months: 12 })
});
function dateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError('Use ISO calendar date');
  const d = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0,10) !== value) throw new TypeError('Invalid date');
  return d;
}
export function freeUntil(goLive) {
  const d = dateOnly(goLive);
  const month = d.getUTCMonth();
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  if (d.getUTCMonth() !== month) d.setUTCDate(0);
  return d.toISOString().slice(0,10);
}
export function renewalQuote({goLive, today, plan, consent, alreadyIncluded=false, cancelled=false, eligible=true}) {
  dateOnly(today);
  const end = freeUntil(goLive);
  if (!Object.hasOwn(PLANS,plan)) throw new TypeError('Unknown plan');
  const offer = PLANS[plan];
  const daysRemaining = Math.ceil((dateOnly(end)-dateOnly(today))/86400000);
  const base = {freeUntil:end,plan,daysRemaining,quotedCents:offer.cents,termMonths:offer.months,chargeAuthorized:false};
  if (!eligible || today < goLive) return {...base,status:'not-enrolled'};
  if (cancelled) return {...base,status:'cancelled'};
  if (alreadyIncluded) return {...base,status:'included-elsewhere'};
  if (today < end) return {...base,status:'free-assurance'};
  if (!consent || consent.plan !== plan || consent.cents !== offer.cents || consent.termMonths !== offer.months || consent.accepted !== true) return {...base,status:'awaiting-consent'};
  const consentDate = dateOnly(consent.date);
  if (consentDate < dateOnly(goLive) || consentDate > dateOnly(today)) return {...base,status:'awaiting-consent'};
  return {...base,status:'eligible-for-billing-review'};
}
// No payment provider calls, persistent consent verification, or invoicing.
// Dates are UTC calendar dates; confirm contractual timezone before integration.
