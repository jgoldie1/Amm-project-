// Planning targets only: no geographic survey, live rates or transfers.
export const CITY_PHASES=Object.freeze([{id:'campus',squareMiles:1},{id:'west',squareMiles:5},{id:'downtown',squareMiles:12},{id:'city',squareMiles:23.22}].map(Object.freeze));
export const DISTRICTS=Object.freeze(['fictional-campus','sports-complex','west-neighborhoods','downtown','retail','parks','transport','music-arts','community-services']);
export const CORRIDORS=Object.freeze([{country:'US',currency:'USD'},{country:'NG',currency:'NGN'},{country:'KE',currency:'KES'},{country:'GH',currency:'GHS'},{country:'ZA',currency:'ZAR'},{country:'GB',currency:'GBP'},{country:'CA',currency:'CAD'},{country:'MX',currency:'MXN'}].map(Object.freeze));
export function previewRemittance({country,amountCents,feeCents,rateNumerator,rateDenominator}={}){
 const corridor=CORRIDORS.find(c=>c.country===country);
 if(!corridor||![amountCents,feeCents,rateNumerator,rateDenominator].every(Number.isSafeInteger)||amountCents<1||amountCents>1000000||feeCents<0||feeCents>100000||rateNumerator<1||rateNumerator>10000000||rateDenominator<1||rateDenominator>10000000)throw Error('Invalid fictional quote');
 return {country,currency:corridor.currency,sendCents:amountCents,feeCents,totalDebitCents:amountCents+feeCents,receiveMinor:Math.floor(amountCents*rateNumerator/rateDenominator),fictionalRate:true,quoteExecutable:false,moneyMoved:false,providerApproved:false,required:['corridor-contract','identity-age-and-guardian-review','sanctions-and-fraud-screening','provider-issued-quote','disclosures-and-cancellation','signed-webhooks','settlement-reconciliation']};
}
