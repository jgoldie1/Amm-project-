import test from 'node:test';
import assert from 'node:assert/strict';
import { commerceDraftFields } from '../src/digitalProducts/commerceDraftAdapter.ts';
const draft={productId:'p',channelId:'stan',title:' Example ',description:' Description ',priceCents:1999,currency:'USD',destination:'https://stan.store',status:'draft'};
test('maps only supported draft fields',()=>assert.deepEqual(commerceDraftFields(draft),{title:'Example',description:'Description',currency:'USD',price:'19.99',status:'draft'}));
for(const [cents,expected] of [[0,'0.00'],[1,'0.01'],[100,'1.00'],[Number.MAX_SAFE_INTEGER,'90071992547409.91']]) test('exact cents '+cents,()=>assert.equal(commerceDraftFields({...draft,priceCents:cents}).price,expected));
for(const patch of [{priceCents:-1},{priceCents:1.5},{priceCents:Infinity},{priceCents:Number.MAX_SAFE_INTEGER+1},{currency:'EUR'},{status:'active'},{title:' '},{description:' '}]) test('rejects '+JSON.stringify(patch),()=>assert.throws(()=>commerceDraftFields({...draft,...patch})));
