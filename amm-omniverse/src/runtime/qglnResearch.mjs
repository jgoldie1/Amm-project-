// Carrier-neutral local planning. No external bookings, settlement or verified custody.
import {createHash} from 'node:crypto'
const number=(v,min=0,max=1e9)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('Invalid number');return v}
const integer=(v,min=0,max=1e9)=>{number(v,min,max);if(!Number.isSafeInteger(v))throw Error('Invalid integer');return v}
const ref=v=>{if(typeof v!=='string'||!v.trim()||v.length>120)throw Error('Invalid reference');return v.trim()}
const rows=(v,max=1000)=>{if(!Array.isArray(v)||v.length>max)throw Error('Invalid records');return v}
const digest=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
const unique=(list,key='id')=>{const ids=new Set();for(const item of list){const id=ref(item[key]);if(ids.has(id))throw Error('Duplicate reference');ids.add(id)}return list}
const plan=v=>({...v,advisoryOnly:true,verified:false,executionAuthorized:false})
const rank=x=>{const maxDays=integer(x.maxDays,1,365),units=integer(x.units,1,100000);return unique(rows(x.offers,100)).map(o=>({id:ref(o.id),costCents:integer(o.costCents,1,1e12),days:integer(o.days,1,365),capacity:integer(o.capacity),reliability:number(o.reliability,0,100),eligibleForReview:o.documentsReviewed===true&&o.days<=maxDays&&o.capacity>=units})).sort((a,b)=>Number(b.eligibleForReview)-Number(a.eligibleForReview)||a.costCents-b.costCents||b.reliability-a.reliability||a.days-b.days||a.id.localeCompare(b.id))}
export const workflows={
 carrierExchange:x=>plan({offers:rank(x),bookingAuthorized:false}),
 freightRouter:x=>{const offers=rank(x);return plan({candidate:offers.find(o=>o.eligibleForReview)??null,dispatchAuthorized:false})},
 cargoPassport:x=>{const shipment=ref(x.shipment),events=unique(rows(x.events));const chain=events.map(e=>[ref(e.id),ref(e.location),ref(e.custodian),ref(e.evidenceDigest)]);if(chain.some(e=>!digest(e[3])))throw Error('Invalid evidence digest');return plan({shipment,eventCount:chain.length,localDigest:hash(['cargo-v1',shipment,chain]),custodyVerified:false})},
 warehouseFederation:x=>{const units=integer(x.units,1,1e8);const warehouses=unique(rows(x.warehouses)).map(w=>({id:ref(w.id),available:integer(w.available),eligible:w.documentsReviewed===true}));let remaining=units;const allocations=[];for(const w of warehouses.filter(w=>w.eligible)){const amount=Math.min(w.available,remaining);if(amount)allocations.push({id:w.id,units:amount});remaining-=amount}return plan({allocations,remaining,reserved:false})},
 inventoryMesh:x=>{const stock=unique(rows(x.locations)).reduce((sum,l)=>sum+integer(l.onHand),0);const reserved=integer(x.reserved);if(reserved>stock)throw Error('Reservations exceed stock');return plan({stock,reserved,available:stock-reserved,synchronized:false})},
 hyperspeedSettlement:x=>{const events=unique(rows(x.events));if(events.some(e=>!digest(e.digest)))throw Error('Invalid digest');return plan({count:events.length,batchDigest:hash(['batch-v1',events.map(e=>[ref(e.id),e.digest])]),settled:false,anchored:false})},
 deliveryProof:x=>plan({shipment:ref(x.shipment),digestFormatValid:digest(x.evidenceDigest),recipientReview:x.recipientReview===true,deliveryVerified:false}),
 customsGuardian:x=>plan({missing:['classification','origin','valuation','invoice','brokerReview'].filter(k=>x[k]!==true),clearanceAuthorized:false}),
 coldChain:x=>{const min=number(x.minC,-150,150),max=number(x.maxC,min,150),samples=rows(x.samples);return plan({exceptions:samples.map((v,i)=>({index:i,celsius:number(v,-150,150)})).filter(v=>v.celsius<min||v.celsius>max),holdRecommended:samples.length===0||samples.some(v=>v<min||v>max),sensorVerified:false,releaseAuthorized:false})},
 predictiveLogistics:x=>{const demand=integer(x.expectedUnits),capacity=integer(x.capacity),base=number(x.baseHours),delay=number(x.delayHours);return plan({capacityShortfall:Math.max(0,demand-capacity),estimatedHours:base+delay,forecastMethod:'supplied scenario',liveForecast:false})},
 returnExchange:x=>{const condition=ref(x.condition);if(!['unopened','repairable','damaged','unknown'].includes(condition))throw Error('Invalid condition');return plan({candidate:{unopened:'inspection-before-resale',repairable:'repair-review',damaged:'recycle-or-disposal-review',unknown:'quarantine-review'}[condition],refundAuthorized:false})},
 freightConsolidation:x=>{const cap=integer(x.capacity,1),shipments=unique(rows(x.shipments));const groups=[];for(const s of shipments){const units=integer(s.units,1,cap),key=JSON.stringify([ref(s.route),ref(s.temperatureClass),ref(s.hazardClass),ref(s.serviceWindow)]);let g=groups.find(g=>g.key===key&&g.units+units<=cap);if(!g){g={key,units:0,ids:[]};groups.push(g)}g.units+=units;g.ids.push(ref(s.id))}return plan({groups,compatibilityVerified:false,booked:false})},
 carbonLedger:x=>plan({estimatedKgCO2e:number(x.distanceKm)*number(x.massTonnes)*number(x.factorKgPerTonneKm),factorVerified:false,certified:false}),
 recallGuardian:x=>{const lot=ref(x.lot);return plan({affected:unique(rows(x.shipments)).filter(s=>ref(s.lot)===lot).map(s=>ref(s.id)),completeCoverageVerified:false,recallIssued:false})},
 autonomousDispatch:x=>{const units=integer(x.units,1);const candidates=unique(rows(x.drivers)).filter(d=>integer(d.capacity)>=units&&d.licenseReviewed===true&&d.hoursReviewed===true&&d.vehicleReviewed===true).map(d=>ref(d.id));return plan({candidates,assignmentAuthorized:false,vehicleControl:false})}
}
export function evaluateLogistics(id,input){if(!Object.hasOwn(workflows,id)||!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid workflow');return workflows[id](input)}
