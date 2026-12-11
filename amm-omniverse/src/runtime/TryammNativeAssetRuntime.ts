import * as THREE from 'three'
import {clone as cloneSkeleton} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  CIRCLE_PARK_NATIVE_PREVIEW_PLACEMENTS,
  TRYAMM_NATIVE_RUNTIME_ASSETS,
  type NativePlacement,
  type TryammNativeRuntimeAssetKey,
} from '../data/TryammNativeRuntimeAssetCatalog'

export interface NativeAssetLayerResult{
  group:THREE.Group
  loaded:number
  failed:Array<{asset:TryammNativeRuntimeAssetKey;url:string;reason:string}>
  usedUrls:string[]
}

type LoadFn=(url:string)=>Promise<THREE.Group>

function cloneForPlacement(source:THREE.Group){
  // SkeletonUtils remaps bones to each independently cloned character.
  const clone=cloneSkeleton(source) as THREE.Group
  clone.traverse(object=>{
    const mesh=object as THREE.Mesh
    if(mesh.isMesh){
      mesh.castShadow=true
      mesh.receiveShadow=true
      mesh.frustumCulled=!(mesh as THREE.SkinnedMesh).isSkinnedMesh
    }
  })
  return clone
}

function applyPlacement(object:THREE.Object3D,placement:NativePlacement){
  object.position.set(...placement.position)
  object.rotation.y=placement.rotationY??0
  const scale=placement.scale??1
  if(Array.isArray(scale))object.scale.set(...scale)
  else object.scale.setScalar(scale)
  object.name=placement.label??`native-${placement.asset}`
  object.userData={
    ...object.userData,
    tryammNativeAsset:placement.asset,
    previewVisualOnly:true,
    collisionAuthority:'primitive-runtime',
  }
}

export async function loadTryammNativeCircleParkLayer(options?:{
  placements?:NativePlacement[]
  load?:LoadFn
  timeoutMs?:number
}):Promise<NativeAssetLayerResult>{
  const placements=options?.placements??CIRCLE_PARK_NATIVE_PREVIEW_PLACEMENTS
  const loader=new GLTFLoader()
  const defaultLoad:LoadFn=async url=>{
    const gltf=await loader.loadAsync(url)
    return gltf.scene
  }
  const load=options?.load??defaultLoad

  const group=new THREE.Group()
  group.name='TRYAMM-Native-CirclePark-Preview-Layer'
  group.userData={
    provider:'tryamm-native',
    state:'PREVIEW',
    visualOnly:true,
    collisionAuthority:'existing-gameplay-runtime',
  }

  const byKey=new Map<TryammNativeRuntimeAssetKey,THREE.Group>()
  const failed:NativeAssetLayerResult['failed']=[]
  const usedUrls=new Set<string>()

  const uniqueKeys=[...new Set(placements.map(item=>item.asset))]
  // A missing or stalled optional scenery GLB must not indefinitely block the playable
  // character loader, which runs after this layer resolves. Bound each asset request.
  const timeoutMs=THREE.MathUtils.clamp(options?.timeoutMs??12000,1500,30000)
  await Promise.all(uniqueKeys.map(async key=>{
    const asset=TRYAMM_NATIVE_RUNTIME_ASSETS[key]
    let timer:ReturnType<typeof setTimeout>|undefined
    let expired=false
    try{
      const object=await Promise.race([
        load(asset.url).then(group=>{if(expired){disposeNativeAssetLayer(group);throw Error('Late scenery asset discarded')}return group}),
        new Promise<never>((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error('Native scenery timed out'))},timeoutMs)}),
      ])
      byKey.set(key,object)
      usedUrls.add(asset.url)
    }catch(error){
      failed.push({asset:key,url:asset.url,reason:String((error as Error)?.message||error)})
    }finally{if(timer!==undefined)clearTimeout(timer)}
  }))

  let loaded=0
  for(const placement of placements){
    const source=byKey.get(placement.asset)
    if(!source)continue
    const object=cloneForPlacement(source)
    applyPlacement(object,placement)
    group.add(object)
    loaded+=1
  }

  return{group,loaded,failed,usedUrls:[...usedUrls]}
}

export function disposeNativeAssetLayer(group:THREE.Object3D){
  const geometries=new Set<THREE.BufferGeometry>()
  const materials=new Set<THREE.Material>()
  const textures=new Set<THREE.Texture>()
  group.traverse(object=>{
    const mesh=object as THREE.Mesh
    if(mesh.geometry)geometries.add(mesh.geometry)
    const list=Array.isArray(mesh.material)?mesh.material:mesh.material?[mesh.material]:[]
    for(const material of list){
      materials.add(material)
      for(const value of Object.values(material)){
        if(value instanceof THREE.Texture)textures.add(value)
      }
    }
  })
  textures.forEach(texture=>texture.dispose())
  materials.forEach(material=>material.dispose())
  geometries.forEach(geometry=>geometry.dispose())
}
