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

test('superseded original and global actor loads cannot mount after a newer request',()=>{
 const world=read('components/StreetVerseMobileWorld.tsx')
 assert.ok(world.includes('if(nativeCancelled||eagerEpoch!==playableLoadEpoch)'))
 assert.ok(world.includes('++playableLoadEpoch\n        const request=++bjHeroLoadEpoch'))
 assert.equal(world.split('++bjHeroLoadEpoch\n      const epoch=++playableLoadEpoch').length-1,3)
 assert.equal(world.split('if(nativeCancelled||epoch!==playableLoadEpoch){handle?.dispose();return}').length-1,3)
 assert.ok(world.includes('recoveredPlayableHandle?.dispose();recoveredPlayableHandle=null\n      familyHeroHandle?.dispose();familyHeroHandle=handle'))
 const selection=world.slice(world.indexOf('onPlayerAssetSelect=(event:Event)=>'))
 assert.ok(selection.indexOf('if(requestedRecoveredParam)')<selection.indexOf("if(assetId==='sv-james-body-base-v1')"))
})
