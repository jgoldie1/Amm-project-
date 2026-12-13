import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nearbyLearningStation} from '../src/runtime/StreetVerseLearningStations.mjs'
import {LIFE_LESSONS} from '../src/runtime/StreetVerseLifeAcademy.mjs'
const anchors=[{id:'a',label:'Studio',kind:'creator',x:30,y:40},{id:'b',label:'Market',kind:'business-district',x:70,y:40},{id:'c',label:'Transit',kind:'transit',x:40,y:70},{id:'d',label:'Community',kind:'landmark',x:70,y:70}]
test('four existing location types resolve to actual Life Academy missions',()=>{
 for(const a of anchors){const s=nearbyLearningStation(a,anchors);assert.equal(s.stationId,a.id);assert.ok(LIFE_LESSONS.some(l=>'streetverse-life-'+l.id===s.missionId));assert.equal(s.distance,0)}
})
test('no invitation while driving, beyond range or with invalid coordinates',()=>{
 assert.equal(nearbyLearningStation(anchors[0],anchors,true),null)
 assert.equal(nearbyLearningStation({x:1,y:1},anchors),null)
 assert.equal(nearbyLearningStation({x:NaN,y:40},anchors),null)
 assert.equal(nearbyLearningStation({x:0,y:0},[{id:'bad',kind:'constructor',x:0,y:0}]),null)
 assert.equal(nearbyLearningStation({x:36,y:40},anchors).stationId,'a')
})
test('both mobile city views connect voluntary station interaction and suppress movement during lessons',()=>{
 for(const component of ['StreetVerseCommunityMobileWorld','StreetVerseMobilePlayableWorld']){
  const source=readFileSync(new URL('../src/components/'+component+'.tsx',import.meta.url),'utf8')
  assert.match(source,/nearbyLearningStation\(pos,/)
  assert.match(source,/missionId:learningStation\.missionId,start:true/)
  assert.match(source,/hideLauncher onOpenChange=\{onLearningOpenChange\}/)
  assert.match(source,/learningOpen\.current\?\{up:false,down:false,left:false,right:false\}/)
 }
})
