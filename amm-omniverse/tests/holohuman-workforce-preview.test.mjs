import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const preview=readFileSync(new URL('../src/HoloHumanWorkforcePreview.tsx',import.meta.url),'utf8')
const voice=readFileSync(new URL('../src/QuantumVoiceLab.tsx',import.meta.url),'utf8')
test('preview declares commercial limitations and keeps proposed pricing visible',()=>{
 assert.match(preview,/No live digital human, payment, voice cloning or deployment is enabled/)
 assert.match(preview,/Not an order or binding quote/)
 for(const name of ['HoloReceptionist','HoloSales','HoloInstructor']) assert.ok(preview.includes(name))
})
test('existing local voice demonstration is explicitly opt-in and removable',()=>{
 assert.match(preview,/useState\(false\)/)
 assert.match(preview,/aria-expanded=\{showVoice\}/)
 assert.match(preview,/showVoice&&/)
 assert.match(preview,/<QuantumVoiceLab\/>/)
 assert.match(voice,/filter\(v=>v.localService\)/)
 assert.match(voice,/synth.cancel\(\)/)
})
test('character concepts and platform choices do not claim live rendering',()=>{
 for(const name of ['ARIA','NOVA','StreetVerse','HoloLIVE','All American University']) assert.ok(preview.includes(name))
 assert.match(preview,/no 3D model is loaded/)
 assert.match(preview,/Voice demonstration is independent/)
})
