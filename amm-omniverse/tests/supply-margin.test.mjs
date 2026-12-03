import test from 'node:test'
import assert from 'node:assert/strict'
import {marginScenario} from '../public/tryamm-supply-margin.mjs'
const base={units:100,sellableUnits:90,salePriceCents:2000,landedCostCents:100000,fulfillmentCents:100,feeBps:300,marginBps:2000}
test('includes unsold inventory cost, fees and fulfillment',()=>{const r=marginScenario(base);assert.equal(r.revenueCents,180000);assert.equal(r.totalCostCents,114400);assert.equal(r.contributionCents,65600);assert.equal(r.marginTargetMet,true);assert.equal(r.orderPlaced,false)})
test('minimum price satisfies contribution target',()=>{const r=marginScenario(base);assert.equal(marginScenario({...base,salePriceCents:r.minimumPriceCents}).marginTargetMet,true)})
test('rejects missing, negative, fractional, excessive and impossible inputs',()=>{for(const x of [{units:0},{sellableUnits:101},{feeBps:-1},{units:1.1},{landedCostCents:Infinity},{marginBps:9800},{salePriceCents:undefined}])assert.throws(()=>marginScenario({...base,...x}))})
