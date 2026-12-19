import {monroeRig} from './MonroeRig.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import catalog from '../../config/streetverse-original-three-cast-manifest.json' with {type:'json'}

export async function loadPlayer(id,signal){
 const spec=catalog.models.find(m=>m.id===id)
 if(!spec)throw Error('Unknown cast member')
 const response=await fetch('/tryamm-assets/meshy/characters/'+spec.filename,{signal,redirect:'error'})
 if(!response.ok)throw Error('Model unavailable')
 const buf=await response.arrayBuffer()
 if(buf.byteLength!==spec.sizeBytes)throw Error('Incorrect file size')
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!==spec.sha256)throw Error('Identity check failed')
 const source=await new GLTFLoader().parseAsync(buf,'')
 const {scene,animations}=id==='lateasia-monroe'?monroeRig(source.scene):source
 const root=new T.Group(),mixer=new T.AnimationMixer(scene)
 root.add(scene)
 function dispose(){
  mixer.stopAllAction();mixer.uncacheRoot(scene);root.removeFromParent()
  scene.traverse(o=>{
   o.geometry?.dispose();o.skeleton?.dispose()
   for(const m of [].concat(o.material||[])){
    for(const v of Object.values(m))if(v?.isTexture)v.dispose()
    m.dispose()
   }
  })
 }
 try{
  let joints=0
  scene.traverse(o=>{if(o.isSkinnedMesh)joints=Math.max(joints,o.skeleton.bones.length)})
  const walk=animations.find(a=>/walk/i.test(a.name)&&! /diagnostic/i.test(a.name))||
    animations.find(a=>/run/i.test(a.name)&&! /jump|diagnostic/i.test(a.name))
  if(!joints||!walk?.tracks.length||!(walk.duration>0))throw Error('No usable locomotion rig')
  const action=mixer.clipAction(walk).play()
  mixer.update(0)
  scene.updateMatrixWorld(true)
  // BJ V15 hides optional pieces with zero scale. A singular skin transform
  // cannot be inverted. Keep those leaf meshes hidden and out of sizing.
  const bounds=new T.Box3()
  scene.traverse(o=>{
   if(!o.isMesh)return
   if(id==='bj-stubbs'&&!o.children.length&&o.scale.lengthSq()===0){
    o.visible=false
    return
   }
   bounds.union(new T.Box3().setFromObject(o,true))
  })
  const size=bounds.getSize(new T.Vector3())
  if(bounds.isEmpty()||!size.toArray().every(Number.isFinite)||size.y<=0)throw Error('Invalid body bounds')
  const c=bounds.getCenter(new T.Vector3())
  const pivot=new T.Group()
  pivot.add(scene);root.add(pivot)
  pivot.position.set(-c.x,-bounds.min.y,-c.z)
  root.scale.setScalar(1.76/size.y)
  return {root,joints,clip:walk.name,dispose,animate(dt,moving){
   action.paused=!moving
   if(moving)mixer.update(dt)
   else if(action.time!==0){action.time=0;mixer.update(0)}
  }}
 }catch(e){dispose();throw e}
}
