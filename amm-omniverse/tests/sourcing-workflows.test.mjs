import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateWorkflow,workflows} from '../public/tryamm-sourcing-workflows.mjs'
const cases=[
['ipShield',{nda:true,nnn:true,ownership:true,recipientApproval:true},r=>{assert.deepEqual(r.missing,[]);assert.equal(r.disclosureAuthorized,false)}],
['supplierPassport',{supplier:'A',identity:true,insurance:true,compliance:true,capacity:true},r=>assert.equal(r.qualified,false)],
['sampleExchange',{sample:'S',quantity:5,unitCostCents:2000},r=>assert.equal(r.estimatedCostCents,10000)],
['toolingVault',{tooling:'T',owner:'O',ownershipEvidence:true,custodyEvidence:true,returnTerms:true},r=>assert.equal(r.titleVerified,false)],
['privateLabel',{brand:'B',units:100,evidence:{}},r=>{assert.ok(r.missing.length>0);assert.equal(r.productionAuthorized,false)}],
['supplierAuction',{units:100,maxUnitCents:1200,bids:[{id:'A',unitCents:900,moq:100,leadDays:14,documentsReviewed:true},{id:'B',unitCents:800,moq:500,leadDays:10,documentsReviewed:true}]},r=>{assert.equal(r.bids[0].id,'A');assert.equal(r.bids[1].eligibleForReview,false);assert.equal(r.awardAuthorized,false)}],
['qualityGuardian',{inspected:100,defects:2,maxDefectPercent:3},r=>{assert.equal(r.defectPercent,2);assert.equal(r.withinModeledLimit,true);assert.equal(r.releaseAuthorized,false)}],
['tariffOracle',{customsValueCents:100000,assumedRatePercent:10},r=>{assert.equal(r.estimatedDutyCents,10000);assert.equal(r.rateVerified,false);assert.equal(r.monitoringActive,false)}],
['purchasingAlliance',{moq:100,requests:[{id:'A',units:40},{id:'B',units:60}]},r=>{assert.equal(r.units,100);assert.equal(r.thresholdMet,true);assert.equal(r.fundsCaptured,false)}],
['supplyTwin',{units:100,sellableUnits:90,salePriceCents:2000,landedCostCents:100000,fulfillmentCents:100,feeBps:300,marginBps:2000},r=>assert.equal(r.contributionCents,65600)],
['antiCounterfeit',{product:'P',lot:'L',digest:'a'.repeat(64)},r=>{assert.equal(r.digestFormatValid,true);assert.equal(r.authenticityVerified,false)}],
['reorderAI',{dailySales:10,leadDays:7,safetyUnits:20,onHand:40,incoming:10},r=>{assert.equal(r.reorderPoint,90);assert.equal(r.recommendedUnits,40);assert.equal(r.orderPlaced,false)}]
]
for(const [id,input,check] of cases)test(id+' calculation and authority boundary',()=>{const r=evaluateWorkflow(id,input);assert.equal(r.advisoryOnly,true);assert.equal(r.verified,false);assert.equal(r.executionAuthorized,false);check(r)})
test('all twelve modules covered',()=>assert.equal(Object.keys(workflows).length,cases.length))
test('reject malformed quantities, duplicates and unknown workflow',()=>{assert.throws(()=>evaluateWorkflow('constructor',{}));assert.throws(()=>evaluateWorkflow('sampleExchange',{sample:'S',quantity:-1,unitCostCents:2}));assert.throws(()=>evaluateWorkflow('qualityGuardian',{inspected:10,defects:11,maxDefectPercent:3}));assert.throws(()=>evaluateWorkflow('purchasingAlliance',{moq:100,requests:[{id:'A',units:40},{id:'A',units:60}]}));assert.throws(()=>evaluateWorkflow('reorderAI',{dailySales:Infinity,leadDays:7,safetyUnits:20,onHand:40,incoming:10}))})
