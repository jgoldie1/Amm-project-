import test from 'node:test';import assert from 'node:assert/strict';import {planBroadcast,budgetOrder,residualPreview} from '../lib/radio-commercial-workflow.mjs';import {planWork} from '../lib/scout-employment-planner.mjs';import {planMedia} from '../lib/middleverse-radio-guardian.mjs';
function testPlanner(){
 let n=0;const eq=(a,b)=>{if(a!==b)throw Error("assertion "+a+" != "+b);n++};const throws=f=>{let caught=false;try{f()}catch{caught=true}eq(caught,true)};
 const x={programId:"community-debate",productId:"debate-sponsor",medium:"audio",placement:"studio",spots:4,programMinutes:30,orderId:"demo-order",employerId:"demo-employer",assetId:"demo-creative"};
 const c={sponsorIdentityReviewed:true,writtenTermsReviewed:true,rightsReviewed:true,moderationReviewed:true,disclosureReviewed:true,editorialIndependenceReviewed:true,speakerConsentReviewed:true,stationCapacityReviewed:true,neutralModeratorReviewed:true,sponsorControlsEditorial:false,politicalCampaignAdvertising:false,guaranteedAudienceClaims:false};
 const p=planBroadcast(x,c);
 eq(p.quote.priceCents,125000);eq(p.quote.spots,4);eq(p.readyForHumanReview,true);eq(p.quote.guaranteedImpressions,null);
 eq(p.checkoutAuthorized,false);eq(p.broadcastAuthorized,false);eq(p.hiringAuthorized,false);eq(p.billingAuthorized,false);
 eq(planBroadcast(x,{...c,sponsorControlsEditorial:true}).readyForHumanReview,false);
 eq(planBroadcast(x,{...c,politicalCampaignAdvertising:true}).readyForHumanReview,false);
 eq(planBroadcast(x,{...c,neutralModeratorReviewed:false}).readyForHumanReview,false);
 eq(planBroadcast(x,{...c,speakerConsentReviewed:false}).readyForHumanReview,false);
 eq(planBroadcast(x,{...c,guaranteedAudienceClaims:true}).readyForHumanReview,false);
 throws(()=>planBroadcast({...x,productId:"show-sponsor"},c));throws(()=>planBroadcast({...x,spots:5},c));throws(()=>planBroadcast({...x,medium:"video",placement:"vehicle"},c));throws(()=>planBroadcast({...x,programMinutes:0},c));throws(()=>planBroadcast({...x,programMinutes:15},c));
 const s={receivedCents:125000,taxCents:0,feeCents:5000,refundCents:0,scoutCompensationCents:12000,deliveryCostCents:7500,reserveCents:12500,employerBurdenCents:9000,reviewedWageFloorCents:2000,scopeApproved:true};
 const o=budgetOrder(p,s);eq(o.services[0],"broadcast");eq(o.receivedCents,125000);eq(o.scopeApproved,true);
 eq(budgetOrder(planBroadcast(x,{...c,neutralModeratorReviewed:false}),s).scopeApproved,false);
 throws(()=>budgetOrder(p,{...s,receivedCents:130000}));throws(()=>budgetOrder(p,{...s,feeCents:-1}));throws(()=>budgetOrder(p,{...s,feeCents:125000}));throws(()=>budgetOrder({...p,quote:{...p.quote,priceCents:999999}},s));
 eq(planBroadcast({...x,programId:"streetverse-forum"},c).media.stationId,"streetverse-radio");
 const a=residualPreview(79000,36500);eq(a.netCents,42500);eq(a.operationsCents+a.rewardReserveCents+a.growthCents+a.contingencyCents,a.netCents);eq(a.payoutAuthorized,false);eq(a.settled,false);
 throws(()=>residualPreview(100,101));throws(()=>residualPreview(NaN,0));
 for(let i=0;i<101;i++){const r=residualPreview(i,0);eq(r.operationsCents+r.rewardReserveCents+r.growthCents+r.contingencyCents,i)}
 return n;
}
test('radio commercial planner and exact-cent cases',()=>{console.log(testPlanner()+' assertions passed')});
test('draft sponsorship funds a proposed human team, not a hire',()=>{const x={programId:'community-debate',productId:'debate-sponsor',medium:'audio',placement:'studio',spots:4,programMinutes:30,orderId:'demo',employerId:'demo-employer',assetId:'creative'};const p=planBroadcast(x,{});const o=budgetOrder(p,{receivedCents:125000,taxCents:0,feeCents:5000,refundCents:0,scoutCompensationCents:12000,deliveryCostCents:7500,reserveCents:12500,employerBurdenCents:9000,reviewedWageFloorCents:2000});const w=planWork(o,[{roleId:'radio-host',hours:3,rateCents:3500},{roleId:'radio-producer',hours:3,rateCents:3000},{roleId:'radio-engineer',hours:2,rateCents:3000},{roleId:'debate-moderator',hours:2,rateCents:3000},{roleId:'radio-caption',hours:2,rateCents:2500}]);assert.equal(w.proposedPayrollCents,36500);assert.equal(w.unassignedCents,42500);assert.equal(w.openVacancies,0);assert.equal(w.readyForEmployerReview,false);assert.equal(planMedia(p.media,{},Date.now()).streamAuthorized,false);assert.equal(residualPreview(w.remainingCents,w.proposedPayrollCents).netCents,w.unassignedCents);});
