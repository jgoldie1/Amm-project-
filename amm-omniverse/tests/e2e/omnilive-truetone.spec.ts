import {test,expect} from '@playwright/test'
import {NATURAL_TONE,OMNILIVE_PRESETS,normalizeTrueTone,processTrueTonePixels,suggestOmniLiveLighting} from '../../src/runtime/QuantumTrueTone'
test('OmniLIVE TrueTone preserves neutral pixels, alpha and original source',()=>{
 const pixels=new Uint8ClampedArray([34,19,12,255,86,48,29,255,142,96,67,255,207,165,129,255,245,240,230,255,255,255,255,128])
 const original=new Uint8ClampedArray(pixels)
 expect(processTrueTonePixels(pixels,NATURAL_TONE)).toEqual(original)
 for(const p of OMNILIVE_PRESETS){
  const output=processTrueTonePixels(pixels,p.settings)
  expect(output.length).toBe(pixels.length)
  for(let i=3;i<pixels.length;i+=4)expect(output[i]).toBe(pixels[i])
  expect(Array.from(output.slice(16))).toEqual(Array.from(original.slice(16)))
  expect(pixels).toEqual(original)
 }
 expect(new Set(OMNILIVE_PRESETS.map(p=>p.id)).size).toBe(OMNILIVE_PRESETS.length)
})
test('OmniLIVE bounds invalid settings and protects bright scenes',()=>{
 expect(normalizeTrueTone({brightness:Infinity,contrast:99,saturation:-1,warmth:NaN,highlightProtection:true})).toEqual({brightness:1,contrast:1.15,saturation:.85,warmth:0,highlightProtection:true})
 expect(suggestOmniLiveLighting(new Uint8ClampedArray([250,250,250,255]))).toEqual(NATURAL_TONE)
 const dark=suggestOmniLiveLighting(new Uint8ClampedArray([20,20,20,255]))
 expect(dark.brightness).toBeGreaterThan(1)
 expect(dark.brightness).toBeLessThanOrEqual(1.12)
 expect(suggestOmniLiveLighting(new Uint8ClampedArray(0))).toEqual(NATURAL_TONE)
 expect(()=>processTrueTonePixels(new Uint8ClampedArray(3),NATURAL_TONE)).toThrow()
})
