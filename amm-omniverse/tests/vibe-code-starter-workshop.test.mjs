import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWorkshopWebsite,reviewContributorReadiness,CONTRIBUTOR_REVIEW_CONTROLS,VIBE_MEMBERSHIPS} from '../src/foundation/vibeCodeStarterWorkshop.ts';
const base={title:'Demo',headline:'Build your future',description:'Original business example',services:['Web design','Creative services'],theme:'ocean'};
test('generate a complete deterministic standalone website',()=>{
 const r=buildWorkshopWebsite(base);
 assert.match(r.html,/<!doctype html>/);
 assert.match(r.html,/<h1>Build your future<\/h1>/);
 assert.match(r.html,/<li>Web design<\/li>/);
 assert.match(r.html,/Content-Security-Policy/);
 assert.equal(r.published,false);
 assert.equal(r.externalExecutionAuthorized,false);
 assert.deepEqual(r,buildWorkshopWebsite(base));
 assert.notEqual(r.html,buildWorkshopWebsite({...base,theme:'garden'}).html);
});
test('user content cannot inject HTML, scripts or external resources',()=>{
 const r=buildWorkshopWebsite({...base,title:'</title><script>alert(1)</script>',headline:'<img src=x onerror=alert(1)>',description:'<iframe src="https://example.org"></iframe>',services:['<svg onload=alert(1)>']});
 assert.ok(!/<script|<img|<iframe|<svg/.test(r.html));
 assert.match(r.html,/&lt;script&gt;/);
});
test('reject empty, oversized and unsupported project controls',()=>{
 for(const patch of [{title:''},{headline:'x'.repeat(121)},{services:[]},{services:Array(7).fill('service')},{theme:'__proto__'},{theme:'external'}])assert.throws(()=>buildWorkshopWebsite({...base,...patch}));
});
test('self-reported controls never authorize production, billing or payouts',()=>{
 const r=reviewContributorReadiness([...CONTRIBUTOR_REVIEW_CONTROLS]);
 assert.equal(r.disposition,'INDEPENDENT_REVIEW_REQUIRED');
 for(const key of ['identityVerified','productionAccessAuthorized','paidWorkAuthorized','billingEnabled','payoutAuthorized'])assert.equal(r[key],false);
 assert.equal(reviewContributorReadiness([]).missing.length,9);
 assert.throws(()=>reviewContributorReadiness(['identity-and-age-review','identity-and-age-review']));
 assert.throws(()=>reviewContributorReadiness(['unknown']));
 assert.deepEqual(VIBE_MEMBERSHIPS.map(x=>x.monthlyCents),[0,1900,4900,9900,29900]);
});
