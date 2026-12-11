// Shared asset metadata and integrity gate. No upload, rights grant or purchase authority.
export type QuantumAsset={id:string;version:string;kind:'glb'|'texture'|'audio'|'animation'|'scene';sha256:string;bytes:number;source:string;license:string;rights:'pending'|'approved';games:readonly string[]}
const idPattern=/^[a-z0-9][a-z0-9-]{0,63}$/
const kinds=new Set(['glb','texture','audio','animation','scene'])
export function registerQuantumAssets(input:readonly QuantumAsset[]){
 const entries=new Map<string,Readonly<QuantumAsset>>()
 for(const asset of input){
  if(!idPattern.test(asset.id)||!/^\d+\.\d+\.\d+$/.test(asset.version)||!kinds.has(asset.kind)||!(/^[a-f0-9]{64}$/.test(asset.sha256))||!Number.isSafeInteger(asset.bytes)||asset.bytes<1||!asset.source?.trim()||!asset.license?.trim()||!['pending','approved'].includes(asset.rights)||!Array.isArray(asset.games)||!asset.games.length||asset.games.some(g=>!idPattern.test(g)))throw Error('Invalid asset metadata')
  const key=asset.id+'@'+asset.version
  if(entries.has(key))throw Error('Duplicate asset version')
  entries.set(key,Object.freeze({...asset,games:Object.freeze([...new Set(asset.games)])}))
 }
 return Object.freeze({
  resolve(id:string,version:string,gameId:string){
   const asset=entries.get(id+'@'+version)
   if(!asset||!asset.games.includes(gameId))throw Error('Asset unavailable for game')
   if(asset.rights!=='approved')throw Error('Asset rights review required')
   return asset
  },
  count:entries.size,
  publishAuthority:false
 })
}
export async function verifyQuantumAssetBytes(asset:QuantumAsset,data:ArrayBuffer){
 if(data.byteLength!==asset.bytes)throw Error('Asset size mismatch')
 const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')
 if(actual!==asset.sha256)throw Error('Asset digest mismatch')
 return true
}
