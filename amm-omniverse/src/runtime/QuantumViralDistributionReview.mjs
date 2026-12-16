// Advisory campaign planner; no social posting, spending, or messaging authority.
export const CHANNELS=Object.freeze(['tiktok','instagram','youtube','facebook','discord','linkedin','threads','x','bluesky','pinterest']);
export const CAMPAIGNS=Object.freeze(['family-business','streetverse-chicago','creator-recruitment','healing-the-world']);
export function planDistribution({campaign,connected=[],approved=false,rightsVerified=false,assetVerified=false,landingVerified=false,spentCents=0,requestedCents=0}={}){
 if(!CAMPAIGNS.includes(campaign)||!Array.isArray(connected)||connected.some(c=>!CHANNELS.includes(c))||![spentCents,requestedCents].every(n=>Number.isSafeInteger(n)&&n>=0))throw new Error('Invalid campaign');
 const charitable=campaign==='healing-the-world';
 const missing=['approved','rights','asset','landing'].filter((_,i)=>[approved,rightsVerified,assetVerified,landingVerified][i]!==true);
 const budgetEligible=spentCents<=5000&&requestedCents<=5000-spentCents&&(!charitable||requestedCents===0);
 return Object.freeze({campaign,channels:Object.freeze([...new Set(connected)]),missing:Object.freeze(missing),budgetEligible,remainingCents:Math.max(0,5000-spentCents),charitable,reviewOnly:true,publishAuthorized:false,spendAuthorized:false,bulkDmAuthorized:false,verifiedSales:false});
}
