// Review-only distribution arithmetic, not payment or statutory royalty authority.
export function reviewMusicDistribution({grossMinor,deductionsMinor=0,currency}={}){
 if(!Number.isSafeInteger(grossMinor)||grossMinor<0||!Number.isSafeInteger(deductionsMinor)||deductionsMinor<0||deductionsMinor>grossMinor)throw Error('Invalid receipts or deductions');
 if(typeof currency!=='string'||!/^[A-Z]{3}$/.test(currency))throw Error('Invalid currency code');
 const net=grossMinor-deductionsMinor;
 const artist=Number(BigInt(net)*70n/100n);
 return Object.freeze({currency,grossMinor,deductionsMinor,distributableMinor:net,artistMinor:artist,labelMinor:net-artist,artistBasisPoints:7000,labelBasisPoints:3000,rounding:'artist floor; label remainder',status:'review-only',payoutAuthorized:false});
}
