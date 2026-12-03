import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateLogistics,workflows} from '../src/runtime/qglnResearch.mjs'
const d='a'.repeat(64)
const offers={maxDays:3,units:10,offers:[{id:'A',costCents:1000,days:2,capacity:20,reliability:99,documentsReviewed:true},{id:'B',costCents:500,days:4,capacity:20,reliability:99,documentsReviewed:true}]}
const cases=[
['carrierExchange',offers,r=>assert.equal(r.offers[0].id,'A')],
['freightRouter',offers,r=>assert.equal(r.candidate.id,'A')],
['cargoPassport',{shipment:'S',events:[{id:'E',location:'L',custodian:'C',evidenceDigest:d}]},r=>{assert.match(r.localDigest,/^[a-f0-9]{64}$/);assert.equal(r.custodyVerified,false)}],
['warehouseFederation',{units:10,warehouses:[{id:'W',available:8,documentsReviewed:true}]},r=>assert.equal(r.remaining,2)],
['inventoryMesh',{locations:[{id:'W',onHand:20}],reserved:5},r=>assert.equal(r.available,15)],
['hyperspeedSettlement',{events:[{id:'E',digest:d}]},r=>{assert.match(r.batchDigest,/^[a-f0-9]{64}$/);assert.equal(r.settled,false)}],
['deliveryProof',{shipment:'S',evidenceDigest:d,recipientReview:true},r=>assert.equal(r.deliveryVerified,false)],
['customsGuardian',{classification:true},r=>assert.equal(r.missing.length,4)],
['coldChain',{minC:2,maxC:8,samples:[4,9]},r=>assert.equal(r.holdRecommended,true)],
['predictiveLogistics',{expectedUnits:100,capacity:80,baseHours:10,delayHours:2},r=>assert.equal(r.capacityShortfall,20)],
['returnExchange',{condition:'repairable'},r=>assert.equal(r.candidate,'repair-review')],
['freightConsolidation',{capacity:10,shipments:[{id:'A',units:4,route:'R',temperatureClass:'ambient',hazardClass:'none',serviceWindow:'W'},{id:'B',units:6,route:'R',temperatureClass:'ambient',hazardClass:'none',serviceWindow:'W'}]},r=>assert.equal(r.groups.length,1)],
['carbonLedger',{distanceKm:100,massTonnes:2,factorKgPerTonneKm:0.1},r=>assert.equal(r.estimatedKgCO2e,20)],
['recallGuardian',{lot:'L',shipments:[{id:'S',lot:'L'},{id:'T',lot:'M'}]},r=>assert.deepEqual(r.affected,['S'])],
['autonomousDispatch',{units:10,drivers:[{id:'D',capacity:20,licenseReviewed:true,hoursReviewed:true,vehicleReviewed:true}]},r=>{assert.deepEqual(r.candidates,['D']);assert.equal(r.vehicleControl,false)}]
]
for(const [id,input,check] of cases)test(id,()=>{const r=evaluateLogistics(id,input);assert.equal(r.advisoryOnly,true);assert.equal(r.verified,false);assert.equal(r.executionAuthorized,false);check(r)})
test('coverage and invalid inputs',()=>{assert.equal(Object.keys(workflows).length,cases.length);assert.throws(()=>evaluateLogistics('constructor',{}));assert.throws(()=>evaluateLogistics('inventoryMesh',{locations:[{id:'A',onHand:1}],reserved:2}));assert.throws(()=>evaluateLogistics('hyperspeedSettlement',{events:[{id:'E',digest:d},{id:'E',digest:d}]}));assert.equal(evaluateLogistics('coldChain',{minC:2,maxC:8,samples:[]}).holdRecommended,true)})
