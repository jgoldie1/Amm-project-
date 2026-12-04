// New implementation, not recovered original contract source.
// Validation only; no authorization, execution, consensus or financial settlement.
export function validateEvolutionProposal(p){
 const reasons=[];
 if(!p||typeof p!=='object'||Array.isArray(p))return {eligibleForReview:false,reasons:['invalid proposal'],executionAllowed:false};
 for(const field of ['currentHash','candidateHash','simulationHash','invariantReportHash'])if(typeof p[field]!=='string'||!/^[a-f0-9]{64}$/.test(p[field]))reasons.push('invalid '+field);
 if(p.currentHash===p.candidateHash)reasons.push('unchanged version');
 if(p.mode!=='simulation')reasons.push('simulation only');
 if(p.changesBalances!==false||p.changesPermissions!==false||p.changesConsensus!==false)reasons.push('protected state change');
 return {eligibleForReview:reasons.length===0,reasons,executionAllowed:false};
}
