import {createQuantumGamePlan,type QuantumGameProfile,type QuantumGameModule} from './QuantumGameCreationEngine.ts'
import {registerQuantumAssets,type QuantumAsset} from './QuantumSharedAssetLibrary.ts'

export const QUANTUM_BUILD_TARGETS=['web','mobile-web','desktop-web','webxr'] as const
export type QuantumBuildTarget=typeof QUANTUM_BUILD_TARGETS[number]
export function createQuantumGameBuildManifest(input:{id:string;profile:QuantumGameProfile;worldKind:'fictional'|'geographic';modules?:readonly QuantumGameModule[];targets:readonly QuantumBuildTarget[];assets:readonly {id:string;version:string}[]},catalog:readonly QuantumAsset[]){
 const plan=createQuantumGamePlan(input)
 if(!Array.isArray(input.targets)||!input.targets.length||input.targets.some(t=>!QUANTUM_BUILD_TARGETS.includes(t)))throw Error('Invalid build targets')
 if(!Array.isArray(input.assets)||input.assets.length>10000)throw Error('Invalid asset selection')
 const targets=[...new Set(input.targets)].sort()
 if(targets.includes('webxr')&&!plan.modules.some(m=>m.id==='xr'))throw Error('WebXR target requires XR module')
 const library=registerQuantumAssets(catalog),seen=new Set<string>()
 const assets=input.assets.map(ref=>{
  const key=ref.id+'@'+ref.version
  if(seen.has(key))throw Error('Duplicate build asset')
  seen.add(key)
  const asset=library.resolve(ref.id,ref.version,input.id)
  return {id:asset.id,version:asset.version,kind:asset.kind,sha256:asset.sha256,bytes:asset.bytes,source:asset.source,license:asset.license}
 }).sort((a,b)=>a.id.localeCompare(b.id)||a.version.localeCompare(b.version))
 const totalAssetBytes=assets.reduce((sum,a)=>sum+a.bytes,0)
 if(!Number.isSafeInteger(totalAssetBytes))throw Error('Asset budget overflow')
 return {schema:'tryamm.quantum-game-build-manifest.v1',gameId:plan.id,profile:plan.profile,worldKind:plan.worldKind,targets,modules:plan.modules,assets,totalAssetBytes,releaseGates:plan.releaseGates,status:'planned' as const,compiled:false,assetsVerified:false,productionCertified:false,publishAuthority:false,canCharge:false}
}
