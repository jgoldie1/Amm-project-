import {preparePropertyAsset} from './quantum-property-asset-contract.mjs';
// Nonstructural scale-model component only. Not a construction toolpath.
export async function prepareScaleModelComponent(project,{partId,scale=200}={}){
 if(!Number.isInteger(scale)||scale<50||scale>1000||typeof partId!=='string')throw new Error('Invalid scale-model request');
 const asset=await preparePropertyAsset(project);
 const p=project.parts.find(x=>x.id===partId);
 if(!p)throw new Error('Unknown property component');
 const dimensionsMm=[p.w,p.d,p.h].map(v=>v*1000/scale);
 if(dimensionsMm.some(v=>!Number.isFinite(v)||v<=0||v>1000))throw new Error('Component exceeds scale-model bounds');
 const [x,y,z]=dimensionsMm;
 const vertices=[[0,0,0],[x,0,0],[x,y,0],[0,y,0],[0,0,z],[x,0,z],[x,y,z],[0,y,z]];
 const faces=[[[0,0,-1],[0,2,1],[0,3,2]],[[0,0,1],[4,5,6],[4,6,7]],[[0,-1,0],[0,1,5],[0,5,4]],[[0,1,0],[3,7,6],[3,6,2]],[[-1,0,0],[0,4,7],[0,7,3]],[[1,0,0],[1,2,6],[1,6,5]]];
 const bytes=new ArrayBuffer(84+12*50),d=new DataView(bytes);
 new Uint8Array(bytes).set(new TextEncoder().encode('TRYAMM NONSTRUCTURAL SCALE MODEL - REVIEW ONLY'));
 d.setUint32(80,12,true);let offset=84;
 for(const [normal,...triangles] of faces)for(const triangle of triangles){
  for(const n of [...normal,...triangle.flatMap(i=>vertices[i])]){d.setFloat32(offset,n,true);offset+=4;}
  d.setUint16(offset,0,true);offset+=2;
 }
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 const sha256=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 return {bytes,manifest:{schema:'tryamm.scale-model-review.v1',sourceAssetId:asset.manifest.assetId,sourcePartId:p.id,source:'TRYAMM_SYNTHETIC',format:'binary-stl',units:'millimeters',upAxis:'Z',scaleDenominator:scale,dimensionsMm,sha256,byteLength:bytes.byteLength,purpose:'nonstructural architectural model component',state:'review-required',slicerRequired:true,machineProfileRequired:true,materialReviewRequired:true,rightsReviewRequired:true,minimumFeatureReviewRequired:true,assemblyReviewRequired:true,engineeringApproved:false,physicalFabricationAuthorized:false,machineCommands:false,constructionUseAuthorized:false}};
}
