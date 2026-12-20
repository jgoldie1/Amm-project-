// Canonical app assets must match the original-three manifest. Explicitly
// selected device-local files are a separate, non-certified source.
import catalog from '../../config/streetverse-original-three-cast-manifest.json' with {type:'json'}
export type OriginalCastId='bj-stubbs'|'jacobie-stubbs'|'lateasia-monroe'
export function pinnedCastAsset(id:OriginalCastId){
 const spec=catalog.models.find(m=>m.id===id)
 if(!spec)throw Error('Unknown original cast asset')
 return {id,url:'/tryamm-assets/meshy/characters/'+spec.filename,sizeBytes:spec.sizeBytes,sha256:spec.sha256}
}
export async function matchesOriginalCast(id:OriginalCastId,bytes:ArrayBuffer){
 const spec=pinnedCastAsset(id)
 if(bytes.byteLength!==spec.sizeBytes||bytes.byteLength<20)return false
 const header=new DataView(bytes)
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||header.getUint32(8,true)!==bytes.byteLength)return false
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
 return digest===spec.sha256
}
