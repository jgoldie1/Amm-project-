import * as THREE from 'three'
import {loadQuantumScene} from './QuantumSceneRuntime'
import {createQuantumGameBuildManifest} from '../data/QuantumGameBuildManifest'
import {composeQuantumScene} from '../data/QuantumSceneComposer'
import {assertGeometryProofQuality} from '../data/StreetVerseQualityTarget'

export type GeneratedDistrictId='chicago'|'tampa'|'detroit'|'cleburne'
export type GeneratedDistrictResult={group:THREE.Group;cityName:string;meshCount:number;sha256:string}

const allowed=new Set<GeneratedDistrictId>(['chicago','tampa','detroit','cleburne'])

/** Integrates original synthetic preview assets into the StreetVerse world scene.
 * This is not a finished real-city map or production-certified level.
 */
export async function loadStreetVerseGeneratedDistrict(cityId:GeneratedDistrictId,signal?:AbortSignal):Promise<GeneratedDistrictResult>{
 if(!allowed.has(cityId))throw new Error('Unsupported generated district')
 const base='/generated-assets/global-builder/'+cityId+'/'
 const manifestResponse=await fetch(base+'manifest.json',{cache:'no-store',signal})
 if(!manifestResponse.ok)throw new Error('Generated district manifest unavailable')
 const manifest=await manifestResponse.json()
 if(manifest.cityId!==cityId||manifest.schema!=='tryamm.global-builder.synthetic-preview.v1'||manifest.productionCertified!==false||manifest.publishAuthority!==false||manifest.realWorldReconstruction!==false||manifest.geometry?.file!=='preview.glb'||!Array.isArray(manifest.buildings))throw new Error('Rejected district manifest or authority flags')
 assertGeometryProofQuality(manifest.quality)
 const asset={id:'district-'+cityId,version:'1.0.0',kind:'glb' as const,sha256:manifest.geometry.sha256,bytes:manifest.geometry.bytes,source:'first-party fictional geometry',license:'first-party preview',rights:'approved' as const,games:['streetverse']}
 const build=createQuantumGameBuildManifest({id:'streetverse',profile:'streetverse',worldKind:'fictional',targets:['web'],assets:[{id:asset.id,version:asset.version}]},[asset])
 const plan=composeQuantumScene(build,{id:'district-'+cityId,spawn:[0,1.6,0],placements:[{id:'district-geometry',assetId:asset.id,version:asset.version,position:[0,0,0],rotation:[0,0,0],scale:[1,1,1],collision:'none'}]})
 const runtime=await loadQuantumScene(build,plan,async(_asset,requestSignal)=>{
  const response=await fetch(base+'preview.glb',{cache:'no-store',signal:requestSignal})
  if(!response.ok)throw new Error('Generated district GLB unavailable')
  return response.arrayBuffer()
 },signal)
 const group=runtime.root
 const digest=asset.sha256
 let meshCount=0
 group.traverse(object=>{if((object as THREE.Mesh).isMesh)meshCount++})
 if(meshCount!==manifest.geometry.meshCount||meshCount<1){runtime.dispose();throw new Error('Generated district mesh count mismatch')}
 group.name='streetverse-generated-district-'+cityId
 group.userData={source:'verified-synthetic-global-builder',cityId,cityName:manifest.cityName,sha256:digest,meshCount,productionCertified:false,publishAuthority:false}
 return{group:group,cityName:manifest.cityName,meshCount,sha256:digest}
}
