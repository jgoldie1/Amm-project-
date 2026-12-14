// TRYAMM fictional character continuity; not a medical or diagnostic model.
import {livingMotion} from './QuantumUniversalRig.mjs'
const clamp=v=>Math.max(0,Math.min(1,v))
const finite=v=>{if(!Number.isFinite(v))throw new TypeError('Invalid state value');return clamp(v)}
export function createLivingState(id, snapshot={}){
 if(typeof id!=='string'||!id.trim()|| (snapshot.id!==undefined&&snapshot.id!==id))throw new TypeError('Invalid character identity')
 const revision=snapshot.revision??0
 if(!Number.isSafeInteger(revision)||revision<0)throw new TypeError('Invalid revision')
 return Object.freeze({schema:1,id,revision,energy:finite(snapshot.energy??1),discomfort:finite(snapshot.discomfort??0),recovery:finite(snapshot.recovery??1),fictional:true})
}
export function advanceLivingState(state,event){
 const current=createLivingState(state.id,state)
 if(current.revision===Number.MAX_SAFE_INTEGER)throw new RangeError('Revision overflow')
 const amount=finite(event.amount)
 let {energy,discomfort,recovery}=current
 switch(event.type){
 case 'activity':energy=clamp(energy-amount);break
 case 'rest':energy=clamp(energy+amount);break
 case 'scripted-setback':discomfort=clamp(discomfort+amount);recovery=clamp(recovery-amount);break
 case 'scripted-recovery':discomfort=clamp(discomfort-amount);recovery=clamp(recovery+amount);break
 default:throw new TypeError('Unknown fictional event')
 }
 return createLivingState(current.id,{revision:current.revision+1,energy,discomfort,recovery})
}
export function characterPerformance(state,{requests=[],clips=[],seconds=0}={}){
 const s=createLivingState(state.id,state)
 if(!Number.isFinite(seconds)||seconds<0)throw new TypeError('Invalid animation time')
 return {...livingMotion({requests,clips,energy:s.energy,discomfort:s.discomfort}),breathingPhase:Math.sin(seconds*2),idlePulse:Math.sin(seconds*5),recovery:s.recovery,revision:s.revision}
}
export function restoreLivingState(id,json){
 const data=JSON.parse(json)
 if(!data||data.schema!==1||data.fictional!==true||data.id!==id)throw new TypeError('Invalid snapshot')
 return createLivingState(id,data)
}
