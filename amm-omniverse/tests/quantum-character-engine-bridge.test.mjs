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
test('studio launches experimental model with honest rendering disclosure',()=>{
 const studio=read('holohuman-entry.tsx')
 assert.ok(studio.includes('href={studioCharacterRoute(person)}'))
 assert.ok(studio.includes('not a photorealistic rig'))
})
test('game mounts selected prototype, prevents default loader override and cleans up',()=>{
 const world=read('components/StreetVerseMobileWorld.tsx')
 for(const token of ['scene.add(studioHuman.object)','nativeHero=studioHuman.object','!studioHuman&&!requestedRecoveredParam&&nativeHeroFallback','studioHuman?.tick(now,moving&&!activeCar,Boolean(activeCar))','studioHuman?.dispose()'])assert.ok(world.includes(token),token)
 const rig=read('quantum-character-engine/prototypeRig.ts')
 assert.ok(rig.includes('photorealistic:false'))
 assert.ok(rig.includes('o.geometry.dispose()'))
})
