// Advisory only: never establishes title, transfers assets or authorizes disclosure.
export function assessLegacyAsset(asset){
 const missing=[];
 if(!asset||typeof asset!=='object'||Array.isArray(asset))return {eligibleForReview:false,missing:['asset'],transferAuthorized:false,publicationAuthorized:false};
 for(const k of ['assetId','sourceReference','ownershipEvidenceReference','licenseEvidenceReference'])if(typeof asset[k]!=='string'||!asset[k].trim())missing.push(k);
 if(typeof asset.sha256!=='string'||!/^[a-f0-9]{64}$/.test(asset.sha256))missing.push('sha256');
 if(!['public','restricted','confidential'].includes(asset.classification))missing.push('classification');
 for(const k of ['ownershipReviewed','licensesReviewed','authorshipReviewed','backupVerified'])if(asset[k]!==true)missing.push(k);
 return {eligibleForReview:missing.length===0,missing,transferAuthorized:false,publicationAuthorized:false};
}
