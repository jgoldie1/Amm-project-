import test from 'node:test';
import assert from 'node:assert/strict';
import {profiles,REQUIRED_MARKET_REVIEW,marketProfile,assessMarket,quoteCurrency} from '../public/numerica-globalization.mjs';
const base={usdCents:49900,market:'JP',rate:{base:'USD',target:'JPY',numerator:150,denominator:1,source:'synthetic fixture',observedAt:'2026-12-13T12:00:00.000Z',expiresAt:'2026-12-13T13:00:00.000Z'},nowIso:'2026-12-13T12:30:00.000Z'};
test('all ten markets have unique identifiers and remain blocked by default',()=>{
 assert.equal(profiles.length,10);assert.equal(new Set(profiles.map(p=>p.market)).size,10);
 for(const p of profiles)assert.equal(assessMarket(p.market).status,'blocked');
 assert.throws(()=>marketProfile('ZZ'));
});
test('self-reported review never enables sales or transfer',()=>{
 const r=assessMarket('US',Object.fromEntries(REQUIRED_MARKET_REVIEW.map(k=>[k,true])));
 assert.equal(r.status,'eligible-for-human-review');
 for(const k of ['verified','marketActivated','paymentEnabled','shippingEnabled','customerDataTransferAuthorized'])assert.equal(r[k],false);
 assert.equal(assessMarket('CA',{domesticReleaseReviewed:'true'}).missing.length,10);
});
test('currency minor units and rounding use integer arithmetic',()=>{
 assert.equal(quoteCurrency(base).targetMinor,74850);
 assert.equal(quoteCurrency({...base,usdCents:1}).targetMinor,2);
 assert.equal(quoteCurrency({...base,market:'CA',rate:{...base.rate,target:'CAD',numerator:135,denominator:100}}).targetMinor,67365);
 assert.equal(quoteCurrency(base).checkoutAuthorized,false);
});
test('stale, future, invalid and mismatched rates rejected',()=>{
 assert.throws(()=>quoteCurrency({...base,nowIso:base.rate.expiresAt}));
 assert.throws(()=>quoteCurrency({...base,nowIso:'2026-12-13T11:00:00.000Z'}));
 assert.throws(()=>quoteCurrency({...base,nowIso:'2026-02-30T12:30:00.000Z'}));
 assert.throws(()=>quoteCurrency({...base,market:'GB'}));
 assert.throws(()=>quoteCurrency({...base,market:'US',rate:{...base.rate,target:'USD'}}));
 assert.throws(()=>quoteCurrency({...base,usdCents:-1}));
 assert.throws(()=>quoteCurrency({...base,rate:{...base.rate,numerator:1.5}}));
});
