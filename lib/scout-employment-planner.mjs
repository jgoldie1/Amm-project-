// Scout referral-to-paid-work planning. Untrusted inputs; no hiring, publication or payout authority.
export const roles=Object.freeze([{"id":"scout","title":"Community Business Scout","lane":"sales_opt_in","rate":2200,"service":"onboarding"},{"id":"website","title":"Website Production Assistant","lane":"technical_support","rate":2500,"service":"website"},{"id":"accessibility","title":"Accessibility QA Tester","lane":"technical_support","rate":2500,"service":"website"},{"id":"reels","title":"Short-form Video Editor","lane":"marketplace_ops","rate":2500,"service":"media"},{"id":"ad-ops","title":"Holo Ads Campaign Assistant","lane":"marketplace_ops","rate":2400,"service":"advertising"},{"id":"support","title":"Customer Support Assistant","lane":"customer_support","rate":2200,"service":"onboarding"},{"id":"world-qa","title":"StreetVerse Gameplay Tester","lane":"technical_support","rate":2500,"service":"game"},{"id":"production","title":"Holo Drama Production Assistant","lane":"marketplace_ops","rate":2500,"service":"media"},{"id":"partner","title":"Community Partnership Coordinator","lane":"community_navigation","rate":2500,"service":"community"},{"id":"tutor","title":"Digital Skills Instructor","lane":"education_tutoring","rate":3000,"service":"training"},{"id":"radio-host","title":"Radio / Podcast Host","lane":"marketplace_ops","rate":3500,"service":"broadcast"},{"id":"radio-producer","title":"Broadcast Producer","lane":"marketplace_ops","rate":3000,"service":"broadcast"},{"id":"radio-engineer","title":"Audio / Video Engineer","lane":"technical_support","rate":3000,"service":"broadcast"},{"id":"debate-moderator","title":"Debate Moderator","lane":"moderation","rate":3000,"service":"broadcast"},{"id":"radio-research","title":"Editorial Researcher / Fact Checker","lane":"marketplace_ops","rate":3000,"service":"broadcast"},{"id":"radio-caption","title":"Caption / Transcript Editor","lane":"marketplace_ops","rate":2500,"service":"broadcast"},{"id":"radio-ad-sales","title":"Advertising Account Assistant","lane":"sales_opt_in","rate":2400,"service":"broadcast"},{"id":"radio-guest","title":"Guest Booking Coordinator","lane":"marketplace_ops","rate":2500,"service":"broadcast"}].map(Object.freeze));
function cents(v){if(!Number.isSafeInteger(v)||v<0||v>1000000000)throw Error("invalid cents");return v}
function ident(v){if(typeof v!=="string"||!/^[A-Za-z0-9_-]{1,96}$/.test(v))throw Error("invalid reference");return v}
export function planWork(order,assignments){
 if(!order||typeof order!=="object"||!Array.isArray(assignments)||assignments.length>20)throw Error("invalid plan");
 const orderId=ident(order.orderId),employerId=ident(order.employerId),floor=cents(order.reviewedWageFloorCents);
 const services=order.services;
 if(!Array.isArray(services)||services.length>10||services.some(s=>!roles.some(r=>r.service===s)))throw Error("invalid scope");
 const gross=cents(order.receivedCents),deductions=["taxCents","feeCents","refundCents","scoutCompensationCents","deliveryCostCents","reserveCents","employerBurdenCents"].reduce((n,k)=>n+cents(order[k]),0);
 if(deductions>gross)throw Error("deductions exceed receipts");
 const remaining=gross-deductions,seen=new Set();let payroll=0;
 const drafts=assignments.map(a=>{
  const role=roles.find(r=>r.id===a?.roleId);
  if(!role||!services.includes(role.service)||seen.has(role.id))throw Error("role unavailable or duplicated");
  seen.add(role.id);
  if(!Number.isInteger(a.hours)||a.hours<1||a.hours>80)throw Error("invalid hours");
  const rate=cents(a.rateCents);if(rate<role.rate||rate<floor)throw Error("below draft pay floor");
  const pay=rate*a.hours;payroll+=pay;
  return {id:orderId+"-"+role.id,title:role.title,lane:role.lane,hours:a.hours,hourlyCents:rate,grossPayCents:pay,currency:"USD",status:"draft",classification:"requires-employer-review",accessibilityReviewRequired:true,publicListing:false};
 });
 const missing=["ownerConsent","scopeApproved","settlementReviewed","employerAuthorityReviewed","wageAndClassificationReviewed","payrollFundingReviewed","workplaceSafetyReviewed"].filter(k=>order[k]!==true);
 if(!order.settlementRef||!order.fundingRef)missing.push("settlement-and-funding-reference");else{ident(order.settlementRef);ident(order.fundingRef)}
 if(!floor)missing.push("applicable-wage-floor");
 if(!drafts.length)missing.push("assignment");
 if(payroll>remaining)missing.push("payroll-shortfall");
 return {orderId,employerId,receivedCents:gross,remainingCents:remaining,proposedPayrollCents:payroll,shortfallCents:Math.max(0,payroll-remaining),unassignedCents:Math.max(0,remaining-payroll),drafts,missing,readyForEmployerReview:missing.length===0,verifiedFundsCents:0,openVacancies:0,payoutAuthorized:false,publishAuthorized:false,source:"scout-planning-only"};
}
export function assessExternalOpening(record,now){
 if(!record||typeof record!=="object"||!Number.isSafeInteger(now)||now<0)throw Error("invalid opening");
 const id=ident(record.id),employerId=ident(record.employerId);
 // Conservative syntax filter only. No URL resolution, fetching or trust assertion.
 const url=record.applyUrl;
 if(typeof url!=="string"||url.length>2048||!/^\x68ttps:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?:\/[^\s\\]*)?$/i.test(url)||/[\x00-\x1f\x7f]/.test(url))throw Error("invalid application url");
 if(!Number.isSafeInteger(record.checkedAt)||record.checkedAt>now||record.checkedAt<0)throw Error("invalid check time");
 if(!Number.isSafeInteger(record.expiresAt)||record.expiresAt<=record.checkedAt)throw Error("invalid expiry");
 const missing=["employerPermissionReviewed","sourceReviewed","openStatusReviewed","payTransparencyReviewed","noApplicantFeeReviewed"].filter(k=>record[k]!==true);
 if(now-record.checkedAt>7*86400000||now>=record.expiresAt)missing.push("freshness");
 return {id,employerId,applyUrl:url,missing,readyForModeratorReview:missing.length===0,status:"draft",publicListing:false,employmentVerified:false};
}
