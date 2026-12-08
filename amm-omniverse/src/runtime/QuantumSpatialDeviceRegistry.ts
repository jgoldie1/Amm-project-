/** TRYAMM original spatial device capability registry. Research entries are not certified hardware. */
export const QUANTUM_DEVICE_PORTFOLIO=[
 {id:'holovisor-xr',name:'HoloVisor XR',kind:'wearable',stage:'research',audio:true,display:true},
 {id:'holo5dx',name:'Holo5DX Quantum Cone Lens',kind:'optical',stage:'research',audio:false,display:true},
 {id:'holotv',name:'HoloTV',kind:'television',stage:'research',audio:true,display:true},
 {id:'holocube',name:'HoloCube',kind:'display',stage:'software-preview',audio:true,display:true},
 {id:'holobox',name:'HoloBox',kind:'media-hub',stage:'research',audio:true,display:true},
 {id:'holofon',name:'HoloFon',kind:'communications',stage:'software-preview',audio:true,display:true},
 {id:'tube-speaker',name:'Quantum Tube Speaker',kind:'speaker',stage:'research',audio:true,display:false},
 {id:'beat-pro',name:'Quantum Beat Pro',kind:'headphones',stage:'research',audio:true,display:false},
 {id:'beat-buds',name:'Quantum Beat Buds',kind:'earbuds',stage:'research',audio:true,display:false},
 {id:'fon-drive',name:'FON Drive',kind:'entertainment',stage:'research',audio:true,display:true},
] as const
export const QUANTUM_BEAT_SYNC_TARGETS={localMs:10,interDeviceMs:20,measured:false} as const
export type ClockSample={sentMs:number;remoteMs:number;receivedMs:number}
export function estimateQuantumBeatClock(samples:readonly ClockSample[]){
 const valid=samples.filter(s=>[s.sentMs,s.remoteMs,s.receivedMs].every(Number.isFinite)&&s.receivedMs>=s.sentMs)
 .map(s=>({rttMs:s.receivedMs-s.sentMs,offsetMs:s.remoteMs-(s.sentMs+s.receivedMs)/2}))
 .sort((a,b)=>a.rttMs-b.rttMs)
 if(valid.length<3)return {ready:false,reason:'insufficient-clock-samples'} as const
 const best=valid[0]
 return {ready:true,offsetMs:best.offsetMs,roundTripMs:best.rttMs,uncertaintyMs:best.rttMs/2,certified:false} as const
}
export function assessSpatialDeviceReadiness(input:{displayVerified:boolean;audioVerified:boolean;operatorConsent:boolean;safetyReviewed:boolean;firmwareVerified:boolean}){
 const missing=Object.entries(input).filter(([,value])=>value!==true).map(([key])=>key)
 return {eligibleForReview:missing.length===0,missing,hardwareCertified:false,physicalOutputAuthorized:false,firmwareUpdateAuthorized:false}
}
