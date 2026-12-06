import {createHash} from 'node:crypto'
import {compileRealityManifest} from './quantum-reality-compiler.js'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
export const STUDIO_SERVICES=Object.freeze(['casting','virtual-sets','animation','digital-stunts','vfx','sfx','feature-film','music','podcast','localization','game-adaptation','xr','advertising','training','rendering','delivery'])
export const DELIVERY_PROFILES=Object.freeze(['mp4-hd','mp4-vertical','wav-stereo','webvtt','srt','gltf','usd','otio','exr','imf-review','dcp-review'])
export const UPSTREAM_CANDIDATES=Object.freeze([
 ['OpenUSD','https://github.com/PixarAnimationStudios/OpenUSD'],
 ['OpenTimelineIO','https://github.com/AcademySoftwareFoundation/OpenTimelineIO'],
 ['OpenColorIO','https://github.com/AcademySoftwareFoundation/OpenColorIO'],
 ['OpenImageIO','https://github.com/AcademySoftwareFoundation/OpenImageIO'],
 ['OpenAssetIO','https://github.com/OpenAssetIO/OpenAssetIO'],
 ['SubtitleEdit','https://github.com/SubtitleEdit/subtitleedit']
].map(([name,repository])=>Object.freeze({name,repository,status:'candidate',installationAuthorized:false})))
// Studio order planning only: no billing, publishing, certification or third-party execution.
export function prepareStudioOrder({production,order,rights},{tenantId,nowMs}={}){
 const manifest=compileRealityManifest(production,{tenantId})
 if(!Number.isSafeInteger(nowMs)||!order||!rights||order.tenantId!==tenantId||rights.tenantId!==tenantId||!id(order.orderId)||!id(order.clientId)||rights.clientId!==order.clientId||rights.productionId!==manifest.productionId||rights.manifestDigest!==manifest.manifestDigest||!hash(rights.evidenceDigest)||!Number.isSafeInteger(rights.expiresMs)||nowMs>=rights.expiresMs||!Array.isArray(rights.territories)||!Array.isArray(rights.languages)||!Array.isArray(rights.targets)||!Array.isArray(order.services)||order.services.length<1||new Set(order.services).size!==order.services.length||order.services.some(s=>!STUDIO_SERVICES.includes(s))||!Array.isArray(order.deliverables)||order.deliverables.length<1||order.deliverables.length>100)throw new TypeError('Invalid studio order')
 const targets=new Set(manifest.outputs.map(o=>o.target)),seen=new Set()
 const deliverables=order.deliverables.map(d=>{
  if(!d||!id(d.deliveryId)||seen.has(d.deliveryId)||!targets.has(d.target)||!rights.targets.includes(d.target)||!DELIVERY_PROFILES.includes(d.profile)||typeof d.territory!=='string'||!/^[A-Z]{2}$/.test(d.territory)||!rights.territories.includes(d.territory)||typeof d.language!=='string'||!rights.languages.includes(d.language)||!id(d.language.replaceAll('-','_'))||!['original','subtitles','dub'].includes(d.localization)||d.localization==='dub'&&(!hash(d.voiceConsentDigest)||!order.services.includes('localization')))throw new TypeError('Invalid deliverable rights or profile')
  let language;try{language=Intl.getCanonicalLocales(d.language)[0]}catch{throw new TypeError('Invalid language tag')}
  if(language!==d.language)throw new TypeError('Use canonical language tag')
  seen.add(d.deliveryId)
  return {deliveryId:d.deliveryId,target:d.target,profile:d.profile,territory:d.territory,language,localization:d.localization,voiceConsentDigest:d.localization==='dub'?d.voiceConsentDigest:null,requiresNativeSpeakerReview:d.localization!=='original',requiresTechnicalReview:true}
 })
 const draft={tenantId,orderId:order.orderId,clientId:order.clientId,manifestDigest:manifest.manifestDigest,rightsEvidenceDigest:rights.evidenceDigest,expiresMs:rights.expiresMs,services:[...order.services],deliverables}
 return {...draft,orderDigest:digest(['tryamm-studio-order-v1',draft]),status:'draft',requiresIndependentRightsVerification:true,requiresQuoteApproval:true,deliveryAuthorized:false,billingAuthorized:false,published:false}
}
