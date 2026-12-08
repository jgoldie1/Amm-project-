// Public provider registry and preview contracts, no supplier order or tracking authority.
export const PHYSICAL_PROVIDER_LINKS=[
 {id:'lulu',label:'Lulu Print API',url:'https://developers.lulu.com/',capability:'book printing',credentialNames:['LULU_CLIENT_KEY','LULU_CLIENT_SECRET'],mode:'sandbox-first'},
 {id:'bookvault',label:'Bookvault',url:'https://api.bookvault.app/documentation',capability:'book printing',credentialNames:['BOOKVAULT_API_KEY'],mode:'provider-review'},
 {id:'qpmn',label:'QPMN',url:'https://www.qpmarketnetwork.com/qpmn-api/',capability:'custom cards; confirm foil SKU and API',credentialNames:[],mode:'provider-review'},
 {id:'easypost',label:'EasyPost',url:'https://docs.easypost.com/docs/trackers',capability:'parcel tracking',credentialNames:['EASYPOST_API_KEY'],mode:'test-first'},
 {id:'turo',label:'Turo host tracking policy',url:'https://help.turo.com/tracking-and-technology-devices-SkF48Nl49',capability:'authorized rental tracking',credentialNames:[],mode:'permission-required'}
] as const
export const PHYSICAL_PRODUCT_LINES=[
 {id:'bible-card',label:'Metaverse Bible study card',destination:'/metaverse-bible'},
 {id:'battle-card',label:'Original OmniVerse battle collectible',destination:'/streetverse'},
 {id:'chrono-card',label:'ChronoVerse collectible',destination:'/time-machine-foundry'},
 {id:'author-book',label:'Kingdoms Press immersive edition',destination:'/kingdoms-press'}
] as const
export function publicProductLink(id:string){
 const p=PHYSICAL_PRODUCT_LINES.find(x=>x.id===id)
 if(!p)throw Error('Unknown product')
 return 'https://tryamm.online'+p.destination
}
export const TRACKING_SCOPES=['rental','freight','print-order','numerica-order','holocard-order'] as const
export const PHYSICAL_RELEASE_POLICY={liveOrders:false,liveTracking:false,publicPreciseLocation:false,qrGrantsEntitlement:false,qrGrantsLocationAccess:false,verifiedPaymentRequired:true,providerAuthorizationRequired:true,serverAuthorityRequired:true} as const
export function assessPhysicalRelease(scope:string,checks:readonly string[]){
 if(!TRACKING_SCOPES.some(s=>s===scope))throw Error('Unknown tracking scope')
 const required=['owner-or-customer-authorization','provider-authentication','replay-protection','role-based-access','retention-review','production-e2e']
 return {scope,missing:required.filter(g=>!checks.includes(g)),liveTracking:false,liveOrders:false}
}
