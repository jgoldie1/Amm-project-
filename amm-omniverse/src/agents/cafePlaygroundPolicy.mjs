// Pure policy foundation. Server must supply trusted identities, evidence and approvals.
export const departments=Object.freeze(['engineering','research','security','business','marketing','finance','gaming','entertainment','education','health-administration','manufacturing','logistics','accessibility','quality']);
export const integrations=Object.freeze(['HoloGPT','Mycelium','MiddleVerse','Quantum Speed Engine','HoloForge','World Builder','All American University','HoloFon','Business Factory','Unified Value Ledger','Constitutional Governance','Living World','Business Vault']);
export function evaluateSkill(results, requiredIds){
 if(!Array.isArray(results)||!Array.isArray(requiredIds)||!requiredIds.length||new Set(requiredIds).size!==requiredIds.length)return {certified:false,passed:0,total:0};
 const passed=requiredIds.filter(id=>typeof id==='string'&&id.length>0&&results.filter(r=>r?.id===id).length===1&&results.some(r=>r?.id===id&&r.passed===true&&typeof r.evidence==='string'&&r.evidence.trim().length>0)).length;
 return {certified:passed===requiredIds.length,passed,total:requiredIds.length};
}
export function authorizeAssignment({agent,task,environment}={}){
 if(!agent||!task||!['sandbox','production'].includes(environment))return {allowed:false,reason:'invalid_request'};
 if(environment==='production')return {allowed:false,reason:'production_executor_not_connected'};
 if(!departments.includes(task.department)||agent.department!==task.department)return {allowed:false,reason:'department_mismatch'};
 if(!Array.isArray(agent.skills)||typeof task.skill!=='string'||!agent.skills.includes(task.skill))return {allowed:false,reason:'skill_missing'};
 if(!Array.isArray(task.tools)||!Array.isArray(agent.tools)||task.tools.some(t=>typeof t!=='string'||!agent.tools.includes(t)))return {allowed:false,reason:'tool_denied'};
 if(!Number.isSafeInteger(task.costMinor)||task.costMinor<0||!Number.isSafeInteger(agent.budgetMinor)||agent.budgetMinor<task.costMinor)return {allowed:false,reason:'budget_denied'};
 if(task.externalEffects!==false)return {allowed:false,reason:'external_effects_denied'};
 return {allowed:true,reason:'sandbox_only'};
}
