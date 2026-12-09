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
