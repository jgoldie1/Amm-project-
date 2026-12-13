import type { ListingDraft } from './listingBuilder.ts';
export interface CommerceDraftFields {
 title:string;
 description:string;
 currency:'USD';
 price:string;
 status:'draft';
}
// Projection only: server must establish seller identity, allowed listing type,
// asset linkage, current rights and provider review before any database write.
export function commerceDraftFields(draft:ListingDraft):CommerceDraftFields {
 if(draft.status!=='draft' || draft.currency!=='USD' || !Number.isSafeInteger(draft.priceCents) || draft.priceCents<0) throw new Error('Invalid commerce draft');
 if(!draft.title.trim() || !draft.description.trim()) throw new Error('Missing listing text');
 const cents=BigInt(draft.priceCents);
 return {title:draft.title.trim(),description:draft.description.trim(),currency:'USD',price:(cents/100n).toString()+'.'+(cents%100n).toString().padStart(2,'0'),status:'draft'};
}
