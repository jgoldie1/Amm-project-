import type {PreferredHand} from './QuantumOneHandXR.ts'
export const ACCESSIBILITY_KEY='tryamm:accessibility-preferences:v1'
export type AccessibilityPreferences={hand:PreferredHand;compact:boolean;holographic:boolean}
const defaults=():AccessibilityPreferences=>({hand:'both',compact:false,holographic:true})
type LocalStore={getItem(key:string):string|null;setItem(key:string,value:string):void}
export function parseAccessibilityPreferences(raw:string|null):AccessibilityPreferences{
 if(typeof raw!=='string'||raw.length>1024)return defaults()
 try{
  const p=JSON.parse(raw)
  if(!p||typeof p!=='object'||Array.isArray(p))return defaults()
  return {hand:p.hand==='left'||p.hand==='right'||p.hand==='both'?p.hand:'both',compact:typeof p.compact==='boolean'?p.compact:false,holographic:typeof p.holographic==='boolean'?p.holographic:true}
 }catch{return defaults()}
}
export function loadAccessibilityPreferences(store?:LocalStore|null):AccessibilityPreferences{
 try{return parseAccessibilityPreferences(store?.getItem(ACCESSIBILITY_KEY)??null)}catch{return defaults()}
}
export function saveAccessibilityPreferences(patch:Partial<AccessibilityPreferences>,store?:LocalStore|null){
 if(!store)return false
 try{
  const next=parseAccessibilityPreferences(JSON.stringify({...loadAccessibilityPreferences(store),...patch}))
  store.setItem(ACCESSIBILITY_KEY,JSON.stringify(next))
  return true
 }catch{return false}
}
export function browserAccessibilityStore():LocalStore|null{
 try{return typeof window==='undefined'?null:window.localStorage}catch{return null}
}
