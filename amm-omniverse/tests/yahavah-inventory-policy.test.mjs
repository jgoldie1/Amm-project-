import test from 'node:test';
import assert from 'node:assert/strict';
import {assessFoodAllocation} from '../src/commerce/yahavahInventoryPolicy.mjs';
const lot={pool:'retail',availableUnits:10,useByMs:2000,supplierVerified:true,traceabilityVerified:true,storageVerified:true,labelVerified:true,foodSafetyVerified:true,recalled:false};
const request={pool:'retail',units:2};
test('valid lot only eligible for review',()=>{const r=assessFoodAllocation(lot,request,1000);assert.equal(r.eligibleForReview,true);assert.equal(r.paymentAuthorized,false)});
test('reject cross-pool allocation, recall, expiry and missing evidence',()=>{for(const patch of [{pool:'storehouse'},{recalled:true},{recalled:undefined},{useByMs:1000},{supplierVerified:false},{traceabilityVerified:false},{storageVerified:false},{labelVerified:false},{foodSafetyVerified:false}])assert.equal(assessFoodAllocation({...lot,...patch},request,1000).eligibleForReview,false)});
test('1000 allocation quantity cases',()=>{for(let units=1;units<=1000;units++)assert.equal(assessFoodAllocation(lot,{...request,units},1000).eligibleForReview,units<=10)});
test('reject malformed quantities and clock',()=>{for(const units of [0,-1,1.5,NaN,Infinity,'2'])assert.equal(assessFoodAllocation(lot,{...request,units},1000).eligibleForReview,false);assert.equal(assessFoodAllocation(lot,request,NaN).eligibleForReview,false)});
