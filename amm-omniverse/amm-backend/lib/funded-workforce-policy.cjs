'use strict'
// Planning only. Evidence must be resolved by trusted server services, not supplied by applicants.
const checks=['signedCustomerContract','fundsReserved','classificationReviewed','jurisdictionReviewed','payrollReady','insuranceReviewed','writtenTerms','accessibilityReviewed','supervisorAssigned']
function planFundedJob(input={}){
 const {hourlyCents,weeklyHours,weeks,overheadBps,availableBudgetCents,minimumHourlyCents}=input
 const ints=[hourlyCents,weeklyHours,weeks,overheadBps,availableBudgetCents,minimumHourlyCents]
 if(!ints.every(Number.isSafeInteger)||hourlyCents<=0||minimumHourlyCents<=0||hourlyCents<minimumHourlyCents||weeklyHours<1||weeklyHours>40||weeks<1||weeks>52||overheadBps<0||overheadBps>10000||availableBudgetCents<0)return {valid:false,status:'invalid-plan',activationAuthorized:false}
 const wages=hourlyCents*weeklyHours*weeks
 const cost=Math.ceil(wages*(10000+overheadBps)/10000)
 if(!Number.isSafeInteger(cost)||!Number.isSafeInteger(wages*(10000+overheadBps)))return {valid:false,status:'invalid-plan',activationAuthorized:false}
 return {valid:true,wagesCents:wages,totalCostCents:cost,shortfallCents:Math.max(0,cost-availableBudgetCents),status:availableBudgetCents>=cost?'funding-review':'unfunded',activationAuthorized:false}
}
function reviewFundedJob(plan,evidence={}){
 const missing=checks.filter(k=>evidence?.[k]!==true)
 return {missing,status:plan?.valid===true&&plan.status==='funding-review'&&!missing.length?'human-approval-required':'blocked',activationAuthorized:false,payoutAuthorized:false}
}
module.exports={planFundedJob,reviewFundedJob}
