// Pure planning functions; no orders, payments or inventory mutations.
export const supplyStages=Object.freeze(['supplier','manufacturing','packaging','warehouse','all-american-marketplace','delivery','customer']);
export function planReorder({onHand,reserved,incoming,target}) {
 for(const n of [onHand,reserved,incoming,target]) if(!Number.isSafeInteger(n)||n<0) throw new RangeError('Invalid inventory');
 if(reserved>onHand) throw new RangeError('Over-reserved stock');
 const available=onHand-reserved;
 const projected=available+incoming;
 if(!Number.isSafeInteger(projected)) throw new RangeError('Inventory overflow');
 return {available,projected,reorder:Math.max(0,target-projected),mode:'planning'};
}
export function landedCost({goods,freight,packaging,duties,units}) {
 for(const n of [goods,freight,packaging,duties,units]) if(!Number.isSafeInteger(n)||n<0) throw new RangeError('Invalid cost');
 if(!units) throw new RangeError('Units required');
 const total=goods+freight+packaging+duties;
 if(!Number.isSafeInteger(total)) throw new RangeError('Cost overflow');
 return {totalCents:total,unitCostCents:Math.ceil(total/units)};
}
export function listingGate(p={}) {
 return ['supplierVerified','labelReviewed','allergensReviewed','lotTraceable','rightsVerified'].every(k=>p[k]===true)&&p.recalled===false;
}
export function traceLot(lot,events) {
 if(typeof lot!=='string'||!lot.trim()) throw new RangeError('Lot required');
 return events.filter(e=>e.lot===lot).map(e=>({stage:e.stage,reference:e.reference}));
}
