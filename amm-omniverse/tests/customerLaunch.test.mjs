import test from 'node:test';
import assert from 'node:assert/strict';
import {quote,launchChecks,canAcceptPaidOrder} from '../src/production/customerLaunch.mjs';
test('package prices',()=>{assert.equal(quote('preview').amountCents,49900);assert.equal(quote('experience').amountCents,125000);assert.equal(quote('digitalTwin').amountCents,250000);assert.equal(quote('businessPass').recurring,true);});
test('complimentary quote',()=>assert.equal(quote('preview',{complimentary:true}).amountCents,0));
test('invalid package rejected',()=>assert.throws(()=>quote('toString')));
test('payment gate fails closed',()=>{assert.equal(canAcceptPaidOrder(),false);const e=Object.fromEntries(launchChecks.map(k=>[k,true]));assert.equal(canAcceptPaidOrder(e),true);delete e.paymentVerified;assert.equal(canAcceptPaidOrder(e),false);});
