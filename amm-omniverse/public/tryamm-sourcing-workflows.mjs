// Local advisory planning only. No confidential documents, actual orders or verified authority.
import {sourcingReview} from './tryamm-sourcing-review.mjs'
import {marginScenario} from './tryamm-supply-margin.mjs'
const num=(v,min=0,max=1e9)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('Invalid numeric input');return v}
const whole=(v,min=0,max=1e9)=>{num(v,min,max);if(!Number.isSafeInteger(v))throw Error('Expected whole units');return v}
const flag=v=>v===true
const ref=v=>{if(typeof v!=='string'||!v.trim()||v.length>120)throw Error('Reference required');return v.trim()}
const plan=(data)=>({...data,advisoryOnly:true,verified:false,executionAuthorized:false})
export const workflows={
 ipShield:x=>plan({missing:['nda','nnn','ownership','recipientApproval'].filter(k=>!flag(x[k])),disclosureAuthorized:false}),
 supplierPassport:x=>plan({supplier:ref(x.supplier),missing:['identity','insurance','compliance','capacity'].filter(k=>!flag(x[k])),qualified:false}),
 sampleExchange:x=>plan({sample:ref(x.sample),quantity:whole(x.quantity,1,100000),estimatedCostCents:whole(x.quantity,1,100000)*whole(x.unitCostCents,0,1e7),sampleApproved:false}),
 toolingVault:x=>plan({tooling:ref(x.tooling),claimedOwner:ref(x.owner),missing:['ownershipEvidence','custodyEvidence','returnTerms'].filter(k=>!flag(x[k])),titleVerified:false}),
 privateLabel:x=>plan({brand:ref(x.brand),units:whole(x.units,1,100000),missing:sourcingReview(x.evidence).missing,productionAuthorized:false}),
 supplierAuction:x=>{const quantity=whole(x.units,1,100000),limit=whole(x.maxUnitCents,1,1e7);if(!Array.isArray(x.bids)||x.bids.length>100)throw Error('Invalid bids');const ids=new Set();const bids=x.bids.map(b=>{const id=ref(b.id);if(ids.has(id))throw Error('Duplicate supplier bid');ids.add(id);const price=whole(b.unitCents,1,1e7),moq=whole(b.moq,1,100000),lead=whole(b.leadDays,1,3650);return{id,price,moq,lead,eligibleForReview:price<=limit&&moq<=quantity&&flag(b.documentsReviewed)}}).sort((a,b)=>Number(b.eligibleForReview)-Number(a.eligibleForReview)||a.price-b.price||a.lead-b.lead||a.id.localeCompare(b.id));return plan({bids,awardAuthorized:false})},
 qualityGuardian:x=>{const inspected=whole(x.inspected,1,100000),defects=whole(x.defects,0,inspected),limit=num(x.maxDefectPercent,0,100);return plan({defectPercent:defects/inspected*100,withinModeledLimit:defects/inspected*100<=limit,releaseAuthorized:false})},
 tariffOracle:x=>{const value=whole(x.customsValueCents,0,1e12),rate=num(x.assumedRatePercent,0,1000);return plan({estimatedDutyCents:Math.ceil(value*rate/100),requiresBrokerReview:true,rateVerified:false,monitoringActive:false})},
 purchasingAlliance:x=>{if(!Array.isArray(x.requests)||x.requests.length>1000)throw Error('Invalid requests');const ids=new Set();let units=0;for(const r of x.requests){const id=ref(r.id);if(ids.has(id))throw Error('Duplicate request');ids.add(id);units+=whole(r.units,1,100000)}return plan({units,participants:ids.size,thresholdMet:units>=whole(x.moq,1,1e8),fundsCaptured:false})},
 supplyTwin:x=>plan(marginScenario(x)),
 antiCounterfeit:x=>plan({product:ref(x.product),lot:ref(x.lot),digestFormatValid:typeof x.digest==='string'&&/^[a-f0-9]{64}$/i.test(x.digest),authenticityVerified:false}),
 reorderAI:x=>{const daily=num(x.dailySales,0,100000),days=whole(x.leadDays,0,3650),buffer=whole(x.safetyUnits,0,1e8),stock=whole(x.onHand,0,1e8),incoming=whole(x.incoming,0,1e8);const reorderPoint=Math.ceil(daily*days)+buffer;return plan({reorderPoint,recommendedUnits:Math.max(0,reorderPoint-stock-incoming),method:'deterministic reorder-point estimate',salesSourceVerified:false,orderPlaced:false})}
}
export function evaluateWorkflow(id,input){if(!Object.hasOwn(workflows,id))throw Error('Unknown workflow');if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid input');return workflows[id](input)}
