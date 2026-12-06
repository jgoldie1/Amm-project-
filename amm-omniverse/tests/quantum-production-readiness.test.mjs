import test from 'node:test'
import assert from 'node:assert/strict'
import {compileRealityManifest} from '../api/_lib/quantum-reality-compiler.js'
import {prepareUnifiedProduction} from '../api/_lib/quantum-unified-production.js'
import {inspectProductionReadiness,PRODUCTION_GATES} from '../api/_lib/quantum-production-readiness.js'
const tenantId='studio',h='a'.repeat(64),options={tenantId,nowMs:500}
function fixture(){
 const production={tenantId,productionId:'film',canonDigest:h,assets:[{tenantId,assetId:'hero',kind:'character',contentDigest:h,rightsEvidenceDigest:h,allowedTargets:['movie']}],outputs:[{target:'movie',adapterId:'movie',adapterRevision:h,assetIds:['hero']}]}
 const productionInput={production,order:{tenantId,orderId:'order',clientId:'client',services:['feature-film'],deliverables:[{deliveryId:'one',target:'movie',profile:'mp4-hd',territory:'US',language:'en',localization:'original'}]},rights:{tenantId,clientId:'client',productionId:'film',manifestDigest:compileRealityManifest(production,{tenantId}).manifestDigest,evidenceDigest:h,expiresMs:1000,territories:['US'],languages:['en'],targets:['movie']}}
 const productionDigest=prepareUnifiedProduction(productionInput,options).productionDigest
 return {productionInput,budget:{tenantId,productionDigest,currency:'USD',maxCostMinor:1000,spentMinor:100,reservedMinor:100,maxConcurrent:2},jobs:[{tenantId,productionDigest,jobId:'job',status:'queued',estimatedCostMinor:200,attempts:0,maxAttempts:3}],evidence:PRODUCTION_GATES.map(gate=>({tenantId,productionDigest,gate,status:'pass',evidenceDigest:h,observedMs:100,expiresMs:900}))}
}
test('fresh scoped readiness never authorizes execution or release',()=>{const r=inspectProductionReadiness(fixture(),options);assert.equal(r.projectedCostMinor,400);assert.equal(r.eligibleForIndependentReview,true);assert.equal(r.executionAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.equal(r.requiresAtomicBudgetReservation,true)})
test('budget, stale evidence, failed evidence and exhausted retries fail safely',()=>{const f=fixture();f.budget.maxCostMinor=399;f.evidence[0].expiresMs=500;f.evidence[1].status='fail';const r=inspectProductionReadiness(f,options);assert.ok(r.blockers.includes('budget-exceeded'));assert.ok(r.blockers.includes('missing-fresh-rights'));assert.ok(r.blockers.includes('missing-fresh-license-inventory'));assert.equal(r.eligibleForIndependentReview,false);f.jobs[0].attempts=3;assert.throws(()=>inspectProductionReadiness(f,options),TypeError)})
test('reject foreign evidence, duplicate gates and changed production scope',()=>{for(const mutate of [f=>f.evidence[0].tenantId='other',f=>f.evidence.push(f.evidence[0]),f=>f.budget.productionDigest='b'.repeat(64),f=>f.jobs.push(f.jobs[0])]){const f=fixture();mutate(f);assert.throws(()=>inspectProductionReadiness(f,options),TypeError)}})
