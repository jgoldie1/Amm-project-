import test from 'node:test';
import assert from 'node:assert/strict';
import {compareBasket,marketplaceCommission} from '../src/yahavahBasketEconomics.mjs';
test('delivered savings include every fee',()=>assert.deepEqual(compareBasket({baseline:10000,goods:7500,delivery:800,fees:200,tax:500}),{totalCents:9000,savingsCents:1000,mode:'planning'}));
test('negative savings remain visible',()=>assert.equal(compareBasket({baseline:100,goods:200,delivery:0,fees:0,tax:0}).savingsCents,-100));
test('commission uses integer cents',()=>assert.equal(marketplaceCommission(9999,700),699));
test('invalid values and overflow rejected',()=>{assert.throws(()=>marketplaceCommission(100,-1));assert.throws(()=>compareBasket({baseline:0,goods:Number.MAX_SAFE_INTEGER,delivery:1,fees:0,tax:0}));});
