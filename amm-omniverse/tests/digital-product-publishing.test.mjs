import test from 'node:test';
import assert from 'node:assert/strict';
import { canPublish, publishingBlockers } from '../src/digitalProducts/publishingPolicy.ts';
const valid = {id:'demo',title:'Demo workbook',source:'plr.me',licenseEvidence:'test-only',rightsVerified:true,commercialUse:true,permittedChannels:['marketplace'],grantsResaleRights:false,healthRelated:true,healthReviewApproved:true,editorialApproved:true,priceCents:600};
test('approved fixture can publish only in permitted channel',()=>{assert.equal(canPublish(valid,'marketplace'),true);assert.equal(canPublish(valid,'omnicare'),false);});
for(const [name,patch] of Object.entries({
  'missing identity':{id:''},'missing title':{title:' '},'missing evidence':{licenseEvidence:''},'unverified rights':{rightsVerified:false},'noncommercial license':{commercialUse:false},'resale rights':{grantsResaleRights:true},'unreviewed health':{healthReviewApproved:false},'unreviewed editorial':{editorialApproved:false},'negative price':{priceCents:-1},'fractional price':{priceCents:1.5},'nonfinite price':{priceCents:Infinity}
})){test(name,()=>{const product={...valid,...patch};assert.equal(canPublish(product,'marketplace'),false);assert.ok(publishingBlockers(product,'marketplace').length);});}
test('non-health product does not require health review',()=>assert.equal(canPublish({...valid,healthRelated:false,healthReviewApproved:false},'marketplace'),true));
test('multiple blockers are retained',()=>assert.equal(publishingBlockers({...valid,rightsVerified:false,editorialApproved:false},'marketplace').length,2));
