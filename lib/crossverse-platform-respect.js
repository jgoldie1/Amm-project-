'use strict';
// Fail-closed local policy. A grant is trusted server configuration, never client input.
const providers=new Set(['tryamm','youtube','twitch','tiktok','instagram','facebook','bigo','kick','discord','snapchat']);
const kinds=new Set(['comment','like','gift','viewer-count']);
function decideAudienceEvent({source,destination='private-dashboard',kind,grant,now=Date.now()}={}){
 const deny=reason=>({allowed:false,reason,countsAsPayment:false});
 if(!providers.has(source)||!kinds.has(kind)||!(destination==='private-dashboard'||providers.has(destination)))return deny('unknown-event-or-destination');
 if(source==='tryamm'&&(destination==='tryamm'||destination==='private-dashboard'))return {allowed:true,reason:'first-party-policy',countsAsPayment:false};
 // External information must remain separate on public broadcasts by default.
 if(destination!=='private-dashboard'&&destination!==source)return deny('cross-platform-public-overlay-blocked');
 if(!grant||grant.provider!==source||grant.reviewed!==true||grant.authorized!==true||!Number.isFinite(grant.expiresAt)||grant.expiresAt<=now)return deny('provider-review-required');
 if(!Array.isArray(grant.kinds)||!grant.kinds.includes(kind)||!Array.isArray(grant.destinations)||!grant.destinations.includes(destination))return deny('scope-not-granted');
 return {allowed:true,reason:'reviewed-scope',countsAsPayment:false};
}
function moderationRecommendation({severity,requestedAction}={}){
 if(!['low','medium','high'].includes(severity)||!['flag','summarize','mute','ban','remove','report'].includes(requestedAction))throw Error('Invalid moderation request');
 return {action:requestedAction,humanApprovalRequired:!['flag','summarize'].includes(requestedAction),externalExecution:false};
}
module.exports={decideAudienceEvent,moderationRecommendation};
