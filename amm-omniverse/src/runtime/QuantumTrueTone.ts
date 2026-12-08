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

/** Original OmniLIVE presets. Creative looks are explicitly opt-in. */
export const OMNILIVE_PRESETS=[
 {id:'natural',label:'TrueTone Natural',settings:NATURAL_TONE},
 {id:'gentle',label:'Gentle Light',settings:GENTLE_LIGHT},
 {id:'studio',label:'Studio Portrait',settings:{brightness:1.05,contrast:1.03,saturation:1.02,warmth:0,highlightProtection:true}},
 {id:'golden',label:'Golden Hour',settings:{brightness:1.02,contrast:1.02,saturation:1.05,warmth:6,highlightProtection:true}},
 {id:'cool',label:'Cool Cinema',settings:{brightness:1.01,contrast:1.06,saturation:.94,warmth:-6,highlightProtection:true}},
 {id:'night',label:'Night Detail',settings:{brightness:1.14,contrast:.9,saturation:1,warmth:0,highlightProtection:true}},
] as const
/** Estimate a conservative correction from sampled frame luminance, not skin or race. */
export function suggestOmniLiveLighting(data:Uint8ClampedArray):TrueToneSettings{
 if(data.length%4!==0)throw new Error('RGBA frame required')
 const histogram=new Uint32Array(256)
 let count=0
 for(let i=0;i<data.length;i+=32){
  if(data[i+3]!==255)continue
  const y=Math.round(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])
  histogram[y]++;count++
 }
 if(!count)return {...NATURAL_TONE}
 const percentile=(p:number)=>{let total=0;for(let i=0;i<256;i++){total+=histogram[i];if(total>=count*p)return i}return 255}
 const median=percentile(.5),high=percentile(.95)
 // Leave bright scenes untouched. Do not infer a person's desired skin tone.
 const brightness=median<85&&high<220?Math.min(1.12,1+(85-median)/500):1
 return {...NATURAL_TONE,brightness}
}
