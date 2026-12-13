// Quote only: not a ledger, payment, payout authorization or tax calculation.
export function quoteCreatorEarnings({netEligibleCents,currency='USD'}={}){
 if(!Number.isSafeInteger(netEligibleCents)||netEligibleCents<0||currency!=='USD')throw new RangeError('Invalid eligible revenue');
 const creatorCents=Number(BigInt(netEligibleCents)*70n/100n);
 return Object.freeze({currency,netEligibleCents,creatorCents,platformCents:netEligibleCents-creatorCents,payoutApproved:false});
}
