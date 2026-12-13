import test from 'node:test'
import assert from 'node:assert/strict'
import {CAREER_PATHS,CAREER_PROGRESS_KEYS,buildCareerPassport,readCareerPassport} from '../src/runtime/QuantumCareerPassport.mjs'
import {LIFE_LESSONS} from '../src/runtime/StreetVerseLifeAcademy.mjs'
import {LITERACY_LESSONS} from '../src/runtime/QuantumFinancialLiteracy.mjs'
import {HOLO_MISSIONS} from '../src/runtime/OmniExchangeHoloAcademy.mjs'
test('shared lessons count once across saved academy and StreetVerse records',()=>{
 const p=buildCareerPassport({worldMissionIds:['streetverse-life-budget','streetverse-life-budget','other'],literacyIds:['budget','banking','coding','unknown'],marketIds:['market-literacy','market-literacy','unknown']})
 assert.equal(p.lessons.length,2);assert.equal(p.marketLessons.length,1);assert.equal(p.learningXp,300);assert.equal(p.availableXp,4000)
 assert.equal(p.lessons.find(l=>l.id==='budget').streetverse,true);assert.equal(p.lessons.find(l=>l.id==='budget').literacy,true)
 assert.equal(p.credentialAwarded,false);assert.equal(p.employmentGuaranteed,false);assert.equal(p.externalExecutionAllowed,false);assert.equal(p.financialReward,false)
})
test('seven pathways require every specified foundation lesson and remain local unverified',()=>{
 assert.equal(CAREER_PATHS.length,7)
 for(const path of CAREER_PATHS){
  for(const id of path.lessons)assert.ok(LIFE_LESSONS.some(l=>l.id===id))
  const partial=buildCareerPassport({worldMissionIds:path.lessons.slice(1).map(id=>'streetverse-life-'+id)})
  assert.equal(partial.pathways.find(p=>p.id===path.id).foundationReviewed,false)
  const complete=buildCareerPassport({worldMissionIds:path.lessons.map(id=>'streetverse-life-'+id)})
  assert.equal(complete.pathways.find(p=>p.id===path.id).foundationReviewed,true)
 }
 const all=buildCareerPassport({worldMissionIds:LIFE_LESSONS.map(l=>'streetverse-life-'+l.id),literacyIds:LITERACY_LESSONS.map(l=>l.id),marketIds:HOLO_MISSIONS.map(l=>l.id)})
 assert.equal(all.learningXp,4000);assert.equal(all.source,'local-unverified-practice')
})
test('reads known local keys only and handles malformed records independently',()=>{
 const reads=[]
 const p=readCareerPassport({getItem(key){reads.push(key);if(key===CAREER_PROGRESS_KEYS.world)return JSON.stringify({completedMissionIds:['streetverse-life-coding']});if(key===CAREER_PROGRESS_KEYS.literacy)return 'malformed';return JSON.stringify(['market-literacy'])}})
 assert.deepEqual(reads,Object.values(CAREER_PROGRESS_KEYS));assert.equal(p.learningXp,200)
 assert.equal(readCareerPassport({getItem(){throw Error('blocked')}}).learningXp,0)
 assert.equal(buildCareerPassport({worldMissionIds:{},literacyIds:null,marketIds:'market-literacy'}).learningXp,0)
})
