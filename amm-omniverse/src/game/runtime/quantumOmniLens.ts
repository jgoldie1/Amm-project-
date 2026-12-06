// Presentation and simulation contracts; no physical sensing or quantum hardware.
export const OMNI_LENSES = ['cone','macro','micro','holographic','nano','cosmic','chrono','predictive','anatomy','engineering','energy','infrastructure','sound','thermal','environmental','commerce','blockchain','accessibility','creator','education','language','security','supply-chain','fusion'] as const
export type OmniLens = typeof OMNI_LENSES[number]
export const OMNI_SCALES = ['universe','planet','city','street','human','machine','cell','atom'] as const
export type OmniScale = typeof OMNI_SCALES[number]
export type LensPoint = {x:number;y:number;z:number}
export function inCone(origin:LensPoint,direction:LensPoint,target:LensPoint,range:number,halfAngleRadians:number):boolean {
 const values=[origin.x,origin.y,origin.z,direction.x,direction.y,direction.z,target.x,target.y,target.z,range,halfAngleRadians]
 if(!values.every(Number.isFinite)||range<=0||halfAngleRadians<0||halfAngleRadians>Math.PI)return false
 const x=target.x-origin.x,y=target.y-origin.y,z=target.z-origin.z
 const distance=Math.hypot(x,y,z),length=Math.hypot(direction.x,direction.y,direction.z)
 if(!Number.isFinite(distance)||!Number.isFinite(length)||length===0||distance>range)return false
 if(distance===0)return true
 const cosine=(x/distance)*(direction.x/length)+(y/distance)*(direction.y/length)+(z/distance)*(direction.z/length)
 return cosine>=Math.cos(halfAngleRadians)-1e-12
}
export function shiftOmniScale(scale:OmniScale,delta:number):OmniScale {
 const index=OMNI_SCALES.indexOf(scale)
 if(index<0||!Number.isFinite(delta))return 'street'
 return OMNI_SCALES[Math.max(0,Math.min(OMNI_SCALES.length-1,index+Math.trunc(delta)))]
}
export const OMNI_LENS_DATA_POLICY={simulationLabelRequired:true,privateDataDefault:'deny',publicLedgerPersonalData:false,physicalControl:false} as const
