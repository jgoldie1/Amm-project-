// Original TRYAMM city asset vault: content-addressed review records, not publication authority.
import {createHash} from 'node:crypto'
export const CITY_BUILD_ORDER=Object.freeze(['chicago','detroit','san-diego','sacramento','new-york','philadelphia','tampa','atlanta','memphis'])
export const WORLD_ASSET_TYPES=Object.freeze(['terrain','buildings','roads','route-graph','interiors','characters','missions','transport','businesses'])
const slug=v=>typeof v==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)&&v.length<=80
const digest=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const revision=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
export function createWorldAssetRecord({cityId,districtId,kind,bytes,sourceRevision,sourceId,licenseReviewed=false}={}){
 if(!slug(cityId)||!slug(districtId)||!WORLD_ASSET_TYPES.includes(kind)||!revision(sourceRevision)||!slug(sourceId))throw Error('Invalid world asset identity')
 if(!(bytes instanceof Uint8Array)||!bytes.byteLength||bytes.byteLength>128*1024*1024)throw Error('Invalid asset byte budget')
 const sha256=hash(bytes)
 return Object.freeze({schema:'tryamm.world-asset.v1',cityId,districtId,kind,sourceRevision,sourceId,sha256,byteLength:bytes.byteLength,storageKey:'sha256/'+sha256,licenseReviewed:licenseReviewed===true,publicationAuthorized:false})
}
export function verifyWorldAsset(record,bytes){
 if(!record||record.schema!=='tryamm.world-asset.v1'||!digest(record.sha256)||!(bytes instanceof Uint8Array)||!Number.isSafeInteger(record.byteLength)||record.byteLength<=0||record.byteLength>128*1024*1024)return false
 return bytes.byteLength===record.byteLength&&hash(bytes)===record.sha256&&record.storageKey==='sha256/'+record.sha256&&record.publicationAuthorized===false
}
export function reviewDistrict({cityId,districtId,sourceRevision,records=[],verifiedDigests=[],deviceAccepted=false,geographyReviewed=false,securityReviewed=false,ownerApproved=false}={}){
 const missing=[]
 if(!slug(cityId)||!slug(districtId)||!revision(sourceRevision))missing.push('district-identity')
 if(!Array.isArray(records)||!Array.isArray(verifiedDigests))return {status:'blocked',missing:['invalid-evidence'],publicationAuthorized:false}
 const kinds=new Set()
 for(const record of records){
  if(!record||record.schema!=='tryamm.world-asset.v1'||record.cityId!==cityId||record.districtId!==districtId||record.sourceRevision!==sourceRevision||!WORLD_ASSET_TYPES.includes(record.kind)||!digest(record.sha256)||record.storageKey!=='sha256/'+record.sha256||!Number.isSafeInteger(record.byteLength)||record.byteLength<=0||record.byteLength>128*1024*1024||record.licenseReviewed!==true||record.publicationAuthorized!==false||!verifiedDigests.includes(record.sha256)){missing.push('invalid-asset-evidence');continue}
  if(kinds.has(record.kind))missing.push('duplicate-asset-kind')
  kinds.add(record.kind)
 }
 for(const kind of WORLD_ASSET_TYPES)if(!kinds.has(kind))missing.push('missing-'+kind)
 for(const [key,val] of Object.entries({deviceAccepted,geographyReviewed,securityReviewed,ownerApproved}))if(val!==true)missing.push(key)
 return {status:missing.length?'blocked':'independent-review-required',missing:[...new Set(missing)],publicationAuthorized:false}
}
