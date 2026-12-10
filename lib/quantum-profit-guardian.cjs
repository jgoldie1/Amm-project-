'use strict';
// Planning policy only; no billing, tax or payment side effects.
function assess(revenueCents,directCostCents,targetBps=6500){
 if(![revenueCents,directCostCents].every(v=>Number.isSafeInteger(v)&&v>=0)||!Number.isInteger(targetBps)||targetBps<0||targetBps>10000)throw new TypeError('Invalid financial inputs');
 const contributionCents=revenueCents-directCostCents;
 const maxCostCents=Number(BigInt(revenueCents)*BigInt(10000-targetBps)/10000n);
 return {contributionCents,maxCostCents,meetsTarget:revenueCents>0&&directCostCents<=maxCostCents};
}
module.exports={assess};
