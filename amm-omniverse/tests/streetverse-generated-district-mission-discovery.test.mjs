import assert from 'node:assert/strict'
import { discoverGeneratedDistrictMissions, validateGeneratedDistrictMissionAnchors, resetGeneratedDistrictMissionDiscoveryForTests } from '../src/runtime/StreetVerseGeneratedDistrictMissionDiscovery.ts'
const anchors=validateGeneratedDistrictMissionAnchors([{missionId:'chicago-first-visit',title:'Explore the plaza',category:'exploration',position:{x:0,y:0,z:0},radius:5,clue:'Find the marked landmark'}])
assert.equal(anchors.length,1)
assert.deepEqual(discoverGeneratedDistrictMissions('chicago',anchors,{x:4,y:0,z:0}).map(x=>x.missionId),['chicago-first-visit'])
assert.equal(discoverGeneratedDistrictMissions('chicago',anchors,{x:1,y:0,z:0}).length,0,'discovery must be once per session')
resetGeneratedDistrictMissionDiscoveryForTests()
assert.equal(discoverGeneratedDistrictMissions('chicago',anchors,{x:6,y:0,z:0}).length,0,'outside radius must not trigger')
assert.deepEqual(validateGeneratedDistrictMissionAnchors(undefined),[])
assert.throws(()=>validateGeneratedDistrictMissionAnchors([{missionId:'bad',title:'Bad',category:'invalid',position:{x:0,y:0,z:0},radius:5}]))
assert.throws(()=>validateGeneratedDistrictMissionAnchors([{missionId:'bad',title:'Bad',category:'exploration',position:{x:0,y:0,z:0},radius:60}]))
console.log('StreetVerse generated district mission discovery contracts passed')
