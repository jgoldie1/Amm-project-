import test from 'node:test';
import assert from 'node:assert/strict';
import {gates,assessWeb3,stablecoinEstimate} from '../public/numerica-web3-readiness.mjs';
import {REQUIRED_MARKET_REVIEW} from '../public/numerica-globalization.mjs';
const q={usdCents:49900,usdPerTokenNumerator:1,usdPerTokenDenominator:1,decimals:6,observedAt:'2026-12-13T12:00:00.000Z',expiresAt:'2026-12-13T12:10:00.000Z',now:'2026-12-13T12:05:00.000Z',source:'synthetic'};
test('missing review blocks all routes',()=>{for(const method of ['stablecoin-checkout','wallet-ownership-proof','bank-card','mobile-money'])assert.equal(assessWeb3({market:'US',method}).status,'blocked')});
test('even complete self-reported evidence grants no payment or custody authority',()=>{
 const r=assessWeb3({market:'US',method:'stablecoin-checkout',evidence:Object.fromEntries(gates.map(k=>[k,true])),marketEvidence:Object.fromEntries(REQUIRED_MARKET_REVIEW.map(k=>[k,true]))});
 assert.equal(r.status,'eligible-for-human-review');for(const key of ['verified','paymentEnabled','custodyEnabled','transferAuthorized','tokenIssuanceAuthorized'])assert.equal(r[key],false);
});
test('unsupported markets and methods rejected',()=>{assert.throws(()=>assessWeb3({market:'ZZ',method:'stablecoin-checkout'}));assert.throws(()=>assessWeb3({market:'US',method:'unknown'}))});
test('stablecoin quote uses exact base units and conservative rounding',()=>{
 assert.equal(stablecoinEstimate(q).baseUnits,'499000000');
 assert.equal(stablecoinEstimate({...q,usdPerTokenNumerator:98,usdPerTokenDenominator:100}).baseUnits,'509183674');
 assert.equal(stablecoinEstimate({...q,usdCents:1,decimals:0}).baseUnits,'1');
 assert.equal(stablecoinEstimate(q).checkoutAuthorized,false);
});
test('stale or future quotes and invalid inputs rejected',()=>{
 for(const change of [{now:q.expiresAt},{now:'2026-12-13T11:00:00.000Z'},{decimals:19},{usdPerTokenNumerator:0},{source:''},{usdCents:-1},{usdPerTokenDenominator:0}])assert.throws(()=>stablecoinEstimate({...q,...change}));
});
