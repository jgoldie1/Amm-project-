import {GEOMETRY_PROOF_QUALITY} from '../src/data/StreetVerseQualityTarget.ts'
// Public synthetic preview adapter only; no private World Factory code or real-world map data.
import * as THREE from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {STREETVERSE_GLOBAL_CITIES} from '../src/data/StreetVerseGlobalRegistry.ts'
import {createPreviewMissionAnchors} from '../src/runtime/StreetVerseGeneratedDistrictMissionAnchors.ts'
import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

if(typeof globalThis.FileReader==='undefined')globalThis.FileReader=class{
 async readAsArrayBuffer(blob){try{this.result=await blob.arrayBuffer();this.onloadend?.({target:this})}catch(e){this.onerror?.(e)}}
 async readAsDataURL(blob){try{this.result='data:'+blob.type+';base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64');this.onloadend?.({target:this})}catch(e){this.onerror?.(e)}}
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
export function planPreview(cityId){
 const city=STREETVERSE_GLOBAL_CITIES.find(c=>c.id===cityId)
 if(!city)throw Error('Unknown registered city')
 const seed=parseInt(hash(city.id).slice(0,8),16)
 const buildings=[]
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  if(x===0||z===0)continue
  const h=5+((seed>>>((x+z+8)%24))%11)
  buildings.push({id:'block-'+(x+2)+'-'+(z+2),position:[x*24,h/2,z*24],size:[14,h,14]})
 }
 return {schema:'tryamm.global-builder.synthetic-preview.v1',cityId:city.id,cityName:city.name,source:'first-party fictional geometry',realWorldReconstruction:false,productionCertified:false,publishAuthority:false,quality:GEOMETRY_PROOF_QUALITY,registryStatus:city.status,spawn:[0,1.6,0],missionAnchors:createPreviewMissionAnchors(city.id,buildings),roads:[{position:[0,.02,0],size:[12,.04,120]},{position:[0,.02,0],size:[120,.04,12]}],buildings}
}
export async function buildPreview(cityId){
 const manifest=planPreview(cityId)
 const scene=new THREE.Scene()
 scene.name='synthetic-preview:'+cityId
 scene.userData={schema:manifest.schema,cityId,productionCertified:false,realWorldReconstruction:false}
 const box=(id,pos,size,color)=>{
  const m=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color}))
  m.name=id;m.position.set(...pos);scene.add(m)
 }
 box('ground',[0,-.15,0],[120,.3,120],0x647957)
 manifest.roads.forEach((r,i)=>box('road-'+i,r.position,r.size,0x434953))
 manifest.buildings.forEach(b=>box(b.id,b.position,b.size,0x8da3b5))
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true})
 const bytes=Buffer.from(buffer)
 if(bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid generated GLB')
 scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 return {manifest:{...manifest,geometry:{file:'preview.glb',bytes:bytes.length,sha256:hash(bytes),meshCount:manifest.buildings.length+3}},bytes}
}
export async function writePreview(cityId,output){
 const {manifest,bytes}=await buildPreview(cityId)
 const dir=path.join(output,manifest.cityId)
 await mkdir(dir,{recursive:true})
 await writeFile(path.join(dir,'preview.glb'),bytes)
 await writeFile(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
 return manifest
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const output=process.argv[2]||'test-results/global-builder-preview'
 const ids=process.argv.slice(3)
 const requested=ids.length?ids:['chicago','tampa','detroit','cleburne']
 const manifests=[]
 for(const id of requested)manifests.push(await writePreview(id,output))
 console.log(JSON.stringify({generated:manifests.map(m=>({city:m.cityId,meshes:m.geometry.meshCount,bytes:m.geometry.bytes,sha256:m.geometry.sha256})),scope:'synthetic geometry only',productionCertified:false,publishAuthority:false},null,2))
}
