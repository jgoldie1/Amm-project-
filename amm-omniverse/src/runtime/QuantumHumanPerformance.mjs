// Original TRYAMM renderer-neutral performance playback; recorded poses, not camera tracking.
import {holoRigFrame} from './QuantumUniversalRig.mjs'
import {composeHumanDynamics} from './QuantumHumanDynamics.mjs'
export function preparePerformance({id,frames,aliases={},targetJoints}){
 if(!Array.isArray(frames)||!frames.length||frames.length>100000||!Array.isArray(targetJoints))throw new TypeError('Invalid performance')
 const counts=new Map();for(const j of targetJoints)counts.set(j,(counts.get(j)||0)+1)
 let previous=-1,signature
 const poses=frames.map((f,i)=>{
  if(!Number.isFinite(f.time)||f.time<0||f.time<=previous||!Array.isArray(f.transforms)||!f.transforms.length)throw new TypeError('Invalid frame time or pose')
  previous=f.time
  const transforms=f.transforms.map(t=>({...t,joint:Object.hasOwn(aliases,t.joint)?aliases[t.joint]:t.joint}))
  if(transforms.some(t=>counts.get(t.joint)!==1))throw Error('Unresolved target joint')
  const pose=holoRigFrame({id,sequence:i,transforms})
  const keys=JSON.stringify(pose.joints.map(t=>t.joint).sort())
  if(signature!==undefined&&signature!==keys)throw Error('Inconsistent joint coverage')
  signature=keys
  return {...pose,time:f.time}
 })
 return {id,poses,duration:poses.at(-1).time,requiresCalibration:true,visualCertified:false}
}
export function samplePerformance(clip,time,state,options={}){
 if(!Number.isFinite(time)||time<0||clip.id!==state.id)throw TypeError('Invalid playback')
 const poses=clip.poses
 let lo=0,hi=poses.length-1
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(poses[mid].time<=time)lo=mid;else hi=mid-1}
 const a=poses[lo],b=poses[Math.min(lo+1,poses.length-1)]
 const t=a===b?0:Math.max(0,Math.min(1,(time-a.time)/(b.time-a.time)))
 const next=new Map(b.joints.map(j=>[j.joint,j.quaternion]))
 const transforms=a.joints.map(j=>{const q=j.quaternion,r=next.get(j.joint);const sign=q.reduce((s,v,i)=>s+v*r[i],0)<0?-1:1;return {joint:j.joint,quaternion:q.map((v,i)=>v*(1-t)+sign*r[i]*t)}})
 return {pose:holoRigFrame({id:clip.id,sequence:lo,transforms}),dynamics:composeHumanDynamics(state,{...options,seconds:time}),finished:time>=clip.duration,visualCertified:false}
}
