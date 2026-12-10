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

test('checkout saves the quoted amount for the order, line, and seller allocation', async t => {
  const {default: checkout} = await import('../api/commerce/checkout.js');
  const env = {
    VITE_SUPABASE_URL:'https://checkout.test.invalid',
    SUPABASE_SERVICE_ROLE_KEY:'test-only',
    TRYAMM_LIVE_CHARGING_ENABLED:'false',
    TRYAMM_HOLO_COUPON:JSON.stringify([{...offer,expiresAt:'2099-01-01T00:00:00Z'}]),
  };
  const previousEnv = new Map(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => {
    for (const [key, value] of previousEnv) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const records = new Map();
  t.mock.method(globalThis, 'fetch', async (input, options = {}) => {
    const url = new URL(input);
    assert.equal(url.origin, env.VITE_SUPABASE_URL);
    if (url.pathname === '/auth/v1/user') return Response.json({id:'buyer-test'});
    const table = url.pathname.replace('/rest/v1/', '');
    assert.ok(['commerce_orders','commerce_order_items','commerce_seller_allocations','security_audit_events'].includes(table));
    if (options.method === 'POST') {
      const data = JSON.parse(options.body);
      const rows = table === 'commerce_orders' ? [{id:'order-test', ...data}] : Array.isArray(data) ? data : [data];
      records.set(table, rows);
      return Response.json(rows);
    }
    return Response.json(records.get(table) ?? []);
  });

  async function request(body, headers = {}) {
    let status;
    let payload;
    const response = {
      setHeader() {},
      status(code) { status = code; return this; },
      json(data) { payload = data; return this; },
    };
    await checkout({method:'POST',body,headers}, response);
    return {status,payload};
  }

  const cart = {lines:[{id:product.id,qty:1}],couponCode:offer.code};
  const quoted = await request({...cart,quoteCoupon:true});
  assert.equal(quoted.status, 200);
  assert.equal(quoted.payload.coupon.totalCents, 999);
  assert.equal(records.size, 0);

  const headers = {authorization:'Bearer test-token'};
  const order = {...cart,clientOrderId:'coupon-test',couponCampaignId:offer.id,couponTotalCents:999};
  assert.equal((await request(order)).status, 401);
  assert.equal((await request({...order,couponTotalCents:1}, headers)).status, 409);
  assert.equal(records.size, 0);

  const result = await request(order, headers);
  assert.equal(result.status, 423);
  assert.equal(result.payload.state, 'PAYMENT_GATED');
  assert.equal(result.payload.total, 999);
  assert.equal(records.get('commerce_orders')[0].subtotal_cents, 999);
  assert.equal(records.get('commerce_orders')[0].fulfillment, 'digital');
  const [line] = records.get('commerce_order_items');
  assert.equal(line.unit_amount_cents, 999);
  assert.equal(line.line_total_cents, 999);
  assert.equal(line.metadata.holoCouponCampaignId, offer.id);
  const [allocation] = records.get('commerce_seller_allocations');
  assert.equal(allocation.gross_cents, 999);
  assert.equal(allocation.seller_net_cents + allocation.platform_fee_cents + allocation.reserve_cents, 999);
  assert.equal((await request(order, headers)).payload.orderId, result.payload.orderId);
});
