import assert from 'node:assert/strict';
import fees from '../lib/omnicash-fee-policy.js';
import {cryptoCheckoutReadiness,cryptoIntegrationCatalog} from '../amm-omniverse/api/_lib/crypto-checkout-policy.js';
for(const [category,expected] of Object.entries({crypto_checkout:50,crypto_merchant:100,crypto_invoice:75,crypto_enterprise_api:25,crypto_international:100,crypto_test:0})){
 const input={amountMinor:10000,currency:'USD',category};
 const q=fees.quotePlatformFee(input);
 assert.equal(q.feeMinor,expected);
 assert.equal(q.netMinor+q.feeMinor,q.amountMinor);
 assert.equal(q.canMoveRealMoney,false);
 assert.equal(fees.quotePlatformFee({...input,existingAgreement:true}).feeMinor,0);
}
const approved={TRYAMM_STRIPE_CRYPTO_APPROVED:'true',TRYAMM_LIVE_CHARGING_ENABLED:'true',TRYAMM_SELLER_TRANSFERS_VERIFIED:'true',TRYAMM_RECONCILIATION_VERIFIED:'true',TRYAMM_CRYPTO_SETTLEMENT_VERIFIED:'true',STRIPE_SECRET_KEY:'fixture',STRIPE_WEBHOOK_SECRET:'fixture'};
assert.equal(cryptoCheckoutReadiness(approved).readyForReview,true);
for(const k of Object.keys(approved)){const missing={...approved};delete missing[k];assert.equal(cryptoCheckoutReadiness(missing).readyForReview,false)}
assert.equal(cryptoCheckoutReadiness(approved).liveCryptoEnabled,false);
assert.equal(cryptoCheckoutReadiness({}).canMoveRealMoney,false);
console.log('PASS crypto fee categories, accounting conservation, agreement precedence and fail-closed readiness');

const catalog=cryptoIntegrationCatalog();
assert.equal(catalog.services.length,20);
assert.equal(catalog.businesses.length,18);
assert.equal(new Set(catalog.services.map(x=>x.id)).size,20);
assert.equal(new Set(catalog.businesses.map(x=>x.id)).size,18);
assert.ok(catalog.services.every(x=>x.live===false&&x.status==='planned'));
assert.ok(catalog.businesses.every(x=>x.live===false&&x.status==='onboarding-required'));
assert.equal(catalog.canMoveRealMoney,false);
console.log('PASS shared crypto integration catalog and disabled payment boundaries');
