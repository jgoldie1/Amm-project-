// Policy evaluation only. Load owner identity and consent from authenticated server records.
export const HOLOSELF_CAPABILITIES=Object.freeze(['private-chat','avatar-render','voice-render','business-faq','draft-content','virtual-event']);
export function reviewHoloSelfCapability({ownerId,actorId,capability,consent,now=Date.now()}={}){
 const valid=typeof ownerId==='string'&&ownerId.length>0&&ownerId===actorId&&HOLOSELF_CAPABILITIES.includes(capability)&&consent?.ownerId===ownerId&&consent?.revoked===false&&consent?.identityVerified===true&&consent?.likenessConsent===true&&Number.isFinite(now)&&Number.isFinite(Date.parse(consent?.expiresAt))&&Date.parse(consent.expiresAt)>now&&Array.isArray(consent?.capabilities)&&consent.capabilities.includes(capability)&&(capability!=='voice-render'||consent.voiceConsent===true);
 return Object.freeze({eligibleForReview:Boolean(valid),executionAuthorized:false,publicImpersonationAuthorized:false,paymentAuthorized:false,requiresDisclosure:true});
}
