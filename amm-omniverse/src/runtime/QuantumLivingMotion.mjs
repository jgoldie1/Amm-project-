import {composeMotion,validateTrackOwnership} from './QuantumMotionComposer.mjs'
// Owns actions for one character; caller owns mixer ticking and character lifetime.
export function createLivingMotion({mixer,clips,fadeSeconds=0.18}){
 if(!mixer||!Array.isArray(clips)||!Number.isFinite(fadeSeconds)||fadeSeconds<0||fadeSeconds>1)throw new TypeError('Invalid motion runtime')
 const catalog=new Map()
 for(const clip of clips){if(!clip||typeof clip.name!=='string'||!clip.name||!Array.isArray(clip.tracks)||catalog.has(clip.name))throw new TypeError('Invalid or duplicate clip');catalog.set(clip.name,clip)}
 const active=new Map(),retired=new Map();let disposed=false
 function registerClip(clip){
  if(disposed||!clip||typeof clip.name!=='string'||!clip.name||!Array.isArray(clip.tracks)||catalog.has(clip.name))return false
  catalog.set(clip.name,clip);return true
 }
 function apply(requests){
  if(disposed)throw Error('Motion runtime disposed')
  const plan=composeMotion(requests,[...catalog.keys()]).filter(x=>x.weight>0)
  if(new Set(plan.map(x=>x.clip)).size!==plan.length||!validateTrackOwnership(plan.map(x=>({...x,tracks:catalog.get(x.clip).tracks.map(t=>t.name)}))))return {applied:false,reason:'overlapping-tracks'}
  const next=new Map(plan.map(x=>[x.channel,x]))
  // Stop previous actions before introducing a different channel owner. Cross-fade
  // within the same channel only; simultaneous ownership is never scheduled.
  for(const [channel,old] of active){const n=next.get(channel);if(!n||n.clip!==old.clip){old.action.stop();active.delete(channel)}}
  for(const n of plan){let entry=active.get(n.channel);if(!entry){const action=mixer.clipAction(catalog.get(n.clip));action.reset();action.setEffectiveWeight(n.weight);action.fadeIn(fadeSeconds);action.play();entry={clip:n.clip,action};active.set(n.channel,entry);retired.set(n.clip,action)}else{entry.action.setEffectiveWeight(n.weight)}}
  return {applied:true,channels:[...active.keys()]}
 }
 function dispose(){if(disposed)return;disposed=true;for(const [name,action] of retired){action.stop();mixer.uncacheAction(catalog.get(name))}active.clear();retired.clear()}
 return {apply,dispose,registerClip}
}
