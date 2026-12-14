// TRYAMM original renderer-neutral animation controls, not a biomechanical model.
import {characterPerformance} from './QuantumLivingHumanState.mjs'
const clamp=x=>Math.max(0,Math.min(1,x))
function unit(x){if(!Number.isFinite(x))throw new TypeError('Nonfinite animation input');return clamp(x)}
export const DYNAMIC_CHANNELS=Object.freeze(['chestRise','idlePulse','browTension','eyeBlink','jawOpen','smile','bodyEffort','skinTension'])
export function composeHumanDynamics(state,{seconds=0,effort=0,speech=0,smile=0,blink=0,requests=[],clips=[]}={}){
 const p=characterPerformance(state,{seconds,requests,clips})
 const e=unit(effort),d=unit(p.expression)
 return Object.freeze({chestRise:unit((p.breathingPhase+1)/2*(.35+.65*e)),idlePulse:unit((p.idlePulse+1)/2),browTension:d,eyeBlink:unit(blink),jawOpen:unit(speech),smile:unit(smile)*(1-d),bodyEffort:e*p.movementWeight,skinTension:unit(.5*e+.5*d)})
}
// Explicit mapping only: no guessed morph names, no writes to ambiguous targets.
export function bindDynamicChannels(channels,availableTargets,mapping){
 if(!Array.isArray(availableTargets)||!availableTargets.every(t=>typeof t==='string'&&t.length)||!mapping||typeof mapping!=='object')throw new TypeError('Invalid morph manifest')
 const counts=new Map();for(const t of availableTargets)counts.set(t,(counts.get(t)||0)+1)
 const writes=[],missing=[],used=new Set()
 for(const channel of DYNAMIC_CHANNELS){
  if(!Object.hasOwn(mapping,channel))continue
  const target=mapping[channel]
  if(counts.get(target)!==1||used.has(target)){missing.push(channel);continue}
  used.add(target);writes.push({channel,target,value:unit(channels[channel])})
 }
 return {writes,missing,compatible:writes.length>0&&missing.length===0,visualCertified:false}
}
export function smoothDynamicChannels(previous,next,dt,response=12){
 if(!Number.isFinite(dt)||dt<0||!Number.isFinite(response)||response<=0)throw new TypeError('Invalid animation interval')
 const alpha=-Math.expm1(-Math.min(dt,.25)*response)
 return Object.fromEntries(DYNAMIC_CHANNELS.map(k=>{const a=unit(previous[k]),b=unit(next[k]);return [k,a+(b-a)*alpha]}))
}
