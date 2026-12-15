import {planWork,assessExternalOpening} from '../lib/scout-employment-planner.mjs';
import test from 'node:test';
function runTests(){
 let n=0;const eq=(a,b)=>{if(a!==b)throw Error("assertion "+String(a)+" !== "+String(b));n++};
 const throws=f=>{let x=false;try{f()}catch{x=true}eq(x,true)};
 const o={orderId:"demo-order",employerId:"demo-business",services:["website","onboarding"],receivedCents:125000,taxCents:0,feeCents:4000,refundCents:0,scoutCompensationCents:12100,deliveryCostCents:15000,reserveCents:10000,employerBurdenCents:10000,reviewedWageFloorCents:2000,ownerConsent:true,scopeApproved:true,settlementReviewed:true,employerAuthorityReviewed:true,wageAndClassificationReviewed:true,payrollFundingReviewed:true,workplaceSafetyReviewed:true,settlementRef:"test-settlement",fundingRef:"test-funding"};
 const a=[{roleId:"website",hours:6,rateCents:2500},{roleId:"accessibility",hours:3,rateCents:2500}];
 const p=planWork(o,a);
 eq(p.remainingCents,73900);eq(p.proposedPayrollCents,22500);eq(p.unassignedCents,51400);eq(p.readyForEmployerReview,true);eq(p.openVacancies,0);eq(p.verifiedFundsCents,0);eq(p.publishAuthorized,false);eq(p.payoutAuthorized,false);
 eq(planWork({...o,settlementReviewed:false},a).readyForEmployerReview,false);eq(planWork({...o,fundingRef:""},a).readyForEmployerReview,false);eq(planWork({...o,receivedCents:52000},a).shortfallCents,21600);
 throws(()=>planWork(o,[...a,a[0]]));throws(()=>planWork(o,[{roleId:"tutor",hours:2,rateCents:3000}]));throws(()=>planWork(o,[{roleId:"website",hours:2,rateCents:2000}]));throws(()=>planWork({...o,feeCents:-1},a));throws(()=>planWork(o,[{roleId:"website",hours:1.5,rateCents:2500}]));
 const e={id:"listing-1",employerId:"demo-business",applyUrl:"https://example.org/careers",checkedAt:1000,expiresAt:1000000000,employerPermissionReviewed:true,sourceReviewed:true,openStatusReviewed:true,payTransparencyReviewed:true,noApplicantFeeReviewed:true};
 eq(assessExternalOpening(e,2000).readyForModeratorReview,true);eq(assessExternalOpening(e,2000).publicListing,false);eq(assessExternalOpening(e,700000000).readyForModeratorReview,false);eq(assessExternalOpening({...e,noApplicantFeeReviewed:false},2000).readyForModeratorReview,false);
 throws(()=>assessExternalOpening({...e,applyUrl:"javascript:alert(1)"},2000));throws(()=>assessExternalOpening({...e,checkedAt:3000},2000));throws(()=>assessExternalOpening({...e,applyUrl:"https://good.org@evil.org/"},2000));
 return n;
}
test('Scout work planning and external-opening review contracts',()=>{console.log(runTests()+' assertions passed')});
