import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,validateCatalog,estimate} from '../public/numerica-catalog.mjs';
test('catalog contains 20 proposed items, seven quote-only',()=>{
 assert.equal(validateCatalog(catalog),true);
 assert.equal(catalog.length,20);
 assert.equal(catalog.filter(p=>p.period==='quote').length,7);
});
test('estimate separates monthly, one-time, and unknown supplier costs',()=>{
 const r=estimate(catalog,['website-preview','business-pass','mobile']);
 assert.equal(r.onceCents,49900);assert.equal(r.monthlyCents,14900);
 assert.deepEqual(r.quoteRequired,['mobile']);
 assert.equal(r.paymentEnabled,false);assert.equal(r.orderCreated,false);
});
test('reject unknown or repeated selections',()=>{
 assert.throws(()=>estimate(catalog,['invalid']));
 assert.throws(()=>estimate(catalog,['mobile','mobile']));
});
test('invalid prices and unapproved status changes are rejected',()=>{
 assert.throws(()=>validateCatalog([{...catalog[0],cents:-1}]));
 assert.throws(()=>validateCatalog([{...catalog[0],status:'live'}]));
 assert.throws(()=>validateCatalog([catalog[0],catalog[0]]));
 assert.throws(()=>validateCatalog([{...catalog.find(p=>p.period==='quote'),cents:100}]));
});
