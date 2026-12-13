import {createHash} from 'node:crypto'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
export const DIGITAL_FX_PRESETS=Object.freeze(['smoke','sparks','digital-explosion','virtual-stunt','water','fog','rain','snow','portal','transformation','space','debris','lighting','crowd'])
// Planning only: no effects simulation or rendering. Caller verifies rights,
// tenancy, evidence, and worker output independently before assembling media.
export function prepareFeatureFilm(input,{tenantId}={}){
 if(!input||!id(tenantId)||input.tenantId!==tenantId||!id(input.filmId)||!hash(input.scriptDigest)||!['16:9','9:16'].includes(input.aspectRatio)||!Number.isSafeInteger(input.durationMs)||input.durationMs<2100000||input.durationMs>10800000||!Array.isArray(input.scenes)||input.scenes.length<7||input.scenes.length>1200)throw new TypeError('Invalid feature film')
 const seen=new Set();let cursor=0
 const scenes=input.scenes.map(s=>{
  if(!s||!id(s.sceneId)||seen.has(s.sceneId)||!hash(s.editDigest)||!Number.isSafeInteger(s.durationMs)||s.durationMs<1||s.durationMs>300000||!Array.isArray(s.effects)||s.effects.length>50)throw new TypeError('Invalid scene')
  seen.add(s.sceneId)
  const effects=s.effects.map(e=>{
   if(!e||!DIGITAL_FX_PRESETS.includes(e.preset)||!Number.isSafeInteger(e.startMs)||!Number.isSafeInteger(e.endMs)||e.startMs<0||e.endMs<=e.startMs||e.endMs>s.durationMs||!hash(e.assetDigest)||!hash(e.rightsEvidenceDigest))throw new TypeError('Invalid digital effect cue')
   return {preset:e.preset,startMs:e.startMs,endMs:e.endMs,assetDigest:e.assetDigest,rightsEvidenceDigest:e.rightsEvidenceDigest}
  })
  const startMs=cursor;cursor+=s.durationMs
  return {sceneId:s.sceneId,editDigest:s.editDigest,durationMs:s.durationMs,startMs,endMs:cursor,effects}
 })
 if(cursor!==input.durationMs)throw new TypeError('Feature duration mismatch')
 const film={tenantId,filmId:input.filmId,scriptDigest:input.scriptDigest,aspectRatio:input.aspectRatio,durationMs:cursor,scenes}
 return {...film,filmDigest:digest(['tryamm-feature-v1',film]),rendered:false,published:false}
}
export function inspectFeatureCheckpoints(input,checkpoints,{tenantId}={}){
 const film=prepareFeatureFilm(input,{tenantId})
 if(!Array.isArray(checkpoints)||checkpoints.length>film.scenes.length)throw new TypeError('Invalid checkpoints')
 const scenes=new Map(film.scenes.map(s=>[s.sceneId,s])),seen=new Set()
 for(const c of checkpoints){
  const s=scenes.get(c?.sceneId)
  if(!s||seen.has(c.sceneId)||c.tenantId!==tenantId||c.filmDigest!==film.filmDigest||c.editDigest!==s.editDigest||!hash(c.outputDigest)||!hash(c.validationEvidenceDigest)||c.durationMs!==s.durationMs)throw new TypeError('Invalid checkpoint reference')
  seen.add(c.sceneId)
 }
 return {filmDigest:film.filmDigest,checkpointReferences:seen.size,remainingSceneIds:film.scenes.filter(s=>!seen.has(s.sceneId)).map(s=>s.sceneId),allCheckpointReferencesPresent:seen.size===film.scenes.length,requiresIndependentMediaVerification:true,assemblyAuthorized:false,rendered:false,published:false}
}
