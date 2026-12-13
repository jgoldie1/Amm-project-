import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8')
test('studio and game switcher share existing playable routes',()=>{
 const bridge=read('quantum-character-engine/characterBridge.ts')
 for(const id of ['bj','jacobie','lateasia']) assert.ok(bridge.includes('character='+id))
 assert.ok(read('holohuman-entry.tsx').includes('href={c.route}'))
 assert.ok(read('components/StreetVerseCharacterSwitchHUD.tsx').includes('return originalPlayableRoute(character)'))
})
test('studio does not claim procedural assistants are playable',()=>{
 assert.ok(read('holohuman-entry.tsx').includes('ARIA and NOVA are studio prototypes and are not yet playable'))
})
