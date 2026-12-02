import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
test('Volcano Y opens the existing character selector only on a new press outside vehicles',()=>{
 const world=read('../src/components/StreetVerseMobileWorld.tsx')
 const hud=read('../src/components/StreetVerseCharacterSwitchHUD.tsx')
 assert.ok(world.includes("yPressed&&!volcanoY&&!activeCar"))
 assert.ok(world.includes("new Event('tryamm:volcano-character-menu')"))
 assert.ok(world.includes('volcanoY=yPressed'))
 assert.ok(world.includes('<StreetVerseCharacterSwitchHUD/>'))
 assert.ok(hud.includes('const onVolcanoMenu=()=>setOpen(v=>!v)'))
 assert.ok(hud.includes("addEventListener('tryamm:volcano-character-menu',onVolcanoMenu)"))
 assert.ok(hud.includes("removeEventListener('tryamm:volcano-character-menu',onVolcanoMenu)"))
 for(const id of ['bj','jacobie','lateasia'])assert.ok(hud.includes("'"+id+"'"))
})
