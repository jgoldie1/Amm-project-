import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const file=fs.readFileSync('public/tryamm-assets/meshy/characters/LaTeasia-V5.glb')
assert.equal(createHash('sha256').update(file).digest('hex'),'ab28d6b2684addba5f69ddae315ed4c046181e0e4255f0ad25aa956264e8c85f')
const doc=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
assert.equal(doc.images.length,3)
assert.ok(doc.materials[0].pbrMetallicRoughness.baseColorTexture)
assert.equal(doc.skins[0].joints.length,21)
for(const part of ['LeftArm','RightArm','RightUpLeg','LeftUpLeg','LeftFoot','RightFoot'])assert(doc.skins[0].joints.some(j=>doc.nodes[j].name===part))
// CPU deformation check. Image references checked above, no GPU or bitmap decoder needed.
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer,'')
assert.equal(animations.length,7)
const mesh=scene.getObjectByProperty('isSkinnedMesh',true),mixer=new T.AnimationMixer(scene)
const v=new T.Vector3()
for(const clip of animations){
 const action=mixer.clipAction(clip).play()
 let ymin=Infinity,ymax=-Infinity
 for(let i=0;i<12;i++){
  mixer.setTime(clip.duration*i/12);scene.updateMatrixWorld(true);mesh.skeleton.update()
  const b=new T.Box3()
  for(let j=0;j<mesh.geometry.attributes.position.count;j++){
   mesh.getVertexPosition(j,v);mesh.localToWorld(v)
   assert(Number.isFinite(v.lengthSq()));b.expandByPoint(v)
  }
  if(!i)console.log(clip.name,b.getSize(new T.Vector3()).toArray().map(x=>x.toFixed(2)))
  ymin=Math.min(ymin,b.min.y);ymax=Math.max(ymax,b.min.y)
  assert(b.max.y-b.min.y>1 && b.max.y-b.min.y<2.6)
 }
 console.log('foot range',ymin.toFixed(3),ymax.toFixed(3));action.stop()
}
const weights=mesh.geometry.attributes.skinWeight,ids=mesh.geometry.attributes.skinIndex
const used=new Set()
for(let i=0;i<weights.count;i++){
 let sum=0
 for(let j=0;j<4;j++){
  const weight=weights.getComponent(i,j),index=ids.getComponent(i,j)
  assert(index>=0&&index<21&&weight>=0)
  if(weight>0)used.add(index)
  sum+=weight
 }
 assert(Math.abs(sum-1)<.001)
}
console.log('Weighted joints',used.size,'vertices',weights.count)
