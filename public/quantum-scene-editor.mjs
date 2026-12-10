import {manufactureDistrict} from './world-synthetic-manufacturing.mjs';
const overlaps=(a,b)=>Math.abs(a.x-b.x)<(a.width+b.width)/2&&Math.abs(a.z-b.z)<(a.depth+b.depth)/2;
export function previewScene({districtId,blocks=2,edits=[]}={}){
 const scene=manufactureDistrict({districtId,blocks});
 if(!Array.isArray(edits)||edits.length>64)throw new Error('Invalid edits');
 for(const edit of edits){
 if(!edit||typeof edit.id!=='string'||![edit.x,edit.z].every(n=>Number.isFinite(n)&&n>=0&&n<=blocks*40))throw new Error('Invalid position');
 const building=scene.buildings.find(b=>b.id===edit.id);
 if(!building)throw new Error('Unknown building');
 const candidate={...building,x:edit.x,z:edit.z};
 if(scene.roads.some(r=>overlaps(r,candidate))||scene.buildings.some(b=>b!==building&&overlaps(b,candidate)))throw new Error('Scene overlap');
 Object.assign(building,candidate);
 }
 return {...scene,previewOnly:true};
}
