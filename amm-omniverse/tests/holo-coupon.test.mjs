import assert from 'node:assert/strict';
import test from 'node:test';
import {quoteHoloCoupon} from '../api/_lib/holo-coupon.js';

const product = {kind:'service',id:'aniyah-engineer-session',qty:1,unitAmount:1499};
const offer = {id:'studio-early',code:'STUDIO5',productId:product.id,discountCents:500,expiresAt:'2027-01-01T00:00:00Z'};
const now = Date.parse('2026-12-10T00:00:00Z');
const quote = (item, code, config = [offer], time = now) =>
  quoteHoloCoupon(item, code, JSON.stringify(config), time);

test('quotes exact server-priced savings for an eligible service or catalog item', () => {
  const expected = {campaignId:offer.id,productId:product.id,discountCents:500,totalCents:999};
  assert.deepEqual(quote(product, ' studio5 '), expected);
  assert.deepEqual(quote({...product,kind:'catalog'}, 'STUDIO5'), expected);
});

test('rejects expired, mismatched, ambiguous, or unsupported offers', () => {
  assert.equal(quote(product, 'STUDIO5', [offer], Date.parse(offer.expiresAt)), null);
  assert.equal(quote({...product,id:'wrong-product'}, 'STUDIO5'), null);
  assert.equal(quote({...product,qty:2}, 'STUDIO5'), null);
  assert.equal(quote({...product,kind:'credit-pack'}, 'STUDIO5'), null);
  assert.equal(quote(product, 'WRONG'), null);
  assert.equal(quote(product, 'STUDIO5', [offer, offer]), null);
  assert.equal(quote(product, 'STUDIO5', [{...offer,discountCents:1499}]), null);
});
