import {createHash} from 'node:crypto';
import {compileSkeletonGlb} from './quantumAnimationCompiler.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const finite=(v)=>typeof v==='number'&&Number.isFinite(v);
const LIMIT=100000;
/** Non-destructive, bounded repair of original animation source.
 * Does not infer missing anatomy, resample motion, or authorize publication.
 */
export function recoverAnimation(source){
 if(!source||typeof source.name!=='string'||!source.name.trim()||!Array.isArray(source.joints)||!source.joints.length||source.joints.length>256)throw Error('invalid_animation_source');
 const names=new Set(),repairs=[];let count=0;
 const joints=source.joints.map((j,i)=>{
  if(!j||typeof j.name!=='string'||!j.name.trim()||names.has(j.name)||!(j.parent===null||Number.isInteger(j.parent)&&j.parent>=0&&j.parent<i)||!Array.isArray(j.translation)||j.translation.length!==3||!j.translation.every(finite))throw Error('invalid_joint_hierarchy');
  names.add(j.name);const out={name:j.name,parent:j.parent,translation:[...j.translation]};
  if(j.frames===undefined)return out;
  if(!Array.isArray(j.frames)||j.frames.length<2||(count+=j.frames.length)>LIMIT)throw Error('invalid_frame_budget');
  const frames=[];let previous=null;
  for(const f of j.frames){
   if(!f||!finite(f.time)||f.time<0||!Array.isArray(f.rotation)||f.rotation.length!==4||!f.rotation.every(finite))throw Error('invalid_keyframe');
   const n=Math.hypot(...f.rotation);if(!finite(n)||n<1e-8)throw Error('unrepairable_rotation');
   let q=f.rotation.map(v=>v/n);
   if(previous&&previous.rotation.reduce((a,v,k)=>a+v*q[k],0)<0){q=q.map(v=>-v);repairs.push({joint:j.name,time:f.time,kind:'quaternion_sign_continuity'});}
   if(Math.abs(n-1)>1e-6)repairs.push({joint:j.name,time:f.time,kind:'quaternion_normalization'});
   if(previous&&f.time<=previous.time){
    if(f.time===previous.time&&q.every((v,k)=>Math.abs(v-previous.rotation[k])<1e-7)){repairs.push({joint:j.name,time:f.time,kind:'identical_duplicate_removed'});continue;}
    throw Error('conflicting_or_unordered_keyframe');
   }
   if(previous&&Math.fround(f.time)<=Math.fround(previous.time))throw Error('float32_time_collision');
   previous={time:f.time,rotation:q};frames.push(previous);
  }
  if(frames.length<2)throw Error('insufficient_unique_frames');
  return {...out,frames};
 });
 const repaired={name:source.name,joints};
 const bytes=compileSkeletonGlb(repaired);
 const verified=verifyAnimationGlb(bytes);
 return {sourceDigest:sha(JSON.stringify({name:source.name,joints:source.joints})),repaired,repairs,bytes,artifactDigest:sha(bytes),verified,publicationAuthorized:false};
}
export function verifyAnimationGlb(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<28||bytes.length>16000000||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('invalid_glb_header');
 const len=bytes.readUInt32LE(12),offset=20+len;
 if(len%4||offset+8>bytes.length||bytes.readUInt32LE(16)!==0x4e4f534a||bytes.readUInt32LE(offset+4)!==0x004e4942||offset+8+bytes.readUInt32LE(offset)!==bytes.length)throw Error('invalid_glb_chunks');
 const j=JSON.parse(bytes.subarray(20,offset)),bin=bytes.subarray(offset+8);
 if(j.asset?.generator!=='TRYAMM Quantum Animation Compiler'||!Array.isArray(j.nodes)||!Array.isArray(j.animations)||j.animations.length!==1||j.buffers?.length!==1||j.buffers[0].byteLength!==bin.length)throw Error('invalid_animation_document');
 const a=j.animations[0];if(!Array.isArray(a.channels)||!a.channels.length||!Array.isArray(a.samplers))throw Error('missing_animation_channels');
 const seen=new Set();
 function read(index,type,width){
  const x=j.accessors?.[index],v=j.bufferViews?.[x?.bufferView];
  if(!x||!v||x.componentType!==5126||x.type!==type||!Number.isInteger(x.count)||x.count<2||x.count>LIMIT||v.buffer!==0||!Number.isInteger(v.byteOffset)||v.byteOffset<0||v.byteOffset%4||v.byteLength!==x.count*width*4||v.byteOffset+v.byteLength>bin.length)throw Error('invalid_animation_accessor');
  return Array.from({length:x.count},(_,i)=>Array.from({length:width},(_,k)=>bin.readFloatLE(v.byteOffset+(i*width+k)*4)));
 }
 for(const c of a.channels){
  if(c.target?.path!=='rotation'||!Number.isInteger(c.target.node)||!j.nodes[c.target.node]||seen.has(c.target.node))throw Error('invalid_channel');seen.add(c.target.node);
  const s=a.samplers[c.sampler];if(!s||s.interpolation!=='LINEAR')throw Error('invalid_sampler');
  const t=read(s.input,'SCALAR',1),q=read(s.output,'VEC4',4);
  if(t.length!==q.length||!t.every((v,i)=>finite(v[0])&&v[0]>=0&&(!i||v[0]>t[i-1][0])))throw Error('invalid_export_timing');
  if(!q.every((v,i)=>v.every(finite)&&Math.abs(Math.hypot(...v)-1)<1e-5&&(!i||q[i-1].reduce((d,k,z)=>d+k*v[z],0)>=-1e-6)))throw Error('invalid_export_rotation');
 }
 return {channels:a.channels.length,sha256:sha(bytes),structuralPass:true,visualAcceptance:false};
}
