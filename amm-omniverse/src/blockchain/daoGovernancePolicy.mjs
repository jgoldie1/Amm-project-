// Advisory simulation only; not voting, authorization, custody or execution.
export function assessDaoProposal(p){
 const issues=[];
 if(!p||typeof p!=='object'||Array.isArray(p))return {eligibleForReview:false,issues:['invalid proposal'],executionAuthorized:false};
 if(p.mode!=='simulation')issues.push('simulation required');
 if(!['community-project','software-upgrade','research','nonbinding-budget'].includes(p.kind))issues.push('unsupported proposal kind');
 for(const k of ['proposalHash','constitutionHash','simulationHash'])if(typeof p[k]!=='string'||!/^[a-f0-9]{64}$/.test(p[k]))issues.push(k);
 for(const k of ['transfersAssets','changesOwnership','movesRealFunds','changesProtectedRights'])if(p[k]!==false)issues.push(k);
 return {eligibleForReview:issues.length===0,issues,executionAuthorized:false};
}
