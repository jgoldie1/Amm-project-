import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const beauty=read('public/lateasia-beauty-house.html')
const jacobie=read('public/jacobie-visions.html')
const hud=read('src/components/StreetVerseCharacterSwitchHUD.tsx')
test('original sites link to their own playable character routes',()=>{
 assert.ok(beauty.includes('/streetverse?core=1&amp;graphics=character&amp;character=lateasia'))
 assert.ok(jacobie.includes('/streetverse?core=1&amp;graphics=character&amp;character=jacobie&amp;world=greenville'))
})
test('character menu returns to correct original business and sites cross-link',()=>{
 assert.ok(hud.includes("active==='lateasia'&&<a href=\"/lateasia-beauty-house.html\""))
 assert.ok(hud.includes("active==='jacobie'&&<a href=\"/jacobie-visions.html\""))
 assert.ok(beauty.includes('href="/jacobie-visions.html"'))
 assert.ok(jacobie.includes('href="/lateasia-beauty-house.html"'))
})
test('both websites preserve preview disclosure',()=>{
 assert.ok(beauty.includes('No bookings are accepted'))
 assert.ok(jacobie.includes('checkout disabled'))
})
