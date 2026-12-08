// Pure matching preview. Server must supply authenticated merchant eligibility.
export type Merchant = { id:string; category:string; city:string; active:boolean; verified:boolean; acceptsRequests:boolean }
export type CustomerRequest = {category:string; city:string; consentToShare:boolean}
export function matchMerchants(request:CustomerRequest, merchants:readonly Merchant[]): Merchant[] {
 const normalize=(s:string)=>s.trim().toLowerCase()
 if(request.consentToShare!==true || !normalize(request.category) || !normalize(request.city)) return []
 const counts=new Map<string,number>()
 for(const m of merchants) counts.set(m.id,(counts.get(m.id)||0)+1)
 return merchants.filter(m=>m.id.trim() && counts.get(m.id)===1 && m.active===true && m.verified===true && m.acceptsRequests===true && normalize(m.category)===normalize(request.category) && normalize(m.city)===normalize(request.city)).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,10)
}
// No contact details, posting, network calls, payment or automatic referral.
