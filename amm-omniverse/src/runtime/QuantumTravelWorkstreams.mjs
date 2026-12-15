import {planParallelWork} from './QuantumSuperpositionPlanner.mjs';
// Planning references only, no live travel inventory, reservations or provider authority.
export const TRAVEL_WORKSTREAMS=Object.freeze(['flight-finder-recovery','hotel-finder-recovery','rental-marketplace-recovery','provider-agreement-review','accessible-travel','property-tour','total-price-review','booking-security']);
export function planTravelVerification({maxParallel=3,budgetUnits=30}={}){
 const task=(id,dependsOn=[])=>({id,dependsOn,costUnits:1,priority:0});
 const recovery=TRAVEL_WORKSTREAMS.slice(0,3);
 return Object.freeze({...planParallelWork([task('travel-source-audit'),...recovery.map(id=>task(id,['travel-source-audit'])),task('provider-agreement-review',recovery),task('accessible-travel',recovery),task('property-tour',['rental-marketplace-recovery']),task('total-price-review',['provider-agreement-review']),task('booking-security',['total-price-review']),task('travel-integrated-acceptance',TRAVEL_WORKSTREAMS)],{maxParallel,budgetUnits}),liveInventoryVerified:false,bookingAuthorized:false,paymentAuthorized:false});
}
// Compare supplied complete USD quotes using integer cents; no live price or savings claims.
export function compareTravelQuotes(quotes,nowMs){
 if(!Array.isArray(quotes)||quotes.length>100||!Number.isSafeInteger(nowMs)||nowMs<0)throw Error('Invalid quote input');
 const seen=new Set(),eligible=[];
 for(const q of quotes){
  if(!q||typeof q.id!=='string'||!/^[a-z0-9-]{1,64}$/.test(q.id)||seen.has(q.id)||q.currency!=='USD'||!Number.isSafeInteger(q.expiresAtMs))throw Error('Invalid quote');
  seen.add(q.id);
  const amounts=[q.baseCents,q.taxCents,q.feeCents,q.requiredExtrasCents];
  if(amounts.some(x=>!Number.isSafeInteger(x)||x<0))throw Error('Invalid amount');
  const totalCents=amounts.reduce((a,b)=>a+b,0);
  if(!Number.isSafeInteger(totalCents))throw Error('Amount overflow');
  if(q.complete===true&&q.expiresAtMs>nowMs)eligible.push(Object.freeze({id:q.id,totalCents}));
 }
 return Object.freeze({quotes:Object.freeze(eligible.sort((a,b)=>a.totalCents-b.totalCents||a.id.localeCompare(b.id))),pricesVerified:false,bookingAuthorized:false});
}
