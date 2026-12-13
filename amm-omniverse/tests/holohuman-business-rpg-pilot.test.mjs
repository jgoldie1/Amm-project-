import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const registry=read('../src/holoHumanBusinessRpgPilot.ts')
const ui=read('../src/HoloHumanWorkforcePreview.tsx')
test('original business assets are referenced without enabling commerce',()=>{
 for(const id of ['lateasia-beauty','sculptify','march-lewis']) assert.ok(registry.includes(id))
 assert.ok(existsSync(new URL('../public/lateasia-beauty-house.html',import.meta.url)))
 assert.ok(registry.includes('SCULPTIFY_STREETVERSE_SAN_DIEGO.route'))
 for(const flag of ['enabled:false','realPayments:false','realHiring:false','characterAsset:null','requiresOwnerApproval:true']) assert.ok(registry.includes(flag))
})
test('rehearsal is bounded and resets when changing business',()=>{
 assert.ok(ui.includes('setPilotId(e.target.value);setStep(0)'))
 assert.ok(ui.includes('Math.min(v+1,pilot.missions.length)'))
 assert.ok(ui.includes('disabled={step>=pilot.missions.length}'))
 assert.ok(ui.includes('No game rewards issued.'))
 assert.ok(ui.includes('Restart practice'))
})
