import {compilePropertyProject} from '../lib/quantum-property-project.mjs';
import {importGeneratedProperty} from '../lib/quantum-property-import.mjs';

function release(root){
 root.removeFromParent();
 const geometries=new Set(),materials=new Set();
 root.traverse(node=>{if(node.isMesh){geometries.add(node.geometry);for(const material of Array.isArray(node.material)?node.material:[node.material])materials.add(material);}});
 for(const geometry of geometries)geometry?.dispose();
 for(const material of materials)material?.dispose();
}
// Non-collidable, miniature visualization only. No gameplay or production authorization.
export function installStreetVersePropertyExhibit({scene,position,loadLoader=async()=>new (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader()}){
 if(typeof scene?.add!=='function'||![position?.x,position?.y,position?.z].every(Number.isFinite))throw new Error('Invalid exhibit mount');
 const anchor={x:position.x,y:position.y,z:position.z};
 let disposed=false,root=null;
 const ready=(async()=>{
  try {
   const loader=await loadLoader();
   if(disposed)return {status:'cancelled'};
   const result=await importGeneratedProperty(compilePropertyProject({showTransit:false}),loader);
   root=result.scene;
   if(disposed){release(root);root=null;return {status:'cancelled'};}
   root.name='tryamm-property-exhibit-pilot';
   root.scale.setScalar(.065);
   root.position.set(anchor.x,anchor.y,anchor.z);
   root.userData={source:'TRYAMM_SYNTHETIC',assetId:result.manifest.assetId,previewOnly:true,collisionVerified:false,navigationVerified:false,publishApproved:false};
   scene.add(root);
   return {status:'mounted',meshCount:result.meshCount,assetId:result.manifest.assetId,gameplayVerified:false,publishApproved:false};
  }catch{
   if(root){release(root);root=null;}
   return {status:disposed?'cancelled':'failed'};
  }
 })();
 return {ready,dispose(){disposed=true;if(root){release(root);root=null;}}};
}
