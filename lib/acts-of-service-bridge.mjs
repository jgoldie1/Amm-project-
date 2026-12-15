// Acts of Service: draft-only, no identity, financial or real-world authorization.
export const categories=Object.freeze([{"id":"food","title":"Food and essential supplies","unit":"delivery","partnerRequired":true},{"id":"accessibility","title":"Accessibility support","unit":"support-session","partnerRequired":true},{"id":"education","title":"Tutoring and digital skills","unit":"session","partnerRequired":true},{"id":"elder","title":"Elder companionship","unit":"visit","partnerRequired":true},{"id":"neighborhood","title":"Neighborhood restoration","unit":"cleanup-session","partnerRequired":true},{"id":"business","title":"Small business mentoring","unit":"session","partnerRequired":false},{"id":"ministry","title":"Faith and fellowship service","unit":"session","partnerRequired":false},{"id":"disaster","title":"Disaster relief logistics","unit":"supply-handoff","partnerRequired":true}].map(Object.freeze));
function id(v){if(typeof v!=="string"||!/^[a-zA-Z0-9_-]{1,96}$/.test(v))throw Error("invalid reference");return v}
function integer(v,max){if(!Number.isSafeInteger(v)||v<0||v>max)throw Error("invalid amount");return v}
export function servicePlan(x,finance){
 if(!x||typeof x!=="object")throw Error("invalid service");
 const missionId=id(x.missionId),category=categories.find(c=>c.id===x.category);
 if(!category||!["volunteer","paid","simulation"].includes(x.lane))throw Error("invalid lane");
 const hours=integer(x.hours,80),workers=integer(x.workers,100),rate=integer(x.hourlyCents,1000000),cost=integer(x.materialCents,100000000),burden=integer(x.employerCostCents,100000000);
 if(!hours||!workers)throw Error("empty assignment");
 if(x.lane!=="paid"&&(rate||burden))throw Error("separate compensation lanes");
 if(x.lane==="simulation"&&cost)throw Error("simulation cannot spend");
 const labor=hours*workers*rate,total=labor+cost+burden,missing=[];
 if(x.lane!=="simulation"){
  for(const k of ["organizerReviewed","safetyReviewed","consentReviewed","accessibilityReviewed","insuranceReviewed","privacyReviewed"])if(x[k]!==true)missing.push(k);
  if(category.partnerRequired){if(!x.partnerRef)missing.push("partner-reference");else id(x.partnerRef);if(x.partnerReviewed!==true)missing.push("partner-review")}
  if(x.lane==="volunteer"){
   if(x.commercialProductiveWork!==false||x.displacesPaidWorker!==false||x.voluntaryReviewed!==true||x.eligibleVolunteerHostReviewed!==true)missing.push("volunteer-labor-review");
   if(x.volunteerHostType!=="eligible-nonprofit-or-public")missing.push("eligible-volunteer-host");
  }else{
   const floor=integer(x.reviewedWageFloorCents,1000000);
   if(!floor||rate<floor||x.payrollReviewed!==true||x.employerReviewed!==true||x.classificationReviewed!==true)missing.push("paid-work-review");
  }
  // Only a treasury preview, never trusted authorization or an actual reservation.
  if(total){
   if(!finance||finance.readyForFinanceReview!==true||!Number.isSafeInteger(finance.availableBeforeNewWorkCents)||finance.availableBeforeNewWorkCents<total)missing.push("treasury-review-or-shortfall");
   if(finance?.proposedLaborCents!==labor||finance?.proposedEmployerCostCents!==cost+burden)missing.push("treasury-scope-mismatch");
  }
 }
 return {missionId,category:category.id,unit:category.unit,lane:x.lane,hours,workers,proposedHumanPayCents:labor,proposedTotalCents:total,missing,readyForReview:missing.length===0,status:"draft",publicListing:false,paymentAuthorized:false,hiringAuthorized:false,realServiceAuthorized:false,verifiedImpactUnits:0};
}
export function summarizeService(records){
 if(!Array.isArray(records)||records.length>1000)throw Error("invalid records");
 const seen=new Set(),evidence=new Set(),counts={volunteer:{},paid:{},simulation:{}};
 let pending=0;
 for(const r of records){
  const recordId=id(r?.recordId),evidenceRef=id(r.evidenceRef);if(seen.has(recordId)||evidence.has(evidenceRef))throw Error("duplicate outcome");seen.add(recordId);evidence.add(evidenceRef);
  const category=categories.find(c=>c.id===r.category);if(!category||!Object.hasOwn(counts,r.lane))throw Error("invalid outcome");
  if(Object.keys(r).some(k=>!["recordId","evidenceRef","category","lane","units"].includes(k)))throw Error("unexpected outcome field");
  const units=integer(r.units,10000),key=category.id;
  counts[r.lane][key]=(counts[r.lane][key]||0)+units;
  pending++;
 }
 return {reportedDraftUnitsByLane:counts,pendingReviewRecords:pending,verifiedRealImpactUnits:0,verifiedBeneficiaries:0,rewardsIssued:0};
}
