import {test} from 'node:test'
import assert from 'node:assert/strict'
import {KINGDOMS,MODES,chooseNuMericaMode,createCivilization,advanceCivilization} from '../src/quantum-character-engine/numericaXR.mjs'
test('twelve unique kingdoms and five modes',()=>{assert.equal(new Set(KINGDOMS).size,12);assert.equal(new Set(MODES).size,5)})
test('XR requires explicit capabilities and preserves privacy defaults',()=>{
 assert.equal(chooseNuMericaMode('vr').mode,'screen')
 assert.equal(chooseNuMericaMode('vr',{immersiveVR:true}).mode,'vr')
 assert.equal(chooseNuMericaMode('mr',{immersiveAR:true}).mode,'screen')
 const mr=chooseNuMericaMode('mr',{immersiveAR:true,mixedRealityVerified:true})
 assert.equal(mr.mode,'mr')
 assert.equal(mr.requiresUserGesture,true)
 assert.equal(mr.roomDataExportAuthorized,false)
 assert.equal(mr.cameraRecordingAuthorized,false)
 assert.equal(mr.physicalHologram,false)
 assert.equal(mr.oneHandControls,true)
})
test('civilization budget is bounded and rejected actions do not mutate state',()=>{
 const s=createCivilization()
 const r=advanceCivilization(s,'hospital')
 assert.equal(r.state.treasury,75)
 assert.equal(s.treasury,100)
 const poor={...s,treasury:0}
 assert.deepEqual(advanceCivilization(poor,'factory').state,poor)
 assert.equal(advanceCivilization(poor,'factory').ok,false)
 assert.throws(()=>advanceCivilization(s,'__proto__'))
 assert.throws(()=>advanceCivilization({...s,treasury:Infinity},'reserve'))
 assert.equal(advanceCivilization(s,'reserve').state.treasury,100)
})
