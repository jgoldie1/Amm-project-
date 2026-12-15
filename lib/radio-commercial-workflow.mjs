// Draft-only media commercial planning. No user authorization, settlement, publishing or scheduling authority.
export const products=Object.freeze([{"id":"audio-spot","label":"Radio audio advertising package","priceCents":25000,"formats":["music","talk","podcast","debate"],"seconds":30,"maxSpots":4},{"id":"video-spot","label":"Holo video advertising package","priceCents":50000,"formats":["music","talk","podcast","debate"],"seconds":30,"maxSpots":4},{"id":"podcast-sponsor","label":"Podcast episode sponsorship","priceCents":75000,"formats":["podcast","talk"],"seconds":30,"maxSpots":2},{"id":"show-sponsor","label":"Radio / talk show presenting sponsor","priceCents":125000,"formats":["music","talk","podcast"],"seconds":30,"maxSpots":4},{"id":"debate-sponsor","label":"Debate program sponsorship","priceCents":125000,"formats":["debate"],"seconds":30,"maxSpots":4}].map(p=>Object.freeze({...p,formats:Object.freeze(p.formats)})));
export const programs=Object.freeze([{"id":"morning-exchange","stationId":"all-american-radio","title":"The All American Morning Exchange","format":"talk"},{"id":"legacy-conversations","stationId":"all-american-radio","title":"Legacy Conversations with Raymond (proposed)","format":"podcast"},{"id":"independent-voices","stationId":"all-american-radio","title":"Independent Voices","format":"music"},{"id":"community-debate","stationId":"all-american-radio","title":"The American Community Debate","format":"debate"},{"id":"streetverse-drive","stationId":"streetverse-radio","title":"StreetVerse Drive Time","format":"music"},{"id":"city-talk","stationId":"streetverse-radio","title":"StreetVerse City Talk","format":"talk"},{"id":"behind-the-game","stationId":"streetverse-radio","title":"Behind the Game","format":"podcast"},{"id":"streetverse-forum","stationId":"streetverse-radio","title":"StreetVerse Community Forum","format":"debate"}].map(Object.freeze));
function cents(v){if(!Number.isSafeInteger(v)||v<0||v>1000000000)throw Error("invalid cents");return v}
function id(v){if(typeof v!=="string"||!/^[A-Za-z0-9_-]{1,80}$/.test(v))throw Error("invalid id");return v}
export function planBroadcast(input,context){
 if(!input||!context||typeof input!=="object"||typeof context!=="object")throw Error("invalid request");
 const program=programs.find(p=>p.id===input.programId),product=products.find(p=>p.id===input.productId);
 if(!program||!product||!product.formats.includes(program.format))throw Error("incompatible package");
 if(!["audio","video"].includes(input.medium)||!["listener","venue","studio","vehicle"].includes(input.placement))throw Error("invalid medium or placement");
 if(!Number.isInteger(input.spots)||input.spots<1||input.spots>product.maxSpots)throw Error("invalid spot count");
 if(!Number.isInteger(input.programMinutes)||input.programMinutes<15||input.programMinutes>180)throw Error("invalid program duration");
 if(input.spots*product.seconds>input.programMinutes*60*.1)throw Error("commercial cap exceeded");
 if((product.id==="video-spot"&&input.medium!=="video")||(product.id==="audio-spot"&&input.medium!=="audio"))throw Error("package medium mismatch");
 if(input.medium==="video"&&input.placement==="vehicle")throw Error("no vehicle video");
 const missing=["sponsorIdentityReviewed","writtenTermsReviewed","rightsReviewed","moderationReviewed","disclosureReviewed","editorialIndependenceReviewed","speakerConsentReviewed","stationCapacityReviewed"].filter(k=>context[k]!==true);
 if(program.format==="debate"&&context.neutralModeratorReviewed!==true)missing.push("neutral-moderator");
 if(context.sponsorControlsEditorial!==false)missing.push("editorial-control");
 if(context.politicalCampaignAdvertising!==false)missing.push("political-ad-excluded");
 if(context.guaranteedAudienceClaims!==false)missing.push("unverified-audience-claim");
 const orderId=id(input.orderId),employerId=id(input.employerId);
 const media={stationId:program.stationId,assetId:id(input.assetId),kind:input.medium,placement:input.placement};
 const quote={currency:"USD",priceCents:product.priceCents,spots:input.spots,spotSeconds:product.seconds,disclosure:"Advertisement / Sponsored",guaranteedImpressions:null};
 return {orderId,employerId,program,product,media,quote,missing,readyForHumanReview:missing.length===0,status:"draft",checkoutAuthorized:false,broadcastAuthorized:false,hiringAuthorized:false,billingAuthorized:false};
}
export function budgetOrder(plan,settlement){
 if(!plan||!settlement||plan.status!=="draft")throw Error("invalid draft");
 const product=products.find(p=>p.id===plan.product?.id),program=programs.find(p=>p.id===plan.program?.id);
 if(!product||!program||!product.formats.includes(program.format)||plan.quote?.priceCents!==product.priceCents||plan.media?.stationId!==program.stationId)throw Error("invalid draft quote");
 const receivedCents=cents(settlement.receivedCents);
 if(receivedCents>product.priceCents)throw Error("receipt exceeds quote");
 const deductions=["taxCents","feeCents","refundCents","scoutCompensationCents","deliveryCostCents","reserveCents","employerBurdenCents"];
 const fields=Object.fromEntries(deductions.map(k=>[k,cents(settlement[k])]));
 if(Object.values(fields).reduce((s,v)=>s+v,0)>receivedCents)throw Error("deductions exceed receipt");
 return {...settlement,...fields,orderId:id(plan.orderId),employerId:id(plan.employerId),services:["broadcast"],receivedCents,scopeApproved:plan.readyForHumanReview===true&&settlement.scopeApproved===true};
}
export function residualPreview(remainingCents,workerPayCents){
 const remaining=cents(remainingCents),pay=cents(workerPayCents);
 if(pay>remaining)throw Error("payroll shortfall");
 const net=remaining-pay,operations=Math.floor(net*50/100),rewardReserve=Math.floor(net*25/100),growth=Math.floor(net*15/100);
 return {netCents:net,operationsCents:operations,rewardReserveCents:rewardReserve,growthCents:growth,contingencyCents:net-operations-rewardReserve-growth,settled:false,payoutAuthorized:false};
}
