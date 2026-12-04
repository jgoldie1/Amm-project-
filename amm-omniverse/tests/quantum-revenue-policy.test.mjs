import test from 'node:test';
import assert from 'node:assert/strict';
import {assessCommercialReadiness,quoteEconomics} from '../src/commerce/quantumRevenuePolicy.mjs';
test('each missing gate prevents review',()=>{const keys=assessCommercialReadiness({}).missing;const all=Object.fromEntries(keys.map(k=>[k,true]));assert.equal(assessCommercialReadiness(all).eligibleForReview,true);for(const k of keys){assert.equal(assessCommercialReadiness({...all,[k]:false}).eligibleForReview,false)}assert.equal(assessCommercialReadiness(all).chargeAuthorized,false)});
test('1000 exact cent margin scenarios',()=>{for(let i=1;i<=1000;i++){assert.equal(quoteEconomics({priceCents:i*100,costCents:i*80}).meetsMargin,true);assert.equal(quoteEconomics({priceCents:i*100,costCents:i*80+1}).meetsMargin,false)}});
test('invalid economics rejected',()=>{for(const priceCents of [0,-1,NaN,Infinity,1.5,'100'])assert.throws(()=>quoteEconomics({priceCents,costCents:0}));assert.equal(quoteEconomics({priceCents:100,costCents:200}).meetsMargin,false)});
