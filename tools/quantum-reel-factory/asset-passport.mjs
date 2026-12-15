// Advisory creator asset review; server authorization and trusted database records remain mandatory.
export function evaluateAssetPassport({asset,entitlement,userId,usage,nowMs}={}){
 const validId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v);
 if(!validId(userId)||!Number.isSafeInteger(nowMs)||nowMs<0||!['world-preview','reel-commercial'].includes(usage))throw Error('Invalid request');
 const reject=reason=>({eligible:false,reason,serverAuthorization:false,providerCalls:0});
 if(!asset||!validId(asset.id)||!validId(asset.ownerUserId)||!Number.isSafeInteger(asset.version)||asset.version<1||!/^[a-f0-9]{64}$/.test(asset.sha256||''))return reject('invalid-asset');
 if(asset.provenanceStatus!=='verified'||asset.rightsStatus!=='verified'||asset.certificationStatus!=='verified'||asset.revoked!==false)return reject('review-required');
 if(!['character','wardrobe','animation','music','environment','template'].includes(asset.category))return reject('unsupported-category');
 if(!entitlement||entitlement.userId!==userId||entitlement.assetId!==asset.id||entitlement.assetVersion!==asset.version||entitlement.sha256!==asset.sha256||entitlement.status!=='active'||!validId(entitlement.id))return reject('entitlement-mismatch');
 if(entitlement.expiresAt!==null&&(!Number.isSafeInteger(entitlement.expiresAt)||entitlement.expiresAt<=nowMs))return reject('expired-or-invalid');
 if(usage==='world-preview'&&!['tryamm-worlds','reel-commercial'].includes(entitlement.licenseScope))return reject('scope-denied');
 if(usage==='reel-commercial'&&(entitlement.licenseScope!=='reel-commercial'||asset.commercialUseReviewed!==true))return reject('commercial-rights-required');
 return {eligible:true,reason:'advisory-only',assetId:asset.id,assetVersion:asset.version,entitlementId:entitlement.id,serverAuthorization:false,providerCalls:0};
}
