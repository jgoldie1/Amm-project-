import assert from 'node:assert/strict'
import * as THREE from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
const root=new THREE.Group()
const bone=new THREE.Bone()
const mesh=new THREE.SkinnedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial())
mesh.add(bone)
mesh.bind(new THREE.Skeleton([bone]))
root.add(mesh)
const a=clone(root),b=clone(root)
const am=a.children[0],bm=b.children[0]
assert.notEqual(am.skeleton.bones[0],bm.skeleton.bones[0])
assert.notEqual(am.skeleton.bones[0],bone)
assert.equal(am.skeleton.bones[0],am.children[0])
am.skeleton.bones[0].rotation.x=1
assert.equal(bm.skeleton.bones[0].rotation.x,0)
assert.equal(bone.rotation.x,0)
mesh.geometry.dispose()
mesh.material.dispose()
console.log('Independent character skeleton regression passed')
