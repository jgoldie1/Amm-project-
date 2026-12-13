import {createHash} from 'node:crypto'
export const REEL_CHANNELS=Object.freeze(["el-saturn","hologpt","holoreel","mini-drama","streetverse","omnilive","starverse","holomusic","faithverse","sportsverse","beautyverse","crossverse","marketplace","holo-ads","all-american-records","isaiah-ai-tv","holosoap"])
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
// Shared metadata contract; no media upload, rendering, payment or publishing.
// Caller must authenticate ownership and verify asset and rights evidence independently.
export function prepareReelProject(input,{tenantId}={}){
 if(!input||!id(tenantId)||input.tenantId!==tenantId||!id(input.projectId)||!REEL_CHANNELS.includes(input.channel)||!['9:16','16:9'].includes(input.aspectRatio)||!Number.isSafeInteger(input.durationMs)||input.durationMs<1||input.durationMs>300000||!Array.isArray(input.assets)||input.assets.length<1||input.assets.length>100)throw new TypeError('Invalid reel project')
 const seen=new Set()
 const assets=input.assets.map(a=>{
  if(!a||a.tenantId!==tenantId||!id(a.assetId)||seen.has(a.assetId)||!hash(a.mediaDigest)||!['video','audio','image','caption'].includes(a.kind)||!hash(a.rightsEvidenceDigest))throw new TypeError('Invalid scoped media reference')
  seen.add(a.assetId)
  return {assetId:a.assetId,kind:a.kind,mediaDigest:a.mediaDigest,rightsEvidenceDigest:a.rightsEvidenceDigest}
 })
 const manifest={tenantId,projectId:input.projectId,channel:input.channel,aspectRatio:input.aspectRatio,durationMs:input.durationMs,assets}
 return {...manifest,manifestDigest:createHash('sha256').update(JSON.stringify(['tryamm-reel-v1',manifest])).digest('hex'),status:'draft',destination:'all-american-network',rendered:false,published:false,requiresRightsVerification:true,requiresHumanReview:true}
}
