// Inspect only the pinned original GLBs in the repository. No downloads, paid services or writes.
import {readFile,stat,realpath} from 'node:fs/promises'
import {resolve,dirname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const manifest=JSON.parse(await readFile(resolve(root,'config/streetverse-original-three-cast-manifest.json'),'utf8'))
export function inspectGlb(bytes,entry){
 const invalid={id:entry.id,status:'INVALID',joints:0,clips:0}
 try{
  if(bytes.length!==entry.sizeBytes||createHash('sha256').update(bytes).digest('hex')!==entry.sha256||bytes.length<20||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)return invalid
  const jsonLength=bytes.readUInt32LE(12)
  if(jsonLength===0||jsonLength%4||20+jsonLength>bytes.length||bytes.readUInt32LE(16)!==0x4e4f534a)return invalid
  const gltf=JSON.parse(bytes.subarray(20,20+jsonLength).toString('utf8'))
  if(gltf.asset?.version!=='2.0'||!gltf.meshes?.length||!gltf.nodes?.length||!gltf.skins?.length||!gltf.animations?.length)return invalid
  const joints=new Set()
  for(const skin of gltf.skins){
   if(!Array.isArray(skin.joints)||!skin.joints.length)return invalid
   for(const j of skin.joints){if(!Number.isInteger(j)||j<0||j>=gltf.nodes.length)return invalid;joints.add(j)}
  }
  for(const a of gltf.animations)if(!Array.isArray(a.channels)||!a.channels.length||!Array.isArray(a.samplers)||!a.samplers.length||a.channels.some(c=>!Number.isInteger(c.sampler)||!a.samplers[c.sampler]||!Number.isInteger(c.target?.node)||!gltf.nodes[c.target.node]))return invalid
  return {id:entry.id,status:'MATCHED',joints:joints.size,clips:gltf.animations.length}
 }catch{return invalid}
}
export async function auditOriginalCast(base=root){
 return Promise.all(manifest.models.map(async entry=>{
  const status=s=>({id:entry.id,status:s,joints:0,clips:0})
  try{
   const dir=resolve(base,manifest.basePath),path=resolve(dir,entry.filename)
   const actual=await realpath(path),actualDir=await realpath(dir)
   if(!actual.startsWith(actualDir+sep))return status('INVALID')
   const info=await stat(actual)
   if(!info.isFile()||info.size!==entry.sizeBytes)return status('INVALID')
   return inspectGlb(await readFile(actual),entry)
  }catch(e){return status(e?.code==='ENOENT'?'MISSING':'INVALID')}
 }))
}
export async function localObservations(){
 const path=process.env.TRYAMM_GUARDIAN_OBSERVATIONS
 if(!path)return {}
 const info=await stat(path)
 if(!info.isFile()||info.size>16384)throw Error('Guardian observations unavailable')
 return JSON.parse(await readFile(path,'utf8'))
}
