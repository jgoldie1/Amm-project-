// Planning only: integer cents, no checkout or payout authority.
export function compareBasket({baseline,goods,delivery,fees,tax}) {
 for(const n of [baseline,goods,delivery,fees,tax]) if(!Number.isSafeInteger(n)||n<0) throw new RangeError('Invalid cents');
 const total=goods+delivery+fees+tax;
 if(!Number.isSafeInteger(total)) throw new RangeError('Overflow');
 return {totalCents:total,savingsCents:baseline-total,mode:'planning'};
}
export function marketplaceCommission(goodsCents,basisPoints) {
 if(!Number.isSafeInteger(goodsCents)||goodsCents<0||!Number.isInteger(basisPoints)||basisPoints<0||basisPoints>10000) throw new RangeError('Invalid commission');
 return Number(BigInt(goodsCents)*BigInt(basisPoints)/10000n);
}
