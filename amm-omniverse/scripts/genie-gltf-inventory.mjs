import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function inspectGlb(bytes) {
  const b=Buffer.from(bytes);
  if(b.length<20 || b.readUInt32LE(0)!==0x46546c67 || b.readUInt32LE(4)!==2 || b.readUInt32LE(8)!==b.length) throw new Error('Invalid GLB header');
  const size=b.readUInt32LE(12);
  if(size%4 || size> b.length-20 || b.readUInt32LE(16)!==0x4e4f534a) throw new Error('Invalid GLB JSON chunk');
  const g=JSON.parse(b.subarray(20,20+size).toString('utf8'));
  if(g.asset?.version!=='2.0') throw new Error('Expected glTF 2.0');
  const nodes=g.nodes??[], accessors=g.accessors??[];
  const joints=new Set();
  for(const skin of g.skins??[]) for(const j of skin.joints??[]) {
    if(!Number.isInteger(j)||!nodes[j]) throw new Error('Invalid joint');
    joints.add(j);
  }
  const clips=(g.animations??[]).map(a=>{
    const channels=a.channels??[], samplers=a.samplers??[];
    let durationSeconds=0;
    for(const ch of channels){
      const s=samplers[ch.sampler], t=accessors[s?.input];
      if(!s||!t||t.type!=='SCALAR'||t.componentType!==5126||!nodes[ch.target?.node]||!accessors[s.output]||
        !Number.isFinite(t.max?.[0])||t.max[0]<0) throw new Error('Invalid animation metadata');
      durationSeconds=Math.max(durationSeconds,t.max[0]);
    }
    return {name:a.name??'',durationSeconds,trackCount:channels.length};
  });
  return {jointCount:joints.size,clips,metadataOnly:true,executionAuthorized:false};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=process.argv[2];
  if(!file) throw new Error('Usage: node genie-gltf-inventory.mjs character.glb');
  console.log(JSON.stringify({...inspectGlb(await readFile(file)),rigId:file},null,2));
}
