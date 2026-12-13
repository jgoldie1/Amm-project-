// Business concepts and supplier qualification, not binding quotations or live offers.
export const ARENA_PACKAGES=Object.freeze([
 {id:'home',title:'Quantum Home Arena',players:'1–4',audience:'Families and home entertainment',features:['Screen-based original episodes','Touch and standard gamepad controls','Optional AR/VR preview'],businessModel:'Digital episode packs and accessory sales'},
 {id:'mobile',title:'Quantum Party Arena',players:'4–12',audience:'Mobile event operators and birthday parties',features:['Portable screen setup','Proposed host controls','Reusable original missions'],businessModel:'Per-event software license and equipment rental'},
 {id:'venue',title:'Quantum Arena Pro',players:'8–24',audience:'Established family entertainment venues',features:['Proposed team sessions','Arena management and accessible modes','Venue-branded event experiences'],businessModel:'Site license, support and content subscriptions'},
 {id:'enterprise',title:'Quantum Arena Network',players:'Site-specific',audience:'Multi-site entertainment operators',features:['Proposed multi-location management','Tournament scheduling','Creator and merchandise integrations'],businessModel:'Negotiated multi-site licensing'}
].map(p=>Object.freeze({...p,features:Object.freeze(p.features),status:'proposal-only',checkoutEnabled:false,hardwareCertified:false})))
export const ARENA_SUPPLIERS=Object.freeze([
 {id:'step-cool',name:'STEP COOL',url:'https://www.stepcool.com/contact?type=quote',email:'sales@stepcool.com',scope:'Existing gamepads, dance mats, custom packaging',advertisedMOQ:1000,terms:'Advertises 1,000-piece MOQ and 5–7-day samples; confirm by model.'},
 {id:'int-rock',name:'INT-ROCK',url:'https://int-rock.com/#contact',email:'sales@int-rock.com',scope:'Existing G9/G12 or other conventional gamepad samples',advertisedMOQ:null,terms:'Small wholesale uses factory branding; own-brand MOQ varies. No US dropshipping or automated Shopify dropshipping.'},
 {id:'mtm',name:'MTM',url:'https://mtm-t.com/pages/contact',email:null,scope:'Custom gamepads and arcade control systems',advertisedMOQ:null,terms:'Request sample, NRE/tooling, firmware rights, quantity and compliance quotation.'}
].map(s=>Object.freeze({...s,source:'user-provided-supplier-description',verifiedQuote:false,approved:false})))
export const ARENA_GATES=Object.freeze(['tested-game-and-accessibility','venue-safety-and-insurance','verified-capacity-and-staffing','approved-hardware-and-compliance','commercial-rights-and-support','signed-customer-contract','verified-payment-and-fulfillment'])
export function arenaReadiness(id,evidence=[]){
 if(!ARENA_PACKAGES.some(p=>p.id===id))throw Error('Unknown arena package')
 const missing=ARENA_GATES.filter(g=>!evidence.includes(g))
 return {id,missing,reviewReady:missing.length===0,canCharge:false,canActivateVenue:false,serverApprovalRequired:true}
}
export function estimateArenaDay({players,ticketCents,sessions,occupancyPercent,dailyCostCents}){
 const valid=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 if(!valid(players,1,200)||!valid(ticketCents,0,100000)||!valid(sessions,1,48)||!valid(occupancyPercent,0,100)||!valid(dailyCostCents,0,100000000))throw Error('Invalid scenario')
 const capacity=players*sessions
 const estimatedAdmissions=Math.floor(capacity*occupancyPercent/100)
 const grossCents=estimatedAdmissions*ticketCents
 return {capacity,estimatedAdmissions,grossCents,illustrativeBalanceCents:grossCents-dailyCostCents,forecast:false,guaranteed:false}
}
