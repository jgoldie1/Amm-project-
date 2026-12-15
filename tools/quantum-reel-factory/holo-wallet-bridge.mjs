// Read-only canonical wallet response adapter; no network, spend or render authorization.
export function assessReelAccess(response,nowMs){
 if(!Number.isFinite(nowMs)||nowMs<0)throw Error('Invalid evaluation time');
 if(response?.ok!==true||!response.wallet||!Array.isArray(response.entitlements))throw Error('Invalid wallet response');
 const w=response.wallet;
 for(const k of ['holoCredits','playCredits','refundDebtUnits'])if(!Number.isSafeInteger(w[k])||w[k]<0)throw Error('Invalid wallet units');
 if(w.withdrawable!==false||w.cashValueMinor!==0)throw Error('Unexpected wallet policy');
 const cost=40;
 const active=w.status==='active'&&w.refundDebtUnits===0;
 const eligibleEntitlements=response.entitlements.filter(e=>{
  if(!e||e.itemId!=='premium-reel-render'||e.status!=='active'||typeof e.id!=='string'||!e.id||typeof e.sourceId!=='string'||!e.sourceId)return false;
  if(e.expiresAt==null)return true;
  const expiry=Date.parse(e.expiresAt);return Number.isFinite(expiry)&&expiry>nowMs;
 });
 const earnedUsed=Math.min(w.holoCredits,cost);
 const playNeeded=cost-earnedUsed;
 return {offlineProject:{costUnits:0,available:true},premiumReel:{itemId:'premium-reel-render',catalogCostUnits:cost,existingEntitlementIds:[...new Set(eligibleEntitlements.map(e=>e.id))],canAfford:active&&w.playCredits>=playNeeded,estimatedHoloUnits:earnedUsed,estimatedPlayUnits:playNeeded,requiresPurchasedCredits:playNeeded>0,shortfall:Math.max(0,playNeeded-w.playCredits),walletSpendable:active,requiresServerVerification:true,renderAuthorized:false},walletMutation:false,providerCalls:0};
}
