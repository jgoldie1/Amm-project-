import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewStewardshipBudget} from '../src/runtime/QuantumStewardshipBudget.ts'
import {createMoneyLedgerEvents} from '../src/commerce/transactionOrchestrator.ts'
const budget={companyRevenueMinor:100000,operatingCostMinor:40000,taxAndRefundReserveMinor:20000,communityBudgetMinor:10000}
test('community budget follows obligations and never authorizes a transfer',()=>{
 const r=reviewStewardshipBudget(budget);assert.equal(r.availableMinor,40000);assert.equal(r.remainingMinor,30000);assert.equal(r.affordable,true)
 for(const k of ['sourceVerified','profitCertified','transferAuthorized','donationAuthorized','creatorSplitChanged'])assert.equal(r[k],false)
})
test('insufficient funds and invalid inputs fail closed',()=>{
 assert.equal(reviewStewardshipBudget({...budget,communityBudgetMinor:50000}).affordable,false)
 assert.equal(reviewStewardshipBudget({...budget,operatingCostMinor:110000,communityBudgetMinor:0}).affordable,false)
 for(const n of [-1,.5,NaN,Infinity,100000000001])assert.throws(()=>reviewStewardshipBudget({...budget,communityBudgetMinor:n}))
})
const order={id:'demo',merchantId:'merchant',sku:'sku',quantity:1,totalMinor:10000,currency:'USD',state:'FULFILLED',creatorId:'creator'}
test('ledger rejects negative or fractional allocations even when sums reconcile',()=>{
 assert.throws(()=>createMoneyLedgerEvents(order,{merchantMinor:-1,tryammMinor:10001},'demo'))
 assert.throws(()=>createMoneyLedgerEvents(order,{merchantMinor:.5,tryammMinor:9999.5},'demo'))
 assert.throws(()=>createMoneyLedgerEvents({...order,totalMinor:Number.MAX_SAFE_INTEGER},{merchantMinor:Number.MAX_SAFE_INTEGER,tryammMinor:1},'demo'))
 assert.throws(()=>createMoneyLedgerEvents({...order,currency:'EUR'},{merchantMinor:7000,tryammMinor:3000},'demo'))
 const rows=createMoneyLedgerEvents(order,{merchantMinor:0,creatorMinor:7000,tryammMinor:3000},'demo')
 assert.equal(rows.reduce((n,r)=>n+r.amountMinor,0),10000)
 assert.equal(rows.find(r=>r.class==='CREATOR_COMMISSION').amountMinor,7000)
})
