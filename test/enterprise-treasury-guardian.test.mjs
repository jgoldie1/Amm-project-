import test from 'node:test';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const {allocate,fundingPlan,scenario}=require('../lib/enterprise-treasury-guardian.cjs');
function run(){
 let n=0;const eq=(a,b)=>{if(a!==b)throw Error("assertion "+a+" != "+b);n++};const throws=f=>{let caught=false;try{f()}catch{caught=true}eq(caught,true)};
 const b={rewardReserveBps:2500,operationsBps:5000,growthBps:1500,contingencyBps:1000};
 for(let i=0;i<=200;i++){const r=allocate(i,b);eq(r.rewardReserveCents+r.operationsCents+r.growthCents+r.contingencyCents,i);eq(r.contingencyCents>=0,true)}
 throws(()=>allocate(100,{...b,operationsBps:9000}));throws(()=>allocate(100,{...b,growthBps:NaN}));throws(()=>allocate(-1,b));throws(()=>allocate(1.2,b));throws(()=>allocate(100,{...b,contingencyBps:0}));
 const x={entity:"tryamm",currency:"USD",unrestrictedCashCents:1000000,restrictedCashCents:10000000,obligations:[{id:"pay",kind:"wages",cents:300000},{id:"tax",kind:"payroll-tax",cents:30000},{id:"vendor",kind:"vendor",cents:100000}],reserveShortfallCents:100000,minimumRetainedCashCents:50000,newLaborCommitmentCents:100000,newEmployerCostCents:20000,communityContributionBps:500,snapshotRef:"demo-snapshot",cashReconciled:true,obligationsComplete:true,payrollReviewed:true,reservesReviewed:true,restrictionsReviewed:true,contractReviewed:true};
 const p=fundingPlan(x);eq(p.existingPayrollCents,330000);eq(p.availableBeforeNewWorkCents,420000);eq(p.remainingCashScenarioCents,300000);eq(p.communityContributionScenarioCents,15000);eq(p.retainedCashScenarioCents,285000);eq(p.readyForFinanceReview,true);eq(p.verifiedSpendableCents,0);eq(p.paymentAuthorized,false);eq(p.hiringAuthorized,false);eq(p.contributionAuthorized,false);
 const z=fundingPlan({...x,unrestrictedCashCents:500000});eq(z.shortfallCents,200000);eq(z.communityContributionScenarioCents,0);eq(z.readyForFinanceReview,false);
 eq(fundingPlan({...x,cashReconciled:false}).communityContributionScenarioCents,0);eq(fundingPlan({...x,snapshotRef:""}).readyForFinanceReview,false);eq(fundingPlan({...x,restrictedCashCents:0}).availableBeforeNewWorkCents,p.availableBeforeNewWorkCents);
 throws(()=>fundingPlan({...x,obligations:[...x.obligations,x.obligations[0]]}));throws(()=>fundingPlan({...x,currency:"EUR"}));throws(()=>fundingPlan({...x,entity:"foundation"}));throws(()=>fundingPlan({...x,newLaborCommitmentCents:-1}));throws(()=>fundingPlan({...x,communityContributionBps:10001}));
 const s=scenario([4,10,2,0,4],3000,4000);eq(s.grossCents,1039600);eq(s.laborCents,311880);eq(s.otherCostAndReserveCents,415840);eq(s.remainingCents,311880);eq(s.verifiedRevenueCents,0);eq(scenario([1,0,0,0,0],8000,8000).remainingCents,-75000);
 return n;
}
test('enterprise treasury planning and exact cent allocation',()=>console.log(run()+' assertions passed'));
