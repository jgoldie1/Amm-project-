import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CITY_BUILD_ORDER,WORLD_ASSET_TYPES,createWorldAssetRecord,verifyWorldAsset,reviewDistrict} from '../scripts/quantum-world-asset-vault.mjs'
const base={cityId:'chicago',districtId:'circle-park',sourceRevision:'a'.repeat(40),sourceId:'review-source',licenseReviewed:true}
const bytes=Buffer.from('test fixture only')
const asset=(kind,extra={})=>createWorldAssetRecord({...base,kind,bytes:Buffer.from(kind),...extra})
test('asset bytes are content addressed and tampering rejected',()=>{
 const r=asset('buildings',{bytes})
 assert.equal(verifyWorldAsset(r,bytes),true)
 assert.equal(verifyWorldAsset(r,Buffer.from('changed')),false)
 assert.equal(verifyWorldAsset({...r,storageKey:'../invalid'},bytes),false)
 assert.equal(verifyWorldAsset({...r,publicationAuthorized:true},bytes),false)
 assert.throws(()=>asset('roads',{cityId:'../unsafe'}))
 assert.throws(()=>asset('roads',{bytes:Buffer.alloc(0)}))
})
test('district requires complete verified asset coverage and independent approval',()=>{
 const records=WORLD_ASSET_TYPES.map(kind=>asset(kind))
 const input={...base,records,verifiedDigests:records.map(r=>r.sha256),deviceAccepted:true,geographyReviewed:true,securityReviewed:true,ownerApproved:true}
 assert.equal(reviewDistrict(input).status,'independent-review-required')
 assert.equal(reviewDistrict(input).publicationAuthorized,false)
 assert.equal(reviewDistrict({...input,records:records.slice(1)}).status,'blocked')
 assert.equal(reviewDistrict({...input,records:[...records,records[0]]}).status,'blocked')
 assert.equal(reviewDistrict({...input,verifiedDigests:[]}).status,'blocked')
 assert.equal(reviewDistrict({...input,ownerApproved:false}).status,'blocked')
 assert.equal(reviewDistrict({...input,records:[asset('terrain',{cityId:'detroit'}),...records.slice(1)]}).status,'blocked')
 assert.equal(reviewDistrict({...input,records:[asset('terrain',{licenseReviewed:false}),...records.slice(1)]}).status,'blocked')
})
test('Chicago and founder-selected US expansion order preserved',()=>{
 assert.deepEqual(CITY_BUILD_ORDER,['chicago','detroit','san-diego','sacramento','new-york','philadelphia','tampa','atlanta','memphis'])
})
