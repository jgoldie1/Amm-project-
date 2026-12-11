import * as THREE from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {createHash} from 'node:crypto'
import './global-builder-preview.mjs'
export async function buildStreetReview(collection,origin){
 if(collection?.type!=='FeatureCollection'||!Array.isArray(collection.features)||!collection.features.length||collection.features.length>=2000)throw Error('Invalid or truncated street collection')
 const scene=new THREE.Scene(),materials=[0x34383e,0xbcb8ae].map(color=>new THREE.MeshStandardMaterial({color}))
 const nodes=new Map(),edges=[];let segments=0
 const project=p=>{
  if(!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1]))throw Error('Invalid street coordinate')
  return [(p[0]-origin[0])*Math.PI/180*6378137*Math.cos(origin[1]*Math.PI/180),-(p[1]-origin[1])*Math.PI/180*6378137]
 }
 const node=p=>{const id=p.map(v=>Math.round(v*10)).join(':');if(!nodes.has(id))nodes.set(id,{id,position:p});return id}
 try{
 for(const f of collection.features){
 const lines=f.geometry?.type==='LineString'?[f.geometry.coordinates]:f.geometry?.type==='MultiLineString'?f.geometry.coordinates:null
 if(!lines)throw Error('Unsupported street geometry')
 for(const line of lines)for(let i=1;i<line.length;i++){
 const a=project(line[i-1]),b=project(line[i]);if(Math.hypot(...a)>1500||Math.hypot(...b)>1500)continue
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<.1)continue
 if(++segments>15000)throw Error('Street segment budget exceeded')
 edges.push({from:node(a),to:node(b),lengthMeters:length})
 for(const [offset,width,mat,y] of [[0,8,0,.02],[-5,1.8,1,.04],[5,1.8,1,.04]]){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,.04,length),materials[mat])
 mesh.position.set((a[0]+b[0])/2+offset*dz/length,y,(a[1]+b[1])/2-offset*dx/length)
 mesh.rotation.y=Math.atan2(dx,dz);mesh.name='street-review-'+segments+'-'+offset;scene.add(mesh)
 }
 }
 }
 if(!segments)throw Error('No bounded street segments')
 const bytes=Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true}))
 return {bytes,graph:{nodes:[...nodes.values()],edges,topologyVerified:false,pedestrianSafetyVerified:false},manifest:{schema:'tryamm.geoclone.street-review.v1',segments,meshCount:segments*3,sha256:createHash('sha256').update(bytes).digest('hex'),roadWidthMeters:8,sidewalkWidthMeters:1.8,widthsEstimated:true,walkabilityVerified:false,publishAuthority:false}}
 }finally{scene.traverse(o=>{if(o.isMesh)o.geometry.dispose()});materials.forEach(m=>m.dispose())}
}
