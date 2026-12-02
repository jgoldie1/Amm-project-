import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const world=read('../src/components/StreetVerseMobileWorld.tsx')
const pocket=read('../src/components/StreetVersePocketDimension.tsx')
test('inventory controller routing takes priority over gameplay',()=>{
 for(const token of ['if(pocketMenuOpen&&!characterMenuOpen)','lbPressed&&!volcanoLB','rbPressed&&!volcanoRB','if(!characterMenuOpen&&!pocketMenuOpen)',"new CustomEvent('tryamm:volcano-pocket-navigation'"])assert.ok(world.includes(token),token)
 assert.ok(world.includes('volcanoLB=false;volcanoRB=false;'))
})
test('inventory navigation permits only explicit built-in utility use',()=>{
 const handler=pocket.slice(pocket.indexOf('const navigate=(event:Event)'),pocket.indexOf("window.addEventListener('tryamm:volcano-pocket-navigation'"))
 assert.ok(handler.includes("if(action==='cancel'){onClose();return}"))
 assert.ok(handler.includes('setSelectedId(choices[next].id)'))
 assert.ok(handler.includes('choose an item action explicitly'))
 assert.doesNotMatch(handler,/fetch\(|location\./)
 assert.equal((handler.match(/requestAction\(/g)||[]).length,1)
 assert.ok(handler.includes("if(wheelOpen&&['streetverse-phone','reel-camera','faith-reader'].includes(selected.id)&&selected.source==='system-access'&&actionsFor(selected).includes('use')){"))
 assert.ok(handler.includes("requestAction(selected,'use');onClose();return"))
 assert.doesNotMatch(handler,/requestAction\([^\n]*(?:'give'|'drop'|'buy'|'sell')/)
 assert.ok(pocket.includes("removeEventListener('tryamm:volcano-pocket-navigation',navigate)"))
})

test('radial navigation uses displayed quick slots and preserves inventory fallback',()=>{
 assert.ok(pocket.includes('const choices=wheelOpen?wheelAssets:filtered'))
 assert.ok(pocket.includes('wheelAssets.map((asset,i)'))
 assert.ok(pocket.includes('.slice(0,quickLimit)'))
 assert.ok(pocket.includes('aria-pressed={selectedId===asset.id}'))
})
