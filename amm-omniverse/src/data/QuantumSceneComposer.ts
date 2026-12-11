import type {createQuantumGameBuildManifest} from './QuantumGameBuildManifest'
type Build=ReturnType<typeof createQuantumGameBuildManifest>
type Vec=readonly [number,number,number]
export type QuantumScenePlacement={id:string;assetId:string;version:string;position:Vec;rotation:Vec;scale:Vec;collision:'none'|'static'|'dynamic'}
const validId=(s:string)=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(s)
const vector=(v:Vec,limit:number)=>Array.isArray(v)&&v.length===3&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=limit)
export function composeQuantumScene(build:Build,input:{id:string;spawn:Vec;placements:readonly QuantumScenePlacement[]}){
 if(!validId(input.id)||!vector(input.spawn,5000)||!Array.isArray(input.placements)||input.placements.length>10000)throw Error('Invalid scene')
 const assets=new Map(build.assets.map(a=>[a.id+'@'+a.version,a]))
 const ids=new Set<string>()
 const placements=input.placements.map((p:QuantumScenePlacement)=>{
  if(!validId(p.id)||ids.has(p.id))throw Error('Invalid or duplicate placement')
  ids.add(p.id)
  const asset=assets.get(p.assetId+'@'+p.version)
  if(!asset||asset.kind!=='glb')throw Error('Placement requires locked GLB asset')
  if(!vector(p.position,5000)||!vector(p.rotation,Math.PI*2)||!vector(p.scale,100)||p.scale.some(n=>n<=0)||!['none','static','dynamic'].includes(p.collision))throw Error('Invalid placement transform')
  return {id:p.id,assetId:p.assetId,version:p.version,sha256:asset.sha256,position:[...p.position],rotation:[...p.rotation],scale:[...p.scale],collision:p.collision}
 })
 return {schema:'tryamm.quantum-scene.v1',gameId:build.gameId,id:input.id,units:'meters',rotationUnits:'radians',spawn:[...input.spawn],placements,walkabilityVerified:false,runtimeLoaded:false,publishAuthority:false}
}
