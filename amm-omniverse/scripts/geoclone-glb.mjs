import * as THREE from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import './global-builder-preview.mjs'

export async function buildGeoCloneGLB(plan){
 if(plan?.schema!=='tryamm.geographic-footprint-plan.v1'||plan.productionCertified!==false||plan.publishAuthority!==false||plan.exactDigitalTwin!==false||!Array.isArray(plan.buildings)||!plan.buildings.length||plan.buildings.length>10000)throw Error('Invalid geographic review plan')
 const scene=new THREE.Scene()
 scene.name='GeoClone footprint review'
 scene.userData={source:plan.source,acquiredOn:plan.acquiredOn,origin:plan.origin,productionCertified:false,exactDigitalTwin:false}
 const material=new THREE.MeshStandardMaterial({color:0xb4a99c,roughness:.9})
 let meshCount=0,vertices=0
 const ringPoints=ring=>{
  if(!Array.isArray(ring)||ring.length<4||ring.length>10000||ring.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||Math.abs(v)>5000)))throw Error('Invalid metric ring')
  if(ring[0][0]!==ring.at(-1)[0]||ring[0][1]!==ring.at(-1)[1])throw Error('Unclosed metric ring')
  vertices+=ring.length
  if(vertices>500000)throw Error('Tile vertex budget exceeded')
  return ring.slice(0,-1).map(([x,z])=>new THREE.Vector2(x,-z))
 }
 try{
  for(const building of plan.buildings){
   if(!Number.isFinite(building.heightMeters)||building.heightMeters<=0||building.heightMeters>500||!Array.isArray(building.polygons)||!building.polygons.length)throw Error('Invalid building plan')
   for(const polygon of building.polygons){
    if(!Array.isArray(polygon)||!polygon.length)throw Error('Invalid polygon')
    const shape=new THREE.Shape(ringPoints(polygon[0]))
    for(const hole of polygon.slice(1))shape.holes.push(new THREE.Path(ringPoints(hole)))
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:building.heightMeters,bevelEnabled:false,steps:1})
    geometry.rotateX(-Math.PI/2)
    const mesh=new THREE.Mesh(geometry,material)
    mesh.name='footprint-'+building.id+'-'+meshCount++
    mesh.userData={buildingId:building.id,heightStatus:building.heightStatus,interiorStatus:'not-modeled'}
    scene.add(mesh)
   }
  }
  const bytes=Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true}))
  if(bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid GLB')
  return {bytes,manifest:{schema:'tryamm.geoclone.glb-review.v1',source:plan.source,acquiredOn:plan.acquiredOn,origin:plan.origin,inputSha256:plan.inputSha256??null,geometry:{file:'footprints.glb',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),meshCount},productionCertified:false,publishAuthority:false,exactDigitalTwin:false,licenseReviewRequired:true,walkabilityVerified:false}}
 }finally{
  scene.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
  material.dispose()
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [input,output]=process.argv.slice(2)
 if(!input||!output)throw Error('Usage: node geoclone-glb.mjs footprint-plan.json new-review-directory')
 const raw=await readFile(input)
 if(raw.length>50*1024*1024)throw Error('Plan too large')
 const {bytes,manifest}=await buildGeoCloneGLB(JSON.parse(raw))
 await mkdir(output)
 await writeFile(path.join(output,'footprints.glb'),bytes,{flag:'wx'})
 await writeFile(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'})
 console.log('Generated '+manifest.geometry.meshCount+' footprint meshes; review only')
}
