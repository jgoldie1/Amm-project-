import * as THREE from 'three'
import {CAMPUS_FACULTY,facultyMember} from '../education/quantumFaculty.ts'
export const NOVA_CAMPUS_STATIONS=[
 {id:'GV01',x:-2.5,z:55.5},
 {id:'GV05',x:18,z:24.4},
 {id:'GV06',x:34,z:-21},
] as const
// Three lightweight holographic teaching stations share original geometry and materials.
// This is not a production skinned or photorealistic MetaHuman asset.
export function installNovaCampusInstructors(root:THREE.Group){
 const group=new THREE.Group();group.name='nova-campus-instructors';root.add(group)
 const geometries:THREE.BufferGeometry[]=[]
 const geo=<T extends THREE.BufferGeometry>(g:T)=>{geometries.push(g);return g}
 const facultyMaterials:THREE.Material[]=[]
 const trim=new THREE.MeshStandardMaterial({color:0x7ad9e3,emissive:0x146d84})
 const base=new THREE.MeshBasicMaterial({color:0x69e7ff,transparent:true,opacity:.6})
 const torso=geo(new THREE.CapsuleGeometry(.22,.38,5,12)),head=geo(new THREE.SphereGeometry(.145,16,12)),hairGeo=geo(new THREE.SphereGeometry(.15,16,10,0,Math.PI*2,0,Math.PI*.52))
 const leg=geo(new THREE.CapsuleGeometry(.074,.32,4,8)),arm=geo(new THREE.CapsuleGeometry(.059,.24,4,8)),hand=geo(new THREE.SphereGeometry(.065,10,8)),shoe=geo(new THREE.BoxGeometry(.15,.10,.26)),ring=geo(new THREE.RingGeometry(.45,.54,28))
 const mesh=(parent:THREE.Object3D,g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
 for(const station of NOVA_CAMPUS_STATIONS){
  const actor=new THREE.Group();actor.name='nova-instructor-'+station.id;actor.position.set(station.x,0,station.z)
  const faculty=facultyMember(CAMPUS_FACULTY[station.id]);
  const uniform=new THREE.MeshStandardMaterial({color:faculty.color,emissive:0x102531,roughness:.65}),skin=new THREE.MeshStandardMaterial({color:faculty.skin,roughness:.8}),hair=new THREE.MeshStandardMaterial({color:faculty.hair});
  facultyMaterials.push(uniform,skin,hair);
  actor.userData={characterId:faculty.id,displayName:faculty.name,stationId:station.id,educationalOnly:true,visualTier:'procedural-fallback',productionModel:false}
  group.add(actor)
  mesh(actor,torso,uniform,0,1.12,0)
  mesh(actor,head,skin,0,1.64,0)
  mesh(actor,hairGeo,hair,0,1.65,0)
  for(const side of [-1,1]){
   mesh(actor,leg,uniform,side*.115,.34,0)
   mesh(actor,shoe,hair,side*.115,.065,.055)
   const upper=mesh(actor,arm,uniform,side*.30,1.12,0);upper.rotation.z=side*.2
   const lower=mesh(actor,arm,uniform,side*.36,.86,.05);lower.rotation.x=-.27
   mesh(actor,hand,skin,side*.36,.69,.09)
  }
  mesh(actor,geo(new THREE.BoxGeometry(.12,.10,.025)),trim,.10,1.30,.23)
  const marker=mesh(actor,ring,base,0,.035,0);marker.rotation.x=-Math.PI/2
 }
 return {root:group,dispose:()=>{group.removeFromParent();geometries.forEach(g=>g.dispose());[...facultyMaterials,trim,base].forEach(m=>m.dispose())}}
}
