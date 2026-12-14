// TRYAMM accessibility and zero-new-spend development policy; no medical inference.
export const ACCESSIBILITY_DEFAULTS=Object.freeze({hand:'right',controlMode:'one-hand',targetSizePx:48,reducedMotion:true,graphics:'lite',voiceOptional:true})
export function normalizeAccessProfile(input={}){
 const p=input||{}
 return {hand:p.hand==='left'?'left':'right',controlMode:p.controlMode==='two-hand'?'two-hand':'one-hand',targetSizePx:Number.isFinite(p.targetSizePx)?Math.max(48,Math.min(96,Math.round(p.targetSizePx))):48,reducedMotion:p.reducedMotion!==false,graphics:['lite','standard','high'].includes(p.graphics)?p.graphics:'lite',voiceOptional:true}
}
export function reviewAccessibleRelease(evidence={}){
 const keys=['oneHandTested','keyboardTested','touchTested','screenReaderTested','reducedMotionTested','lowHardwareTested','noControlOverlap','voiceAlternativeTested']
 const missing=keys.filter(k=>evidence?.[k]!==true)
 return {status:missing.length?'blocked':'independent-review-required',missing,publicationAuthorized:false}
}
export function reviewDevelopmentCost({incrementalMinor,recurringMinor,currency='USD',estimateVerified=false}={}){
 const valid=currency==='USD'&&[incrementalMinor,recurringMinor].every(n=>Number.isSafeInteger(n)&&n>=0)&&estimateVerified===true
 return {status:!valid?'blocked-unknown-cost':incrementalMinor===0&&recurringMinor===0?'zero-incremental-cost-review':'owner-budget-review-required',spendAuthorized:false}
}
