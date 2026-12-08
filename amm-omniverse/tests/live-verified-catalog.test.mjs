import test from 'node:test'
import assert from 'node:assert/strict'
import {liveVerifiedCatalog} from '../api/_lib/live-verified-catalog.js'
const owner='11111111-1111-4111-8111-111111111111',viewer='22222222-2222-4222-8222-222222222222',assetId='33333333-3333-4333-8333-333333333333',id='44444444-4444-4444-8444-444444444444'
const room={host_user_id:owner,status:'open',visibility:'public'}
const listing={id,seller_user_id:owner,status:'active',listing_type:'digital',currency:'USD',price:12.5,title:'Original digital asset',attributes:{commerceKind:'asset',assetRegistryId:assetId},safety_flags:{blocked:false}}
const asset={id:assetId,owner_user_id:owner,provenance_status:'verified',rights_status:'verified',certification_status:'verified'}
const read=(rows=[listing],assets=[asset])=>async table=>table==='commerce_listings'?rows:assets
test('public LIVE viewer sees approved host listing and server price, not checkout or settlement',async()=>{
 const result=await liveVerifiedCatalog({room,userId:viewer,read:read()})
 assert.deepEqual(result.items,[{id,title:listing.title,priceCents:1250,currency:'USD',kind:'digital-asset'}])
 assert.equal(result.checkoutEnabled,false);assert.equal(result.sponsorshipVerified,false)
})
test('private or closed room denies unrelated viewer without reading catalog',async()=>{
 for(const change of [{visibility:'private'},{visibility:'unlisted'},{visibility:undefined},{status:'closed'}]){
  assert.equal(await liveVerifiedCatalog({room:{...room,...change},userId:viewer,read:async()=>{throw Error('must not read')}}),null)
 }
})
test('private room owner can inspect own catalog',async()=>{
 assert.equal((await liveVerifiedCatalog({room:{...room,visibility:'private'},userId:owner,read:read()})).items.length,1)
})
test('reject blocked, foreign, unpublished, non-digital, malformed and invalid-price listings',async()=>{
 for(const change of [{safety_flags:{blocked:true}},{seller_user_id:viewer},{status:'draft'},{listing_type:'physical'},{id:'bad'},{price:0},{price:Infinity},{currency:'EUR'},{attributes:{commerceKind:'asset',assetRegistryId:'bad'}}]){
  assert.equal((await liveVerifiedCatalog({room,userId:viewer,read:read([{...listing,...change}])})).items.length,0)
 }
})
test('reject missing or revoked asset and ownership mismatch',async()=>{
 for(const rows of [[],[{...asset,rights_status:'revoked'}],[{...asset,provenance_status:'pending'}],[{...asset,certification_status:'rejected'}],[{...asset,owner_user_id:viewer}]]){
  assert.equal((await liveVerifiedCatalog({room,userId:viewer,read:read([listing],rows)})).items.length,0)
 }
})
test('backend outage is not presented as healthy empty catalog',async()=>{
 await assert.rejects(liveVerifiedCatalog({room,userId:viewer,read:async()=>{throw Error('offline')}}),/offline/)
})
