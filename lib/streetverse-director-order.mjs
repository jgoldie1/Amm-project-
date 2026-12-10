import {compileWorldInstruction} from './streetverse-world-director.mjs';
export function nextFounderAssignment(completed=[]){
 if(!Array.isArray(completed)||completed.length>2||new Set(completed).size!==completed.length||completed.some((id,i)=>id!==['chicago-circle-park','greenville-university'][i]))throw new Error('Invalid completion sequence');
 const id=['chicago-circle-park','greenville-university'][completed.length];
 return {assignment:id?compileWorldInstruction({id:'founder-sequence',targets:[{id,kind:'district'}]}):null,completionEvidenceVerified:false,executionApproved:false,publishApproved:false};
}
