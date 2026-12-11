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
assert.ok(Math.abs(bm.skeleton.bones[0].rotation.x)<1e-8)
assert.ok(Math.abs(bone.rotation.x)<1e-8)
// Verify an actual animation clip changes only its own rig.
const ab=am.skeleton.bones[0],bb=bm.skeleton.bones[0]
ab.name='test-bone';bb.name='test-bone'
const clip=new THREE.AnimationClip('turn',1,[new THREE.NumberKeyframeTrack('test-bone.rotation[x]',[0,1],[0,0.8])])
const mixer=new THREE.AnimationMixer(a)
mixer.clipAction(clip).play()
mixer.update(0.5)
assert.ok(Math.abs(ab.rotation.x-0.4)<1e-6)
assert.ok(Math.abs(bb.rotation.x)<1e-8)
mixer.stopAllAction()
mixer.uncacheRoot(a)
mesh.geometry.dispose()
mesh.material.dispose()
console.log('Independent character skeleton regression passed')
