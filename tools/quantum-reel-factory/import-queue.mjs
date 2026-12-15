// Free-first import queue; no network or provider calls.
export const adapters=Object.freeze([
  {id:'manual-import',mode:'local',implemented:true},
  {id:'hosted-free-tier',mode:'manual',implemented:false},
  {id:'wan',mode:'external',implemented:false},
  {id:'ltx-video',mode:'external',implemented:false},
  {id:'comfyui',mode:'external',implemented:false},
  {id:'blender',mode:'external',implemented:false}
].map(Object.freeze));
export function prepareImportQueue(plan, assets=[]){
  if(!Array.isArray(plan?.clips)||plan.clips.length<1||plan.clips.length>100||!Array.isArray(assets))throw Error('Invalid plan');
  const ids=new Set();let seconds=0;
  for(const c of plan.clips){if(!c||!Number.isInteger(c.id)||ids.has(c.id)||c.start!==seconds||!Number.isInteger(c.duration)||c.duration<1||c.duration>30)throw Error('Invalid clip timeline');ids.add(c.id);seconds+=c.duration;}
  if(seconds!==plan.duration||seconds>300)throw Error('Timeline duration mismatch');
  const imports=new Map();
  for(const a of assets){if(!a||!ids.has(a.clipId)||imports.has(a.clipId)||!['image','video'].includes(a.kind)||typeof a.file!=='string'||!a.file||a.rightsReviewed!==true)throw Error('Invalid or unreviewed import');imports.set(a.clipId,a);}
  const queue=plan.clips.map(c=>({clipId:c.id,scene:c.scene,seconds:c.duration,asset:imports.get(c.id)||null}));
  return {queue,remaining:queue.filter(c=>!c.asset).length,seconds,paidGenerationCalls:0,automaticGeneration:false};
}
export function createRenderManifest(queue,{music,rightsReviewed,fictionalAdultReviewed}={}){
  if(queue?.remaining!==0||!Array.isArray(queue.queue)||queue.queue.some(c=>!c||!c.asset||c.asset.rightsReviewed!==true)||rightsReviewed!==true||fictionalAdultReviewed!==true)throw Error('Complete imported assets and manual rights review required');
  return {rightsReviewed,fictionalAdultReviewed,disclosure:'AI-generated fictional performer',shots:queue.queue.map(c=>({kind:c.asset.kind,file:c.asset.file,seconds:c.seconds})),...(music?{music}:{})};
}
