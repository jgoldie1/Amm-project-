import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('../src/components/StreetVerseMobilePlayableWorld.tsx',import.meta.url),'utf8')
test('mobile fallback clears held movement on interruption and unmount',()=>{
 for(const event of ['blur','pagehide','visibilitychange','focusin']){
  assert.ok(source.includes("addEventListener('"+event+"'"))
  assert.ok(source.includes("removeEventListener('"+event+"'"))
 }
 assert.match(source,/held\.current=\{up:false,down:false,left:false,right:false\}/)
 assert.match(source,/onLostPointerCapture=\{\(\)=>press\(k,false\)\}/)
})
test('keyboard input does not intercept text entry, composition or system shortcuts',()=>{
 assert.match(source,/e\.defaultPrevented\|\|e\.isComposing\|\|e\.ctrlKey\|\|e\.altKey\|\|e\.metaKey\|\|interactive\(e\.target\)\|\|document\.hidden/)
 assert.match(source,/if\(!v\)\{if\(k\)held\.current\[k\]=false;return\}/)
 assert.match(source,/input,textarea,select,button,a/)
})
