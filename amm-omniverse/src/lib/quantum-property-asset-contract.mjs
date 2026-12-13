import {exportPropertyGLB} from './quantum-property-glb.mjs';
// Asset handoff only: consumer must supply navigation, collision and runtime acceptance.
export async function preparePropertyAsset(project){
 const bytes=exportPropertyGLB(project);
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 const sha256=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
 return {bytes,manifest:Object.freeze({schema:'tryamm.property-asset.v1',assetId:'property-'+sha256,sha256,byteLength:bytes.byteLength,format:'glb',source:'TRYAMM_SYNTHETIC',units:'meters',upAxis:'Y',coordinates:'assembled',destinations:Object.freeze(['streetverse','holoproperty','hololab']),navigationVerified:false,collisionVerified:false,rightsVerified:false,runtimeVerified:false,publishApproved:false,commercialDeliveryAuthorized:false})};
}
export async function verifyPropertyAsset({bytes,manifest}={}){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<28||bytes.byteLength>16*1024*1024||manifest?.schema!=='tryamm.property-asset.v1'||manifest.source!=='TRYAMM_SYNTHETIC'||manifest.format!=='glb'||manifest.byteLength!==bytes.byteLength||manifest.units!=='meters'||manifest.upAxis!=='Y'||manifest.coordinates!=='assembled'||manifest.assetId!=='property-'+manifest.sha256)return false;
 const d=new DataView(bytes);
 if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==bytes.byteLength)return false;
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')===manifest.sha256;
}
