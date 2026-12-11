import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {composeQuantumScene} from '../data/QuantumSceneComposer'
import type {createQuantumGameBuildManifest} from '../data/QuantumGameBuildManifest'
type ScenePlan=ReturnType<typeof composeQuantumScene>
type Build=ReturnType<typeof createQuantumGameBuildManifest>
type LockedAsset=Build['assets'][number]
type Resolver=(asset:LockedAsset,signal?:AbortSignal)=>Promise<ArrayBuffer>
const abortCheck=(signal?:AbortSignal)=>{if(signal?.aborted)throw new Error('Scene loading aborted')}
export async function verifySceneGLB(asset:LockedAsset,bytes:ArrayBuffer){
 if(bytes.byteLength!==asset.bytes||bytes.byteLength<20)throw Error('Scene asset size mismatch')
 const view=new DataView(bytes)
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength)throw Error('Invalid scene GLB header')
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
 if(hash!==asset.sha256)throw Error('Scene asset hash mismatch')
 // Require self-contained GLBs: reject external buffer/image URI fetches.
 const len=view.getUint32(12,true)
 if(view.getUint32(16,true)!==0x4e4f534a||len>bytes.byteLength-20||len>8*1024*1024)throw Error('Invalid GLB JSON chunk')
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)))
 for(const resource of [...(json.buffers??[]),...(json.images??[])])if(resource.uri!==undefined)throw Error('External or embedded URI not permitted in scene GLB')
 return true
}
function disposeTree(root:THREE.Object3D){
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>()
 root.traverse(o=>{
  const m=o as THREE.Mesh
  if(!m.isMesh)return
  if(m.geometry)geometries.add(m.geometry)
  for(const mat of Array.isArray(m.material)?m.material:[m.material]){
   if(!mat)continue
   materials.add(mat)
   for(const value of Object.values(mat))if(value instanceof THREE.Texture)textures.add(value)
  }
 })
 textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose())
 root.removeFromParent()
}
export async function loadQuantumScene(build:Build,plan:ScenePlan,resolve:Resolver,signal?:AbortSignal){
 if(plan.gameId!==build.gameId||plan.publishAuthority!==false||build.publishAuthority!==false)throw Error('Scene/build mismatch')
 if(plan.placements.length>1000)throw Error('Preview scene placement budget exceeded')
 const assets=new Map(build.assets.map(a=>[a.id+'@'+a.version,a]))
 const root=new THREE.Group();root.name=plan.id
 const staticColliders:THREE.Box3[]=[]
 let loadedBytes=0
 try{
  for(const placement of plan.placements){
   abortCheck(signal)
   const asset=assets.get(placement.assetId+'@'+placement.version)
   if(!asset||asset.kind!=='glb'||asset.sha256!==placement.sha256)throw Error('Scene asset lock mismatch')
   if(placement.collision==='dynamic')throw Error('Dynamic physics integration required')
   loadedBytes+=asset.bytes
   if(loadedBytes>64*1024*1024)throw Error('Preview scene byte budget exceeded')
   const bytes=await resolve(asset,signal);abortCheck(signal)
   await verifySceneGLB(asset,bytes);abortCheck(signal)
   const gltf=await new GLTFLoader().parseAsync(bytes,'')
   const object=gltf.scene
   root.add(object);abortCheck(signal)
   object.name=placement.id
   object.position.set(placement.position[0],placement.position[1],placement.position[2])
   object.rotation.set(placement.rotation[0],placement.rotation[1],placement.rotation[2])
   object.scale.set(placement.scale[0],placement.scale[1],placement.scale[2])
   object.updateMatrixWorld(true)
   if(placement.collision==='static'){
    const box=new THREE.Box3().setFromObject(object)
    if(!box.isEmpty())staticColliders.push(box)
   }
  }
  root.userData={gameId:build.gameId,sceneId:plan.id,preview:true,productionCertified:false}
  return {root,staticColliders,spawn:new THREE.Vector3(plan.spawn[0],plan.spawn[1],plan.spawn[2]),loadedBytes,walkabilityVerified:false,publishAuthority:false,dispose:()=>disposeTree(root)}
 }catch(error){disposeTree(root);throw error}
}
