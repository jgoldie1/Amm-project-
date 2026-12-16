// Consent request planning only. Never interprets caller assertions as verified consent.
export const AVATAR_SCOPES=Object.freeze(['manual-avatar','reference-photos','face-geometry','private-game','private-social','moderated-broadcast','commercial-use']);
export function createAvatarConsentRequest({mode,ageBand,scopes=[]}={}){
 if(!['manual','three-photo','face-scan'].includes(mode)||!['under13','13-17','18plus','unknown'].includes(ageBand)||!Array.isArray(scopes)||scopes.some(s=>!AVATAR_SCOPES.includes(s)))throw Error('Invalid request');
 const requested=[...new Set([...scopes,mode==='manual'?'manual-avatar':mode==='three-photo'?'reference-photos':'face-geometry'])];
 return {mode,ageBand,requested,status:'pending-verification',guardianReviewRequired:ageBand!=='18plus',subjectPermissionRequired:true,verified:false,collectionAuthorized:false,processingAuthorized:false,sharingAuthorized:false,commercialUseAuthorized:false,required:['authenticated-subject','verified-age','guardian-relationship-where-required','purpose-specific-notice-and-release','retention-and-deletion-policy','private-storage-review','revocation-enforcement']};
}
export function previewRevocation(scope){
 if(!AVATAR_SCOPES.includes(scope))throw Error('Invalid scope');
 return {scope,previewOnly:true,requiredActions:['block-new-use','invalidate-access','cancel-pending-processing','review-and-delete-derived-assets','confirm-deletion'],revocationExecuted:false};
}
