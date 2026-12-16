// Commercial planning catalog: no payment, order creation or authorization.
const common=['productAcceptance','securityReview','termsPrivacyRefunds','supportReady','billingSandbox','entitlementIsolation','ownerReleaseApproval']
const offers=[
 {id:'forex-academy',name:'Kevon Quantum Forex Academy',priceCents:4900,interval:'once',scope:'Fictional currency lessons and practice assignments',extra:['courseReviewed','courseDeliveryVerified']},
 {id:'trader-lab',name:'Quantum Trader Laboratory',priceCents:4900,interval:'month',scope:'Simulated strategy testing and downloadable reports',extra:['simulationReviewed','reportDeliveryVerified']},
 {id:'market-research',name:'Quantum Market Research',priceCents:1900,interval:'month',scope:'Licensed factual market quotes and watchlists',extra:['commercialDataRights','providerConnectivity','dataFreshness','quotaBudget','regulatoryScopeReview']},
 {id:'live-automation',name:'Quantum Trader Live Automation',priceCents:null,interval:null,scope:'Potential authorized broker automation, not offered for purchase',extra:['commercialDataRights','providerConnectivity','regulatoryScopeReview','brokerAuthorization','durableOrderAccounting','reconciliation','independentRiskValidation','emergencyStopVerified']}
]
export function listProductPreviews(){return offers.map(({extra,...o})=>({...o,priceProposed:true,purchaseEnabled:false,liveTradingEnabled:false}))}
// Evidence is supplied by a trusted release reviewer; this function is a checklist,
// not an authorization or payment gate. Never accept client claims as proof.
export function reviewProductReadiness(id,evidence={},revision){
 const o=offers.find(x=>x.id===id)
 if(!o||typeof revision!=='string'||!/^([a-f0-9]{40})$/.test(revision))throw Error('Unknown product or invalid revision')
 const missing=[...common,...o.extra].filter(k=>{
  const e=Object.hasOwn(evidence,k)?evidence[k]:null
  return !(e?.passed===true&&e.revision===revision&&typeof e.artifactSha256==='string'&&/^[a-f0-9]{64}$/.test(e.artifactSha256)&&typeof e.reviewRef==='string'&&e.reviewRef.trim())
 })
 return {id,revision,missing,readyForOwnerReview:missing.length===0,purchaseEnabled:false,liveTradingEnabled:false}
}
