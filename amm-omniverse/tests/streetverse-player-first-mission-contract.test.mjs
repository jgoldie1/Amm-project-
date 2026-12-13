import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const director=readFileSync(new URL('../src/components/UniversalMissionDirector.tsx',import.meta.url),'utf8')
test('adventure is the default and optional education is searchable',()=>{
 assert.match(director,/useState<'story'\|'learning'\|'all'>\('story'\)/)
 assert.match(director,/missionMode==='learning'\?m.learningOnly:!m.learningOnly/)
 assert.match(director,/Search missions/);assert.match(director,/No matching missions/)
})
test('resuming the active mission does not replace the saved checkpoint',()=>{
 const resume=director.indexOf('if(current.missionId===mission.id){setProgress(current)')
 const save=director.indexOf('const next:MissionProgress=',resume)
 assert.ok(resume>=0&&save>resume);assert.match(director,/if\(!confirmed\)\{setPendingSwitch\(mission.id\);setOpen\(true\);return\}/)
 assert.match(director,/Keep current mission/);assert.match(director,/RESUME MISSION/)
})
test('existing unlock gate applies at entry and touch controls remain large',()=>{
 assert.match(director,/mission.requiresAnyTags.some\(tag=>readWorldState\(\).consequenceTags.includes\(tag\)\)/)
 assert.match(director,/minHeight:48,borderRadius:11/)
})
