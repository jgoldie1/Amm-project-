// Original TRYAMM motion scheduling policy; clips must be supplied by the game.
export const MOTION_CHANNELS=Object.freeze(['locomotion','upperBody','face','gaze'])
export function composeMotion(requests,availableClips){
 if(!Array.isArray(requests)||!Array.isArray(availableClips))throw new TypeError('Expected motion arrays')
 const clips=new Set(availableClips),chosen=new Map()
 for(const r of requests){
  if(!r||!MOTION_CHANNELS.includes(r.channel)||typeof r.clip!=='string'||!clips.has(r.clip)||!Number.isFinite(r.priority)||!Number.isFinite(r.weight)||r.weight<0||r.weight>1)continue
  const old=chosen.get(r.channel)
  if(!old||r.priority>old.priority)chosen.set(r.channel,{channel:r.channel,clip:r.clip,priority:r.priority,weight:r.weight})
 }
 return MOTION_CHANNELS.flatMap(c=>chosen.has(c)?[chosen.get(c)]:[])
}
export function validateTrackOwnership(layers){
 const seen=new Map()
 for(const layer of layers){
  if(!Array.isArray(layer.tracks))throw new TypeError('Missing track ownership')
  for(const track of layer.tracks){
   if(typeof track!=='string'||!track.trim())throw new TypeError('Invalid track')
   if(seen.has(track)&&seen.get(track)!==layer.channel)return false
   seen.set(track,layer.channel)
  }
 }
 return true
}
