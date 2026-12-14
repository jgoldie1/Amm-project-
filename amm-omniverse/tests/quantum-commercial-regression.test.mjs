import test from 'node:test'
import assert from 'node:assert/strict'
import {showcasePlan,promotionDraft,storefrontRegistrationDraft,STOREFRONT_PACKAGES} from '../src/quantum-character-engine/businessShowcasePolicy.mjs'
import {COMMERCIAL_CHANNELS,commerceReadiness,commercialPreview} from '../src/quantum-character-engine/omniverseCommercePolicy.mjs'
import {characterDeviceProfile} from '../src/quantum-character-engine/deviceProfile.mjs'
test('showcase capped at thirty unique valid entries and all live capabilities off',()=>{
 const rows=showcasePlan([{id:'bad id'},...Array.from({length:40},(_,i)=>({id:'store-'+i})),{id:'store-0'}])
 assert.equal(rows.length,30);assert.equal(new Set(rows.map(x=>x.id)).size,30)
 for(const r of rows){assert.equal(r.checkout,false);assert.equal(r.booking,false);assert.equal(r.externalPublish,false)}
})
test('promotion requires opt-in and reviewed rights; never authorizes publication',()=>{
 assert.equal(promotionDraft({businessId:'store-a',channel:'discord'}),null)
 assert.equal(promotionDraft({businessId:'store-a',channel:'discord',ownerOptIn:true,rightsReviewed:true}).publishAuthorized,false)
})
test('storefront prices use integer cents and require owner opt-in',()=>{
 assert.equal(storefrontRegistrationDraft({businessId:'store-a',tier:'business'}),null)
 for(const tier of Object.keys(STOREFRONT_PACKAGES)){const r=storefrontRegistrationDraft({businessId:'store-a',tier,ownerOptIn:true});assert.ok(Number.isSafeInteger(r.setupCents));assert.equal(r.paymentAuthorized,false);assert.equal(r.storefrontActivated,false)}
 assert.equal(storefrontRegistrationDraft({businessId:'store-a',tier:'__proto__',ownerOptIn:true}),null)
})
test('all nineteen commerce channels fail closed even with claimed evidence',()=>{
 assert.equal(COMMERCIAL_CHANNELS.length,19)
 for(const id of ['holoride','drone-delivery','local-business','national-business','faithverse-ministry','kingdoms-press','set-apart-music','christian-rap','praise-worship'])assert.ok(COMMERCIAL_CHANNELS.includes(id))
 for(const channel of COMMERCIAL_CHANNELS){const r=commerceReadiness(channel);assert.equal(r.status,'preview-only');assert.ok(r.missing.length);assert.equal(commerceReadiness(channel,Object.fromEntries(r.missing.map(k=>[k,true]))).liveAuthorized,false);const p=commercialPreview('store-a',channel);for(const k of ['paymentAuthorized','biddingAuthorized','publishingAuthorized','dispatchAuthorized'])assert.equal(p[k],false)}
 assert.equal(commercialPreview('store-a','unknown'),null)
})
test('device fallback and reduced-motion policy remain bounded',()=>{
 assert.equal(characterDeviceProfile({webgl:false}).npcBudget,0)
 assert.equal(characterDeviceProfile({reducedMotion:true}).autoplay,false)
 assert.equal(characterDeviceProfile({frameTimeMs:50,devicePixelRatio:3}).pixelRatio,1)
 assert.equal(characterDeviceProfile({devicePixelRatio:3}).pixelRatio,1.5)
})
