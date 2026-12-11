'use strict';
// Conservative first-party routing policy, not provider authorization.
const platforms=Object.freeze(['tryamm','youtube','twitch','tiktok','instagram','facebook','bigo','kick','discord','snapchat']);
function planArenaDestination({platform,authorized=false,policyReviewed=false}={}){
 if(!platforms.includes(platform))throw Error('Unknown destination');
 const native=platform==='tryamm';
 return {platform,mode:native?'first-party':authorized&&policyReviewed?'eligible-for-reviewed-adapter':'blocked',
  mergedChat:false,externalGiftScoring:false,externalPayoutAuthority:false,autoPublish:false,
  allowLiveRedirect:false,requiresProviderReview:!native};
}
function summarizeCreatorEarnings(records){
 if(!Array.isArray(records))throw TypeError('Records required');
 const totals={},seen=new Set();
 for(const r of records){
  if(!r||!platforms.includes(r.platform)||!['USD'].includes(r.currency)||!Number.isSafeInteger(r.amountCents)||r.amountCents<0||typeof r.id!=='string'||!r.id.trim()||!['reported','reconciled'].includes(r.status))throw Error('Invalid earnings record');
  const k=JSON.stringify([r.platform,r.id]);if(seen.has(k))throw Error('Duplicate earnings record');seen.add(k);
  const t=totals[r.platform]??={reportedCents:0,reconciledCents:0};
  const field=r.status==='reported'?'reportedCents':'reconciledCents';const sum=t[field]+r.amountCents;if(!Number.isSafeInteger(sum))throw Error('Amount overflow');t[field]=sum;
 }
 return {currency:'USD',totals,payoutAuthority:false,sourceAuthenticationRequired:true};
}
module.exports={planArenaDestination,summarizeCreatorEarnings};
