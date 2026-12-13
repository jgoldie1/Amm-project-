// Sponsored mission drafts: simulated preview, no merchant or financial authority.
export const BUSINESS_MISSION_TYPES=Object.freeze([
 {id:'creature-discovery',label:'Sponsored creature discovery'},
 {id:'virtual-store-tour',label:'Virtual storefront tour'},
 {id:'qr-special',label:'Participating store QR special'},
 {id:'interactive-episode',label:'Sponsored interactive episode'},
 {id:'arena-event',label:'Quantum Arena event promotion'}
].map(Object.freeze))
export const BUSINESS_MISSION_GATES=Object.freeze(['merchant-ownership-and-consent','offer-terms-and-availability','creative-rights-and-disclosure','privacy-and-age-safety','approved-visit-verification','server-redemption-and-budget','verified-checkout-if-required'])
export const BUSINESS_MISSION_POLICY=Object.freeze({previewOnly:true,sponsoredLabelRequired:true,livePublished:false,canCharge:false,canRedeem:false,verifiedVisit:false,gpsCollected:false,personalTargeting:false,randomPaidRewards:false})
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):''
export function prepareBusinessMission(input){
 if(!input||!BUSINESS_MISSION_TYPES.some(t=>t.id===input.type))throw Error('Unknown mission type')
 const business=clean(input.business,100),title=clean(input.title,100),terms=clean(input.terms,500)
 if(!business||!title||!terms)throw Error('Business, campaign title and offer terms are required')
 const start=String(input.start||''),end=String(input.end||'')
 const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
 if(!validDate(start)||!validDate(end)||start>end)throw Error('Invalid campaign dates')
 if(!Number.isSafeInteger(input.limit)||input.limit<1||input.limit>100000)throw Error('Invalid proposed redemption limit')
 return {type:input.type,business,title,terms,start,end,limit:input.limit,label:'SPONSORED — DRAFT PREVIEW',homeAlternative:true,missing:[...BUSINESS_MISSION_GATES],...BUSINESS_MISSION_POLICY}
}
export function estimateBusinessMission({impressions,clicks,simulatedCompletions}){
 for(const n of [impressions,clicks,simulatedCompletions])if(!Number.isSafeInteger(n)||n<0||n>10000000)throw Error('Invalid scenario counts')
 if(clicks>impressions||simulatedCompletions>clicks)throw Error('Inconsistent scenario funnel')
 return {impressions,clicks,simulatedCompletions,clickRate:impressions?clicks/impressions:0,completionRate:clicks?simulatedCompletions/clicks:0,verifiedVisits:null,verifiedPurchases:null,verifiedRedemptions:null,forecast:false,synthetic:true}
}
export function assessBusinessMission(evidence=[]){
 const missing=BUSINESS_MISSION_GATES.filter(g=>!evidence.includes(g))
 return {missing,reviewReady:missing.length===0,serverApprovalRequired:true,...BUSINESS_MISSION_POLICY}
}
