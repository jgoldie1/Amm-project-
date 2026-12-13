import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LIFE_LESSONS} from '../src/runtime/StreetVerseLifeAcademy.mjs'
import {prepareMissionInstructor} from '../src/runtime/StreetVerseMissionInstructor.mjs'
test('all learning missions use the assigned instructor and exact phase text',()=>{
 for(const lesson of LIFE_LESSONS){
  const id='streetverse-life-'+lesson.id
  for(const [phase,text] of [['briefing',lesson.lesson],['assessment',lesson.question]]){
   const result=prepareMissionInstructor(id,phase)
   assert.equal(result.role.name,lesson.instructor)
   assert.equal(result.text,text)
   assert.equal(result.liveDialogue,false)
   assert.equal(result.microphoneAllowed,false)
   assert.equal(result.externalExecutionAllowed,false)
   assert.equal(result.role.preview,['NOVA','ARIA'].includes(lesson.instructor)?lesson.instructor:null)
  }
 }
})
test('unknown missions or phases do not create instructor sessions',()=>{
 for(const id of ['unknown','streetverse-life-unknown','__proto__'])assert.throws(()=>prepareMissionInstructor(id,'briefing'))
 assert.throws(()=>prepareMissionInstructor('streetverse-life-budget','execute'))
})
test('existing instructor rig and speech controls are reused without microphone or automatic playback',()=>{
 const read=p=>readFileSync(new URL('../src/components/'+p,import.meta.url),'utf8')
 assert.match(read('StreetVerseMissionInstructor.tsx'),/import\('\.\.\/HoloHumanRigPreview'\)/)
 assert.match(read('StreetVerseMissionInstructor.tsx'),/<HoloHumanVoice readOnly/)
 assert.match(read('HoloHumanVoice.tsx'),/if \(readOnly \|\| !Recognition\) return/)
 assert.match(read('HoloHumanVoice.tsx'),/voices\(\)|getVoices\(\)\.filter\(voice => voice\.localService\)/)
 assert.match(read('UniversalMissionDirector.tsx'),/key=\{active\.id\+': '\+step\.id\}|key=\{active\.id\+':'\+step\.id\}/)
})
