import {createHash} from 'node:crypto'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
export const REALITY_TARGETS=Object.freeze(['movie','game','tv','ar','vr','mr','podcast','music-video','reel','commerce'])
export const REALITY_ASSET_TYPES=Object.freeze(['character','world','scene','script','animation','audio','video','image','effect','product'])
// Manifest and adapter contract only. Trusted server must authenticate tenant,
// rights evidence, target permission, and actual artifacts. No external execution.
export function compileRealityManifest(input,{tenantId}={}){
 if(!input||!id(tenantId)||input.tenantId!==tenantId||!id(input.productionId)||!hash(input.canonDigest)||!Array.isArray(input.assets)||input.assets.length<1||input.assets.length>500||!Array.isArray(input.outputs)||input.outputs.length<1||input.outputs.length>10)throw new TypeError('Invalid production')
 const assets=new Map()
 for(const a of input.assets){
  if(!a||a.tenantId!==tenantId||!id(a.assetId)||assets.has(a.assetId)||!REALITY_ASSET_TYPES.includes(a.kind)||!hash(a.contentDigest)||!hash(a.rightsEvidenceDigest)||!Array.isArray(a.allowedTargets)||a.allowedTargets.length<1||a.allowedTargets.length>10||new Set(a.allowedTargets).size!==a.allowedTargets.length||a.allowedTargets.some(t=>!REALITY_TARGETS.includes(t)))throw new TypeError('Invalid production asset')
  assets.set(a.assetId,{assetId:a.assetId,kind:a.kind,contentDigest:a.contentDigest,rightsEvidenceDigest:a.rightsEvidenceDigest,allowedTargets:[...a.allowedTargets].sort()})
 }
 const targets=new Set()
 const outputs=input.outputs.map(o=>{
  if(!o||!REALITY_TARGETS.includes(o.target)||targets.has(o.target)||!id(o.adapterId)||!hash(o.adapterRevision)||!Array.isArray(o.assetIds)||o.assetIds.length<1||o.assetIds.length>500||new Set(o.assetIds).size!==o.assetIds.length||o.assetIds.some(a=>!assets.get(a)?.allowedTargets.includes(o.target)))throw new TypeError('Output permission or adapter invalid')
  if(['ar','vr','mr'].includes(o.target)&&o.nonXrFallback!==true)throw new TypeError('XR fallback required')
  targets.add(o.target)
  const manifest={target:o.target,adapterId:o.adapterId,adapterRevision:o.adapterRevision,assets:o.assetIds.map(a=>assets.get(a)),nonXrFallback:o.nonXrFallback===true}
  return {...manifest,outputPlanDigest:digest(['tryamm-output-v1',tenantId,input.productionId,input.canonDigest,manifest]),status:'planned',rendered:false,published:false}
 })
 const manifest={tenantId,productionId:input.productionId,canonDigest:input.canonDigest,assets:[...assets.values()],outputs}
 return {...manifest,manifestDigest:digest(['tryamm-reality-v1',manifest]),requiresIndependentRightsVerification:true,requiresHumanReview:true,executionAuthorized:false,published:false}
}
export function inspectRealityEvidence(input,evidence,{tenantId}={}){
 const manifest=compileRealityManifest(input,{tenantId})
 if(!Array.isArray(evidence)||evidence.length>manifest.outputs.length)throw new TypeError('Invalid evidence')
 const plans=new Map(manifest.outputs.map(o=>[o.target,o])),seen=new Set()
 for(const e of evidence){
  const p=plans.get(e?.target)
  if(!p||seen.has(e.target)||e.tenantId!==tenantId||e.manifestDigest!==manifest.manifestDigest||e.outputPlanDigest!==p.outputPlanDigest||!hash(e.artifactDigest)||!hash(e.validationEvidenceDigest))throw new TypeError('Invalid output evidence reference')
  seen.add(e.target)
 }
 return {manifestDigest:manifest.manifestDigest,evidenceReferences:seen.size,missingTargets:manifest.outputs.filter(o=>!seen.has(o.target)).map(o=>o.target),allEvidenceReferencesPresent:seen.size===manifest.outputs.length,requiresIndependentArtifactVerification:true,releaseAuthorized:false,published:false}
}
