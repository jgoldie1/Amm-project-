const test=require('node:test')
const assert=require('node:assert/strict')
const {planFundedJob,reviewFundedJob}=require('../amm-backend/lib/funded-workforce-policy.cjs')
const base={hourlyCents:2000,weeklyHours:40,weeks:4,overheadBps:2500,availableBudgetCents:400000,minimumHourlyCents:1800}
test('four weeks of wages and overhead require $4000',()=>{const p=planFundedJob(base);assert.equal(p.wagesCents,320000);assert.equal(p.totalCostCents,400000);assert.equal(p.status,'funding-review');assert.equal(p.activationAuthorized,false)})
test('underfunded jobs cannot pass review',()=>{const p=planFundedJob({...base,availableBudgetCents:399999});assert.equal(p.shortfallCents,1);assert.equal(reviewFundedJob(p).status,'blocked')})
test('invalid pay or hours rejected',()=>{for(const patch of [{hourlyCents:1799},{weeklyHours:41},{weeklyHours:-1},{hourlyCents:NaN},{availableBudgetCents:-1},{weeks:0}])assert.equal(planFundedJob({...base,...patch}).valid,false)})
test('claimed evidence never authorizes payment or activation',()=>{const p=planFundedJob(base);const missing=reviewFundedJob(p).missing;assert.equal(missing.length,9);const r=reviewFundedJob(p,Object.fromEntries(missing.map(k=>[k,true])));assert.equal(r.status,'human-approval-required');assert.equal(r.activationAuthorized,false);assert.equal(r.payoutAuthorized,false)})
