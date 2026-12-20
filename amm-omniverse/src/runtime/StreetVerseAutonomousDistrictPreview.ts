import * as THREE from 'three'
import {generateDistrict} from './StreetVerseAutonomousDistrictProof'
import {buildGeneratedDistrictCollisionBoxes} from './StreetVerseGeneratedDistrictCollision'
export function createAutonomousDistrictPreview(seed:number,blocks:number){
 const district=generateDistrict(seed,blocks)
 const root=new THREE.Group()
 root.name='autonomous-district-preview'
 const materials={home:new THREE.MeshStandardMaterial({color:0xb6a48e}),shop:new THREE.MeshStandardMaterial({color:0x7295a8}),civic:new THREE.MeshStandardMaterial({color:0xc3c8cf})}
 for(const b of district.buildings){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(b.width,b.height,b.depth),materials[b.kind])
  mesh.name=b.id
  mesh.position.set(b.x,b.height/2,b.z)
  root.add(mesh)
 }
 const colliders=buildGeneratedDistrictCollisionBoxes(root)
 return {district,root,colliders,dispose(){root.removeFromParent();root.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});Object.values(materials).forEach(m=>m.dispose());root.clear()}}
}
