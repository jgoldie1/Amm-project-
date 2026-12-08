import {authorizeAssignment,evaluateSkill} from './cafePlaygroundPolicy.mjs';
export const ranks=Object.freeze(['trainee','junior','mid-level','senior','staff','principal','distinguished','executive']);
export const roles=Object.freeze({
 engineering:{department:'engineering',skill:'debug',tools:['read','test']},
 architect:{department:'engineering',skill:'design',tools:['read','design']},
 business:{department:'business',skill:'plan',tools:['read','draft']},
 marketing:{department:'marketing',skill:'draft',tools:['read','draft']},
 finance:{department:'finance',skill:'paper-research',tools:['read','paper-simulate']},
 quality:{department:'quality',skill:'verify',tools:['read','test']}
});
export function createEmployeeDraft({name,role,appearance='ARIA'}={}){
 if(typeof name!=='string'||!name.trim()||name.length>60||!Object.hasOwn(roles,role)||!['ARIA','NOVA','custom'].includes(appearance))throw Error('Invalid employee profile');
 return {name:name.trim(),role,appearance,rank:'trainee',department:roles[role].department,skills:[],tools:[],budgetMinor:0,productionAuthority:false,financialAuthority:false,mode:'draft'};
}
export function evaluatePromotion(profile,evidence,requiredIds){
 const rank=ranks.indexOf(profile?.rank);
 if(rank<0||rank>=ranks.length-2)return {eligible:false,nextRank:null,humanReviewRequired:true};
 const result=evaluateSkill(evidence,requiredIds);
 return {eligible:result.certified,nextRank:result.certified?ranks[rank+1]:null,humanReviewRequired:true,grantsAuthority:false};
}
export function previewTraining(role){
 if(!Object.hasOwn(roles,role))throw Error('Unknown role');
 const r=roles[role];
 const agent={department:r.department,skills:[r.skill],tools:r.tools,budgetMinor:0};
 return authorizeAssignment({agent,task:{department:r.department,skill:r.skill,tools:r.tools,costMinor:0,externalEffects:false},environment:'sandbox'});
}
