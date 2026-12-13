import {HEBREW_KEYS,HEBREW_FINAL_KEYS} from './quantumKeyboard.ts';
export type InputLayer='english'|'modern'|'paleo'|'coding';
const physical=['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM'] as const;
export function mapInputKey(code:string,layer:InputLayer,shift=false):string|null{
 if(!['english','modern','paleo','coding'].includes(layer))throw Error('Invalid keyboard layer');
 if(code==='Space')return ' ';
 if(code==='Enter')return '\n';
 if(code==='Backspace')return 'Backspace';
 if(/^Digit[0-9]$/.test(code))return code.slice(-1);
 if(layer==='modern'&&code==='BracketLeft')return HEBREW_FINAL_KEYS[4];
 const index=(physical as readonly string[]).indexOf(code);
 if(index<0)return null;
 const letter=code.slice(-1);
 if(layer==='english')return shift?letter:letter.toLowerCase();
 if(layer==='coding'){
  if(shift)return letter;
  if(code==='KeyQ')return '𐤀 ';
  if(code==='KeyW')return '𐤁 ';
  if(code==='KeyE')return '𐤂 ';
  return shift?letter:letter.toLowerCase();
 }
 if(index<22)return HEBREW_KEYS[index][layer];
 if(layer==='modern')return HEBREW_FINAL_KEYS[index-22]??null;
 return null;
}
export const INPUT_PILOT_PRODUCTS=[
 {id:'qph-labels',title:'QPH conversion labels',targetPriceCents:999,hardware:'Removable multilingual legends; no electronics'},
 {id:'qph-keycaps',title:'QPH keycap conversion kit',targetPriceCents:3999,hardware:'Replacement keycaps; switch and layout fit must be verified'},
 {id:'qph-wireless',title:'QPH wireless keyboard',targetPriceCents:4999,hardware:'Bilingual legends and proposed host-side script mapping'},
 {id:'qph-pro',title:'QPH Quantum Keyboard Pro',targetPriceCents:12999,hardware:'Programmable mechanical keyboard concept'},
 {id:'qph-education',title:'QPH educational kit',targetPriceCents:7999,hardware:'Keyboard or conversion kit plus printed learning materials'}
] as const;
export const HARDWARE_PILOT_GATES=['supplier-quote','legend-proof','switch-layout-fit','unicode-host-compatibility','electrical-and-wireless-compliance','sample-quality','customer-interest','unit-economics','returns-and-warranty'] as const;
export function reviewInputPilot(input:{productId:string;quantity:number;landedUnitCostCents:number;reportedGates:string[]}){
 const product=INPUT_PILOT_PRODUCTS.find(p=>p.id===input?.productId);
 if(!product||!Number.isSafeInteger(input.quantity)||input.quantity<1||input.quantity>10000||!Number.isSafeInteger(input.landedUnitCostCents)||input.landedUnitCostCents<0||input.landedUnitCostCents>1000000||!Array.isArray(input.reportedGates)||new Set(input.reportedGates).size!==input.reportedGates.length||input.reportedGates.some(g=>!(HARDWARE_PILOT_GATES as readonly string[]).includes(g)))throw Error('Invalid pilot assumptions');
 return {productId:product.id,quantity:input.quantity,assumedGrossCents:product.targetPriceCents*input.quantity,assumedLandedCostCents:input.landedUnitCostCents*input.quantity,assumedContributionCents:(product.targetPriceCents-input.landedUnitCostCents)*input.quantity,missing:HARDWARE_PILOT_GATES.filter(g=>!input.reportedGates.includes(g)),supplierQuoteVerified:false,demandVerified:false,hardwareCertified:false,purchaseAuthorized:false,checkoutEnabled:false};
}
