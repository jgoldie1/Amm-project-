import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewMusicDistribution} from '../src/runtime/QuantumMusicDistributionSplit.mjs';
test('70/30 split reconciles exactly after agreed deductions',()=>{
 const r=reviewMusicDistribution({grossMinor:1000000,deductionsMinor:30000,currency:'USD'});
 assert.equal(r.artistMinor,679000);assert.equal(r.labelMinor,291000);
 assert.equal(r.artistMinor+r.labelMinor,r.distributableMinor);
 assert.equal(r.payoutAuthorized,false);assert.equal(r.status,'review-only');
});
test('rounding, zero and maximum safe integer reconcile',()=>{
 for(const grossMinor of [0,1,2,3,99,101,Number.MAX_SAFE_INTEGER]){
 const r=reviewMusicDistribution({grossMinor,currency:'USD'});
 assert.equal(r.artistMinor+r.labelMinor,grossMinor);
 assert.equal(BigInt(r.artistMinor),BigInt(grossMinor)*70n/100n);
 }
});
test('invalid values fail closed',()=>{
 for(const patch of [{grossMinor:-1},{grossMinor:1.5},{grossMinor:Infinity},{grossMinor:Number.MAX_SAFE_INTEGER+1},{deductionsMinor:101},{deductionsMinor:-1},{currency:'usd'},{currency:''}]){
 assert.throws(()=>reviewMusicDistribution({grossMinor:100,currency:'USD',...patch}));
 }
});
