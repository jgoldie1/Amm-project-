export type TractionStage='interview'|'demo'|'pilot'|'order'|'settled'|'delivered'|'repeat'
export type TractionReference={customerRef:string;stage:TractionStage;evidenceRef:string}
const stages:readonly TractionStage[]=['interview','demo','pilot','order','settled','delivered','repeat']
const ref=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v)
export function reviewStartupTraction(input:{segment:string;references:TractionReference[]}){
 if(!input||!['church','agriculture','general-business'].includes(input.segment)||!Array.isArray(input.references)||input.references.length>500)throw Error('Invalid traction review')
 const seen=new Set<string>(),evidence=new Set<string>(),customers=new Map<string,Set<TractionStage>>()
 for(const r of input.references){
  if(!r||!ref(r.customerRef)||!ref(r.evidenceRef)||!stages.includes(r.stage)||evidence.has(r.evidenceRef))throw Error('Invalid or repeated traction evidence')
  const key=r.customerRef+':'+r.stage
  if(seen.has(key))throw Error('Duplicate customer stage')
  seen.add(key);evidence.add(r.evidenceRef)
  const set=customers.get(r.customerRef)||new Set<TractionStage>();set.add(r.stage);customers.set(r.customerRef,set)
 }
 const counts=Object.fromEntries(stages.map(stage=>[stage,[...customers.values()].filter(s=>s.has(stage)).length])) as Record<TractionStage,number>
 const reviewGaps=[...customers.values()].filter(s=>s.has('delivered')&&!s.has('order')||s.has('settled')&&!s.has('order')||s.has('repeat')&&!s.has('delivered')).length
 return {schema:'tryamm.traction-review.v1',segment:input.segment,referencedCustomers:customers.size,reportedStageCounts:counts,reviewGaps,verifiedCustomerCount:0,verifiedRevenueCents:0,evidenceIndependentlyVerified:false,investmentReadinessCertified:false,nextReview:reviewGaps?'reconcile-customer-records':!counts.interview?'validate-customer-need':!counts.demo?'demonstrate-product':!counts.order?'validate-paid-demand':!counts.delivered?'verify-delivery':'verify-repeat-demand'}
}
