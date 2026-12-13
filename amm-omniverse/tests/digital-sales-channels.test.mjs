import test from 'node:test';
import assert from 'node:assert/strict';
import { digitalSalesChannels, eligibleForManualListing } from '../src/digitalProducts/externalSalesChannels.ts';
const approved={productId:'fixture',channelId:'beacons',rightsApproved:true,providerPolicyApproved:true,accountVerified:true,listingReviewed:true};
test('registry contains 19 unique candidate destinations',()=>{assert.equal(digitalSalesChannels.length,19);assert.equal(new Set(digitalSalesChannels.map(c=>c.id)).size,19);});
test('all destinations remain unconnected and manual review only',()=>{for(const c of digitalSalesChannels){assert.equal(c.status,'unconnected');assert.equal(c.publicationMode,'manual-review');assert.equal(new URL(c.url).protocol,'https:');}});
for(const c of digitalSalesChannels){test('approved manual listing: '+c.id,()=>assert.equal(eligibleForManualListing({...approved,channelId:c.id}),true));}
for(const key of ['rightsApproved','providerPolicyApproved','accountVerified','listingReviewed']){test('reject missing approval: '+key,()=>{assert.equal(eligibleForManualListing({...approved,[key]:false}),false);assert.equal(eligibleForManualListing({...approved,[key]:undefined}),false);assert.equal(eligibleForManualListing({...approved,[key]:'true'}),false);});}
test('reject unknown destination',()=>assert.equal(eligibleForManualListing({...approved,channelId:'unknown'}),false));
test('reject blank product identity',()=>assert.equal(eligibleForManualListing({...approved,productId:' '}),false));
