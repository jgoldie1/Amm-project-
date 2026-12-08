/**
 * Original TRYAMM successor to historical Live Room filter commit
 * e07ab1aaf6fad3482a1710626a38ed3f483accc4.
 * No face recognition, complexion classification, or automatic whitening.
 * Whole-frame, opt-in correction. Not a calibrated color science certification.
 */
export type TrueToneSettings={brightness:number;contrast:number;saturation:number;warmth:number;highlightProtection:boolean}
export const NATURAL_TONE:Readonly<TrueToneSettings>=Object.freeze({brightness:1,contrast:1,saturation:1,warmth:0,highlightProtection:true})
export const GENTLE_LIGHT:Readonly<TrueToneSettings>=Object.freeze({brightness:1.08,contrast:1,saturation:1,warmth:0,highlightProtection:true})
const bounded=(v:number,lo:number,hi:number,fallback:number)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):fallback
const channel=(v:number)=>Math.round(Math.max(0,Math.min(255,v)))
export function normalizeTrueTone(s:TrueToneSettings):TrueToneSettings{return{brightness:bounded(s.brightness,.8,1.25,1),contrast:bounded(s.contrast,.85,1.15,1),saturation:bounded(s.saturation,.85,1.15,1),warmth:bounded(s.warmth,-12,12,0),highlightProtection:s.highlightProtection!==false}}
export function processTrueTonePixels(data:Uint8ClampedArray,settings:TrueToneSettings):Uint8ClampedArray{
 if(data.length%4!==0)throw new Error('RGBA frame required')
 const s=normalizeTrueTone(settings)
 const output=new Uint8ClampedArray(data)
 if(s.brightness===1&&s.contrast===1&&s.saturation===1&&s.warmth===0)return output
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2]
  const y=.2126*r+.7152*g+.0722*b
  // Smooth highlight rolloff; preserve bright source pixels when requested.
  // Unlike the historical hard threshold, there is no discontinuity at 200.
  const max=Math.max(r,g,b)
  const weight=s.highlightProtection?Math.max(0,Math.min(1,(245-max)/65)):1
  if(weight===0)continue
  const adjust=(v:number,w:number)=>(((y+(v-y)*s.saturation)-128)*s.contrast+128)*s.brightness+w
  output[i]=channel(r+(adjust(r,s.warmth)-r)*weight)
  output[i+1]=channel(g+(adjust(g,s.warmth*.3)-g)*weight)
  output[i+2]=channel(b+(adjust(b,-s.warmth*.5)-b)*weight)
 }
 return output
}
