import test from 'node:test';
import assert from 'node:assert/strict';
import { intellectualPropertyDistribution, distributionCandidates, hasReviewedRights } from '../src/digitalProducts/intellectualPropertyDistribution.ts';
import { digitalSalesChannels } from '../src/digitalProducts/externalSalesChannels.ts';
const record={productId:'fixture',provenance:'original',evidenceRef:'fixture-only',reviewerId:'reviewer-fixture',approved:true,revoked:false};
test('eight distinct categories reference registered destinations',()=>{assert.equal(intellectualPropertyDistribution.length,8);assert.equal(new Set(intellectualPropertyDistribution.map(x=>x.category)).size,8);for(const item of intellectualPropertyDistribution){assert.ok(item.channels.length);for(const id of item.channels)assert.ok(digitalSalesChannels.some(c=>c.id===id));assert.deepEqual(distributionCandidates(item.category),item.channels);}});
test('unknown category has no candidates',()=>assert.deepEqual(distributionCandidates('unknown'),[]));
test('reviewed rights match product',()=>assert.equal(hasReviewedRights(record,'fixture'),true));
test('rights cannot be reused for another product',()=>assert.equal(hasReviewedRights(record,'other'),false));
for(const [key,value] of [['evidenceRef',' '],['reviewerId',''],['approved',false],['approved','true'],['revoked',true],['revoked',undefined]]){test('reject invalid '+key+' '+String(value),()=>assert.equal(hasReviewedRights({...record,[key]:value},'fixture'),false));}
test('blank product rejected',()=>assert.equal(hasReviewedRights({...record,productId:''},''),false));
