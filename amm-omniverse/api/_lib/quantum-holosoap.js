import {createHash} from 'node:crypto'
import {prepareReelProject} from './quantum-reel-registry.js'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max
// Pure branching-story and edit-plan contracts. The server authenticates ownership,
// asset metadata, saved progress and rights evidence. No rendering or publishing.
export function prepareHoloSoapEpisode(input,{tenantId}={}){
 if(!input||!id(tenantId)||input.tenantId!==tenantId||!id(input.episodeId)||!hash(input.sourceDigest)||!id(input.startSceneId)||!Array.isArray(input.scenes)||input.scenes.length<1||input.scenes.length>100)throw new TypeError('Invalid episode')
 const ids=new Set()
 const scenes=input.scenes.map(s=>{
  if(!s||!id(s.sceneId)||ids.has(s.sceneId)||!text(s.title,120)||!Array.isArray(s.dialogue)||s.dialogue.length>100||!Array.isArray(s.choices)||s.choices.length>8)throw new TypeError('Invalid scene')
  ids.add(s.sceneId)
  const dialogue=s.dialogue.map(d=>{if(!d||!id(d.characterId)||!text(d.line,2000))throw new TypeError('Invalid dialogue');return {characterId:d.characterId,line:d.line}})
  const choiceIds=new Set()
  const choices=s.choices.map(c=>{if(!c||!id(c.choiceId)||choiceIds.has(c.choiceId)||!text(c.label,240)||!id(c.nextSceneId))throw new TypeError('Invalid choice');choiceIds.add(c.choiceId);return {choiceId:c.choiceId,label:c.label,nextSceneId:c.nextSceneId}})
  return {sceneId:s.sceneId,title:s.title,dialogue,choices}
 })
 if(!ids.has(input.startSceneId)||scenes.some(s=>s.choices.some(c=>!ids.has(c.nextSceneId))))throw new TypeError('Broken scene reference')
 const byId=new Map(scenes.map(s=>[s.sceneId,s])),visiting=new Set(),done=new Set()
 function visit(sceneId){
  if(visiting.has(sceneId))throw new TypeError('Cyclic episode')
  if(done.has(sceneId))return
  visiting.add(sceneId)
  for(const c of byId.get(sceneId).choices)visit(c.nextSceneId)
  visiting.delete(sceneId);done.add(sceneId)
 }
 visit(input.startSceneId)
 if(done.size!==scenes.length)throw new TypeError('Unreachable scene')
 const episode={tenantId,episodeId:input.episodeId,sourceDigest:input.sourceDigest,startSceneId:input.startSceneId,scenes}
 return {...episode,episodeDigest:digest(['tryamm-holosoap-v1',episode])}
}
export function replayHoloSoapChoices(input,{tenantId,episodeDigest,choices=[]}={}){
 const episode=prepareHoloSoapEpisode(input,{tenantId})
 if(episode.episodeDigest!==episodeDigest||!Array.isArray(choices)||choices.length>99)throw new TypeError('Invalid episode progress')
 const scenes=new Map(episode.scenes.map(s=>[s.sceneId,s]))
 let current=scenes.get(episode.startSceneId)
 const visited=[current.sceneId]
 for(const choiceId of choices){
  const choice=current.choices.find(c=>c.choiceId===choiceId)
  if(!choice)throw new TypeError('Choice unavailable in current scene')
  current=scenes.get(choice.nextSceneId);visited.push(current.sceneId)
 }
 return {tenantId,episodeId:episode.episodeId,episodeDigest,visited,choices:[...choices],currentScene:current,complete:current.choices.length===0,persisted:false}
}
export function prepareEntertainmentEdit({project,clips,assetDurations},{tenantId}={}){
 const reel=prepareReelProject(project,{tenantId})
 if(!Array.isArray(clips)||clips.length<1||clips.length>100||!Array.isArray(assetDurations)||assetDurations.length>100)throw new TypeError('Invalid timeline')
 const assets=new Map(reel.assets.map(a=>[a.assetId,a])),durations=new Map()
 for(const a of assetDurations){
  if(!a||!assets.has(a.assetId)||durations.has(a.assetId)||a.tenantId!==tenantId||a.mediaDigest!==assets.get(a.assetId).mediaDigest||!Number.isSafeInteger(a.durationMs)||a.durationMs<1||a.durationMs>86400000)throw new TypeError('Invalid asset duration evidence')
  durations.set(a.assetId,a.durationMs)
 }
 let cursor=0
 const timeline=clips.map(c=>{
  const a=assets.get(c?.assetId)
  if(!a||a.kind!=='video'||!Number.isSafeInteger(c.inMs)||!Number.isSafeInteger(c.outMs)||c.inMs<0||c.outMs<=c.inMs||!durations.has(c.assetId)||c.outMs>durations.get(c.assetId))throw new TypeError('Invalid video clip')
  const startMs=cursor;cursor+=c.outMs-c.inMs
  return {assetId:c.assetId,mediaDigest:a.mediaDigest,inMs:c.inMs,outMs:c.outMs,startMs,endMs:cursor}
 })
 if(cursor!==reel.durationMs)throw new TypeError('Timeline duration mismatch')
 return {tenantId,projectId:reel.projectId,manifestDigest:reel.manifestDigest,aspectRatio:reel.aspectRatio,durationMs:cursor,timeline,editDigest:digest(['tryamm-edit-v1',reel.manifestDigest,timeline]),rendered:false,published:false,requiresAuthenticatedMediaMetadata:true,requiresRightsVerification:true}
}
