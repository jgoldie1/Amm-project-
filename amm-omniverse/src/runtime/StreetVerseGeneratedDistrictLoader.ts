import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {assertGeometryProofQuality} from '../data/StreetVerseQualityTarget'
import {validateGeneratedDistrictMissionAnchors,type GeneratedDistrictMissionAnchor} from './StreetVerseGeneratedDistrictMissionDiscovery'

export type GeneratedDistrictId='chicago'|'tampa'|'detroit'
export type GeneratedDistrictResult={group:THREE.Group;cityName:string;cityId:GeneratedDistrictId;meshCount:number;sha256:string;missionAnchors:GeneratedDistrictMissionAnchor[]}

const allowed=new Set<GeneratedDistrictId>(['chicago','tampa','detroit'])

/** Integrates original synthetic preview assets into the StreetVerse world scene.
 * This is not a finished real-city map or production-certified level.
 */
export async function loadStreetVerseGeneratedDistrict(cityId:GeneratedDistrictId):Promise<GeneratedDistrictResult>{
 if(!allowed.has(cityId))throw new Error('Unsupported generated district')
 const base='/generated-assets/global-builder/'+cityId+'/'
 const manifestResponse=await fetch(base+'manifest.json',{cache:'no-store'})
 if(!manifestResponse.ok)throw new Error('Generated district manifest unavailable')
 const manifest=await manifestResponse.json()
 if(manifest.cityId!==cityId||manifest.schema!=='tryamm.global-builder.synthetic-preview.v1'||manifest.productionCertified!==false||manifest.publishAuthority!==false||manifest.realWorldReconstruction!==false||manifest.geometry?.file!=='preview.glb'||!Array.isArray(manifest.buildings))throw new Error('Rejected district manifest or authority flags')
 assertGeometryProofQuality(manifest.quality)
 const missionAnchors=validateGeneratedDistrictMissionAnchors(manifest.missionAnchors)
 const assetResponse=await fetch(base+'preview.glb',{cache:'no-store'})
 if(!assetResponse.ok)throw new Error('Generated district GLB unavailable')
 const bytes=await assetResponse.arrayBuffer()
 const view=new DataView(bytes)
 if(bytes.byteLength<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength||manifest.geometry.bytes!==bytes.byteLength)throw new Error('Invalid generated district GLB')
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
 if(digest!==manifest.geometry.sha256)throw new Error('Generated district integrity hash mismatch')
 const gltf=await new GLTFLoader().parseAsync(bytes,base)
 let meshCount=0
 gltf.scene.traverse(object=>{if((object as THREE.Mesh).isMesh)meshCount++})
 if(meshCount!==manifest.geometry.meshCount||meshCount<1)throw new Error('Generated district mesh count mismatch')
 gltf.scene.name='streetverse-generated-district-'+cityId
 gltf.scene.userData={source:'verified-synthetic-global-builder',cityId,cityName:manifest.cityName,sha256:digest,meshCount,productionCertified:false,publishAuthority:false}
 return{group:gltf.scene,cityName:manifest.cityName,cityId,meshCount,sha256:digest,missionAnchors}
}
