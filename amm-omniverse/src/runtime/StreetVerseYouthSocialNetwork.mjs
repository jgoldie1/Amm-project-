// Youth social product policy and offline revenue allocation preview, not authorization.
export const YOUTH_NETWORK=Object.freeze({
 brands:Object.freeze(['aniyah-social','belleville-social','isaiah-ai-tv']),
 services:Object.freeze(['omnilive','starverse','who-wants-to-be-a-star','aniyah-64-track-studio','sportverse','schoolverse','all-american-network','aniyah-global-pay']),
 defaults:Object.freeze({privateProfile:true,publicSchoolAssociation:false,locationSharing:false,adultUnsolicitedMessaging:false,publicDiscovery:false,targetedAdvertising:false,livestreaming:false,realMoneyGifts:false,purchases:false,payouts:false})
});
export function reviewYouthFeature({feature,ageBand}={}){
 if(!['under13','13-17','18plus','unknown'].includes(ageBand)||!['private-post','approved-friends','moderated-performance','livestream','purchase','payout','sponsorship'].includes(feature))throw Error('Invalid feature review');
 return {feature,ageBand,reviewOnly:true,authorized:false,required:['verified-age-and-account','applicable-guardian-consent','privacy-and-safety-review','moderation-and-reporting','feature-specific-eligibility'],publicProfile:false,liveBroadcastAuthorized:false,moneyMoved:false};
}
export function previewCreatorAllocation({grossCents,brand}={}){
 if(!Number.isSafeInteger(grossCents)||grossCents<0||grossCents>100000000||!YOUTH_NETWORK.brands.includes(brand)&&brand!=='aniyah-64-track-studio')throw Error('Invalid allocation');
 // Preserve existing 85/15 studio policy only. Other brand splits require agreement.
 const studio=brand==='aniyah-64-track-studio';
 const creatorCents=studio?Math.floor(grossCents*8500/10000):null;
 return {brand,grossCents,creatorCents,platformCents:studio?grossCents-creatorCents:null,proposedOnly:true,payoutAuthorized:false,moneyMoved:false,required:['rights-and-contract-review','age-and-guardian-eligibility','verified-payment-and-fulfillment','fees-taxes-refunds-reconciliation','approved-payout-account']};
}
