// Offline geometry export. No network, publication, or gameplay certification.
import * as THREE from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {createHash} from 'node:crypto'
import {planGeoDistrict} from './streetverse-geo-district.mjs'
import {reviewWorldSource} from './streetverse-global-grid.mjs'
const hash=b=>createHash('sha256').update(b).digest('hex')
if(typeof globalThis.FileReader==='undefined')globalThis.FileReader=class{
 async readAsArrayBuffer(blob){try{this.result=await blob.arrayBuffer();this.onloadend?.({target:this})}catch(e){this.onerror?.(e)}}
 async readAsDataURL(blob){try{this.result='data:'+blob.type+';base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64');this.onloadend?.({target:this})}catch(e){this.onerror?.(e)}}
}
export async function exportGeoDistrict(input){
 const plan=planGeoDistrict(input)
 for(const kind of ['roads','buildings']){
  const source=plan.sources.find(s=>s.kind===kind)
  if(!reviewWorldSource(source,'derive')||!reviewWorldSource(source,'store')||source.sha256!==plan.sourceDigests[kind])throw Error('Source approval or digest mismatch: '+kind)
 }
 const plannedMeshes=plan.roadPaths.reduce((n,r)=>n+r.points.length-1,0)+plan.footprints.length;
 if(plannedMeshes>4000||plan.footprints.some(b=>b.points.length>512))throw Error('Mesh complexity budget exceeded');
 const scene=new THREE.Scene(),roadMat=new THREE.MeshStandardMaterial({color:0x454952}),buildingMat=new THREE.MeshStandardMaterial({color:0x9ea9b5});
 scene.name='geographic-district-preview:'+plan.cityId
 scene.userData={cityId:plan.cityId,geometryOnly:true,productionCertified:false,playableCityVerified:false}
 let meshCount=0
 function add(geometry,material,name){const mesh=new THREE.Mesh(geometry,material);mesh.name=name;scene.add(mesh);meshCount++;return mesh}
 try{
  for(const [i,road] of plan.roadPaths.entries()){
   for(let j=1;j<road.points.length;j++){
    const [ax,az]=road.points[j-1],[bx,bz]=road.points[j],dx=bx-ax,dz=bz-az;
    const length=Math.hypot(dx,dz);
    const m=add(new THREE.BoxGeometry(road.widthMeters,.08,length),roadMat,'road-'+i+'-'+j)
    m.position.set((ax+bx)/2,.04,(az+bz)/2);m.rotation.y=Math.atan2(dx,dz)
   }
  }
  for(const [i,b] of plan.footprints.entries()){
   const shape=new THREE.Shape(b.points.map(([x,z])=>new THREE.Vector2(x,-z)))
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:b.heightMeters,bevelEnabled:false,steps:1,curveSegments:1})
   geometry.rotateX(-Math.PI/2)
   const a=geometry.getAttribute('position')
   if(!a||a.count<12||Array.from(a.array).some(v=>!Number.isFinite(v))) {geometry.dispose();throw Error('Invalid footprint mesh')}
   add(geometry,buildingMat,'building-'+i)
  }
  const bytes=Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true}))
  if(bytes.length<20||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid GLB')
  return {bytes,manifest:{...plan,schema:'tryamm.global-builder.geo-preview.v1',geometry:{file:'district.glb',sha256:hash(bytes),bytes:bytes.length,meshCount},estimatedDimensions:true,collisionVerified:false,navigationVerified:false}}
 }finally{scene.traverse(o=>{if(o.isMesh)o.geometry.dispose()});roadMat.dispose();buildingMat.dispose()}
}
