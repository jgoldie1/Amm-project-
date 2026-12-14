// Original TRYAMM manifest-level repair planner. Never modifies mesh assets.
import {inspectRig} from './QuantumUniversalRig.mjs'
export function planAutonomousRig(manifest,candidates={}){
 const before=inspectRig(manifest),aliases={...manifest.aliases},changes=[]
 const counts=new Map()
 for(const joint of manifest.joints)counts.set(joint,(counts.get(joint)||0)+1)
 for(const missing of before.binding.missing){
  const joint=missing.joint
  if(Object.hasOwn(aliases,joint))continue
  const options=Object.hasOwn(candidates,joint)?candidates[joint]:[]
  if(!Array.isArray(options))continue
  const matches=[...new Set(options)].filter(x=>counts.get(x)===1)
  if(matches.length===1){aliases[joint]=matches[0];changes.push({joint,target:matches[0]})}
 }
 const after=inspectRig({...manifest,aliases})
 return {before,after,changes,proposedAliases:aliases,eligible:after.ready&&changes.length>0,requiresReview:true,assetModified:false}
}
export function approveRigPlan(manifest,plan,{approved=false}={}){
 if(!approved||!plan?.eligible)throw Error('Repair not approved or incompatible')
 const next={...manifest,aliases:{...plan.proposedAliases}}
 const report=inspectRig(next)
 if(!report.ready)throw Error('Repair verification failed')
 return {manifest:next,report,rollback:{...manifest,aliases:{...manifest.aliases}},visualCertified:false}
}
export function inspectRigBudget({vertices,bones,textureBytes},limits){
 const measurements={vertices,bones,textureBytes}
 const exceeded=[]
 for(const key of Object.keys(measurements)){
  if(!Number.isSafeInteger(measurements[key])||measurements[key]<0||!Number.isSafeInteger(limits[key])||limits[key]<0)throw Error('Invalid resource budget')
  if(measurements[key]>limits[key])exceeded.push(key)
 }
 return {measurements,exceeded,withinBudget:exceeded.length===0,optimizationApplied:false}
}
