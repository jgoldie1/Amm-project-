import assert from 'node:assert/strict'
import {createPreviewMissionAnchors,validatePreviewMissionAnchors} from '../src/runtime/StreetVerseGeneratedDistrictMissionAnchors.ts'
import {createMissionDiscoveryState,discoverGeneratedDistrictMissions} from '../src/runtime/StreetVerseGeneratedDistrictMissionDiscovery.ts'
const buildings=Array.from({length:16},(_,i)=>({id:'building-'+i,position:[i*2,4,i*3]}))
for(const city of ['chicago','tampa','detroit','new-york','hollywood']){
 const anchors=createPreviewMissionAnchors(city,buildings)
 assert.deepEqual(anchors,createPreviewMissionAnchors(city,buildings))
 assert.equal(anchors.length,4)
 assert.ok(anchors.every(a=>a.category==='exploration'&&a.radius===7))
 assert.deepEqual(validatePreviewMissionAnchors(anchors),anchors)
}
assert.deepEqual(validatePreviewMissionAnchors(undefined),[])
assert.throws(()=>validatePreviewMissionAnchors([{missionId:'x',title:'x',category:'invalid',position:{x:0,y:0,z:0},radius:5}]))
assert.throws(()=>validatePreviewMissionAnchors([{missionId:'x',title:'x',category:'exploration',position:{x:0,y:0,z:0},radius:51}]))
const anchors=validatePreviewMissionAnchors([{missionId:'chicago-first-visit',title:'Explore the plaza',category:'exploration',position:{x:0,y:0,z:0},radius:5,clue:'Find the marked landmark'}])
const state=createMissionDiscoveryState()
assert.equal(discoverGeneratedDistrictMissions('chicago',anchors,{x:4,y:0,z:0},state,'2026-12-09T12:00:00.000Z').length,1)
assert.equal(discoverGeneratedDistrictMissions('chicago',anchors,{x:1,y:0,z:0},state,'2026-12-09T12:00:01.000Z').length,0,'discover once per session')
assert.equal(discoverGeneratedDistrictMissions('tampa',anchors,{x:1,y:0,z:0},state,'2026-12-09T12:00:02.000Z').length,1,'different city has independent discovery scope')
assert.throws(()=>discoverGeneratedDistrictMissions('chicago',anchors,{x:NaN,y:0,z:0},state,'now'))
assert.equal(discoverGeneratedDistrictMissions('chicago',anchors,{x:6,y:0,z:0},createMissionDiscoveryState(),'2026-12-09T12:00:03.000Z').length,0,'outside radius must not trigger')
console.log('Generated district mission anchors/discovery tests passed')
