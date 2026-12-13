import {GLOBAL_SOCIAL_REVIEW} from './CrossVerseGlobalSocialCatalog.mjs'
// Planning only. This must never grant provider permissions or execute moderation.
export const SAFETY_ACTIONS=Object.freeze(['flag','summarize','mute','ban','remove','report'])
const supported=new Set(['tryamm','twitch','tiktok','kick','bigo','youtube','facebook','custom-rtmp','instagram','discord','snapchat',...GLOBAL_SOCIAL_REVIEW.map(d=>d.id)])
export function planCrossVerseSafetyReview({platform,action,recordingRequested=false}={}){
 if(!supported.has(platform)||!SAFETY_ACTIONS.includes(action)||typeof recordingRequested!=='boolean')throw Error('Invalid safety review')
 const native=platform==='tryamm'
 return {platform,action,route:native?'existing-tryamm-moderation':'provider-native-review',requiresProviderReview:!native,humanApprovalRequired:!['flag','summarize'].includes(action),recordingConsentRequired:recordingRequested,recordingAuthorized:false,providerAuthorized:false,externalExecution:false,accountSanctionAuthorized:false,publicEvidenceAuthorized:false,mergedChat:false,earningsChanged:false,automaticCrossPlatformBan:false}
}
