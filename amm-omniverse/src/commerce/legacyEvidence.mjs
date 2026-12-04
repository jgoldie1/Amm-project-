// Metadata validation only. No legal title determination or asset transfer.
export function validateLegacyEvidence(record){
 const issues=[];
 if(!record||typeof record!=='object'||Array.isArray(record))return {eligibleForReview:false,issues:['invalid record'],ownershipVerified:false,transferAuthorized:false};
 for(const key of ['assetId','sourceReference','rightsReviewReference'])if(typeof record[key]!=='string'||!record[key].trim()||record[key].length>512)issues.push(key);
 if(typeof record.sha256!=='string'||!/^[a-f0-9]{64}$/.test(record.sha256))issues.push('sha256');
 if(!['human-authored','ai-assisted','third-party','mixed','unknown'].includes(record.authorship))issues.push('authorship');
 if(record.visibility!=='private')issues.push('private evidence required');
 return {eligibleForReview:issues.length===0,issues,ownershipVerified:false,transferAuthorized:false};
}
