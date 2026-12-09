import assert from 'node:assert/strict'
import {createPreviewMissionAnchors,validatePreviewMissionAnchors} from '../src/runtime/StreetVerseGeneratedDistrictMissionAnchors.ts'
import {STREETVERSE_GLOBAL_CITIES} from '../src/data/StreetVerseGlobalRegistry.ts'
const buildings=Array.from({length:12},(_,i)=>({id:'b'+i,position:[i*10,3,i*5]}))
for(const city of STREETVERSE_GLOBAL_CITIES){const a=createPreviewMissionAnchors(city.id,buildings);assert.ok(a.length>0);assert.ok(a.every(x=>x.missionId.startsWith(city.id+'-preview-')));assert.deepEqual(validatePreviewMissionAnchors(a),a)}
assert.throws(()=>createPreviewMissionAnchors('',buildings))
assert.throws(()=>validatePreviewMissionAnchors([{missionId:'x',title:'x',category:'bad',position:{x:0,y:0,z:0},radius:5}]))
assert.throws(()=>validatePreviewMissionAnchors([{missionId:'x',title:'x',category:'exploration',position:{x:0,y:0,z:0},radius:51}]))
console.log('Generated district authored preview mission anchors passed')
