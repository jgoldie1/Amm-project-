// Original TRYAMM orchestration layer; fictional animation only, not medical simulation.
import {bindRigTracks} from './quantumRigBinding.mjs'
import {composeMotion} from './QuantumMotionComposer.mjs'
export const RIG_CHANNELS=Object.freeze(['body','face','hands','muscles','organs','hair','clothing','hologram'])
const kinds=new Set(['3d','metahuman','holohuman'])
const validId=x=>typeof x==='string'&&x.trim().length>0
export function inspectRig({id,kind,joints,aliases={},tracks=[]}){
 if(!validId(id)||!kinds.has(kind)||!Array.isArray(joints)||!joints.every(validId)||!Array.isArray(tracks))throw new TypeError('Invalid rig manifest')
 const duplicates=[...new Set(joints.filter((j,i)=>joints.indexOf(j)!==i))]
 const binding=tracks.length&&joints.length?bindRigTracks({tracks,joints,aliases}):{bindings:[],missing:tracks,compatible:false}
 return {id,kind,joints:[...joints],duplicates,binding,ready:duplicates.length===0&&binding.compatible,visualCertified:false}
}
export function planRigTransfer(source,target,tracks,aliases={}){
 if(!source?.ready||!target?.ready)return {compatible:false,bindings:[],reason:'unverified-rig'}
 return {...bindRigTracks({tracks,joints:target.joints??[],aliases}),requiresRetargetCalibration:true,visualCertified:false}
}
export function livingMotion({requests=[],clips=[],discomfort=0,energy=1}={}){
 if(!Number.isFinite(discomfort)||!Number.isFinite(energy))throw new TypeError('Invalid fictional state')
 const clamp=x=>Math.max(0,Math.min(1,x))
 return {layers:composeMotion(requests,clips),expression:clamp(discomfort),movementWeight:clamp(energy),fictional:true}
}
export function holoRigFrame({id,sequence,transforms}){
 if(!validId(id)||!Number.isSafeInteger(sequence)||sequence<0||!Array.isArray(transforms))throw new TypeError('Invalid frame')
 const seen=new Set()
 const joints=transforms.map(({joint,quaternion})=>{
  if(!validId(joint)||seen.has(joint)||!Array.isArray(quaternion)||quaternion.length!==4||!quaternion.every(Number.isFinite))throw new TypeError('Invalid joint')
  seen.add(joint);const n=Math.hypot(...quaternion);if(n<1e-8||!Number.isFinite(n))throw new TypeError('Invalid rotation')
  return {joint,quaternion:quaternion.map(v=>v/n)}
 })
 return {id,sequence,joints,transport:'renderer-neutral',visualCertified:false}
}
export function rigVaultRecord({id,revision,license,sha256,source}){
 if(![id,revision,license,source].every(validId)||!/^([a-f0-9]{64})$/.test(sha256??''))throw new TypeError('Incomplete asset provenance')
 return Object.freeze({id,revision,license,sha256,source,rightsVerified:false})
}
export function repairPlan(report){
 return {actions:[...report.duplicates.map(j=>({joint:j,action:'resolve-ambiguity'})),...report.binding.missing.map(t=>({joint:t.joint,action:'review-mapping'}))],autoModify:false}
}
