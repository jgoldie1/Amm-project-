import * as THREE from 'three'
export type StudioHuman='ARIA'|'NOVA'
export function parseStudioHuman(value:string|null):StudioHuman|null{return value==='aria'?'ARIA':value==='nova'?'NOVA':null}
export function createStudioHuman(person:StudioHuman){
 const object=new THREE.Group()
 object.name='quantum-human-'+person.toLowerCase()
 object.userData={characterId:person.toLowerCase(),displayName:person,proceduralPrototype:true,photorealistic:false}
 const cloth=new THREE.MeshStandardMaterial({color:person==='ARIA'?0x9b83ec:0x36bba7})
 const skin=new THREE.MeshStandardMaterial({color:0xbc8868})
 const dark=new THREE.MeshStandardMaterial({color:0x252e49})
 function joint(parent:THREE.Object3D,x:number,y:number){const g=new THREE.Group();g.position.set(x,y,0);parent.add(g);return g}
 function mesh(parent:THREE.Object3D,geo:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 const hips=joint(object,0,.9)
 mesh(hips,new THREE.BoxGeometry(.35,.2,.25),cloth,0,0)
 mesh(hips,new THREE.CapsuleGeometry(.22,.32,4,8),cloth,0,.30)
 mesh(hips,new THREE.SphereGeometry(.18,12,8),skin,0,.72)
 mesh(hips,new THREE.SphereGeometry(.182,12,8,0,Math.PI*2,0,Math.PI*.48),dark,0,.74)
 const limbs=[-1,1].map(side=>{
  const arm=joint(hips,side*.27,.43);mesh(arm,new THREE.CapsuleGeometry(.065,.32,4,8),cloth,0,-.20)
  const leg=joint(hips,side*.11,-.08);mesh(leg,new THREE.CapsuleGeometry(.085,.48,4,8),cloth,0,-.32);mesh(leg,new THREE.BoxGeometry(.14,.12,.24),dark,0,-.74,.045)
  return {arm,leg}
 })
 const tick=(now:number,moving:boolean,seated:boolean)=>{
  limbs.forEach(({arm,leg},i)=>{const swing=moving?Math.sin(now*.009+i*Math.PI)*.48:0;arm.rotation.x=seated?-.65:-swing;leg.rotation.x=seated?-Math.PI/2:swing})
 }
 const dispose=()=>{object.removeFromParent();object.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});cloth.dispose();skin.dispose();dark.dispose()}
 return {object,tick,dispose}
}
