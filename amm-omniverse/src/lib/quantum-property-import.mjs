import {preparePropertyAsset,verifyPropertyAsset} from './quantum-property-asset-contract.mjs';

// Only compile locally generated geometry here. Arbitrary uploaded GLBs need a separate sandbox.
export async function importGeneratedProperty(project,loader){
 if(typeof loader?.parseAsync!=='function')throw new Error('GLB loader unavailable');
 const asset=await preparePropertyAsset(project);
 if(!await verifyPropertyAsset(asset))throw new Error('Generated property integrity failed');
 const gltf=await loader.parseAsync(asset.bytes,'');
 if(!gltf?.scene||typeof gltf.scene.traverse!=='function')throw new Error('No imported scene');
 const ids=new Set();
 gltf.scene.traverse(node=>{if(node.isMesh)ids.add(node.name);});
 const expected=project.parts.map(p=>p.id);
 if(ids.size!==expected.length||expected.some(id=>!ids.has(id)))throw new Error('Imported property mesh inventory mismatch');
 return {scene:gltf.scene,manifest:asset.manifest,meshCount:ids.size,formatRoundTripVerified:true,gameplayVerified:false,publishApproved:false};
}
