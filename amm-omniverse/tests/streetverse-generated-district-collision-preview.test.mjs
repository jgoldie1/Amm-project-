import assert from 'node:assert/strict'
import * as THREE from 'three'
import {buildGeneratedDistrictCollisionBoxes,generatedDistrictBlocksMovement} from '../src/runtime/StreetVerseGeneratedDistrictCollision.ts'

const root=new THREE.Group()
const building=new THREE.Mesh(new THREE.BoxGeometry(8,14,6),new THREE.MeshBasicMaterial())
building.name='generated-preview-building'
building.position.set(10,7,0)
root.add(building)
const ground=new THREE.Mesh(new THREE.BoxGeometry(40,.1,40),new THREE.MeshBasicMaterial())
ground.name='generated-preview-ground'
ground.position.y=-.05
root.add(ground)
const colliders=buildGeneratedDistrictCollisionBoxes(root)
assert.equal(colliders.length,1,'solid building geometry becomes a blocker; ground is excluded')
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(10,0,0),colliders),true,'walking into the building is blocked')
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(0,0,0),colliders),false,'clear sidewalk remains traversable')
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(20,0,0),colliders),false,'movement outside the collider remains clear')
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(10,0,0),[]),false,'missing collision data fails open for preview movement')
console.log('StreetVerse generated-district collision preview contract passed')

import {buildConstructionGeometry} from '../src/runtime/StreetVerseConstructionGeometry.ts'
const district={source:'TRYAMM_SYNTHETIC',runtimeVerified:false,publishApproved:false,roads:[{x:0,z:40,width:8,depth:88}],buildings:[{x:20,z:20,width:20,depth:20,height:14}]}
const preview=buildConstructionGeometry(district)
assert.equal(preview.children.length,2)
const generated=buildGeneratedDistrictCollisionBoxes(preview)
assert.equal(generated.length,1)
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(20,2,20),generated),true)
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(0,2,20),generated),false)
assert.throws(()=>buildConstructionGeometry({...district,publishApproved:true}))
assert.throws(()=>buildConstructionGeometry({...district,buildings:[{...district.buildings[0],height:NaN}]}))
assert.throws(()=>buildConstructionGeometry({...district,buildings:Array(65).fill(district.buildings[0])}))
preview.traverse(object=>{if(object.isMesh){object.geometry.dispose();object.material.dispose()}})
console.log('Super VQuantum construction geometry and collision regression passed')

for(const dimension of ['width','depth'])assert.throws(()=>buildConstructionGeometry({...district,buildings:[{...district.buildings[0],[dimension]:100}]}),/Invalid geometry dimensions/)
const boundary=buildConstructionGeometry({...district,buildings:[{...district.buildings[0],width:90,depth:90}]})
assert.equal(buildGeneratedDistrictCollisionBoxes(boundary).length,1)
boundary.traverse(object=>{if(object.isMesh){object.geometry.dispose();object.material.dispose()}})

for(const dimensions of [{width:.4},{depth:.4},{height:1.6}])assert.throws(()=>buildConstructionGeometry({...district,buildings:[{...district.buildings[0],...dimensions}]}),/Invalid geometry dimensions/)

const minimum=buildConstructionGeometry({...district,buildings:[{...district.buildings[0],width:.45,depth:.45,height:1.65}]})
const minimumColliders=buildGeneratedDistrictCollisionBoxes(minimum)
assert.equal(minimumColliders.length,1)
assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(20,0,20),minimumColliders),true)
minimum.traverse(object=>{if(object.isMesh){object.geometry.dispose();object.material.dispose()}})
