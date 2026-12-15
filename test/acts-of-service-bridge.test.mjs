import test from 'node:test';import assert from 'node:assert/strict';import {servicePlan,summarizeService} from '../lib/acts-of-service-bridge.mjs';import treasury from '../lib/enterprise-treasury-guardian.cjs';
function tests(){
 let n=0;const eq=(a,b)=>{if(a!==b)throw Error("assertion "+a+" != "+b);n++};const fail=f=>{let caught=false;try{f()}catch{caught=true}eq(caught,true)};
 const x={missionId:"service-1",category:"food",lane:"paid",hours:4,workers:2,hourlyCents:2500,materialCents:3000,employerCostCents:4000,organizerReviewed:true,safetyReviewed:true,consentReviewed:true,accessibilityReviewed:true,insuranceReviewed:true,privacyReviewed:true,partnerRef:"partner-demo",partnerReviewed:true,reviewedWageFloorCents:2000,payrollReviewed:true,employerReviewed:true,classificationReviewed:true};
 const f={readyForFinanceReview:true,availableBeforeNewWorkCents:30000,proposedLaborCents:20000,proposedEmployerCostCents:7000};
 const p=servicePlan(x,f);
 eq(p.proposedHumanPayCents,20000);eq(p.proposedTotalCents,27000);eq(p.readyForReview,true);eq(p.hiringAuthorized,false);eq(p.paymentAuthorized,false);eq(p.realServiceAuthorized,false);eq(p.verifiedImpactUnits,0);
 eq(servicePlan(x,{...f,availableBeforeNewWorkCents:26000}).readyForReview,false);eq(servicePlan(x,{...f,proposedLaborCents:0}).readyForReview,false);eq(servicePlan(x,null).readyForReview,false);
 eq(servicePlan({...x,partnerReviewed:false},f).readyForReview,false);eq(servicePlan({...x,consentReviewed:false},f).readyForReview,false);eq(servicePlan({...x,reviewedWageFloorCents:3000},f).readyForReview,false);
 const v={...x,lane:"volunteer",hourlyCents:0,materialCents:0,employerCostCents:0,commercialProductiveWork:false,displacesPaidWorker:false,voluntaryReviewed:true,eligibleVolunteerHostReviewed:true,volunteerHostType:"eligible-nonprofit-or-public"};
 eq(servicePlan(v,null).readyForReview,true);eq(servicePlan({...v,commercialProductiveWork:true},null).readyForReview,false);eq(servicePlan({...v,displacesPaidWorker:true},null).readyForReview,false);eq(servicePlan({...v,volunteerHostType:"commercial"},null).readyForReview,false);
 fail(()=>servicePlan({...v,hourlyCents:10},null));fail(()=>servicePlan({...x,lane:"simulation"},null));
 const sim={...v,lane:"simulation"};eq(servicePlan(sim,null).readyForReview,true);eq(servicePlan(sim,null).realServiceAuthorized,false);
 const r={recordId:"r1",evidenceRef:"e1",category:"food",lane:"simulation",units:3};
 const s=summarizeService([r,{...r,recordId:"r2",evidenceRef:"e2",lane:"paid",units:2}]);eq(s.reportedDraftUnitsByLane.simulation.food,3);eq(s.reportedDraftUnitsByLane.paid.food,2);eq(s.verifiedRealImpactUnits,0);eq(s.verifiedBeneficiaries,0);eq(s.rewardsIssued,0);
 fail(()=>summarizeService([r,r]));fail(()=>summarizeService([r,{...r,recordId:"r2"}]));fail(()=>summarizeService([{...r,recipientName:"sample"}]));fail(()=>summarizeService([{...r,units:-1}]));fail(()=>servicePlan({...x,hours:1.5},f));
 return n;
}
test('Acts of Service lane and impact contracts',()=>console.log(tests()+' assertions passed'));
test('treasury integration is advisory and restricted funds excluded',()=>{const f=treasury.fundingPlan({entity:'tryamm',currency:'USD',unrestrictedCashCents:100000,restrictedCashCents:500000,obligations:[],reserveShortfallCents:10000,minimumRetainedCashCents:10000,newLaborCommitmentCents:20000,newEmployerCostCents:7000,communityContributionBps:0,cashReconciled:true,obligationsComplete:true,payrollReviewed:true,reservesReviewed:true,restrictionsReviewed:true,contractReviewed:true,snapshotRef:'demo'});const p=servicePlan({missionId:'pilot',category:'food',lane:'paid',hours:4,workers:2,hourlyCents:2500,materialCents:3000,employerCostCents:4000},f);assert.equal(p.proposedTotalCents,27000);assert.equal(p.realServiceAuthorized,false);assert.equal(p.readyForReview,false);assert.equal(f.verifiedSpendableCents,0)});
