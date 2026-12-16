import {reviewHealingWorldLaunch} from './QuantumHealingWorldLaunchReview.mjs';
export const DEPARTMENTS=Object.freeze(['commerce','humanitarian','creator','social','education','accessibility','environment','finance','security','regression']);
export const TARGETS=Object.freeze({creators:100,businesses:30,charityCents:1000000,communityAreas:77,adBudgetCents:5000});
const metrics=Object.freeze(['creators','businesses','charityCents','communityAreas']);
export function reviewCommandCenter({launch={},evidence={},departmentChecks={}}={}){
 const campaign=reviewHealingWorldLaunch(launch);
 const progress=Object.fromEntries(metrics.map(k=>{const v=evidence[k];if(v===undefined)return [k,{reported:null,target:TARGETS[k],verified:false}];if(!v||!Number.isSafeInteger(v.value)||v.value<0||typeof v.reference!=='string'||!v.reference.trim())throw Error('Invalid evidence: '+k);return [k,{reported:v.value,target:TARGETS[k],reference:v.reference,verified:false}]}));
 return {campaign,progress,departments:DEPARTMENTS.map(id=>({id,reportedReady:departmentChecks[id]===true,verified:false})),charityAndCommerceSeparate:true,reviewOnly:true,productionAuthorized:false,financialActionAuthorized:false};
}
