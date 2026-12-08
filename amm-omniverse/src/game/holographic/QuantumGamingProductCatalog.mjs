// Draft SKU catalog. No supplier approval, real inventory or checkout authority.
export const QUANTUM_GAMING_PRODUCTS=Object.freeze([
 {id:'QG-HC-01',name:'HoloController One',category:'gamepad',route:'private-label',description:'One-hand-friendly USB/Bluetooth gamepad; compatibility testing required.'},
 {id:'QG-SC-01',name:'Quantum Signal Scanner',category:'electronic-controller',route:'custom-design',description:'Brightly colored non-firing virtual target selector; no beam, projectile or weapon function.'},
 {id:'QG-WR-01',name:'HoloSignal Wristband',category:'wearable',route:'custom-design',description:'Optional game feedback wearable; no location collection by default.'},
 {id:'QG-TG-01',name:'Quantum Arena Markers',category:'printed-accessory',route:'print-partner',description:'Original printed visual game markers; not purchase or ownership credentials.'},
 {id:'QG-CD-01',name:'Creature Chaos Collectible Deck',category:'printed-accessory',route:'print-partner',description:'Original character cards, foil finish subject to sample approval.'},
 {id:'QG-SP-01',name:'Specter Response Mission Guide',category:'book',route:'print-partner',description:'Original fiction and puzzle missions.'},
 {id:'QG-MR-01',name:'Quantum Arcade Apparel',category:'apparel',route:'print-partner',description:'Original licensed artwork on shirts and accessories.'},
 {id:'QG-DG-01',name:'Quantum Interactive Reality Episode Pack',category:'digital',route:'owned-software',description:'Proposed interactive story expansion; entitlement service required.'}
].map(p=>Object.freeze({...p,status:'concept',availableForSale:false,priceCents:null,verifiedSupplier:false})))
export const GAMING_RELEASE_GATES=Object.freeze(['original-artwork-and-rights','approved-supplier-or-digital-build','sample-or-release-test','applicable-safety-and-radio-compliance','landed-cost-and-margin','returns-and-warranty','verified-checkout-and-fulfillment'])
export function gamingProductReadiness(id,evidence=[]){
 const product=QUANTUM_GAMING_PRODUCTS.find(p=>p.id===id)
 if(!product)throw Error('Unknown gaming product')
 const missing=GAMING_RELEASE_GATES.filter(g=>!evidence.includes(g))
 return {id,missing,reviewReady:missing.length===0,canCharge:false,canOrder:false,serverApprovalRequired:true}
}
