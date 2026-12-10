import {compileManufacturing} from './quantum-manufacturing-compiler.mjs';
import {previewScene} from './quantum-scene-editor.mjs';
export function previewManufacturing({projectId,blocks=2,edits=[]}={}){
 const plan=compileManufacturing({projectId,jobs:[{id:'city',engine:'city',dependsOn:[]},{id:'buildings',engine:'building',dependsOn:['city']},{id:'review',engine:'assurance',dependsOn:['buildings']},{id:'export',engine:'export',dependsOn:['review']}]});
 const scene=previewScene({districtId:projectId,blocks,edits});
 return {...plan,scene,previewOnly:true,results:[{id:'city',status:'SYNTHETIC_PREVIEW_GENERATED'},{id:'buildings',status:'SYNTHETIC_PREVIEW_GENERATED'},{id:'review',status:'AWAITING_VERIFICATION'},{id:'export',status:'BLOCKED'}],persisted:false};
}
